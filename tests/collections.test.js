import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

const { parseCollectionBody, createRecord, registerCollections } = await import(
  '../cf/routes/collections.js'
);
const { Router } = await import('../cf/router-core.js');

const ENV = {
  JWT_SECRET: 'this-is-a-test-secret-long-enough-for-hs256-32b',
  MONGO_DATABASE: 'agency',
};

function makeDb(overrides = {}) {
  const defaults = {
    find: () => ({
      sort: () => ({ skip: () => ({ limit: () => ({ toArray: async () => [] }) }) }),
    }),
    findOne: async () => null,
    countDocuments: async () => 0,
    insertOne: async () => ({ insertedId: 'fake-id' }),
    findOneAndUpdate: async () => null,
    deleteOne: async () => ({ deletedCount: 1 }),
  };
  return { ...defaults, ...overrides };
}

function makeMongo(col) {
  return { db: () => ({ collection: () => col }) };
}

describe('parseCollectionBody — validation', () => {
  test('accepts a valid services payload', async () => {
    const req = new Request('http://localhost/web/admin/services', {
      method: 'POST',
      body: JSON.stringify({ title: 'Brand Strategy', icon: 'Compass', description: 'Find the one thing.', order: 1 }),
    });
    const { data, error } = await parseCollectionBody(req, 'services');
    assert.strictEqual(error, undefined);
    assert.strictEqual(data.title, 'Brand Strategy');
    assert.strictEqual(data.order, 1);
  });

  test('rejects an invalid slug on works', async () => {
    const req = new Request('http://localhost/web/admin/works', {
      method: 'POST',
      body: JSON.stringify({
        title: 'A', slug: 'Not A Slug', client: 'C', category: 'Cat',
        cover: '/images/a.jpg', results: ['r1'], featured: true, order: 1,
      }),
    });
    const { error } = await parseCollectionBody(req, 'works');
    assert.ok(error);
    assert.strictEqual(error.status, 400);
  });

  test('rejects an invalid email on leads', async () => {
    const req = new Request('http://localhost/web/leads', {
      method: 'POST',
      body: JSON.stringify({ name: 'A', email: 'not-an-email', service: 'Brand', message: 'Hi' }),
    });
    const { error } = await parseCollectionBody(req, 'leads');
    assert.ok(error);
  });

  test('allows an optional field to be omitted on partial update', async () => {
    const req = new Request('http://localhost/web/admin/clients/some-id', {
      method: 'PATCH',
      body: JSON.stringify({ order: 2 }),
    });
    const { data, error } = await parseCollectionBody(req, 'clients', true);
    assert.strictEqual(error, undefined);
    assert.deepStrictEqual(data, { order: 2 });
  });
});

describe('createRecord', () => {
  test('stamps leads with createdAt and a generated id', async () => {
    const req = new Request('http://localhost/web/leads', {
      method: 'POST',
      body: JSON.stringify({ name: 'A', email: 'a@example.com', service: 'Brand', message: 'Hi' }),
    });
    const col = makeDb();
    const { record, error } = await createRecord(req, 'leads', col);
    assert.strictEqual(error, undefined);
    assert.ok(record.id);
    assert.ok(record.createdAt);
  });
});

describe('GET /web/works — public list', () => {
  test('returns success: true with data array', async () => {
    const router = new Router();
    registerCollections(router);
    const col = makeDb({
      find: () => ({
        sort: () => ({
          skip: () => ({
            limit: () => ({ toArray: async () => [{ id: '1', title: 'A Clear Signal', slug: 'a-clear-signal' }] }),
          }),
        }),
      }),
      countDocuments: async () => 1,
    });
    const req = new Request('http://localhost/web/works');
    const res = await router.handle(req, ENV, { mongo: makeMongo(col) });
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.strictEqual(body.total, 1);
  });
});

describe('GET /web/works/:slug — public detail', () => {
  test('returns 404 when no matching work exists', async () => {
    const router = new Router();
    registerCollections(router);
    const col = makeDb({ findOne: async () => null });
    const req = new Request('http://localhost/web/works/missing');
    const res = await router.handle(req, ENV, { mongo: makeMongo(col) });
    assert.strictEqual(res.status, 404);
  });

  test('returns the matching work', async () => {
    const router = new Router();
    registerCollections(router);
    const col = makeDb({ findOne: async () => ({ id: '1', title: 'A Clear Signal', slug: 'a-clear-signal' }) });
    const req = new Request('http://localhost/web/works/a-clear-signal');
    const res = await router.handle(req, ENV, { mongo: makeMongo(col) });
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.slug, 'a-clear-signal');
  });
});

describe('/web/admin/* — requires auth', () => {
  test('GET /web/admin/works returns 401 without a token', async () => {
    const router = new Router();
    registerCollections(router);
    const col = makeDb();
    const req = new Request('http://localhost/web/admin/works');
    const res = await router.handle(req, ENV, { mongo: makeMongo(col) });
    assert.strictEqual(res.status, 401);
  });

  test('POST /web/admin/services returns 401 without a token', async () => {
    const router = new Router();
    registerCollections(router);
    const col = makeDb();
    const req = new Request('http://localhost/web/admin/services', {
      method: 'POST',
      body: JSON.stringify({ title: 'X', icon: 'X', description: 'X', order: 1 }),
    });
    const res = await router.handle(req, ENV, { mongo: makeMongo(col) });
    assert.strictEqual(res.status, 401);
  });

  test('DELETE /web/admin/team/:id returns 401 without a token', async () => {
    const router = new Router();
    registerCollections(router);
    const col = makeDb();
    const req = new Request('http://localhost/web/admin/team/some-id', { method: 'DELETE' });
    const res = await router.handle(req, ENV, { mongo: makeMongo(col) });
    assert.strictEqual(res.status, 401);
  });
});
