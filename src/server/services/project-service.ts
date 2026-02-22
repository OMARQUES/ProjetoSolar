import {
  REQUIRED_REVIEW_ATTACHMENT_CATEGORIES,
  CHECKLIST_ITEMS,
  DEFAULT_MAIN_STATUS,
  DEFAULT_ORG_ID,
  MAIN_STATUSES,
  WIZARD_FIELDS,
  WIZARD_STEPS,
  type ChecklistItemKey,
  type MainStatus,
  type WizardStepKey
} from '../../shared/constants';
import { addMonths, todayIsoDate } from '../../shared/date';
import type { JsonValue } from '../../shared/types';

import { createId } from '../lib/ids';
import { evaluateProjectState } from './rule-engine';

type ProjectRow = {
  id: string;
  organization_id: string;
  name: string;
  main_status: MainStatus;
  main_pending_alert: string;
  is_base_complete: number;
  is_submitted: number;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
};

type FieldRow = {
  field_key: string;
  field_value_json: string;
};

type StepDefinitionRow = {
  key: WizardStepKey;
  title: string;
  order_index: number;
};

type FieldDefinitionRow = {
  id: string;
  step_key: WizardStepKey;
  field_key: string;
  label: string;
  field_type: string;
  placeholder: string | null;
  helper_text: string | null;
  catalog_type: string | null;
  default_value_json: string | null;
  is_critical: number;
  rules_json: string;
  order_index: number;
};

type StepProgressRow = {
  step_key: WizardStepKey;
  missing_count: number;
  is_complete: number;
  last_saved_at: string;
};

type ChecklistRow = {
  item_key: ChecklistItemKey;
  label: string;
  status: 'pending' | 'done' | 'blocked';
  note: string | null;
  updated_at: string;
};

type NoteRow = {
  id: string;
  note: string;
  note_type: 'general' | 'status_change' | 'system';
  created_at: string;
  created_by: string;
};

export type ProjectListItem = {
  id: string;
  name: string;
  mainStatus: MainStatus;
  mainPendingAlert: string;
  isBaseComplete: boolean;
  isSubmitted: boolean;
  checklistDoneCount: number;
  checklistTotalCount: number;
  createdAt: string;
  updatedAt: string;
};

export type WizardStepView = {
  key: WizardStepKey;
  title: string;
  orderIndex: number;
  missingCount: number;
  isComplete: boolean;
  fields: Array<{
    key: string;
    label: string;
    type: string;
    placeholder: string | null;
    helperText: string | null;
    catalogType: string | null;
    rules: Record<string, unknown>;
    isCritical: boolean;
    value: JsonValue;
  }>;
};

export type ProjectDetail = {
  project: {
    id: string;
    name: string;
    organizationId: string;
    mainStatus: MainStatus;
    mainPendingAlert: string;
    isBaseComplete: boolean;
    isSubmitted: boolean;
    submittedAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
  checklist: Array<{
    itemKey: ChecklistItemKey;
    label: string;
    status: 'pending' | 'done' | 'blocked';
    note: string | null;
    updatedAt: string;
  }>;
  notes: Array<{
    id: string;
    note: string;
    noteType: 'general' | 'status_change' | 'system';
    createdAt: string;
    createdBy: string;
  }>;
};

function parseJsonValue<T>(value: string | null, fallback: T): T {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function isFilled(value: JsonValue | undefined): boolean {
  if (value === null || value === undefined) {
    return false;
  }
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value);
  }
  if (typeof value === 'boolean') {
    return true;
  }
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  return Object.keys(value).length > 0;
}

function shouldCountAsMissing(fieldKey: string, fields: Record<string, JsonValue>): boolean {
  if (fieldKey === 'trt_contratante_id' && fields.trt_contratante_eh_titular === true) {
    return false;
  }

  return !isFilled(fields[fieldKey]);
}

function formatNow(): string {
  return new Date().toISOString();
}

