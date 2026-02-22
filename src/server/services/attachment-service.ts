import { ATTACHMENT_CATEGORIES, ATTACHMENT_FILE_TYPES } from '../../shared/constants';

import { createId } from '../lib/ids';
import { validateAttachmentExtension } from '../lib/file-validation';
import { recalculateProjectState } from './project-service';

export type AttachmentListItem = {
  id: string;
  projectId: string;
  stepKey: string | null;
  familyKey: string | null;
  attachmentCategory: string | null;
  fileType: string | null;
  version: number;
  originalName: string;
  r2Key: string;
  mimeType: string;
  sizeBytes: number;
  observation: string | null;
  createdAt: string;
};

export type AttachmentViewPayload = {
  fileName: string;
  mimeType: string;
  body: ReadableStream | ArrayBuffer;
};

function normalizeFileType(fileType: string | null): string | null {
  if (!fileType) {
    return null;
  }

  return ATTACHMENT_FILE_TYPES.includes(fileType as (typeof ATTACHMENT_FILE_TYPES)[number]) ? fileType : null;
}

function isSupportedAttachmentCategory(category: string): boolean {
  const known = ATTACHMENT_CATEGORIES.some((item) => item.key === category);
  if (known) {
    return true;
  }

  return category.startsWith('document_family_') || category.startsWith('wizard_');
}

export function normalizeAttachmentCategory(
  category: string | null | undefined,
  fallback: { familyKey?: string; stepKey?: string }
): string {
  if (category && category.trim().length > 0) {
    const normalized = category.trim();
    if (!isSupportedAttachmentCategory(normalized)) {
      throw new Error('Categoria de anexo inválida.');
    }
    return normalized;
  }

  if (fallback.familyKey) {
    return `document_family_${fallback.familyKey}`;
  }

  if (fallback.stepKey) {
    return `wizard_${fallback.stepKey}`;
  }

  throw new Error('Categoria do anexo é obrigatória.');
}

async function assertProjectExists(db: D1Database, projectId: string): Promise<void> {
  const project = await db.prepare(`SELECT id FROM projects WHERE id = ?1`).bind(projectId).first<{ id: string }>();
  if (!project) {
    throw new Error('PROJECT_NOT_FOUND');
  }
}

export async function listAttachments(db: D1Database, projectId: string): Promise<AttachmentListItem[]> {
  const result = await db
    .prepare(
      `SELECT id, project_id, step_key, family_key, attachment_category, file_type, version, original_name, r2_key, mime_type, size_bytes, observation, created_at
       FROM project_attachments
       WHERE project_id = ?1 AND deleted_at IS NULL
       ORDER BY created_at DESC`
    )
    .bind(projectId)
    .all<{
      id: string;
      project_id: string;
      step_key: string | null;
      family_key: string | null;
      attachment_category: string | null;
      file_type: string | null;
      version: number;
      original_name: string;
      r2_key: string;
      mime_type: string;
      size_bytes: number;
      observation: string | null;
      created_at: string;
    }>();

  return (result.results ?? []).map((row) => ({
    id: row.id,
    projectId: row.project_id,
    stepKey: row.step_key,
    familyKey: row.family_key,
    attachmentCategory: row.attachment_category,
    fileType: row.file_type,
    version: Number(row.version),
    originalName: row.original_name,
    r2Key: row.r2_key,
    mimeType: row.mime_type,
    sizeBytes: Number(row.size_bytes),
    observation: row.observation,
    createdAt: row.created_at
  }));
}

