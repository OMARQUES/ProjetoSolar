import { zValidator } from '@hono/zod-validator';
import { CHECKLIST_ITEMS } from '../../shared/constants';
import { Hono } from 'hono';

import { insertAuditEvent } from '../lib/audit';
import { log } from '../lib/logger';
import {
  addProjectNote,
  createProject,
  getProjectDetail,
  getWizardData,
  listProjectChecklist,
  listProjectNotes,
  listProjectStatusHistory,
  listProjects,
  patchProjectFields,
  submitProjectToOperations,
  updateChecklistItem,
  updateProjectMainStatus
} from '../services/project-service';
import type { AppVariables, EnvBindings } from '../types';
import {
  createNoteSchema,
  createProjectSchema,
  patchProjectFieldsSchema,
  submitProjectSchema,
  validateProjectFieldsPayload,
  updateChecklistSchema,
  updateMainStatusSchema
} from '../validation/schemas';
import type { JsonValue } from '../../shared/types';
import type { MainStatus, WizardStepKey } from '../../shared/constants';

const checklistKeys = new Set(CHECKLIST_ITEMS.map((item) => item.key));

function resolveActor(c: { get: (name: 'actor') => string }): string {
  return c.get('actor') || 'usuario-interno';
}

function serviceErrorResponse(error: unknown): { status: number; body: { error: string } } {
  if (error instanceof Error) {
    if (error.message === 'PROJECT_NOT_FOUND') {
      return { status: 404, body: { error: 'Projeto não encontrado.' } };
    }

    if (error.message === 'FINALIZADO_LOCKED') {
      return {
        status: 409,
        body: { error: 'Projeto finalizado não pode ser reaberto no MVP.' }
      };
    }
  }

  return { status: 500, body: { error: 'Erro interno inesperado.' } };
}

function sendError(c: any, response: { status: number; body: { error: string } }) {
  return c.json(response.body, response.status as any);
}

export const projectsRoutes = new Hono<{ Bindings: EnvBindings; Variables: AppVariables }>();

projectsRoutes.get('/projects', async (c) => {
  const organizationId = c.req.query('organizationId') ?? c.env.DEFAULT_ORG_ID ?? 'org_default';
  const projects = await listProjects(c.env.DB, organizationId);
  return c.json({ projects });
});

projectsRoutes.post('/projects', zValidator('json', createProjectSchema), async (c) => {
  const actor = resolveActor(c);
  const payload = c.req.valid('json') as {
    name?: string;
    organizationId?: string;
    fields?: Record<string, JsonValue>;
  };

  const detail = await createProject(c.env.DB, payload, actor);

  await insertAuditEvent(c, {
    organizationId: detail.project.organizationId,
    projectId: detail.project.id,
    eventType: 'project.created',
    actor,
    payload: { name: detail.project.name }
  });

  log(c, 'info', 'project_created', { projectId: detail.project.id, actor });

  return c.json(detail, 201 as any);
});

projectsRoutes.get('/projects/:id', async (c) => {
  try {
    const detail = await getProjectDetail(c.env.DB, c.req.param('id'));
    return c.json(detail);
  } catch (error) {
    const response = serviceErrorResponse(error);
    return sendError(c, response);
  }
});

projectsRoutes.patch('/projects/:id/fields', zValidator('json', patchProjectFieldsSchema), async (c) => {
  const actor = resolveActor(c);
  const payload = c.req.valid('json') as {
    stepKey: WizardStepKey;
    fields: Record<string, JsonValue>;
  };

  try {
    const validation = validateProjectFieldsPayload(payload.fields as Record<string, unknown>);
    if (!validation.ok) {
      return c.json({ error: validation.error }, 400 as any);
    }

    await patchProjectFields(
      c.env.DB,
      {
        projectId: c.req.param('id'),
        stepKey: payload.stepKey,
        fields: payload.fields
      },
      actor
    );

    await insertAuditEvent(c, {
      organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
      projectId: c.req.param('id'),
      eventType: 'project.fields.updated',
      actor,
      payload: {
        stepKey: payload.stepKey,
        fieldKeys: Object.keys(payload.fields)
      }
    });

    return c.json({ ok: true });
  } catch (error) {
    const response = serviceErrorResponse(error);
    return sendError(c, response);
  }
});