function ensureStatus(value: string): MainStatus {
  return MAIN_STATUSES.includes(value as MainStatus) ? (value as MainStatus) : DEFAULT_MAIN_STATUS;
}

async function getProjectRow(db: D1Database, projectId: string): Promise<ProjectRow | null> {
  return (
    (await db
      .prepare(
        `SELECT id, organization_id, name, main_status, main_pending_alert, is_base_complete, is_submitted, submitted_at, created_at, updated_at
         FROM projects WHERE id = ?1`
      )
      .bind(projectId)
      .first<ProjectRow>()) ?? null
  );
}

async function listProjectFieldsMap(db: D1Database, projectId: string): Promise<Record<string, JsonValue>> {
  const result = await db
    .prepare(`SELECT field_key, field_value_json FROM project_fields WHERE project_id = ?1`)
    .bind(projectId)
    .all<FieldRow>();

  const fields: Record<string, JsonValue> = {};
  for (const row of result.results ?? []) {
    fields[row.field_key] = parseJsonValue<JsonValue>(row.field_value_json, null);
  }

  return fields;
}

async function getCatalogName(db: D1Database, table: string, id: string): Promise<string | null> {
  const row = await db.prepare(`SELECT name FROM ${table} WHERE id = ?1`).bind(id).first<{ name: string }>();
  return row?.name ?? null;
}

async function enrichFieldsForInference(db: D1Database, fields: Record<string, JsonValue>): Promise<Record<string, JsonValue>> {
  const enriched: Record<string, JsonValue> = { ...fields };

  if (typeof fields.generation_type_id === 'string') {
    enriched.generation_type_name = await getCatalogName(db, 'generation_types', fields.generation_type_id);
  }

  if (typeof fields.technical_responsible_id === 'string') {
    const row = await db
      .prepare(`SELECT cpf, city, name FROM technical_responsibles WHERE id = ?1`)
      .bind(fields.technical_responsible_id)
      .first<{ cpf: string | null; city: string | null; name: string }>();

    enriched.technical_responsible_cpf = row?.cpf ?? null;
    enriched.technical_responsible_city = row?.city ?? null;
  }

  if (!enriched.tipo_instalacao && typeof enriched.generation_type_name === 'string') {
    enriched.tipo_instalacao = enriched.generation_type_name;
  }

  return enriched;
}

async function listSignedDocumentFamilies(db: D1Database, projectId: string): Promise<string[]> {
  const result = await db
    .prepare(
      `SELECT DISTINCT pdv.family_key
       FROM project_document_versions pdv
       INNER JOIN project_attachments pa ON pa.id = pdv.attachment_id
       WHERE pdv.project_id = ?1
         AND pdv.file_type = 'assinado'
         AND pdv.is_revision_required = 0
         AND pa.deleted_at IS NULL`
    )
    .bind(projectId)
    .all<{ family_key: string }>();

  return (result.results ?? []).map((row) => row.family_key);
}

async function listAttachmentCategories(db: D1Database, projectId: string): Promise<string[]> {
  const result = await db
    .prepare(
      `SELECT DISTINCT attachment_category
       FROM project_attachments
       WHERE project_id = ?1
         AND deleted_at IS NULL
         AND attachment_category IS NOT NULL`
    )
    .bind(projectId)
    .all<{ attachment_category: string }>();

  return (result.results ?? []).map((row) => row.attachment_category);
}

async function listStepDefinitions(db: D1Database): Promise<StepDefinitionRow[]> {
  const result = await db
    .prepare(`SELECT key, title, order_index FROM step_definitions WHERE is_active = 1 ORDER BY order_index ASC`)
    .all<StepDefinitionRow>();

  if ((result.results ?? []).length > 0) {
    return result.results ?? [];
  }

  return WIZARD_STEPS.map((step) => ({ key: step.key, title: step.title, order_index: step.orderIndex }));
}

