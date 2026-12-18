import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

const { handleSubmitLead } = await import('../cf/routes/leads.js');

function makeDb(overrides = {}) {
  const col = { insertOne: async () => ({ insertedId: 'fake-id' }), ...overrides };
  return { db: () => ({ collection: () => col }) };
}

describe('POST /web/leads', () => {
  test('creates a lead and returns its id', async () => {
    const req = new Request('http://localhost/web/leads', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Jamie Rivera',
        email: 'jamie@example.com',
        company: 'Acme',
        budget: '10k-25k',
        service: 'Brand Strategy',
        message: 'We need a new campaign.',
      }),
    });
    const res = await handleSubmitLead(req, {}, { mongo: makeDb() });
    assert.strictEqual(res.status, 201);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.data.id);
  });

  test('rejects a submission with an invalid email', async () => {
    const req = new Request('http://localhost/web/leads', {
      method: 'POST',
      body: JSON.stringify({ name: 'Jamie', email: 'not-an-email', service: 'Brand', message: 'Hi' }),
    });
    const res = await handleSubmitLead(req, {}, { mongo: makeDb() });
    assert.strictEqual(res.status, 400);
  });

  test('still succeeds when email alerting is not configured', async () => {
    const req = new Request('http://localhost/web/leads', {
      method: 'POST',
      body: JSON.stringify({ name: 'Jamie', email: 'jamie@example.com', service: 'Brand', message: 'Hi' }),
    });
    // No LEAD_ALERT_EMAIL / MAILTRAP_* — handler must not attempt to send email.
    const res = await handleSubmitLead(req, {}, { mongo: makeDb() });
    assert.strictEqual(res.status, 201);
  });

  test('does not fail the request when email alerting is configured but delivery fails', async (t) => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response('down', { status: 500 });
    t.after(() => { globalThis.fetch = originalFetch; });

    const req = new Request('http://localhost/web/leads', {
      method: 'POST',
      body: JSON.stringify({ name: 'Jamie', email: 'jamie@example.com', service: 'Brand', message: 'Hi' }),
    });
    const env = {
      LEAD_ALERT_EMAIL: 'alerts@example.com',
      MAILTRAP_API_TOKEN: 'test-token',
      MAILTRAP_FROM_EMAIL: 'agency@example.com',
    };
    const res = await handleSubmitLead(req, env, { mongo: makeDb() });
    assert.strictEqual(res.status, 201);
  });
});
