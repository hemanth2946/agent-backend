# Agency Backend

A product-agnostic Cloudflare Workers API starter kit: MongoDB as the database, R2 for file
storage, KV for caching/token storage, `jose` for JWT verification, Mailtrap for transactional
email, and Sentry for error reporting. The auth layer ships as guard helpers only — login and
signup are `TODO(auth)` stubs ready for your implementation.

**Status:** Starter kit, auth not included yet.

---

## Tech stack

| Technology | Purpose |
|---|---|
| [Cloudflare Workers](https://workers.cloudflare.com/) | Edge runtime — zero cold starts |
| [MongoDB](https://www.mongodb.com/atlas) (native driver) | Primary database via Atlas |
| [R2](https://developers.cloudflare.com/r2/) + [aws4fetch](https://github.com/mhart/aws4fetch) | Object storage for uploads |
| [KV](https://developers.cloudflare.com/kv/) | Fast global key-value (session tokens, rate limiting) |
| [jose](https://github.com/panva/jose) | JWT creation and HS256 verification |
| [Mailtrap](https://mailtrap.io/) | Transactional email (easy swap for Resend/Postmark) |
| [Sentry](https://sentry.io/) | Error reporting (optional — disabled when `SENTRY_DSN` is blank) |
| [wrangler](https://developers.cloudflare.com/workers/wrangler/) | CLI for local dev and deploy |

---

## Prerequisites

- **Node.js ≥ 20** (`node --version`)
- **wrangler** — `npm install -g wrangler`, then `wrangler login`
- **MongoDB Atlas** cluster (free tier works) — grab the connection string
- **Cloudflare account** with an R2 bucket created

### Quick start

```bash
# 1. Clone
git clone https://github.com/your-org/your-repo.git
cd your-repo

# 2. Install dependencies
npm install

# 3. Configure local secrets
cp .dev.vars.example .dev.vars
#   Open .dev.vars and fill in MONGO_URI, MONGO_DATABASE, JWT_SECRET,
#   CF_ACCOUNT_ID, R2_BUCKET_NAME, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
#   R2_PUBLIC_URL, ALLOWED_ORIGINS, FRONTEND_URL, and MAILTRAP_* values.

# 4. Create MongoDB indexes
npm run indexes

# 5. (Optional) Seed sample items
npm run seed

# 6. Start the local dev server
npm run dev
#   Worker is now running at http://localhost:8787

# 7. Confirm it's alive
curl http://localhost:8787/health
# → {"success":true,"status":"ok","db":"connected","env":"development"}
```

---

## Environment variables and secrets

All variables are set in `.dev.vars` for local development. For deployed environments use
`wrangler secret put <KEY> --env <test|prod>`.

| Variable | Required | Example | Purpose |
|---|---|---|---|
| `MONGO_URI` | ✓ | `mongodb+srv://…` | MongoDB Atlas connection string |
| `MONGO_DATABASE` | ✓ | `starter` | Database name |
| `JWT_SECRET` | ✓ | *(64-char hex)* | HS256 signing secret — generate: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `CF_ACCOUNT_ID` | ✓ | `abc123…` | Cloudflare account ID (for R2 HTTP API) |
| `R2_BUCKET_NAME` | ✓ | `starter-media` | R2 bucket name |
| `R2_ACCESS_KEY_ID` | ✓ | `…` | R2 API token access key |
| `R2_SECRET_ACCESS_KEY` | ✓ | `…` | R2 API token secret |
| `R2_PUBLIC_URL` | ✓ | `https://pub-xxxx.r2.dev` | Public base URL for served R2 assets |
| `ALLOWED_ORIGINS` | ✓ | `http://localhost:3000` | Comma-separated CORS origins |
| `FRONTEND_URL` | ✓ | `http://localhost:3000` | Used in email link templates |
| `MAILTRAP_API_TOKEN` | — | `…` | Mailtrap send API token |
| `MAILTRAP_FROM_EMAIL` | — | `agency@example.com` | From address for transactional email |
| `MAILTRAP_FROM_NAME` | — | `[AGENCY NAME]` | Display name for email from field |
| `SENTRY_DSN` | — | `https://…@sentry.io/…` | Sentry DSN; leave blank to disable |
| `ENVIRONMENT` | auto | `development` | Set by wrangler per environment |

**Setting secrets for test and prod:**

```bash
# Set a secret in the test environment
wrangler secret put MONGO_URI --env test

# Set a secret in production
wrangler secret put MONGO_URI --env prod
```

Repeat for every required variable. KV namespace IDs go in `wrangler.toml` (see the commented
stanzas in that file), not as secrets.

---

## Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `npm run dev` | Start wrangler dev server on `:8787` |
| `deploy:test` | `npm run deploy:test` | Deploy to the `test` worker environment |
| `deploy:prod` | `npm run deploy:prod` | Deploy to the `prod` worker environment |
| `lint` | `npm run lint` | Run ESLint |
| `format` | `npm run format` | Run Prettier (writes in place) |
| `test` | `npm test` | Run the full test suite with `node:test` |
| `seed` | `npm run seed` | Insert 3 sample items into MongoDB |
| `indexes` | `npm run indexes` | Create (or update) MongoDB indexes |

---

## Folder structure

```
backend/
├── cf/
│   ├── index.js              # Worker entry: CORS, Sentry, mongo bootstrap
│   ├── router.js             # Route registration (edit this to add routes)
│   ├── router-core.js        # Lightweight regex router (no deps)
│   ├── helpers/
│   │   ├── auth.js           # requireAuth() + requireRole() — JWT / jose
│   │   ├── crypto.js         # hashValue(), generateOtp(), generateToken()
│   │   ├── db.js             # MongoDB client singleton + getDb()
│   │   ├── email.js          # sendEmail() via Mailtrap
│   │   ├── id.js             # Prefixed ID generators (itm_, …)
│   │   ├── index.js          # Re-exports all helpers
│   │   ├── response.js       # jsonResp(), errResp(), cachedJson()
│   │   ├── storage.js        # generateSignedUrl(), getPublicUrl() — R2 / aws4fetch
│   │   └── validate.js       # Tiny field validator
│   └── routes/
│       ├── core/
│       │   └── query.js      # parsePagination(), parseSearch(), listResponse()
│       ├── health.js         # GET /health
│       ├── items.js          # Items module — template for new modules
│       └── uploads.js        # POST /web/admin/uploads/sign
├── requests/
│   ├── health.http           # VS Code REST Client examples
│   └── items.http
├── scripts/
│   └── seed-items.js         # Seed sample items
├── tests/
│   ├── auth.test.js          # requireAuth / requireRole unit tests
│   ├── items.test.js         # Items route tests with stubbed mongo
│   ├── router.test.js        # Router matching and 404/405 tests
│   └── validate.test.js      # validate() unit tests
├── .dev.vars.example         # Copy → .dev.vars for local dev (never commit .dev.vars)
├── .github/
│   ├── pull_request_template.md
│   └── workflows/
│       └── ci.yaml           # Lint → test → deploy:test → deploy:prod
├── create_indexes.js         # Create MongoDB indexes (run via npm run indexes)
├── eslint.config.js
├── package.json
└── wrangler.toml             # Worker config: environments, KV bindings, R2, routes
```

### Request lifecycle

```
Incoming request (Cloudflare edge)
  │
  ▼
cf/index.js — CORS preflight check
  │            Allowed-Origins header list
  │
  ▼
cf/index.js — getMongoClient(env)  →  MongoDB singleton scoped to isolate
  │
  ▼
router.handle(request, env, { mongo })   (cf/router-core.js)
  │
  ▼
Matched route handler   (cf/routes/*.js)
  │
  ├── [admin routes] requireAuth(request, env)  →  jwtVerify (jose)
  │                  requireRole(payload, 'admin')
  │
  ▼
Business logic + MongoDB query
  │
  ▼
jsonResp() / errResp() / cachedJson()   (cf/helpers/response.js)
  │
  ▼
cf/index.js — merge CORS headers onto response
  │
  ▼
Response to client
```

---

## API contract

Every response is JSON. The three shapes are:

**Single-resource success (200)**
```json
{
  "success": true,
  "data": { "item_id": "itm_abc123", "slug": "my-item", "name": "My Item" }
}
```

**List success (200)**
```json
{
  "success": true,
  "data": [{ "slug": "my-item", "name": "My Item", "status": "active" }],
  "total": 42,
  "page": 1,
  "limit": 20
}
```

**Error (4xx / 5xx)**
```json
{
  "success": false,
  "error": "Slug already exists",
  "code": "CONFLICT"
}
```

**Error codes**

| Code | HTTP status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Missing or invalid field |
| `UNAUTHENTICATED` | 401 | No token or invalid token |
| `TOKEN_EXPIRED` | 401 | Token signature valid but expired |
| `FORBIDDEN` | 403 | Token valid but role insufficient |
| `NOT_FOUND` | 404 | Resource does not exist |
| `CONFLICT` | 409 | Unique constraint violation (e.g. duplicate slug) |
| `RATE_LIMITED` | 429 | Too many requests |
| `SERVER_ERROR` | 500 | Unhandled exception |

**URL prefix conventions**

| Prefix | Audience |
|---|---|
| `/health` | Liveness check — no auth, no prefix |
| `/web/*` | Frontend-facing public routes |
| `/web/admin/*` | Frontend-facing admin routes (require auth + admin role) |
| `/webhook/*` | Third-party inbound webhooks |

---

## Endpoints

### Health

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | — | Returns `{ success: true, status: "ok", db: "connected" }` |

### Items module (example)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/web/items` | — | List active items. Query params: `page`, `limit`, `search` |
| `GET` | `/web/items/:slug` | — | Get one active item by slug |
| `POST` | `/web/admin/items` | admin | Create item. Body: `name` (req), `slug` (req), `description`, `status`, `sort_order` |
| `PATCH` | `/web/admin/items/:slug` | admin | Partial update — any writable field |
| `DELETE` | `/web/admin/items/:slug` | admin | Hard-delete item |

### Uploads

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/web/admin/uploads/sign` | admin | Returns a pre-signed R2 `PUT` URL. Body: `filename` (req), `size` (req, bytes, max 50 MB) |

---

## How to add a module

Use `cf/routes/items.js` as the reference template.

1. **Create the index** — add your collection's indexes to `create_indexes.js`, then run `npm run indexes`.
2. **Create the routes file** — copy `cf/routes/items.js` to `cf/routes/<entity>.js`. Replace every occurrence of `item`/`items`/`itm_` with your entity name and ID prefix (`ent_`, `usr_`, etc.).
3. **Register routes** — add `router.get(...)`, `router.post(...)`, etc. in `cf/router.js`.
4. **Write tests** — copy `tests/items.test.js` to `tests/<entity>.test.js`, update the stubs and assertions.
5. **Add `.http` examples** — create `requests/<entity>.http` for VS Code REST Client.

Example route registrations for a `products` module:

```js
// cf/router.js
router.get('/web/products', handleListProducts);
router.get('/web/products/:slug', handleGetProduct);
router.post('/web/admin/products', handleCreateProduct);
router.patch('/web/admin/products/:slug', handleUpdateProduct);
router.delete('/web/admin/products/:slug', handleDeleteProduct);
```

---

## Auth status

**What exists today:**

- `requireAuth(request, env)` — verifies a `Bearer` JWT using `jose` / HS256. Returns `{ payload, err }`.
- `requireRole(payload, minRole)` — checks `payload.role` against the hierarchy `viewer < editor < admin`. Returns a `403` response or `null`.
- All `/web/admin/*` route handlers call both guards before touching the database.
- Unauthenticated requests to admin routes always receive `401 UNAUTHENTICATED`.

**What is not yet built (TODO(auth)):**

- `cf/routes/auth.js` — login, signup, OTP, OAuth handlers
- Token issuance — no route yet mints a JWT
- Token revocation — a KV binding is commented out in `wrangler.toml`; wire it up and check on every `requireAuth` call

Look for `// TODO(auth)` comments in `cf/helpers/auth.js` and `cf/router.js` for the two
integration points.

---

## Testing

The test suite uses Node's built-in `node:test` runner with no external test framework.
MongoDB is stubbed with plain JS objects; no test database is required.

```bash
# Run all tests
npm test

# Run a single test file
node --test tests/auth.test.js
```

Test files:

| File | Covers |
|---|---|
| `tests/validate.test.js` | `validate()` field-rule combinations |
| `tests/router.test.js` | Route matching, params, 404 and 405 |
| `tests/auth.test.js` | `requireAuth` and `requireRole` with malformed/missing tokens |
| `tests/items.test.js` | List, create, delete handlers against stubbed mongo |

---

## Deployment

### Wrangler environments

`wrangler.toml` defines two named environments: `test` and `prod`. Workers are deployed as
separate named scripts so they never share state.

```bash
npm run deploy:test   # → agency-api-test  (rename in wrangler.toml)
npm run deploy:prod   # → agency-api-prod
```

### Secrets

Set each required secret for both environments before the first deploy:

```bash
for KEY in MONGO_URI MONGO_DATABASE JWT_SECRET CF_ACCOUNT_ID R2_BUCKET_NAME \
           R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_PUBLIC_URL \
           ALLOWED_ORIGINS FRONTEND_URL; do
  wrangler secret put $KEY --env test
  wrangler secret put $KEY --env prod
done
```

### R2 bucket setup

1. Create a bucket in the Cloudflare dashboard (or `wrangler r2 bucket create <name>`).
2. Enable "Public access" on the bucket if you want `R2_PUBLIC_URL` to work without signed URLs.
3. Set the bucket name in `.dev.vars` and as a secret for each environment.

### KV namespace setup

1. Create a KV namespace: `wrangler kv namespace create <NAME>`.
2. Copy the returned namespace ID into the commented `[[env.test.kv_namespaces]]` and
   `[[env.prod.kv_namespaces]]` stanzas in `wrangler.toml`, then uncomment them.

### CI workflow

`.github/workflows/ci.yaml` runs on every push and pull request to `main`:

1. **Lint & Test** — `npm run lint` and `npm test`
2. **Deploy → test** — `wrangler deploy --env test` (push to `main` only)
3. **Deploy → prod** — `wrangler deploy --env prod` (requires GitHub `production` environment approval)

Add `CF_API_TOKEN` as a repository secret in GitHub Actions settings.

---

## Conventions

**Naming**

- Files and folders: `kebab-case`
- JS identifiers: `camelCase` for functions/variables, `PascalCase` for classes
- Route handlers: `handle<Verb><Entity>` (e.g. `handleCreateItem`)
- Collections: lowercase plural (`items`, `users`, `products`)

**Timestamps**

All timestamps are stored as ISO 8601 strings (`new Date().toISOString()`), not `Date` objects
or Unix timestamps, so they survive JSON serialization without loss.

**IDs with prefixes**

Every document has a string ID with a short type prefix: `itm_`, `usr_`, `ord_`, etc.
Generated via `generateId(prefix)` in `cf/helpers/id.js`. The prefix makes IDs self-describing
in logs and foreign keys.

**Error handling**

- Throw inside a route handler → caught by `cf/index.js`, reported to Sentry, returned as `SERVER_ERROR 500`.
- Validation failure → call `errResp(msg, 400, 'VALIDATION_ERROR')` and `return` it immediately.
- Never swallow errors silently in route code.

**Commit style**

[Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`.

---

## Using this as a template

1. Create a new repo from this template (or copy the directory).
2. Open `STARTER_NOTES.md` and follow every checkbox.
3. Delete `STARTER_NOTES.md` once the project is properly named.

---

## Related repo

**starter-frontend** — [Agency frontend](https://github.com/hemanth2946/agent-frontend)

The frontend is built to consume this API. The API contract in this README is the source of
truth; both repos must stay in sync. If you change a route shape, update the contract here
first, then update the frontend.

---

## Roadmap

1. **Auth** — login / signup / OTP / OAuth routes in `cf/routes/auth.js`
2. **Project-specific modules** — replace `items` with your domain entities
3. **Token revocation via KV** — uncomment KV stanza in `wrangler.toml`, check on `requireAuth`
4. **Rate limiting** — Cloudflare Rate Limiting rules or a KV-based counter per IP/user
