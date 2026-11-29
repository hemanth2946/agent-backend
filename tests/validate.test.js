import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../cf/helpers/validate.js';

describe('validate', () => {
  test('returns null when all fields pass', () => {
    const result = validate(
      { name: 'Test', slug: 'test-slug', email: 'a@b.com', status: 'active', count: 5 },
      {
        name: { required: true, type: 'string' },
        slug: { required: true, type: 'slug' },
        email: { type: 'email' },
        status: { enum: ['active', 'draft'] },
        count: { type: 'number', min: 1, max: 10 },
      }
    );
    assert.strictEqual(result, null);
  });

  test('catches missing required field', () => {
    const result = validate({}, { name: { required: true, type: 'string' } });
    assert.ok(result?.name, 'expected name error');
  });

  test('allows missing optional field', () => {
    const result = validate({}, { description: { type: 'string' } });
    assert.strictEqual(result, null);
  });

  test('catches invalid email', () => {
    const result = validate({ email: 'not-an-email' }, { email: { type: 'email' } });
    assert.ok(result?.email);
  });

  test('catches slug with uppercase letters', () => {
    const result = validate({ slug: 'Invalid-Slug' }, { slug: { type: 'slug' } });
    assert.ok(result?.slug);
  });

  test('accepts valid slug', () => {
    const result = validate({ slug: 'valid-slug-123' }, { slug: { type: 'slug' } });
    assert.strictEqual(result, null);
  });

  test('catches invalid enum value', () => {
    const result = validate({ status: 'unknown' }, { status: { enum: ['active', 'draft'] } });
    assert.ok(result?.status);
  });

  test('catches number below min', () => {
    const result = validate({ n: -1 }, { n: { type: 'number', min: 0 } });
    assert.ok(result?.n);
  });

  test('catches number above max', () => {
    const result = validate({ n: 200 }, { n: { type: 'number', max: 100 } });
    assert.ok(result?.n);
  });

  test('catches non-number for number type', () => {
    const result = validate({ n: 'abc' }, { n: { type: 'number' } });
    assert.ok(result?.n);
  });

  test('returns multiple errors', () => {
    const result = validate(
      { slug: 'Bad Slug', status: 'unknown' },
      { slug: { type: 'slug' }, status: { enum: ['active'] } }
    );
    assert.ok(result?.slug);
    assert.ok(result?.status);
  });
});