async function listFieldDefinitions(db: D1Database): Promise<FieldDefinitionRow[]> {
  const result = await db
    .prepare(
      `SELECT id, step_key, field_key, label, field_type, placeholder, helper_text, catalog_type, default_value_json, is_critical, rules_json, order_index
       FROM field_definitions
       ORDER BY step_key, order_index ASC`
    )
    .all<FieldDefinitionRow>();

  if ((result.results ?? []).length > 0) {
    return result.results ?? [];
  }

  return WIZARD_FIELDS.map((field, index) => ({
    id: `fd_${field.key}`,
    step_key: field.stepKey,
    field_key: field.key,
    label: field.label,
    field_type: field.type,
    placeholder: field.placeholder ?? null,
    helper_text: field.helperText ?? null,
    catalog_type: field.catalogType ?? null,
    default_value_json: field.defaultValue === undefined ? null : JSON.stringify(field.defaultValue),
    is_critical: field.isCritical ?? 0,
    rules_json: JSON.stringify(field.rules ?? {}),
    order_index: index + 1
  }));
}

async function upsertStepProgress(
  db: D1Database,
  projectId: string,
  steps: StepDefinitionRow[],
  fieldDefinitions: FieldDefinitionRow[],
  fields: Record<string, JsonValue>
): Promise<void> {
  const now = formatNow();

  for (const step of steps) {
    const stepFields = fieldDefinitions.filter((field) => field.step_key === step.key);
    const missingCount = stepFields.filter((field) => shouldCountAsMissing(field.field_key, fields)).length;
    const isComplete = missingCount === 0 ? 1 : 0;

    await db
      .prepare(
        `INSERT INTO project_step_progress (id, project_id, step_key, missing_count, is_complete, last_saved_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT(project_id, step_key) DO UPDATE SET
           missing_count = excluded.missing_count,
           is_complete = excluded.is_complete,
           last_saved_at = excluded.last_saved_at`
      )
      .bind(createId('stp'), projectId, step.key, missingCount, isComplete, now)
      .run();
  }
}

async function upsertInferenceStatus(
  db: D1Database,
  projectId: string,
  inference: Record<string, JsonValue>,
  requiresRevision: boolean,
  reason: string | null
): Promise<void> {
  const now = formatNow();
  await db
    .prepare(
      `INSERT INTO project_inference_status (id, project_id, inference_json, docs_revision_required, reason, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)
       ON CONFLICT(project_id) DO UPDATE SET
         inference_json = excluded.inference_json,
         docs_revision_required = excluded.docs_revision_required,
         reason = excluded.reason,
         updated_at = excluded.updated_at`
    )
    .bind(createId('inf'), projectId, JSON.stringify(inference), Number(requiresRevision), reason, now)
    .run();
}

async function appendProjectNote(
  db: D1Database,
  projectId: string,
  note: string,
  noteType: 'general' | 'status_change' | 'system',
  actor: string
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO project_notes_timeline (id, project_id, note, note_type, created_at, created_by)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    )
    .bind(createId('note'), projectId, note, noteType, formatNow(), actor)
    .run();
}

async function appendStatusHistory(
  db: D1Database,
  projectId: string,
  previousStatus: MainStatus | null,
  nextStatus: MainStatus,
  note: string | null,
  actor: string
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO project_status_history (id, project_id, previous_status, next_status, note, actor, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
    )
    .bind(createId('sth'), projectId, previousStatus, nextStatus, note, actor, formatNow())
    .run();
}

