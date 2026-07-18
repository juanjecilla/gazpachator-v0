# Handoff: features v2 backlog — gazpachator-v0

Goal: second feature round after the 2026-07-18 parity pass — shared new features (F1–F4, same IDs in every sibling repo), i18n/a11y completion, dead-code removal, and test gap-fill. **Static-ok only** (GitHub Pages static export, no backend). Keep this repo's design language — port behavior, never visuals. Cross-repo context: `gazpachator-bolt/docs/ALIGNMENT.md` and each sibling's `docs/handoff-features-v2.md`.

Suggested execution order: **B → C1 → A (F1→F4) → remaining C**. Hygiene and i18n first so new features land fully translated on a clean base. One worktree + PR per numbered item.

## Constraints

- Follow CLAUDE.md: worktree + PR flow, Conventional Commits, all 4 languages (`en`, `es`, `fr`, `de`) updated together with typed keys (`lib/translations.ts`, `TranslationKey`), unit tests before PR, e2e for UI changes, coverage 80/75/80/80.
- All calculator state flows through the `useReducer` context (`contexts/gazpacho-context.tsx`); persistence only via `StorageService` (`lib/storage-service.ts`) under the single versioned key `gazpacho-calculator-state` — schema changes bump `CURRENT_VERSION` and add a `migrate()` step.
- Never hand-edit `components/ui/*` (shadcn-generated).
- Static export: no server APIs; read `window.location` only in client effects (components are prerendered).

## A. Shared features (parity targets — IDs F1–F4 match the sibling repos' features-v2 docs)

### F1. Recipe JSON export + import — `static-ok` (parity fix: export is claimed in the parity matrix but absent here)

Source: `components/export-button.tsx` (has Share + "Download as Text" only). Reference implementations: `gazpachator-bolt/src/services/JsonExport.ts` + `src/components/ExportShare.tsx`, `GazpachoScaler/client/src/components/actions-panel.tsx`. Validation style to reuse: `validateState` in `lib/storage-service.ts`.
Behavior: add "Download as JSON" to the export dropdown (blob download, `URL.revokeObjectURL` after) and an "Import recipe" file input (`accept="application/json"`) → parse → validate → dispatch into the reducer (new action, e.g. `IMPORT_RECIPE`). Invalid file → translated inline error, no state change.

Shared JSON schema (identical in all three repos — an export from any sibling must import here):

```json
{
  "app": "gazpachator",
  "version": 1,
  "amounts": { "<ingredientId>": 1000 },
  "proportions": { "<ingredientId>": 25 }
}
```

- `amounts` values are grams (finite numbers > 0); `proportions` values are percent-of-tomato and the field is optional/nullable.
- Canonical ingredient ids: `tomato`, `cucumber`, `greenPepper`, `garlic`, `oliveOil`, `salt`, `vinegar`. (GazpachoScaler uses `jerezVinegar` internally and maps it to/from `vinegar` at its codec boundary — exports must always contain canonical ids.)
- Unknown `app`/`version` or unknown ids → reject gracefully. No free-text fields are required for import.

Tests: unit round-trip (export → import restores identical state) + malformed-input table; e2e export-then-import flow.

### F2. Serving-size selector — `static-ok`

Source: inverse of the existing estimate label in `components/stats-panel.tsx` (~L33, `Math.ceil(totalVolume * 4)` ⇒ 250 ml per serving; today it is display-only, not a control). Volume model: `calculateVolume()` in `lib/gazpacho-calculator.ts`.
Behavior: numeric input "servings" (integer, min 1) → target volume = N × 0.25 L → derive the tomato base from the volume model → dispatch the normal proportional recalculation. Pin **250 ml/serving as a named exported constant** in `lib/gazpacho-calculator.ts` and use it in both directions (estimate and selector) so the round trip is stable; note that `Math.ceil` display rounding means selector → estimate may display N but never N−1. All labels in 4 languages (the current hardcoded "Perfect for … servings" string is fixed in B1).
Tests: unit for the inverse function (round-trip property: setServings(n) ⇒ estimated servings ≥ n); e2e set-servings → all ingredient amounts change proportionally.

### F3. Recipe image (PNG) export — `static-ok`

