# Gazpachator v0

Spanish Gazpacho recipe calculator. Next.js 15 (App Router, static export) + React 19 + TypeScript + Tailwind 4 + Radix UI (shadcn/ui). Originally generated with v0.dev.
Live: https://juanjecilla.github.io/gazpachator-v0/

## Commands

```bash
pnpm dev            # Next dev server → localhost:3000
pnpm build          # static export → out/
pnpm lint           # ESLint — 0 warnings = CI gate
pnpm lint:fix       # ESLint with auto-fix
pnpm format         # Prettier format all files
pnpm format:check   # Prettier check (CI gate)
pnpm type-check     # tsc --noEmit
pnpm test           # Vitest single pass
pnpm test:watch     # Vitest watch mode
pnpm test:coverage  # coverage (thresholds: 80% lines/functions/statements, 75% branches)
```

## Key files

```
contexts/gazpacho-context.tsx   reducer + provider — all app state lives here
lib/gazpacho-calculator.ts      pure calculation logic (strategy pattern)
lib/storage-service.ts          localStorage singleton (whole state under one key)
lib/translations.ts             i18n strings (en/es/fr/de)
app/page.tsx                    single page composing all components
components/                     feature components; components/ui/ is shadcn/ui generated
test/                           Vitest tests mirroring lib/ and contexts/
```

## Architecture

- Single-page client app; all state in one `useReducer` context (`GazpachoContext`)
- `StorageService` singleton persists the entire state as JSON under `gazpacho-calculator-state`
- Static export (`output: 'export'`) with `basePath /gazpachator-v0` in production — required for GitHub Pages
- v0.dev heritage: `components/ui/` is generated shadcn/ui — do not hand-edit

## Conventions

- Prettier: no semicolons, double quotes, 100 char width, tailwindcss plugin
- ESLint: `next/core-web-vitals` + `next/typescript`, `--max-warnings 0`
- Commits: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`)
- All UI strings through `t('key')` from `useGazpacho()`; update all 4 languages together

## Deployment

Push to `main` → GitHub Actions → GitHub Pages. Repo must be public, Pages source set to GitHub Actions.