export async function recalculateProjectState(
  db: D1Database,
  projectId: string,
  changedCriticalFields: string[],
  actor: string
): Promise<void> {
  const project = await getProjectRow(db, projectId);
  if (!project) {
    return;
  }

  const fields = await listProjectFieldsMap(db, projectId);
  const enriched = await enrichFieldsForInference(db, fields);
  const signedDocumentFamilies = await listSignedDocumentFamilies(db, projectId);

  const evaluation = evaluateProjectState({
    fields: enriched,
    signedDocumentFamilies,
    changedCriticalFields,
    currentStatus: project.main_status
  });

  let nextStatus = project.main_status;
  if (evaluation.forcedStatus && project.main_status !== 'Finalizado') {
    nextStatus = evaluation.forcedStatus;
  }

  if (evaluation.requiresDocumentRevision) {
    await db
      .prepare(
        `UPDATE project_document_versions
         SET is_revision_required = 1
         WHERE project_id = ?1 AND file_type = 'assinado'`
      )
      .bind(projectId)
      .run();
  }

  await db
    .prepare(
      `UPDATE projects
       SET main_status = ?1,
           main_pending_alert = ?2,
           is_base_complete = ?3,
           updated_at = ?4
       WHERE id = ?5`
    )
    .bind(nextStatus, evaluation.mainPendingAlert, Number(evaluation.isBaseComplete), formatNow(), projectId)
    .run();

  if (nextStatus !== project.main_status) {
    await appendStatusHistory(
      db,
      projectId,
      project.main_status,
      nextStatus,
      'Status ajustado automaticamente pela engine de revisão de documentos.',
      actor
    );
    await appendProjectNote(
      db,
      projectId,
      `Status alterado automaticamente para ${nextStatus} por revisão de dado-base.`,
      'system',
      actor
    );
  }

  await upsertInferenceStatus(
    db,
    projectId,
    evaluation.inferred,
    evaluation.requiresDocumentRevision,
    evaluation.requiresDocumentRevision
      ? `Alteração em dado-base após assinatura: ${changedCriticalFields.join(', ')}`
      : null
  );

  const steps = await listStepDefinitions(db);
  const fieldDefinitions = await listFieldDefinitions(db);
  await upsertStepProgress(db, projectId, steps, fieldDefinitions, fields);
}

export async function createProject(
  db: D1Database,
  payload: { name?: string; organizationId?: string; fields?: Record<string, JsonValue> },
  actor: string
): Promise<ProjectDetail> {
  const projectId = createId('prj');
  const now = formatNow();
  const organizationId = payload.organizationId ?? DEFAULT_ORG_ID;

  await db
    .prepare(
      `INSERT OR IGNORE INTO organizations (id, name, created_at, updated_at)
       VALUES (?1, 'Organização Padrão', ?2, ?2)`
    )
    .bind(organizationId, now)
    .run();

  const name = payload.name?.trim() || `Projeto Solar ${todayIsoDate()}`;

  await db
    .prepare(
      `INSERT INTO projects (id, organization_id, name, main_status, main_pending_alert, is_base_complete, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 0, ?6, ?6)`
    )
    .bind(projectId, organizationId, name, DEFAULT_MAIN_STATUS, 'Projeto criado com dados parciais.', now)
    .run();

  await appendStatusHistory(db, projectId, null, DEFAULT_MAIN_STATUS, 'Criação inicial do projeto.', actor);

  for (const checklist of CHECKLIST_ITEMS) {
    await db
      .prepare(
        `INSERT INTO project_checklist_items (id, project_id, item_key, label, status, note, updated_at)
         VALUES (?1, ?2, ?3, ?4, 'pending', NULL, ?5)`
      )
      .bind(createId('chk'), projectId, checklist.key, checklist.label, now)
      .run();
  }

  const generationType = await db
    .prepare(`SELECT id FROM generation_types WHERE active = 1 ORDER BY created_at ASC LIMIT 1`)
    .first<{ id: string }>();
  const technicalResponsible = await db
    .prepare(`SELECT id FROM technical_responsibles WHERE active = 1 ORDER BY created_at ASC LIMIT 1`)
    .first<{ id: string }>();
  const trtContractor = await db
    .prepare(`SELECT id FROM trt_contractors WHERE active = 1 ORDER BY created_at ASC LIMIT 1`)
    .first<{ id: string }>();

  const defaults: Record<string, JsonValue> = {
    generation_type_id: generationType?.id ?? null,
    technical_responsible_id: technicalResponsible?.id ?? null,
    trt_contratante_id: trtContractor?.id ?? null,
    trt_contratante_eh_titular: false,
    data_inicio_projeto: todayIsoDate(),
    data_previsao_conclusao: addMonths(new Date().toISOString(), 5).slice(0, 10)
  };

  const fields = { ...defaults, ...(payload.fields ?? {}) };

  for (const [fieldKey, value] of Object.entries(fields)) {
    await db
      .prepare(
        `INSERT INTO project_fields (id, project_id, field_key, field_value_json, updated_at, updated_by)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT(project_id, field_key) DO UPDATE SET
           field_value_json = excluded.field_value_json,
           updated_at = excluded.updated_at,
           updated_by = excluded.updated_by`
      )
      .bind(createId('fld'), projectId, fieldKey, JSON.stringify(value), now, actor)
      .run();
  }

  await recalculateProjectState(db, projectId, [], actor);
  await appendProjectNote(db, projectId, 'Projeto criado. Campos podem ser preenchidos gradualmente.', 'system', actor);

  return getProjectDetail(db, projectId);
}

