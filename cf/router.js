import { Router } from './router-core.js';
import { handleHealth } from './routes/health.js';
import {
  handleListItems,
  handleGetItem,
  handleCreateItem,
  handleUpdateItem,
  handleDeleteItem,
} from './routes/items.js';
import { handleSignUpload } from './routes/uploads.js';

import { registerCollections } from './routes/collections.js';
import { handleSubmitLead } from './routes/leads.js';

export const router = new Router();

// ── Public ─────────────────────────────────────────────────────────────────────
router.get('/health', handleHealth);

router.get('/web/items', handleListItems);
router.get('/web/items/:slug', handleGetItem);

// ── Admin (all handlers verify auth internally) ────────────────────────────────
router.post('/web/admin/items', handleCreateItem);
router.patch('/web/admin/items/:slug', handleUpdateItem);
router.delete('/web/admin/items/:slug', handleDeleteItem);

router.post('/web/admin/uploads/sign', handleSignUpload);

// TODO(auth): Register login / signup / OTP routes here once cf/routes/auth.js exists.

registerCollections(router);
router.post('/web/leads', handleSubmitLead);
