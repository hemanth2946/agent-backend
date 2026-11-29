import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { Router } from '../cf/router-core.js';

const OK = () => new Response('ok', { status: 200 });

describe('Router', () => {
  test('matches exact path', async () => {
    const r = new Router();
    r.get('/health', OK);
    const res = await r.handle(new Request('http://localhost/health'), {}, {});
    assert.strictEqual(res.status, 200);
  });

  test('extracts single path param', async () => {
    const r = new Router();
    r.get('/items/:slug', (req, _env, { params }) => new Response(params.slug));
    const res = await r.handle(new Request('http://localhost/items/my-slug'), {}, {});
    assert.strictEqual(await res.text(), 'my-slug');
  });

  test('extracts multiple path params', async () => {
    const r = new Router();
    r.get('/a/:x/b/:y', (_req, _env, { params }) =>
      new Response(JSON.stringify(params))
    );
    const res = await r.handle(new Request('http://localhost/a/foo/b/bar'), {}, {});
    const body = JSON.parse(await res.text());
    assert.strictEqual(body.x, 'foo');
    assert.strictEqual(body.y, 'bar');
  });

  test('returns 404 for unmatched path', async () => {
    const r = new Router();
    r.get('/health', OK);
    const res = await r.handle(new Request('http://localhost/not-found'), {}, {});
    assert.strictEqual(res.status, 404);
    const body = JSON.parse(await res.text());
    assert.strictEqual(body.code, 'NOT_FOUND');
  });

  test('returns 405 for wrong method on known path', async () => {
    const r = new Router();
    r.get('/items', OK);
    const res = await r.handle(
      new Request('http://localhost/items', { method: 'DELETE' }),
      {},
      {}
    );
    assert.strictEqual(res.status, 405);
  });

  test('passes env and ctx to handler', async () => {
    const r = new Router();
    r.get('/test', (_req, env, ctx) => new Response(JSON.stringify({ env, extra: ctx.extra })));
    const res = await r.handle(new Request('http://localhost/test'), { mode: 'test' }, { extra: 42 });
    const body = JSON.parse(await res.text());
    assert.strictEqual(body.env.mode, 'test');
    assert.strictEqual(body.extra, 42);
  });
});
