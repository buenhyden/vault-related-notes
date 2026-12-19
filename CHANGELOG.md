# Changelog

All notable changes to **Vault Related Notes** are documented in this file.
Plugin releases are published as GitHub Releases via `.github/workflows/plugin-release.yml` when a numeric version tag matching `manifest.json` and `package.json` is pushed on `main`.

## [Unreleased]

### Changed
- **review:** Added automated PR size (`size/XS`–`size/XL`, excluding lockfiles) and `review/high-risk` triage to `.github/workflows/labeler.yml` via trusted-base `.github/scripts/triage-pr-review.mjs`, expanded `.github/CODEOWNERS` with plugin product paths, added Code Review Focus and plugin security invariants to `.github/PULL_REQUEST_TEMPLATE.md`, and documented Code Review Guidelines in `CONTRIBUTING.md`
- **tests:** Split `tests/application/` into fast zero-build unit tests (`core.unit.test.mjs`, 19 tests), isolated bundle integration tests (`plugin.integration.test.mjs`, 7 tests), and shared `helpers.mjs` with `npm run test:unit` and `npm run test:integration`
- **hooks:** Added `plugin-lint` (`oxlint`) at `pre-commit` and `plugin-pre-push` (`typecheck` + `test:unit`) at `pre-push` for instant local feedback on plugin changes
- **ci:** Aligned PR workflow triggers to `main`-only for derived workspace mode, added `npm run lint` to `plugin-release.yml`, standardized `npm ci --ignore-scripts` in CI jobs, and retired unused root legacy configs (`.hadolint.yaml`, `.readthedocs.yaml`)
- **docs:** Refreshed root `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `.env.example`, Stage 00/05 QA and CI/CD docs, and test surface indexes

## [0.5.1] - 2026-12-10

### Security
- Store Qdrant HTTPS URL, Basic credential, and read-only API key exclusively in Obsidian `SecretStorage` or user environment variables (`data.json` legacy URL migration included)
- Enforce `file_sha256` current-file verification and cache invalidation across related-notes panel and semantic search modal

## [0.5.0] - 2026-12-09

### Added
- Migrated `vault-related-notes` 0.4.0 behaviour into standalone TypeScript (`esbuild`) repository with configurable search CLI path (`검색 CLI 경로`)
- Added tagged GitHub Release workflow (`.github/workflows/plugin-release.yml`) publishing `main.js`, `manifest.json`, and `styles.css` for Obsidian BRAT installation and updates
