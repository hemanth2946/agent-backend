import { requireAuth, requireRole } from '../helpers/auth.js';
import { getDb } from '../helpers/db.js';
import { cachedJson, errResp, jsonResp } from '../helpers/response.js';
import { parsePagination, listResponse } from './core/query.js';

const text = (max, optional = false) => ({ max, optional, type: 'text' });
const media = (optional = false) => ({ optional, type: 'media' });
const order = { type: 'order' };
export const collections = {
  works: {
    title: text(120), slug: { type: 'slug' }, client: text(120), category: text(80),
    cover: media(), video: media(true), challenge: text(4000), idea: text(4000),
    results: { type: 'results' }, featured: { type: 'boolean' }, order,
  },
  services: { title: text(120), icon: text(80), description: text(2000), order },
  clients: { name: text(120), logo: media(), order },
  testimonials: { name: text(120), role: text(120), company: text(120), quote: text(2000), photo: media(true) },
  team: { name: text(120), role: text(120), photo: media(), order },
  leads: {
    name: text(120), email: { type: 'email' }, company: text(120, true),
    budget: text(80, true), service: text(120), message: text(4000),
  },
};

function isMedia(value) {
  if (typeof value !== 'string' || value.length > 2048) return false;
  if (/^\/(?![\/\\])[^\\\s]*$/.test(value)) return true;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

const validators = {
  text: (value, rule) => typeof value === 'string' && value.length > 0 && value.length <= rule.max,
  slug: (value) => typeof value === 'string' && value.length <= 120 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
  media: isMedia,
  email: (value) => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  order: (value) => Number.isSafeInteger(value) && value >= 0,
  boolean: (value) => typeof value === 'boolean',
  results: (value) => Array.isArray(value) && value.length <= 12 &&
    value.every((entry) => typeof entry === 'string' && entry.trim().length > 0 && entry.length <= 300),
};

export async function parseCollectionBody(request, name, partial = false) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: errResp('Expected a JSON object') };
  }

  const data = {};
  for (const [field, rule] of Object.entries(collections[name])) {
    const input = body[field];
    const value = typeof input === 'string' ? input.trim() : input;
    if (value === undefined && partial) continue;
    if (rule.optional && (value === undefined || value === '')) {
      data[field] = '';
      continue;
    }
    if (!validators[rule.type](value, rule)) return { error: errResp(`Invalid ${field}`) };
    data[field] = value;
  }
  if (partial && Object.keys(data).length === 0) return { error: errResp('Provide at least one field') };
  return { data };
}

export async function createRecord(request, name, collection) {
  const { data, error } = await parseCollectionBody(request, name);
  if (error) return { error };
  const record = { ...data, id: crypto.randomUUID() };
  if (name === 'leads') record.createdAt = new Date().toISOString();
  try {
    await collection.insertOne({ ...record });
  } catch (error) {
    if (error.code === 11000) return { error: errResp('Slug already exists', 409) };
    throw error;
  }
  return { record };
}

function list(name, isPublic) {
  return async (request, env, { mongo }) => {
    const url = new URL(request.url);
    const { page, limit, skip } = parsePagination(url);
    const filter = {};
    if (name === 'works' && url.searchParams.get('featured') === 'true') filter.featured = true;
    const collection = getDb(mongo, env).collection(name);
    const sort = name === 'leads' ? { createdAt: -1, id: 1 } :
      collections[name].order ? { order: 1, id: 1 } : { id: 1 };
    const [data, total] = await Promise.all([
      collection.find(filter, { projection: { _id: 0 } }).sort(sort).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
    ]);
    const response = listResponse(data, { total, page, limit });
    return isPublic ? cachedJson(response, { maxAge: 60, swr: 60 }) : jsonResp(response);
  };
}

function detail(name, field, isPublic) {
  return async (_request, env, { mongo, params }) => {
    const data = await getDb(mongo, env).collection(name)
      .findOne({ [field]: params[field] }, { projection: { _id: 0 } });
    if (!data) return errResp('Record not found', 404);
    const response = { success: true, data };
    return isPublic ? cachedJson(response, { maxAge: 60, swr: 60 }) : jsonResp(response);
  };
}

function admin(handler) {
  return async (request, env, context) => {
    const { payload, err } = await requireAuth(request, env);
    if (err) return err;
    return requireRole(payload, 'admin') ?? handler(request, env, context);
  };
}

export function registerCollections(router) {
  for (const name of Object.keys(collections)) {
    if (name !== 'leads') router.get(`/web/${name}`, list(name, true));
    const path = `/web/admin/${name}`;
    router.get(path, admin(list(name, false)));
    router.get(`${path}/:id`, admin(detail(name, 'id', false)));
    router.post(path, admin(async (request, env, { mongo }) => {
      const { record, error } = await createRecord(request, name, getDb(mongo, env).collection(name));
      return error ?? jsonResp({ success: true, data: record }, 201);
    }));
    router.patch(`${path}/:id`, admin(async (request, env, { mongo, params }) => {
      const { data, error } = await parseCollectionBody(request, name, true);
      if (error) return error;
      try {
        const updated = await getDb(mongo, env).collection(name).findOneAndUpdate(
          { id: params.id }, { $set: data }, { returnDocument: 'after', projection: { _id: 0 } },
        );
        return updated ? jsonResp({ success: true, data: updated }) : errResp('Record not found', 404);
      } catch (error) {
        if (error.code === 11000) return errResp('Slug already exists', 409);
        throw error;
      }
    }));
    router.delete(`${path}/:id`, admin(async (_request, env, { mongo, params }) => {
      const { deletedCount } = await getDb(mongo, env).collection(name).deleteOne({ id: params.id });
      return deletedCount ? jsonResp({ success: true }) : errResp('Record not found', 404);
    }));
  }
  router.get('/web/works/:slug', detail('works', 'slug', true));
}
