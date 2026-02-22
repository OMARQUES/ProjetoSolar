import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';

import { insertAuditEvent } from '../lib/audit';
import { createCatalogItem, isCatalogType, listCatalogItems, updateCatalogItem } from '../services/catalog-service';
import type { AppVariables, EnvBindings } from '../types';
import { createCatalogItemSchema, updateCatalogItemSchema } from '../validation/schemas';
import type { CatalogType } from '../../shared/constants';

function resolveActor(c: { get: (name: 'actor') => string }): string {
  return c.get('actor') || 'usuario-interno';
}

export const catalogsRoutes = new Hono<{ Bindings: EnvBindings; Variables: AppVariables }>();

catalogsRoutes.get('/catalogs/:type', async (c) => {
  const type = c.req.param('type');
  if (!isCatalogType(type)) {
    return c.json({ error: 'Catálogo inválido.' }, 400 as any);
  }

  const items = await listCatalogItems(c.env.DB, type);
  return c.json({ items });
});

catalogsRoutes.post('/catalogs/:type', zValidator('json', createCatalogItemSchema), async (c) => {
  const type = c.req.param('type');
  if (!isCatalogType(type)) {
    return c.json({ error: 'Catálogo inválido.' }, 400 as any);
  }

  const actor = resolveActor(c);
  const payload = c.req.valid('json') as {
    name: string;
    cpf?: string;
    city?: string;
    fullAddress?: string;
    professionalTitle?: string;
    phone?: string;
    email?: string;
    documentNumber?: string;
  };

  await createCatalogItem(c.env.DB, type as CatalogType, payload);

  await insertAuditEvent(c, {
    organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
    eventType: 'catalog.item.created',
    actor,
    payload: {
      type,
      name: payload.name
    }
  });

  return c.json({ ok: true }, 201 as any);
});

catalogsRoutes.patch('/catalogs/:type/:id', zValidator('json', updateCatalogItemSchema), async (c) => {
  const type = c.req.param('type');
  if (!isCatalogType(type)) {
    return c.json({ error: 'Catálogo inválido.' }, 400 as any);
  }

  const actor = resolveActor(c);
  const payload = c.req.valid('json') as {
    name?: string;
    active?: boolean;
    cpf?: string;
    city?: string;
    fullAddress?: string;
    professionalTitle?: string;
    phone?: string;
    email?: string;
    documentNumber?: string;
  };

  await updateCatalogItem(c.env.DB, type as CatalogType, c.req.param('id'), payload);

  await insertAuditEvent(c, {
    organizationId: c.env.DEFAULT_ORG_ID ?? 'org_default',
    eventType: 'catalog.item.updated',
    actor,
    payload: {
      type,
      id: c.req.param('id')
    }
  });

  return c.json({ ok: true });
});
