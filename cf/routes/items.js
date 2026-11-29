/**
 * Items module — copy-paste template for every new module.
 *
 * To add a new module:
 *  1. Copy this file to cf/routes/<module>.js
 *  2. Replace "item"/"items"/"itm" with your entity name and prefix
 *  3. Update the schema in validate() calls
 *  4. Register routes in cf/router.js
 *  5. Add indexes in create_indexes.js
 */

import { jsonResp, errResp, cachedJson } from '../helpers/response.js';
import { requireAuth, requireRole } from '../helpers/auth.js';
import { getDb } from '../helpers/db.js';
import { itemId } from '../helpers/id.js';
import { validate } from '../helpers/validate.js';
import { parsePagination, parseSearch, buildSearchFilter, listResponse } from './core/query.js';

// ── Public routes ──────────────────────────────────────────────────────────────

// GET /web/items
export async function handleListItems(request, env, { mongo }) {
  const url = new URL(request.url);
  const { page, limit, skip } = parsePagination(url);
  const search = parseSearch(url);

  const db = getDb(mongo, env);
  const filter = { status: 'active', ...buildSearchFilter(search, ['name', 'description']) };

  const [data, total] = await Promise.all([
    db
      .collection('items')
      .find(filter, { projection: { _id: 0 } })
      .sort({ sort_order: 1, created_at: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),
    db.collection('items').countDocuments(filter),
  ]);

  return cachedJson(listResponse(data, { total, page, limit }), { maxAge: 60, swr: 300 });
}

// GET /web/items/:slug
export async function handleGetItem(request, env, { mongo, params }) {
  const db = getDb(mongo, env);
  const item = await db
    .collection('items')
    .findOne({ slug: params.slug, status: 'active' }, { projection: { _id: 0 } });

  if (!item) return errResp('Item not found', 404, 'NOT_FOUND');

  return cachedJson({ success: true, data: item }, { maxAge: 300, swr: 600 });
}

// ── Admin routes (all require auth + admin role) ───────────────────────────────

// POST /web/admin/items
export async function handleCreateItem(request, env, { mongo }) {
  const { payload, err } = await requireAuth(request, env);
  if (err) return err;
  const roleErr = requireRole(payload, 'admin');
  if (roleErr) return roleErr;

  const body = await request.json().catch(() => ({}));
  const errors = validate(body, {
    name: { required: true, type: 'string' },
    slug: { required: true, type: 'slug' },
    description: { type: 'string' },
    status: { enum: ['active', 'draft', 'archived'] },
    sort_order: { type: 'number', min: 0 },
  });
  if (errors) {
    const msg = Object.entries(errors).map(([k, v]) => `${k}: ${v}`).join('; ');
    return errResp(msg, 400, 'VALIDATION_ERROR');
  }

  const db = getDb(mongo, env);
  const existing = await db.collection('items').findOne({ slug: body.slug });
  if (existing) return errResp('Slug already exists', 409, 'CONFLICT');

  const now = new Date().toISOString();
  const item = {
    item_id: itemId(),
    slug: body.slug,
    name: body.name,
    description: body.description ?? '',
    image_key: body.image_key ?? null,
    status: body.status ?? 'draft',
    sort_order: body.sort_order ?? 0,
    created_at: now,
    updated_at: now,
  };

  await db.collection('items').insertOne(item);

  const { _id: _ignored, ...safe } = item;
  return jsonResp({ success: true, data: safe }, 201);
}

// PATCH /web/admin/items/:slug
export async function handleUpdateItem(request, env, { mongo, params }) {
  const { payload, err } = await requireAuth(request, env);
  if (err) return err;
  const roleErr = requireRole(payload, 'admin');
  if (roleErr) return roleErr;

  const body = await request.json().catch(() => ({}));
  const errors = validate(body, {
    name: { type: 'string' },
    slug: { type: 'slug' },
    description: { type: 'string' },
    status: { enum: ['active', 'draft', 'archived'] },
    sort_order: { type: 'number', min: 0 },
  });
  if (errors) {
    const msg = Object.entries(errors).map(([k, v]) => `${k}: ${v}`).join('; ');
    return errResp(msg, 400, 'VALIDATION_ERROR');
  }

  const db = getDb(mongo, env);
  const existing = await db.collection('items').findOne({ slug: params.slug });
  if (!existing) return errResp('Item not found', 404, 'NOT_FOUND');

  if (body.slug && body.slug !== params.slug) {
    const conflict = await db.collection('items').findOne({ slug: body.slug });
    if (conflict) return errResp('Slug already exists', 409, 'CONFLICT');
  }

  const allowed = ['name', 'slug', 'description', 'image_key', 'status', 'sort_order'];
  const updates = { updated_at: new Date().toISOString() };
  for (const key of allowed) {
    if (body[key] !== undefined) updates[key] = body[key];
  }

  await db.collection('items').updateOne({ slug: params.slug }, { $set: updates });

  const updated = await db
    .collection('items')
    .findOne({ slug: updates.slug ?? params.slug }, { projection: { _id: 0 } });

  return jsonResp({ success: true, data: updated });
}

// DELETE /web/admin/items/:slug
export async function handleDeleteItem(request, env, { mongo, params }) {
  const { payload, err } = await requireAuth(request, env);
  if (err) return err;
  const roleErr = requireRole(payload, 'admin');
  if (roleErr) return roleErr;

  const db = getDb(mongo, env);
  const result = await db.collection('items').deleteOne({ slug: params.slug });

  if (result.deletedCount === 0) return errResp('Item not found', 404, 'NOT_FOUND');

  return jsonResp({ success: true });
}
