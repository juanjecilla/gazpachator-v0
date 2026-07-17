# Handoff: Playwright e2e suite for gazpachator-v0

Goal: e2e parity with gazpachator-bolt. Model on `gazpachator-bolt/playwright.config.ts` and `gazpachator-bolt/e2e/`.

## Setup

- `pnpm add -D @playwright/test`; scripts `test:e2e` / `test:e2e:ui` (copy from bolt `package.json`).
- Config: `webServer` runs `pnpm dev` locally; in CI build the static export and serve `out/` (e.g. `pnpm exec serve out`) so the `/gazpachator-v0` basePath is exercised — bolt's config has an equivalent `GITHUB_ACTIONS` switch to copy.
- CI: extend `.github/workflows/ci.yml` with an `e2e` job mirroring bolt's (`pnpm exec playwright install --with-deps chromium`, artifact upload of `playwright-report/` on failure).

## Flows to cover (from bolt's suite + this app's features)

1. Page loads with title and 7 default ingredients.
2. Changing one ingredient amount rescales the others proportionally.
3. Save a named custom ratio → appears in modal list → survives reload (localStorage).
4. Delete a custom ratio → gone after reload (regression test for the fixed delete bug — see PR #2).
5. Language switch updates UI text and persists across reload.
6. Theme toggle switches dark/light.
7. "Made it" counter increments and persists.
8. Export button: assert clipboard/share fallback content contains scaled amounts.

Use `data-testid` attributes (add them where missing — GazpachoScaler's convention).

## Verification

`pnpm test:e2e` green locally and in CI; keep total runtime under ~2 min (chromium only, like bolt).
