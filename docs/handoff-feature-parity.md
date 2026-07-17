# Handoff: feature parity ports into gazpachator-v0

Goal: bring features from gazpachator-bolt and GazpachoScaler into this repo. **Keep this repo's design (v0.dev amber/serif aesthetic, shadcn/ui) — port behavior, not markup.**

## Constraints

- Follow CLAUDE.md: all state through the `GazpachoContext` reducer, persistence through `StorageService`, strings via `t()` in all 4 languages, Conventional Commits, PR flow.
- Static export (`output: 'export'`) — nothing server-side; everything must work under the `/gazpachator-v0` basePath.
- Coverage thresholds 80/75/80/80 must keep passing (`pnpm test:coverage`).

## Ports (in suggested order)

### 1. Recipe history + favorites (from gazpachator-bolt)

Source: `gazpachator-bolt/src/hooks/useRecipeHistory.ts` (+ its tests) and `src/components/RecipeHistoryPanel.tsx`; storage schema in `src/services/StorageService.ts` (versioned keys, favorites as id list).
Behavior: save current recipe snapshots with timestamp, list, reload, delete, toggle favorite. Add reducer actions (`SAVE_RECIPE`, `LOAD_SAVED`, `DELETE_SAVED`, `TOGGLE_FAVORITE`) rather than new context.

### 2. PWA (from gazpachator-bolt)

Source: bolt `vite.config.ts` VitePWA block, `src/components/PwaUpdatePrompt.tsx`, `public/` icons.
Next.js equivalent: `@serwist/next` (or `next-pwa` successor) with static export, manifest + icons under `public/`, update prompt component. Verify offline load of `/gazpachator-v0/` on Pages.

### 3. Print recipe + print CSS (from GazpachoScaler)

Source: `GazpachoScaler/client/src/components/actions-panel.tsx` + print styles.
Add print action to `export-button.tsx` and a `@media print` stylesheet in `app/globals.css`.

### 4. Custom proportions editor (from gazpachator-bolt)

Source: `gazpachator-bolt/src/components/ProportionEditor.tsx` + `CustomCalculationStrategy` in `src/services/RecipeCalculator.ts`.
v0 has named presets but no percent-based proportion editing; add a strategy to `lib/gazpacho-calculator.ts` (it already uses the strategy pattern) and an editor surface. Presets should then capture edited proportions.

### 5. OG meta + emoji favicon (from GazpachoScaler)

Source: `GazpachoScaler/client/index.html` head. In Next: `app/layout.tsx` `metadata` export (title, description, OG image/emoji favicon). Mind the basePath for asset URLs.

## Verification

`pnpm lint && pnpm type-check && pnpm format:check && pnpm test:coverage && pnpm build`, then serve `out/` locally and click through. Once e2e exists (see `handoff-e2e.md`), add a spec per port.

## Suggested skills

- `/tdd` for reducer actions and history logic
- `/code-review` before each PR
