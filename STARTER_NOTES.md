# Starter notes — things to rename or fill in for every new project

This file is a checklist for the first engineer bootstrapping a new product on top of this starter.
Delete it once the project is set up.

---

## Placeholders to rename

| File | Placeholder | Replace with |
|---|---|---|
| `package.json` | `starter-backend` (name) | `yourapp-backend` |
| `package.json` | `repository.url` placeholder | your actual repo URL |
| `wrangler.toml` | `starter-api` (top-level `name`) | `yourapp-api` |
| `wrangler.toml` | `starter-api-test` | `yourapp-api-test` |
| `wrangler.toml` | `starter-api-prod` | `yourapp-api-prod` |
| `wrangler.toml` | custom domain comment | uncomment and set `api.yourapp.com` |
| `.dev.vars.example` | every placeholder value | real credentials |
| `cf/helpers/email.js` | `Starter App` (from name) | your product name |
| `cf/helpers/email.js` | `noreply@example.com` | your sending address |
| `README.md` | `Starter Backend` heading | your project name |
| `README.md` | `[link placeholder]` (related repo) | link to your frontend repo |

---

## Where future features plug in

### Auth (login / signup / OTP / OAuth)
- Create `cf/routes/auth.js` with `handleLogin`, `handleSignup`, etc.
- Register the routes with `router.post('/web/auth/login', handleLogin)` etc. in `cf/router.js`
- Look for `// TODO(auth)` comments — `cf/helpers/auth.js` and `cf/router.js`
- Token revocation → add a KV namespace binding in `wrangler.toml` and check on every `requireAuth` call

### Email
- `cf/helpers/email.js` is wired up. Call `sendEmail({ to, subject, html }, env)` from any route handler.
- For queued / retried email, replace the direct Mailtrap call with a Cloudflare Queue or D1 job table.

### Background queues / scheduled jobs
- Add a `[triggers.crons]` entry in `wrangler.toml` and export a `scheduled(event, env, ctx)` handler from `cf/index.js`
- Or add a Cloudflare Queue binding and export a `queue(batch, env, ctx)` handler

### Organizations / workspaces / multi-tenancy
- Add an `org_id` field to every document
- Thread `org_id` through `requireAuth` → route handlers → DB queries
- Add a `org_id` index to every collection

### Plans / billing
- Add a `plan` claim to the JWT (issued at login)
- Check it alongside `requireRole` in gated route handlers

### R2 public CDN
- Set `R2_PUBLIC_URL` to your R2 public bucket URL or a custom domain in front of it
- `getPublicUrl(key, env)` in `cf/helpers/storage.js` builds the full URL

---

## First-deploy checklist

- [ ] Rename all wrangler.toml placeholders
- [ ] `wrangler secret put` every secret for both envs
- [ ] Run `npm run indexes` against each database
- [ ] Add `CF_API_TOKEN` to GitHub Actions secrets
- [ ] Uncomment and fill in the custom domain route in `wrangler.toml` (optional)
- [ ] Delete this file
