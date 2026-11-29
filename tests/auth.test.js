import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

// jose and auth.js need Web Crypto — available in Node 18+
const { requireAuth, requireRole } = await import('../cf/helpers/auth.js');

const ENV = { JWT_SECRET: 'this-is-a-test-secret-long-enough-for-hs256-32b' };

describe('requireAuth', () => {
  test('returns UNAUTHENTICATED with no Authorization header', async () => {
    const req = new Request('http://localhost/');
    const { payload, err } = await requireAuth(req, ENV);
    assert.strictEqual(payload, null);
    assert.ok(err instanceof Response);
    const body = await err.json();
    assert.strictEqual(body.code, 'UNAUTHENTICATED');
    assert.strictEqual(err.status, 401);
  });

  test('returns UNAUTHENTICATED when header is not Bearer', async () => {
    const req = new Request('http://localhost/', { headers: { Authorization: 'Basic abc' } });
    const { payload, err } = await requireAuth(req, ENV);
    assert.strictEqual(payload, null);
    assert.ok(err);
  });

  test('returns UNAUTHENTICATED with a malformed token', async () => {
    const req = new Request('http://localhost/', {
      headers: { Authorization: 'Bearer not.a.real.token' },
    });
    const { payload, err } = await requireAuth(req, ENV);
    assert.strictEqual(payload, null);
    const body = await err.json();
    assert.strictEqual(body.code, 'UNAUTHENTICATED');
  });
});

describe('requireRole', () => {
  test('returns null when role meets minimum', () => {
    const result = requireRole({ role: 'admin' }, 'admin');
    assert.strictEqual(result, null);
  });

  test('returns null when role exceeds minimum', () => {
    const result = requireRole({ role: 'admin' }, 'editor');
    assert.strictEqual(result, null);
  });

  test('returns errResp(403) when role is below minimum', async () => {
    const result = requireRole({ role: 'viewer' }, 'admin');
    assert.ok(result instanceof Response);
    assert.strictEqual(result.status, 403);
    const body = await result.json();
    assert.strictEqual(body.code, 'FORBIDDEN');
  });

  test('returns errResp(403) when payload has no role', async () => {
    const result = requireRole({}, 'editor');
    assert.ok(result instanceof Response);
    assert.strictEqual(result.status, 403);
  });
});