export async function createAttachment(
  db: D1Database,
  r2: R2Bucket,
  payload: {
    projectId: string;
    file: File;
    stepKey?: string;
    familyKey?: string;
    attachmentCategory?: string;
    fileType?: string;
    note?: string;
    actor: string;
    maxUploadSizeMb?: number;
  }
): Promise<{ attachmentId: string }> {
  await assertProjectExists(db, payload.projectId);

  const extensionValidation = validateAttachmentExtension(payload.file.name);
  if (!extensionValidation.ok) {
    throw new Error(extensionValidation.message);
  }

  const sizeLimit = (payload.maxUploadSizeMb ?? 25) * 1024 * 1024;
  if (payload.file.size > sizeLimit) {
    throw new Error(`Arquivo excede o limite de ${payload.maxUploadSizeMb ?? 25} MB.`);
  }

  const attachmentId = createId('att');
  const now = new Date().toISOString();
  const safeName = payload.file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const r2Key = `projects/${payload.projectId}/${attachmentId}_${safeName}`;

  await r2.put(r2Key, await payload.file.arrayBuffer(), {
    httpMetadata: {
      contentType: payload.file.type || 'application/octet-stream'
    }
  });

  const normalizedFileType = normalizeFileType(payload.fileType ?? null);
  const attachmentCategory = normalizeAttachmentCategory(payload.attachmentCategory, {
    familyKey: payload.familyKey,
    stepKey: payload.stepKey
  });

  let version = 1;

  if (payload.familyKey) {
    const maxVersion = await db
      .prepare(
        `SELECT MAX(version) AS max_version
         FROM project_document_versions
         WHERE project_id = ?1 AND family_key = ?2`
      )
      .bind(payload.projectId, payload.familyKey)
      .first<{ max_version: number | null }>();

    version = Number(maxVersion?.max_version ?? 0) + 1;
  }

  await db
    .prepare(
      `INSERT INTO project_attachments
       (id, project_id, step_key, family_key, attachment_category, file_type, version, original_name, r2_key, mime_type, size_bytes, observation, created_at, created_by)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)`
    )
    .bind(
      attachmentId,
      payload.projectId,
      payload.stepKey ?? null,
      payload.familyKey ?? null,
      attachmentCategory,
      normalizedFileType,
      version,
      payload.file.name,
      r2Key,
      payload.file.type || 'application/octet-stream',
      payload.file.size,
      payload.note ?? null,
      now,
      payload.actor
    )
    .run();

  if (payload.familyKey && normalizedFileType) {
    await db
      .prepare(
        `INSERT INTO project_document_versions
         (id, project_id, family_key, file_type, version, attachment_id, is_revision_required, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0, ?7)`
      )
      .bind(createId('doc'), payload.projectId, payload.familyKey, normalizedFileType, version, attachmentId, now)
      .run();
  }

  await recalculateProjectState(db, payload.projectId, [], payload.actor);
  return { attachmentId };
}

export async function deleteAttachment(
  db: D1Database,
  r2: R2Bucket,
  payload: { projectId: string; attachmentId: string; actor: string }
): Promise<void> {
  await assertProjectExists(db, payload.projectId);

  const attachment = await db
    .prepare(
      `SELECT id, r2_key
       FROM project_attachments
       WHERE id = ?1 AND project_id = ?2 AND deleted_at IS NULL`
    )
    .bind(payload.attachmentId, payload.projectId)
    .first<{ id: string; r2_key: string }>();

  if (!attachment) {
    throw new Error('ATTACHMENT_NOT_FOUND');
  }

  await r2.delete(attachment.r2_key);

  const now = new Date().toISOString();

  await db
    .prepare(`UPDATE project_attachments SET deleted_at = ?1 WHERE id = ?2`)
    .bind(now, payload.attachmentId)
    .run();

  await db.prepare(`DELETE FROM project_document_versions WHERE attachment_id = ?1`).bind(payload.attachmentId).run();

  await recalculateProjectState(db, payload.projectId, [], payload.actor);
}

export async function getAttachmentForView(
  db: D1Database,
  r2: R2Bucket,
  payload: { projectId: string; attachmentId: string }
): Promise<AttachmentViewPayload> {
  await assertProjectExists(db, payload.projectId);

  const attachment = await db
    .prepare(
      `SELECT original_name, mime_type, r2_key
       FROM project_attachments
       WHERE id = ?1 AND project_id = ?2 AND deleted_at IS NULL`
    )
    .bind(payload.attachmentId, payload.projectId)
    .first<{ original_name: string; mime_type: string; r2_key: string }>();

  if (!attachment) {
    throw new Error('ATTACHMENT_NOT_FOUND');
  }

  const object = await r2.get(attachment.r2_key);
  if (!object) {
    throw new Error('ATTACHMENT_NOT_FOUND');
  }

  return {
    fileName: attachment.original_name,
    mimeType: attachment.mime_type || 'application/octet-stream',
    body: object.body ?? (await object.arrayBuffer())
  };
}
