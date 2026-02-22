import { Hono } from 'hono';

import { log } from './lib/logger';
import { attachmentsRoutes } from './routes/attachments';
import { catalogsRoutes } from './routes/catalogs';
import { equipmentCatalogsRoutes } from './routes/equipment-catalogs';
import { projectsRoutes } from './routes/projects';
import type { AppVariables, EnvBindings } from './types';

export const app = new Hono<{ Bindings: EnvBindings; Variables: AppVariables }>();

app.use('/api/*', async (c, next) => {
  const actor = c.req.header('x-actor') || 'usuario-interno';
  c.set('actor', actor);
  await next();
});

app.onError((error, c) => {
  log(c, 'error', 'unhandled_error', { message: error.message, stack: error.stack });
  return c.json({ error: 'Erro interno inesperado.' }, 500);
});

app.get('/api/health', (c) => c.json({ ok: true, timestamp: new Date().toISOString() }));

app.route('/api', projectsRoutes);
app.route('/api', attachmentsRoutes);
app.route('/api', catalogsRoutes);
app.route('/api', equipmentCatalogsRoutes);

app.notFound((c) => {
  if (c.req.path.startsWith('/api')) {
    return c.json({ error: 'Rota não encontrada.' }, 404);
  }

  return c.text('Not found', 404);
});
