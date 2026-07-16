# Gazpachator v0

Juanje's Spanish Gazpacho recipe calculator — scale ingredients for any batch size.

Next.js 15 (static export) + React 19 + TypeScript + Tailwind 4 + shadcn/ui. Originally generated with [v0.dev](https://v0.dev) ([project chat](https://v0.dev/chat/projects/QZLBrbajbuY)).

**Live:** https://juanjecilla.github.io/gazpachator-v0/

## Quick start

```bash
pnpm install
pnpm dev   # → http://localhost:3000
```

## Scripts

| Command              | Purpose                            |
| -------------------- | ---------------------------------- |
| `pnpm dev`           | Next.js dev server                 |
| `pnpm build`         | Static export to `out/`            |
| `pnpm lint`          | ESLint (0 warnings)                |
| `pnpm format`        | Prettier format all files          |
| `pnpm type-check`    | TypeScript check                   |
| `pnpm test`          | Vitest test suite                  |
| `pnpm test:coverage` | Coverage report (80/75 thresholds) |

## Features

- Proportional recipe scaling from any ingredient
- Custom ratio presets (save / load / delete, persisted in localStorage)
- Volume estimation, stats panel, "made it" counter
- 4 languages (en/es/fr/de), dark mode, recipe export

## Deployment

Push to `main` → GitHub Actions builds the static export and deploys to GitHub Pages.

## License

MIT — see [LICENSE](LICENSE).
