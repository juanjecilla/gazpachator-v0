# Handoff: improvements backlog — gazpachator-v0

From the 2026-07-17 cross-repo deep analysis. Tags: `static-ok` (prioritize) / `needs-backend` (deferred).

## static-ok (prioritized)

1. **Prune unused dependencies** — v0.dev shipped the full kitchen sink: `recharts`, `embla-carousel-react`, `input-otp`, `vaul`, `sonner`, `react-day-picker`, `cmdk`, `react-hook-form`, `react-resizable-panels`, `date-fns`, most `@radix-ui/*` packages are referenced only from generated `components/ui/*` files that the app never imports. Delete unused `components/ui/` files, then remove their deps; expect a much lighter install and clearer audit surface. (App code imports only button, card, input, label, dialog, dropdown-menu.)
2. **Validate `loadState`** — `lib/storage-service.ts` returns `JSON.parse` output spread straight into reducer state (`LOAD_STATE`); a corrupt/legacy payload can poison every field (e.g. `ingredients` not an array → crash on `.map`). Validate shape per field, drop invalid fields, keep defaults.
3. **Versioned storage schema** — single key `gazpacho-calculator-state`, no version field. Copy bolt's versioning approach (`gazpacho-storage-version`) before shipping ports that change the shape.
4. **Decide the Vercel connection** — the repo still auto-deploys to Vercel on push (v0.dev link). GH Pages is now canonical. Either disconnect the Vercel project or explicitly keep it as a preview environment; also delete the stale remote branches `test` and `vercel/react-server-components-cve-*` (CVE addressed by Next 15.5.20 bump).
5. **Typed translation keys** — same as bolt: derive a key union from the `en` table in `lib/translations.ts`.
6. **Dependabot/Renovate** — add `.github/dependabot.yml`.
7. **Component tests** — only lib/context are tested; add Testing Library specs for `custom-ratio-modal` (save/load/delete) and `ingredient-editor` once e2e lands.
8. **`madeItCount` semantics** — the counter increments without limit per visitor (bolt gates via `user-made-it` flag). Align behavior when porting the parity features.

## needs-backend (recorded, deferred)

- Global "made it" counter across visitors.
- Sync custom ratios across devices (account or share-link based).

## Suggested skills

- `/tdd` for storage validation
- `/simplify` after the dependency prune