export async function listProjects(db: D1Database, organizationId = DEFAULT_ORG_ID): Promise<ProjectListItem[]> {
  const result = await db
    .prepare(
      `SELECT p.id,
              p.name,
              p.main_status,
              p.main_pending_alert,
              p.is_base_complete,
              p.is_submitted,
              p.created_at,
              p.updated_at,
              (SELECT COUNT(*) FROM project_step_progress s WHERE s.project_id = p.id AND s.is_complete = 1) AS checklist_done_count,
              (SELECT COUNT(*) FROM project_step_progress s WHERE s.project_id = p.id) AS checklist_total_count
       FROM projects p
       WHERE p.organization_id = ?1
       ORDER BY p.updated_at DESC`
    )
    .bind(organizationId)
    .all<
      ProjectRow & {
        checklist_done_count: number;
        checklist_total_count: number;
      }
    >();

  return (result.results ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    mainStatus: ensureStatus(row.main_status),
    mainPendingAlert: row.main_pending_alert,
    isBaseComplete: Boolean(row.is_base_complete),
    isSubmitted: Boolean(row.is_submitted),
    checklistDoneCount: Number(row.checklist_done_count),
    checklistTotalCount: Number(row.checklist_total_count),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));
}

export async function getProjectDetail(db: D1Database, projectId: string): Promise<ProjectDetail> {
  const project = await getProjectRow(db, projectId);
  if (!project) {
    throw new Error('PROJECT_NOT_FOUND');
  }

  const checklist = await listProjectChecklist(db, projectId);
  const notes = await listProjectNotes(db, projectId);

  return {
    project: {
      id: project.id,
      name: project.name,
      organizationId: project.organization_id,
      mainStatus: ensureStatus(project.main_status),
      mainPendingAlert: project.main_pending_alert,
      isBaseComplete: Boolean(project.is_base_complete),
      isSubmitted: Boolean(project.is_submitted),
      submittedAt: project.submitted_at,
      createdAt: project.created_at,
      updatedAt: project.updated_at
    },
    checklist,
    notes
  };
}

