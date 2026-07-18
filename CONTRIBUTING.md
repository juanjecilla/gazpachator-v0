# Contributing to Gazpachator v0

## Branch + PR Workflow (Required)

Every change — feature, fix, doc, ci — goes through a feature branch and a PR. Direct commits to `main` are not allowed. Worktrees are recommended so `main` stays checked out:

```bash
# 1. Create worktree from latest main
git fetch origin
git worktree add ../v0-<slug> -b <type>/<slug> origin/main

# 2. Work inside the worktree
cd ../v0-<slug>
pnpm install
pnpm dev

# 3. Commit, push, open PR
git push -u origin <type>/<slug>
gh pr create --title "<type>(scope): description" ...

# 4. After merge, clean up
cd ../gazpachator-v0
git worktree remove ../v0-<slug>
```

## Branch Naming

| Type          | Pattern        | Example            |
| ------------- | -------------- | ------------------ |
| Feature       | `feat/<slug>`  | `feat/nutrition`   |
| Bug fix       | `fix/<slug>`   | `fix/dark-mode`    |
| Documentation | `docs/<slug>`  | `docs/readme`      |
| CI/infra      | `ci/<slug>`    | `ci/node-24`       |
| Chore         | `chore/<slug>` | `chore/dep-update` |

## Before Opening a PR

Run the full quality gate locally:

```bash
pnpm lint
pnpm type-check
pnpm format:check
pnpm test:coverage
pnpm build
pnpm size
```

All must pass. Coverage thresholds: **80% lines/functions/statements, 75% branches**. Bundle budget: `size-limit` on `out/_next/static/chunks/**/*.js`.

## Code Rules

- All app state lives in the `GazpachoContext` reducer; persistence only through `StorageService`
- All new UI strings go through `t('key')` and must be added to all 4 languages in `lib/translations.ts`
- Static export (`output: 'export'`) — nothing server-side; everything must work under the `/gazpachator-v0` basePath
- `components/ui/` is v0.dev-generated shadcn/ui — do not hand-edit

## Testing

- Unit tests in `test/`, mirroring `lib/` and `contexts/`
- E2E tests in `e2e/` (Playwright)
- New feature → unit tests required
- UI change → E2E test required

## Commit Messages

Follow Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`). Keep subject ≤ 72 chars. Add body only when the "why" isn't obvious.

## CHANGELOG

Update `CHANGELOG.md` under `[Unreleased]` for every PR.
