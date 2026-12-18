import { router } from './router.js';
import { getMongoClient } from './helpers/db.js';

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') ?? '';
    const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((o) => o.trim()).filter(Boolean);
    const corsAllowed = allowed.includes(origin);

    const corsHeaders = corsAllowed
      ? {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Request-Id',
          'Access-Control-Max-Age': '86400',
          Vary: 'Origin',
        }
      : {};

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    try {
      const mongo = await getMongoClient(env);
      const response = await router.handle(request, env, { mongo });

      const headers = new Headers(response.headers);
      for (const [k, v] of Object.entries(corsHeaders)) headers.set(k, v);

      return new Response(response.body, { status: response.status, headers });
    } catch (err) {
      if (env.SENTRY_DSN) {
        ctx.waitUntil(_reportToSentry(err, request, env));
      }

      const body = JSON.stringify({ success: false, error: 'Internal server error', code: 'SERVER_ERROR' });
      return new Response(body, {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }
  },
};

async function _reportToSentry(err, request, env) {
  // Minimal envelope-based Sentry capture — replace with an SDK if you need breadcrumbs / tracing.
  try {
    const dsn = new URL(env.SENTRY_DSN);
    const projectId = dsn.pathname.replace('/', '');
    const key = dsn.username;

    await fetch(`https://sentry.io/api/${projectId}/envelope/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-sentry-envelope',
        'X-Sentry-Auth': `Sentry sentry_version=7, sentry_key=${key}`,
      },
      body: [
        JSON.stringify({ event_id: crypto.randomUUID().replace(/-/g, ''), sent_at: new Date().toISOString() }),
        JSON.stringify({ type: 'event', length: 0 }),
        JSON.stringify({
          level: 'error',
          message: err?.message ?? String(err),
          request: { url: request.url, method: request.method },
        }),
      ].join('\n'),
    });
  } catch {}
}