export async function getWizardData(db: D1Database, projectId: string): Promise<{
  steps: WizardStepView[];
  review: {
    requiredCategories: string[];
    providedCategories: string[];
    missingCategories: string[];
  };
  updatedAt: string;
}> {
  const project = await getProjectRow(db, projectId);
  if (!project) {
    throw new Error('PROJECT_NOT_FOUND');
  }

  const steps = await listStepDefinitions(db);
  const fieldDefinitions = await listFieldDefinitions(db);
  const fields = await listProjectFieldsMap(db, projectId);
  const progressResult = await db
    .prepare(
      `SELECT step_key, missing_count, is_complete, last_saved_at
       FROM project_step_progress
       WHERE project_id = ?1`
    )
    .bind(projectId)
    .all<StepProgressRow>();

  const progressMap = new Map((progressResult.results ?? []).map((row) => [row.step_key, row]));

  const stepViews: WizardStepView[] = steps.map((step) => {
    const stepFields = fieldDefinitions
      .filter((field) => field.step_key === step.key)
      .sort((a, b) => a.order_index - b.order_index)
      .map((field) => ({
        key: field.field_key,
        label: field.label,
        type: field.field_type,
        placeholder: field.placeholder,
        helperText: field.helper_text,
        catalogType: field.catalog_type,
        rules: parseJsonValue<Record<string, unknown>>(field.rules_json, {}),
        isCritical: Boolean(field.is_critical),
        value:
          fields[field.field_key] ??
          (field.default_value_json !== null ? parseJsonValue<JsonValue>(field.default_value_json, null) : null)
      }));

    const progress = progressMap.get(step.key);

    const missingCount =
      progress?.missing_count ?? stepFields.filter((field) => shouldCountAsMissing(field.key, fields)).length;

    return {
      key: step.key,
      title: step.title,
      orderIndex: step.order_index,
      missingCount,
      isComplete: progress ? Boolean(progress.is_complete) : missingCount === 0,
      fields: stepFields
    };
  });

  const providedCategories = await listAttachmentCategories(db, projectId);
  const missingCategories = REQUIRED_REVIEW_ATTACHMENT_CATEGORIES.filter((key) => !providedCategories.includes(key));

  return {
    steps: stepViews,
    review: {
      requiredCategories: [...REQUIRED_REVIEW_ATTACHMENT_CATEGORIES],
      providedCategories,
      missingCategories
    },
    updatedAt: project.updated_at
  };
}

export async function patchProjectFields(
  db: D1Database,
  payload: {
    projectId: string;
    stepKey: WizardStepKey;
    fields: Record<string, JsonValue>;
  },
  actor: string
): Promise<void> {
  const project = await getProjectRow(db, payload.projectId);
  if (!project) {
    throw new Error('PROJECT_NOT_FOUND');
  }

  const previousFields = await listProjectFieldsMap(db, payload.projectId);
  const now = formatNow();
  const changedCriticalFields: string[] = [];

  for (const [fieldKey, value] of Object.entries(payload.fields)) {
    const previousValue = previousFields[fieldKey];
    const previousSerialized = JSON.stringify(previousValue ?? null);
    const nextSerialized = JSON.stringify(value ?? null);

    await db
      .prepare(
        `INSERT INTO project_fields (id, project_id, field_key, field_value_json, updated_at, updated_by)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT(project_id, field_key) DO UPDATE SET
           field_value_json = excluded.field_value_json,
           updated_at = excluded.updated_at,
           updated_by = excluded.updated_by`
      )
      .bind(createId('fld'), payload.projectId, fieldKey, nextSerialized, now, actor)
      .run();

    const fieldDefinition = WIZARD_FIELDS.find((item) => item.key === fieldKey);
    if (fieldDefinition?.isCritical && previousSerialized !== nextSerialized) {
      changedCriticalFields.push(fieldKey);
    }
  }

  await db.prepare(`UPDATE projects SET updated_at = ?1 WHERE id = ?2`).bind(now, payload.projectId).run();

  await recalculateProjectState(db, payload.projectId, changedCriticalFields, actor);
}

