# Changelog

All notable changes to Gazpachator v0 are documented here.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versioning: [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Bundle size budget in CI: `size-limit` (`@size-limit/file`) checks the raw aggregate size of `out/_next/static/chunks/**/*.js` against a 990 KB limit (current build ~942 KB); run locally with `pnpm size`, enforced by a new `bundle-size` job in `.github/workflows/ci.yml`
- Content-Security-Policy meta tag in `app/layout.tsx` (production builds only — `next dev` needs `'unsafe-eval'` and would break) — same policy as the sibling repos, except `script-src`/`style-src` allow `'unsafe-inline'` because Next.js static export bootstraps via inline scripts and the layout injects an inline font style
- `CONTRIBUTING.md` and this `CHANGELOG.md` (tooling parity with gazpachator-bolt)
