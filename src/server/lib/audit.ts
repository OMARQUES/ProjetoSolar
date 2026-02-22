import type { Context } from 'hono';

import { createId } from './ids';

export async function insertAuditEvent(
  c: Context,
  params: {
    organizationId: string;
    projectId?: string | null;
    eventType: string;
    actor: string;
    payload: unknown;
  }
): Promise<void> {
  const id = createId('audit');
  const createdAt = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO audit_events (id, organization_id, project_id, event_type, actor, payload_json, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
  )
    .bind(
      id,
      params.organizationId,
      params.projectId ?? null,
      params.eventType,
      params.actor,
      JSON.stringify(params.payload ?? {}),
      createdAt
    )
    .run();
}