async function resolveOrCreateContractorFromTitular(
  db: D1Database,
  projectId: string,
  actor: string
): Promise<string | null> {
  const fields = await listProjectFieldsMap(db, projectId);
  const titularNome = typeof fields.titular_nome === 'string' ? fields.titular_nome.trim() : '';
  if (!titularNome) {
    return null;
  }

  const existing = await db
    .prepare(`SELECT id FROM trt_contractors WHERE LOWER(name) = LOWER(?1) LIMIT 1`)
    .bind(titularNome)
    .first<{ id: string }>();

  if (existing?.id) {
    await db
      .prepare(
        `INSERT INTO project_fields (id, project_id, field_key, field_value_json, updated_at, updated_by)
         VALUES (?1, ?2, 'trt_contratante_id', ?3, ?4, ?5)
         ON CONFLICT(project_id, field_key) DO UPDATE SET
           field_value_json = excluded.field_value_json,
           updated_at = excluded.updated_at,
           updated_by = excluded.updated_by`
      )
      .bind(createId('fld'), projectId, JSON.stringify(existing.id), formatNow(), actor)
      .run();

    return existing.id;
  }

  const contractorId = createId('tc');
  const now = formatNow();

  await db
    .prepare(
      `INSERT INTO trt_contractors (id, name, document_number, active, created_at, updated_at)
       VALUES (?1, ?2, NULL, 1, ?3, ?3)`
    )
    .bind(contractorId, titularNome, now)
    .run();

  await db
    .prepare(
      `INSERT INTO project_fields (id, project_id, field_key, field_value_json, updated_at, updated_by)
       VALUES (?1, ?2, 'trt_contratante_id', ?3, ?4, ?5)
       ON CONFLICT(project_id, field_key) DO UPDATE SET
         field_value_json = excluded.field_value_json,
         updated_at = excluded.updated_at,
         updated_by = excluded.updated_by`
    )
    .bind(createId('fld'), projectId, JSON.stringify(contractorId), now, actor)
    .run();

  return contractorId;
}

export async function submitProjectToOperations(
  db: D1Database,
  payload: { projectId: string; note?: string },
  actor: string
): Promise<void> {
  const project = await getProjectRow(db, payload.projectId);
  if (!project) {
    throw new Error('PROJECT_NOT_FOUND');
  }

  if (project.main_status === 'Finalizado') {
    throw new Error('FINALIZADO_LOCKED');
  }

  const fields = await listProjectFieldsMap(db, payload.projectId);
  if (fields.trt_contratante_eh_titular === true) {
    await resolveOrCreateContractorFromTitular(db, payload.projectId, actor);
  }

  await recalculateProjectState(db, payload.projectId, [], actor);

  const now = formatNow();
  const nextStatus: MainStatus = 'Em Triagem';

  await db
    .prepare(
      `UPDATE projects
       SET main_status = ?1,
           is_submitted = 1,
           submitted_at = ?2,
           updated_at = ?2
       WHERE id = ?3`
    )
    .bind(nextStatus, now, payload.projectId)
    .run();

  await appendStatusHistory(
    db,
    payload.projectId,
    ensureStatus(project.main_status),
    nextStatus,
    payload.note ?? 'Projeto enviado para triagem operacional.',
    actor
  );

  await appendProjectNote(
    db,
    payload.projectId,
    payload.note?.trim()
      ? `Projeto enviado para operação. Observação: ${payload.note}`
      : 'Projeto enviado para operação e fila do backoffice.',
    'system',
    actor
  );
}

export async function updateProjectMainStatus(
  db: D1Database,
  payload: { projectId: string; nextStatus: MainStatus; note?: string },
  actor: string
): Promise<void> {
  const project = await getProjectRow(db, payload.projectId);
  if (!project) {
    throw new Error('PROJECT_NOT_FOUND');
  }

  const currentStatus = ensureStatus(project.main_status);

  if (currentStatus === 'Finalizado' && payload.nextStatus !== 'Finalizado') {
    throw new Error('FINALIZADO_LOCKED');
  }

  if (payload.nextStatus === currentStatus) {
    return;
  }

  const now = formatNow();

  await db
    .prepare(`UPDATE projects SET main_status = ?1, updated_at = ?2 WHERE id = ?3`)
    .bind(payload.nextStatus, now, payload.projectId)
    .run();

  await appendStatusHistory(db, payload.projectId, currentStatus, payload.nextStatus, payload.note ?? null, actor);

  const statusNote = payload.note?.trim()
    ? `Status alterado de ${currentStatus} para ${payload.nextStatus}. Observação: ${payload.note}`
    : `Status alterado de ${currentStatus} para ${payload.nextStatus}.`;

  await appendProjectNote(db, payload.projectId, statusNote, 'status_change', actor);
}

