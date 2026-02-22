import { createId } from '../lib/ids';
import { validateAttachmentExtension } from '../lib/file-validation';

type EquipmentType = 'module' | 'inverter';
export type EquipmentDocumentKind = 'datasheet' | 'inmetro';

type DatasheetRow = {
  id: string;
  equipment_type: EquipmentType;
  equipment_id: string;
  doc_kind: EquipmentDocumentKind;
  original_name: string;
  r2_key: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export type EquipmentDatasheetViewPayload = {
  fileName: string;
  mimeType: string;
  body: ReadableStream | ArrayBuffer;
};

type ModuleRow = {
  id: string;
  model: string;
  brand: string;
  power_wp: number;
  width_m: number;
  height_m: number;
  active: number;
  created_at: string;
  updated_at: string;
};

type InverterRow = {
  id: string;
  model: string;
  brand: string;
  nominal_kw: number;
  peak_a: number | null;
  mppt_config: string | null;
  active: number;
  created_at: string;
  updated_at: string;
};

export type EquipmentDatasheet = {
  id: string;
  equipmentType: EquipmentType;
  equipmentId: string;
  documentKind: EquipmentDocumentKind;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
};

export type GlobalSolarModule = {
  id: string;
  model: string;
  brand: string;
  powerWp: number;
  widthM: number;
  heightM: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  datasheets: EquipmentDatasheet[];
};

export type GlobalSolarInverter = {
  id: string;
  model: string;
  brand: string;
  nominalKw: number;
  peakA: number | null;
  mpptConfig: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  datasheets: EquipmentDatasheet[];
};

function nowIso(): string {
  return new Date().toISOString();
}

async function assertEquipmentExists(db: D1Database, type: EquipmentType, equipmentId: string): Promise<void> {
  const table = type === 'module' ? 'solar_modules' : 'solar_inverters';
  const row = await db.prepare(`SELECT id FROM ${table} WHERE id = ?1`).bind(equipmentId).first<{ id: string }>();
  if (!row) {
    throw new Error('EQUIPMENT_NOT_FOUND');
  }
}

async function listDatasheetsMap(
  db: D1Database,
  type: EquipmentType
): Promise<Map<string, EquipmentDatasheet[]>> {
  const result = await db
    .prepare(
      `SELECT id, equipment_type, equipment_id, doc_kind, original_name, r2_key, mime_type, size_bytes, created_at
       FROM equipment_datasheets
       WHERE equipment_type = ?1 AND deleted_at IS NULL
       ORDER BY created_at DESC`
    )
    .bind(type)
    .all<DatasheetRow>();

  const map = new Map<string, EquipmentDatasheet[]>();
  for (const row of result.results ?? []) {
    const existing = map.get(row.equipment_id) ?? [];
    existing.push({
      id: row.id,
      equipmentType: row.equipment_type,
      equipmentId: row.equipment_id,
      documentKind: row.doc_kind,
      originalName: row.original_name,
      mimeType: row.mime_type || 'application/octet-stream',
      sizeBytes: Number(row.size_bytes),
      createdAt: row.created_at
    });
    map.set(row.equipment_id, existing);
  }

  return map;
}

export async function listSolarModules(db: D1Database): Promise<GlobalSolarModule[]> {
  const [moduleResult, datasheetsMap] = await Promise.all([
    db
      .prepare(
        `SELECT id, model, brand, power_wp, width_m, height_m, active, created_at, updated_at
         FROM solar_modules
         ORDER BY brand ASC, model ASC`
      )
      .all<ModuleRow>(),
    listDatasheetsMap(db, 'module')
  ]);

  return (moduleResult.results ?? []).map((row) => ({
    id: row.id,
    model: row.model,
    brand: row.brand,
    powerWp: Number(row.power_wp),
    widthM: Number(row.width_m),
    heightM: Number(row.height_m),
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    datasheets: datasheetsMap.get(row.id) ?? []
  }));
}

export async function listSolarInverters(db: D1Database): Promise<GlobalSolarInverter[]> {
  const [inverterResult, datasheetsMap] = await Promise.all([
    db
      .prepare(
        `SELECT id, model, brand, nominal_kw, peak_a, mppt_config, active, created_at, updated_at
         FROM solar_inverters
         ORDER BY brand ASC, model ASC`
      )
      .all<InverterRow>(),
    listDatasheetsMap(db, 'inverter')
  ]);

  return (inverterResult.results ?? []).map((row) => ({
    id: row.id,
    model: row.model,
    brand: row.brand,
    nominalKw: Number(row.nominal_kw),
    peakA: row.peak_a === null ? null : Number(row.peak_a),
    mpptConfig: row.mppt_config ?? '',
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    datasheets: datasheetsMap.get(row.id) ?? []
  }));
}

export async function createSolarModule(
  db: D1Database,
  payload: { model: string; brand: string; powerWp: number; widthM: number; heightM: number }
): Promise<{ id: string }> {
  const id = createId('sm');
  const now = nowIso();
  await db
    .prepare(
      `INSERT INTO solar_modules
       (id, model, brand, power_wp, width_m, height_m, active, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7, ?7)`
    )
    .bind(id, payload.model, payload.brand, payload.powerWp, payload.widthM, payload.heightM, now)
    .run();

  return { id };
}

export async function updateSolarModule(
  db: D1Database,
  id: string,
  payload: {
    model?: string;
    brand?: string;
    powerWp?: number;
    widthM?: number;
    heightM?: number;
    active?: boolean;
  }
): Promise<void> {
  await db
    .prepare(
      `UPDATE solar_modules
       SET model = COALESCE(?1, model),
           brand = COALESCE(?2, brand),
           power_wp = COALESCE(?3, power_wp),
           width_m = COALESCE(?4, width_m),
           height_m = COALESCE(?5, height_m),
           active = COALESCE(?6, active),
           updated_at = ?7
       WHERE id = ?8`
    )
    .bind(
      payload.model ?? null,
      payload.brand ?? null,
      payload.powerWp ?? null,
      payload.widthM ?? null,
      payload.heightM ?? null,
      payload.active === undefined ? null : Number(payload.active),
      nowIso(),
      id
    )
    .run();
}

export async function createSolarInverter(
  db: D1Database,
  payload: { model: string; brand: string; nominalKw: number; peakA?: number; mpptConfig?: string }
): Promise<{ id: string }> {
  const id = createId('si');
  const now = nowIso();
  await db
    .prepare(
      `INSERT INTO solar_inverters
       (id, model, brand, nominal_kw, peak_a, mppt_config, active, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7, ?7)`
    )
    .bind(id, payload.model, payload.brand, payload.nominalKw, payload.peakA ?? null, payload.mpptConfig ?? null, now)
    .run();

  return { id };
}

export async function updateSolarInverter(
  db: D1Database,
  id: string,
  payload: {
    model?: string;
    brand?: string;
    nominalKw?: number;
    peakA?: number;
    mpptConfig?: string;
    active?: boolean;
  }
): Promise<void> {
  await db
    .prepare(
      `UPDATE solar_inverters
       SET model = COALESCE(?1, model),
           brand = COALESCE(?2, brand),
           nominal_kw = COALESCE(?3, nominal_kw),
           peak_a = COALESCE(?4, peak_a),
           mppt_config = COALESCE(?5, mppt_config),
           active = COALESCE(?6, active),
           updated_at = ?7
       WHERE id = ?8`
    )
    .bind(
      payload.model ?? null,
      payload.brand ?? null,
      payload.nominalKw ?? null,
      payload.peakA ?? null,
      payload.mpptConfig ?? null,
      payload.active === undefined ? null : Number(payload.active),
      nowIso(),
      id
    )
    .run();
}

export async function listEquipmentDatasheets(
  db: D1Database,
  type: EquipmentType,
  equipmentId: string
): Promise<EquipmentDatasheet[]> {
  await assertEquipmentExists(db, type, equipmentId);
  const result = await db
    .prepare(
      `SELECT id, equipment_type, equipment_id, doc_kind, original_name, r2_key, mime_type, size_bytes, created_at
       FROM equipment_datasheets
       WHERE equipment_type = ?1 AND equipment_id = ?2 AND deleted_at IS NULL
       ORDER BY created_at DESC`
    )
    .bind(type, equipmentId)
    .all<DatasheetRow>();

  return (result.results ?? []).map((row) => ({
    id: row.id,
    equipmentType: row.equipment_type,
    equipmentId: row.equipment_id,
    documentKind: row.doc_kind,
    originalName: row.original_name,
    mimeType: row.mime_type,
    sizeBytes: Number(row.size_bytes),
    createdAt: row.created_at
  }));
}

export async function createEquipmentDatasheet(
  db: D1Database,
  r2: R2Bucket,
  payload: {
    type: EquipmentType;
    equipmentId: string;
    kind: EquipmentDocumentKind;
    file: File;
    actor: string;
    maxUploadSizeMb?: number;
  }
): Promise<{ id: string }> {
  await assertEquipmentExists(db, payload.type, payload.equipmentId);

  const extensionValidation = validateAttachmentExtension(payload.file.name);
  if (!extensionValidation.ok) {
    throw new Error(extensionValidation.message);
  }

  const sizeLimitMb = Number(payload.maxUploadSizeMb ?? 25);
  const sizeLimit = sizeLimitMb * 1024 * 1024;
  if (payload.file.size > sizeLimit) {
    throw new Error(`Arquivo excede o limite de ${sizeLimitMb} MB.`);
  }

  const id = createId('eds');
  const now = nowIso();
  const safeName = payload.file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const r2Key = `equipment/${payload.type}/${payload.equipmentId}/${id}_${safeName}`;

  await r2.put(r2Key, await payload.file.arrayBuffer(), {
    httpMetadata: {
      contentType: payload.file.type || 'application/octet-stream'
    }
  });

  await db
    .prepare(
      `INSERT INTO equipment_datasheets
       (id, equipment_type, equipment_id, doc_kind, original_name, r2_key, mime_type, size_bytes, created_at, created_by)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
    )
    .bind(
      id,
      payload.type,
      payload.equipmentId,
      payload.kind,
      payload.file.name,
      r2Key,
      payload.file.type || 'application/octet-stream',
      payload.file.size,
      now,
      payload.actor
    )
    .run();

  return { id };
}

export async function getEquipmentDatasheetForView(
  db: D1Database,
  r2: R2Bucket,
  payload: { type: EquipmentType; equipmentId: string; datasheetId: string }
): Promise<EquipmentDatasheetViewPayload> {
  await assertEquipmentExists(db, payload.type, payload.equipmentId);

  const row = await db
    .prepare(
      `SELECT original_name, mime_type, r2_key
       FROM equipment_datasheets
       WHERE id = ?1 AND equipment_type = ?2 AND equipment_id = ?3 AND deleted_at IS NULL`
    )
    .bind(payload.datasheetId, payload.type, payload.equipmentId)
    .first<{ original_name: string; mime_type: string; r2_key: string }>();

  if (!row) {
    throw new Error('DATASHEET_NOT_FOUND');
  }

  const object = await r2.get(row.r2_key);
  if (!object) {
    throw new Error('DATASHEET_NOT_FOUND');
  }

  return {
    fileName: row.original_name,
    mimeType: row.mime_type || 'application/octet-stream',
    body: object.body ?? (await object.arrayBuffer())
  };
}
