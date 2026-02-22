import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';

import { insertAuditEvent } from '../lib/audit';
import {
  createEquipmentDatasheet,
  createSolarInverter,
  createSolarModule,
  type EquipmentDocumentKind,
  getEquipmentDatasheetForView,
  listEquipmentDatasheets,
  listSolarInverters,
  listSolarModules,
  updateSolarInverter,
  updateSolarModule
} from '../services/equipment-catalog-service';
import type { AppVariables, EnvBindings } from '../types';
import {
  createSolarInverterSchema,
  createSolarModuleSchema,
  updateSolarInverterSchema,
  updateSolarModuleSchema
} from '../validation/schemas';

type EquipmentType = 'module' | 'inverter';

function resolveActor(c: { get: (name: 'actor') => string }): string {
  return c.get('actor') || 'usuario-interno';
}

function asEquipmentType(pathType: string): EquipmentType | null {
  if (pathType === 'modules') return 'module';
  if (pathType === 'inverters') return 'inverter';
  return null;
}

function asDocumentKind(value: string | null): EquipmentDocumentKind | null {
  if (value === 'datasheet') return 'datasheet';
  if (value === 'inmetro') return 'inmetro';
  return null;
}

function serviceErrorResponse(error: unknown): { status: number; body: { error: string } } {
  if (error instanceof Error) {
    if (error.message === 'EQUIPMENT_NOT_FOUND') {
      return { status: 404, body: { error: 'Equipamento não encontrado.' } };
    }

    if (error.message === 'DATASHEET_NOT_FOUND') {
      return { status: 404, body: { error: 'Datasheet não encontrado.' } };
    }

    if (error.message.includes('Formato de arquivo') || error.message.includes('limite')) {
      return { status: 400, body: { error: error.message } };
    }

    if (error.message.includes('Payload')) {
      return { status: 400, body: { error: error.message } };
    }
  }

  return { status: 500, body: { error: 'Erro interno inesperado.' } };
}

export const equipmentCatalogsRoutes = new Hono<{ Bindings: EnvBindings; Variables: AppVariables }>();

equipmentCatalogsRoutes.get('/equipment/modules', async (c) => {
  const items = await listSolarModules(c.env.DB);
  return c.json({ items });
});

equipmentCatalogsRoutes.post('/equipment/modules', zValidator('json', createSolarModuleSchema), async (c) => {
  const actor = resolveActor(c);
  const payload = c.req.valid('json');
  const created = await createSolarModule(c.env.DB, payload);

  await insertAuditEvent(c, {
    organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
    eventType: 'equipment.module.created',
    actor,
    payload: {
      id: created.id,
      model: payload.model,
      brand: payload.brand
    }
  });

  return c.json({ ok: true, id: created.id }, 201 as any);
});

equipmentCatalogsRoutes.patch('/equipment/modules/:id', zValidator('json', updateSolarModuleSchema), async (c) => {
  const actor = resolveActor(c);
  const payload = c.req.valid('json');
  await updateSolarModule(c.env.DB, c.req.param('id'), payload);

  await insertAuditEvent(c, {
    organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
    eventType: 'equipment.module.updated',
    actor,
    payload: { id: c.req.param('id') }
  });

  return c.json({ ok: true });
});

equipmentCatalogsRoutes.get('/equipment/inverters', async (c) => {
  const items = await listSolarInverters(c.env.DB);
  return c.json({ items });
});

equipmentCatalogsRoutes.post('/equipment/inverters', zValidator('json', createSolarInverterSchema), async (c) => {
  const actor = resolveActor(c);
  const payload = c.req.valid('json');
  const created = await createSolarInverter(c.env.DB, payload);

  await insertAuditEvent(c, {
    organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
    eventType: 'equipment.inverter.created',
    actor,
    payload: {
      id: created.id,
      model: payload.model,
      brand: payload.brand
    }
  });

  return c.json({ ok: true, id: created.id }, 201 as any);
});

equipmentCatalogsRoutes.patch('/equipment/inverters/:id', zValidator('json', updateSolarInverterSchema), async (c) => {
  const actor = resolveActor(c);
  const payload = c.req.valid('json');
  await updateSolarInverter(c.env.DB, c.req.param('id'), payload);

  await insertAuditEvent(c, {
    organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
    eventType: 'equipment.inverter.updated',
    actor,
    payload: { id: c.req.param('id') }
  });

  return c.json({ ok: true });
});

equipmentCatalogsRoutes.get('/equipment/:type/:id/datasheets', async (c) => {
  const type = asEquipmentType(c.req.param('type'));
  if (!type) {
    return c.json({ error: 'Tipo de equipamento inválido.' }, 400 as any);
  }

  try {
    const items = await listEquipmentDatasheets(c.env.DB, type, c.req.param('id'));
    return c.json({ items });
  } catch (error) {
    const response = serviceErrorResponse(error);
    return c.json(response.body, response.status as any);
  }
});

equipmentCatalogsRoutes.post('/equipment/:type/:id/datasheets', async (c) => {
  const type = asEquipmentType(c.req.param('type'));
  if (!type) {
    return c.json({ error: 'Tipo de equipamento inválido.' }, 400 as any);
  }

  const actor = resolveActor(c);

  try {
    const formData = await c.req.formData();
    const file = formData.get('file');
    const documentKindRaw = formData.get('documentKind');
    if (!file || typeof file === 'string') {
      return c.json({ error: 'Arquivo não enviado.' }, 400 as any);
    }
    const documentKind = asDocumentKind(typeof documentKindRaw === 'string' ? documentKindRaw : 'datasheet');
    if (!documentKind) {
      return c.json({ error: 'Tipo de documento inválido. Use datasheet ou inmetro.' }, 400 as any);
    }

    const created = await createEquipmentDatasheet(c.env.DB, c.env.R2, {
      type,
      equipmentId: c.req.param('id'),
      kind: documentKind,
      file,
      actor,
      maxUploadSizeMb: Number(c.env.MAX_UPLOAD_SIZE_MB ?? '25')
    });

    await insertAuditEvent(c, {
      organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
      eventType: 'equipment.datasheet.uploaded',
      actor,
      payload: {
        equipmentType: type,
        equipmentId: c.req.param('id'),
        documentKind,
        datasheetId: created.id,
        fileName: file.name
      }
    });

    return c.json({ ok: true, id: created.id }, 201 as any);
  } catch (error) {
    const response = serviceErrorResponse(error);
    return c.json(response.body, response.status as any);
  }
});

equipmentCatalogsRoutes.get('/equipment/:type/:id/datasheets/:datasheetId/view', async (c) => {
  const type = asEquipmentType(c.req.param('type'));
  if (!type) {
    return c.json({ error: 'Tipo de equipamento inválido.' }, 400 as any);
  }

  try {
    const result = await getEquipmentDatasheetForView(c.env.DB, c.env.R2, {
      type,
      equipmentId: c.req.param('id'),
      datasheetId: c.req.param('datasheetId')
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
    return c.json(response.body, response.status as any);
  }
});
