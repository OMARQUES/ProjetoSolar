import { CATALOG_TYPES, type CatalogType } from '../../shared/constants';

import { createId } from '../lib/ids';

type CatalogRow = {
  id: string;
  name: string;
  active: number;
};

function resolveTable(type: CatalogType): 'generation_types' | 'technical_responsibles' | 'trt_contractors' {
  return type;
}

export function isCatalogType(type: string): type is CatalogType {
  return CATALOG_TYPES.includes(type as CatalogType);
}

export async function listCatalogItems(db: D1Database, type: CatalogType): Promise<CatalogRow[]> {
  const table = resolveTable(type);
  const result = await db.prepare(`SELECT id, name, active FROM ${table} WHERE active = 1 ORDER BY name ASC`).all<CatalogRow>();
  return result.results ?? [];
}

export async function createCatalogItem(
  db: D1Database,
  type: CatalogType,
  payload: {
    name: string;
    cpf?: string;
    city?: string;
    fullAddress?: string;
    professionalTitle?: string;
    phone?: string;
    email?: string;
    documentNumber?: string;
  }
): Promise<void> {
  const table = resolveTable(type);
  const id = createId(type.slice(0, 2));
  const now = new Date().toISOString();

  if (type === 'technical_responsibles') {
    await db
      .prepare(
        `INSERT INTO technical_responsibles
         (id, name, cpf, city, full_address, professional_title, phone, email, active, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 1, ?9, ?9)`
      )
      .bind(
        id,
        payload.name,
        payload.cpf ?? null,
        payload.city ?? null,
        payload.fullAddress ?? null,
        payload.professionalTitle ?? null,
        payload.phone ?? null,
        payload.email ?? null,
        now
      )
      .run();
    return;
  }

  if (type === 'trt_contractors') {
    await db
      .prepare(
        `INSERT INTO trt_contractors (id, name, document_number, active, created_at, updated_at)
         VALUES (?1, ?2, ?3, 1, ?4, ?4)`
      )
      .bind(id, payload.name, payload.documentNumber ?? null, now)
      .run();
    return;
  }

  await db
    .prepare(`INSERT INTO ${table} (id, name, active, created_at, updated_at) VALUES (?1, ?2, 1, ?3, ?3)`)
    .bind(id, payload.name, now)
    .run();
}

export async function updateCatalogItem(
  db: D1Database,
  type: CatalogType,
  id: string,
  payload: {
    name?: string;
    active?: boolean;
    cpf?: string;
    city?: string;
    fullAddress?: string;
    professionalTitle?: string;
    phone?: string;
    email?: string;
    documentNumber?: string;
  }
): Promise<void> {
  const now = new Date().toISOString();

  if (type === 'technical_responsibles') {
    await db
      .prepare(
        `UPDATE technical_responsibles
         SET name = COALESCE(?1, name),
             active = COALESCE(?2, active),
             cpf = COALESCE(?3, cpf),
             city = COALESCE(?4, city),
             full_address = COALESCE(?5, full_address),
             professional_title = COALESCE(?6, professional_title),
             phone = COALESCE(?7, phone),
             email = COALESCE(?8, email),
             updated_at = ?9
         WHERE id = ?10`
      )
      .bind(
        payload.name ?? null,
        payload.active === undefined ? null : Number(payload.active),
        payload.cpf ?? null,
        payload.city ?? null,
        payload.fullAddress ?? null,
        payload.professionalTitle ?? null,
        payload.phone ?? null,
        payload.email ?? null,
        now,
        id
      )
      .run();
    return;
  }

  if (type === 'trt_contractors') {
    await db
      .prepare(
        `UPDATE trt_contractors
         SET name = COALESCE(?1, name),
             active = COALESCE(?2, active),
             document_number = COALESCE(?3, document_number),
             updated_at = ?4
         WHERE id = ?5`
      )
      .bind(payload.name ?? null, payload.active === undefined ? null : Number(payload.active), payload.documentNumber ?? null, now, id)
      .run();
    return;
  }

  const table = resolveTable(type);
  await db
    .prepare(`UPDATE ${table} SET name = COALESCE(?1, name), active = COALESCE(?2, active), updated_at = ?3 WHERE id = ?4`)
    .bind(payload.name ?? null, payload.active === undefined ? null : Number(payload.active), now, id)
    .run();
}