Source of truth: `gazpachator-bolt/src/components/ExportShare.tsx` (canvas drawing starts ~L116; `toBlob` → download; `navigator.canShare({ files })` → Web Share of the image). Zero new deps — plain Canvas API.
Behavior: add "Share as Image"/"Download PNG" to the export dropdown: render title + scaled ingredient list + volume onto an offscreen `<canvas>` with a fixed palette (copy bolt's — canvas output is theme-independent), download the PNG, offer Web Share where supported. All strings via `t()`.
Tests: extract the text-layout helper as a pure function and unit-test it; e2e assert the download (Playwright `download` event).

### F4. Shareable recipe URLs (`?r=`) — `static-ok`

Origin: GazpachoScaler roadmap (`docs/features.md`); new to all three repos.
Encoding spec (identical in all three repos):

- URL param `r` = base64url of `JSON.stringify({ "v": 1, "a": { "<ingredientId>": grams }, "p": { "<ingredientId>": percent } | null })`.
- Numbers and canonical ingredient ids only (same id list and Scaler mapping rule as F1) — **no free text** (no preset/recipe names), so there is no XSS surface. Typical length 60–120 chars.

Behavior:

- On app load, if `?r=` is present and decodes + validates → load that recipe, **winning over the persisted `gazpacho-calculator-state`**. Static-export caveat: read `window.location.search` in a client `useEffect` (not `useSearchParams` during prerender) and apply the URL state **after** the storage hydration dispatch so the URL wins. Then `history.replaceState` to strip the param (avoid re-applying on reload).
- Build share URLs from `location.origin + location.pathname` — never hardcode the `basePath` (`/gazpachator-v0`).
- Add "Copy link" to the export dropdown; "Share Recipe" shares the encoded URL.
- Validate every decoded number (finite, > 0) and every id; unknown `v` or any invalid field → ignore the param entirely and fall back to normal startup.

Tests: unit codec round-trip + malformed-input table (truncated base64, wrong types, unknown ids, negative numbers); e2e open URL with `?r=` → exact amounts rendered → param stripped.

## B. Repo-specific quick wins & hygiene

### B1. i18n completion — `static-ok`

Hardcoded English strings bypassing `t()`. Add typed keys × 4 languages for:

- `components/export-button.tsx` — "Share Recipe" (~L61), "Download as Text" (~L65).
- `components/custom-ratio-modal.tsx` — placeholder "My Custom Ratio" (~L90).
- `components/stats-panel.tsx` — "Perfect for … servings" (~L33).
- `components/ingredient-editor.tsx` — "Ratio:" (~L68).
- `app/page.tsx` — header/subtitle ("Gazpacho Alquímico", "Recipe Proportions", "Adjust any ingredient…") and footer.
- `components/theme-switcher.tsx` — sr-only "Toggle theme" (~L37).

### B2. a11y: label the preset-delete button — `static-ok`

`components/custom-ratio-modal.tsx` ~L128: the delete "×" button has no `aria-label`. Add a translated one (new key, 4 languages).

### B3. Clipboard-copy feedback — `static-ok`

`components/export-button.tsx` ~L28: the clipboard fallback gives no user feedback (`sonner` was pruned; comment says "You could add a toast"). Use a transient inline "Copied!" state instead of a toast dep — pattern: `gazpachator-bolt/src/components/ExportShare.tsx` ~L268.

### B4. Dead code removal — `static-ok`

- `lib/storage-service.ts` ~L206–219: unused `incrementGlobalCounter()` / `getGlobalCounter()` (superseded by the `hasMadeIt` gate).
- `styles/globals.css`: orphan file, not imported anywhere (only `app/globals.css` is used) — stale v0.dev leftover.

## C. Test gap-fill

### C1. Component tests carried over from improvements #7 — `static-ok`

Still open from `docs/handoff-improvements.md`: component tests for `components/custom-ratio-modal.tsx` and `components/ingredient-editor.tsx` (the existing component tests cover `print-button` and `proportion-editor` instead).

### C2. e2e: export + stats — `static-ok`

- "Download as Text" path (only the share/clipboard branch is e2e-tested in `e2e/export.spec.ts`).
- Stats panel: servings/volume label reflects amount changes.

## D. Recorded, deferred (do not implement in this round)

- `needs-backend` — global cross-visitor "Made It" counter; cross-device sync of custom ratios (account/share-link).
- `chore-migration` — Next 16 + `eslint-config-next` 16 (open dependabot branches) must land together with a FlatCompat → native flat-config rewrite of `eslint.config.mjs`, or `pnpm lint --max-warnings 0` (CI gate) breaks. Treat as one coordinated PR.
- Considered & rejected for v2: metric/imperial unit toggle — gram-native Spanish recipe, low value vs rounding drift + translation cost. Revisit only on user demand.

## Verification

Per item: `pnpm lint && pnpm type-check && pnpm format:check && pnpm test:coverage && pnpm build && pnpm test:e2e`. For F1/F4: manually verify a URL/JSON produced here loads in the sibling repos (canonical ids).

## Suggested skills

- `/tdd` for F1 schema validation, F2 inverse function, F4 codec
- `/code-review` before opening each PR
- `/security-review` for F4 (URL input handling)