export async function addProjectNote(
  db: D1Database,
  payload: { projectId: string; note: string; noteType?: 'general' | 'status_change' | 'system' },
  actor: string
): Promise<void> {
  const project = await getProjectRow(db, payload.projectId);
  if (!project) {
    throw new Error('PROJECT_NOT_FOUND');
  }

  await appendProjectNote(db, payload.projectId, payload.note, payload.noteType ?? 'general', actor);
}

export async function listProjectNotes(
  db: D1Database,
  projectId: string
): Promise<Array<{ id: string; note: string; noteType: 'general' | 'status_change' | 'system'; createdAt: string; createdBy: string }>> {
  const result = await db
    .prepare(
      `SELECT id, note, note_type, created_at, created_by
       FROM project_notes_timeline
       WHERE project_id = ?1
       ORDER BY created_at DESC`
    )
    .bind(projectId)
    .all<NoteRow>();

  return (result.results ?? []).map((row) => ({
    id: row.id,
    note: row.note,
    noteType: row.note_type,
    createdAt: row.created_at,
    createdBy: row.created_by
  }));
}

export async function listProjectChecklist(
  db: D1Database,
  projectId: string
): Promise<Array<{ itemKey: ChecklistItemKey; label: string; status: 'pending' | 'done' | 'blocked'; note: string | null; updatedAt: string }>> {
  const result = await db
    .prepare(
      `SELECT item_key, label, status, note, updated_at
       FROM project_checklist_items
       WHERE project_id = ?1
       ORDER BY rowid ASC`
    )
    .bind(projectId)
    .all<ChecklistRow>();

  const allowedKeys = new Set(CHECKLIST_ITEMS.map((item) => item.key));
  const labelsByKey = new Map(CHECKLIST_ITEMS.map((item) => [item.key, item.label]));

  return (result.results ?? [])
    .filter((row) => allowedKeys.has(row.item_key))
    .map((row) => ({
      itemKey: row.item_key,
      label: labelsByKey.get(row.item_key) ?? row.label,
      status: row.status,
      note: row.note,
      updatedAt: row.updated_at
    }));
}

export async function updateChecklistItem(
  db: D1Database,
  payload: {
    projectId: string;
    itemKey: ChecklistItemKey;
    status: 'pending' | 'done' | 'blocked';
    note?: string;
  },
  actor: string
): Promise<void> {
  const project = await getProjectRow(db, payload.projectId);
  if (!project) {
    throw new Error('PROJECT_NOT_FOUND');
  }

  await db
    .prepare(
      `UPDATE project_checklist_items
       SET status = ?1,
           note = ?2,
           updated_at = ?3
       WHERE project_id = ?4 AND item_key = ?5`
    )
    .bind(payload.status, payload.note ?? null, formatNow(), payload.projectId, payload.itemKey)
    .run();

  await appendProjectNote(
    db,
    payload.projectId,
    `Checklist atualizado (${payload.itemKey}): ${payload.status}${payload.note ? ` - ${payload.note}` : ''}`,
    'system',
    actor
  );
}

export async function listProjectStatusHistory(
  db: D1Database,
  projectId: string
): Promise<
  Array<{
    id: string;
    previousStatus: string | null;
    nextStatus: string;
    note: string | null;
    createdAt: string;
    actor: string;
  }>
> {
  const result = await db
    .prepare(
      `SELECT id, previous_status, next_status, note, created_at, actor
       FROM project_status_history
       WHERE project_id = ?1
       ORDER BY created_at DESC`
    )
    .bind(projectId)
    .all<{
      id: string;
      previous_status: string | null;
      next_status: string;
      note: string | null;
      created_at: string;
      actor: string;
    }>();

  return (result.results ?? []).map((row) => ({
    id: row.id,
    previousStatus: row.previous_status,
    nextStatus: row.next_status,
    note: row.note,
    createdAt: row.created_at,
    actor: row.actor
  }));
}
