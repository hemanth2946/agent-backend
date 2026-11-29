# Contributing

## Branching

| Branch | Purpose |
|---|---|
| `main` | Always deployable. Protected — no direct pushes. |
| `feat/<slug>` | New features |
| `fix/<slug>` | Bug fixes |
| `chore/<slug>` | Tooling, deps, config |
| `docs/<slug>` | Documentation only |

Branch from `main`, open a pull request back to `main`.

## Conventional commits

Format: `<type>(<scope>): <short description>`

```
feat(items): add sort_order field to list response
fix(auth): return 401 when Authorization header is missing
chore(deps): upgrade wrangler to 3.100
docs(readme): add KV setup steps
```

Types: `feat` · `fix` · `chore` · `docs` · `refactor` · `test` · `perf`

Scope is optional but encouraged (module name, helper name, or `ci`).

## Running checks before opening a PR

```bash
npm run lint    # must pass with zero errors
npm test        # all tests must pass
npm run format  # run Prettier, then commit any changes
```

The CI workflow runs these automatically, but catching failures locally saves a round trip.

## Pull request checklist

See `.github/pull_request_template.md` — it is pre-filled when you open a PR on GitHub.
