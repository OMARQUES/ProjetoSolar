import { Hono } from 'hono';

import { insertAuditEvent } from '../lib/audit';
import { createAttachment, deleteAttachment, getAttachmentForView, listAttachments } from '../services/attachment-service';
import type { AppVariables, EnvBindings } from '../types';

function resolveActor(c: { get: (name: 'actor') => string }): string {
  return c.get('actor') || 'usuario-interno';
}

function serviceErrorResponse(error: unknown): { status: number; body: { error: string } } {
  if (error instanceof Error) {
    if (error.message === 'PROJECT_NOT_FOUND') {
      return { status: 404, body: { error: 'Projeto não encontrado.' } };
    }

    if (error.message === 'ATTACHMENT_NOT_FOUND') {
      return { status: 404, body: { error: 'Anexo não encontrado.' } };
    }

    if (
      error.message.includes('Formato de arquivo') ||
      error.message.includes('limite') ||
      error.message.includes('Categoria de anexo')
    ) {
      return { status: 400, body: { error: error.message } };
    }
  }

  return { status: 500, body: { error: 'Erro interno inesperado.' } };
}

export const attachmentsRoutes = new Hono<{ Bindings: EnvBindings; Variables: AppVariables }>();

function sendError(c: any, response: { status: number; body: { error: string } }) {
  return c.json(response.body, response.status as any);
}

attachmentsRoutes.post('/projects/:id/attachments', async (c) => {
  const actor = resolveActor(c);

  try {
    const formData = await c.req.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return c.json({ error: 'Arquivo não enviado.' }, 400 as any);
    }

    const stepKey = formData.get('stepKey');
    const familyKey = formData.get('familyKey');
    const attachmentCategory = formData.get('attachmentCategory');
    const fileType = formData.get('fileType');
    const note = formData.get('note');

    const created = await createAttachment(c.env.DB, c.env.R2, {
      projectId: c.req.param('id'),
      file,
      stepKey: typeof stepKey === 'string' ? stepKey : undefined,
      familyKey: typeof familyKey === 'string' ? familyKey : undefined,
      attachmentCategory: typeof attachmentCategory === 'string' ? attachmentCategory : undefined,
      fileType: typeof fileType === 'string' ? fileType : undefined,
      note: typeof note === 'string' ? note : undefined,
      actor,
      maxUploadSizeMb: Number(c.env.MAX_UPLOAD_SIZE_MB ?? '25')
    });

    await insertAuditEvent(c, {
      organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
      projectId: c.req.param('id'),
      eventType: 'project.attachment.uploaded',
      actor,
      payload: {
        originalName: file.name,
        familyKey: typeof familyKey === 'string' ? familyKey : null,
        attachmentCategory: typeof attachmentCategory === 'string' ? attachmentCategory : null,
        fileType: typeof fileType === 'string' ? fileType : null
      }
    });

    return c.json({ ok: true, attachmentId: created.attachmentId }, 201 as any);
  } catch (error) {
    const response = serviceErrorResponse(error);
    return sendError(c, response);
  }
});

attachmentsRoutes.get('/projects/:id/attachments', async (c) => {
  const attachments = await listAttachments(c.env.DB, c.req.param('id'));
  return c.json({ attachments });
});

attachmentsRoutes.get('/projects/:id/attachments/:attachmentId/view', async (c) => {
  try {
    const result = await getAttachmentForView(c.env.DB, c.env.R2, {
      projectId: c.req.param('id'),
      attachmentId: c.req.param('attachmentId')
    });

    const encodedFileName = encodeURIComponent(result.fileName);
    return new Response(result.body as BodyInit, {
      headers: {
        'content-type': result.mimeType,
        'content-disposition': `inline; filename*=UTF-8''${encodedFileName}`,
        'cache-control': 'private, max-age=60'
      }
    });
  } catch (error) {
    const response = serviceErrorResponse(error);
    return sendError(c, response);
  }
});

attachmentsRoutes.delete('/projects/:id/attachments/:attachmentId', async (c) => {
  const actor = resolveActor(c);

  try {
    await deleteAttachment(c.env.DB, c.env.R2, {
      projectId: c.req.param('id'),
      attachmentId: c.req.param('attachmentId'),
      actor
    });

    await insertAuditEvent(c, {
      organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
      projectId: c.req.param('id'),
      eventType: 'project.attachment.deleted',
      actor,
      payload: {
        attachmentId: c.req.param('attachmentId')
      }
    });

    return c.json({ ok: true });
  } catch (error) {
    const response = serviceErrorResponse(error);
    return sendError(c, response);
  }
});