projectsRoutes.get('/projects/:id/wizard', async (c) => {
  try {
    const wizard = await getWizardData(c.env.DB, c.req.param('id'));
    return c.json(wizard);
  } catch (error) {
    const response = serviceErrorResponse(error);
    return sendError(c, response);
  }
});

projectsRoutes.patch('/projects/:id/main-status', zValidator('json', updateMainStatusSchema), async (c) => {
  const actor = resolveActor(c);
  const payload = c.req.valid('json') as {
    nextStatus: MainStatus;
    note?: string;
  };

  try {
    await updateProjectMainStatus(
      c.env.DB,
      {
        projectId: c.req.param('id'),
        nextStatus: payload.nextStatus,
        note: payload.note
      },
      actor
    );

    await insertAuditEvent(c, {
      organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
      projectId: c.req.param('id'),
      eventType: 'project.main_status.updated',
      actor,
      payload
    });

    return c.json({ ok: true });
  } catch (error) {
    const response = serviceErrorResponse(error);
    return sendError(c, response);
  }
});

projectsRoutes.post('/projects/:id/submit-to-operations', zValidator('json', submitProjectSchema), async (c) => {
  const actor = resolveActor(c);
  const payload = c.req.valid('json') as { note?: string };

  try {
    await submitProjectToOperations(
      c.env.DB,
      {
        projectId: c.req.param('id'),
        note: payload.note
      },
      actor
    );

    await insertAuditEvent(c, {
      organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
      projectId: c.req.param('id'),
      eventType: 'project.submitted_to_operations',
      actor,
      payload: {
        note: payload.note ?? null
      }
    });

    return c.json({ ok: true }, 201 as any);
  } catch (error) {
    const response = serviceErrorResponse(error);
    return sendError(c, response);
  }
});

projectsRoutes.post('/projects/:id/notes', zValidator('json', createNoteSchema), async (c) => {
  const actor = resolveActor(c);
  const payload = c.req.valid('json') as { note: string; noteType?: 'general' | 'status_change' | 'system' };

  try {
    await addProjectNote(
      c.env.DB,
      {
        projectId: c.req.param('id'),
        note: payload.note,
        noteType: payload.noteType
      },
      actor
    );

    await insertAuditEvent(c, {
      organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
      projectId: c.req.param('id'),
      eventType: 'project.note.created',
      actor,
      payload
    });

    return c.json({ ok: true }, 201 as any);
  } catch (error) {
    const response = serviceErrorResponse(error);
    return sendError(c, response);
  }
});

projectsRoutes.get('/projects/:id/notes', async (c) => {
  const notes = await listProjectNotes(c.env.DB, c.req.param('id'));
  return c.json({ notes });
});

projectsRoutes.get('/projects/:id/checklist', async (c) => {
  const checklist = await listProjectChecklist(c.env.DB, c.req.param('id'));
  return c.json({ checklist });
});

projectsRoutes.patch('/projects/:id/checklist/:itemKey', zValidator('json', updateChecklistSchema), async (c) => {
  const actor = resolveActor(c);
  const payload = c.req.valid('json');
  const itemKey = c.req.param('itemKey');

  if (!checklistKeys.has(itemKey as (typeof CHECKLIST_ITEMS)[number]['key'])) {
    return c.json({ error: 'Item de checklist inválido.' }, 400 as any);
  }

  try {
    await updateChecklistItem(
      c.env.DB,
      {
        projectId: c.req.param('id'),
        itemKey: itemKey as (typeof CHECKLIST_ITEMS)[number]['key'],
        status: payload.status,
        note: payload.note
      },
      actor
    );

    await insertAuditEvent(c, {
      organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
      projectId: c.req.param('id'),
      eventType: 'project.checklist.updated',
      actor,
      payload: {
        itemKey,
        status: payload.status
      }
    });

    return c.json({ ok: true });
  } catch (error) {
    const response = serviceErrorResponse(error);
    return sendError(c, response);
  }
});

projectsRoutes.get('/projects/:id/status-history', async (c) => {
  const history = await listProjectStatusHistory(c.env.DB, c.req.param('id'));
  return c.json({ history });
});
