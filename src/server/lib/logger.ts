import type { Context } from 'hono';

export type LogLevel = 'info' | 'warn' | 'error';

export function log(c: Context, level: LogLevel, event: string, payload: Record<string, unknown> = {}): void {
  const base = {
    timestamp: new Date().toISOString(),
    level,
    event,
    path: c.req.path,
    method: c.req.method,
    requestId: c.req.header('cf-ray') ?? 'local'
  };

  const message = JSON.stringify({ ...base, ...payload });

  if (level === 'error') {
    console.error(message);
    return;
  }

  if (level === 'warn') {
    console.warn(message);
    return;
  }

  console.log(message);
}
