---
title: "Vault Related Notes Project Map"
version: "2.0.0"
type: "governance/knowledge"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
---
# Vault Related Notes Project Map

- **Product Runtime (`src/`, `styles.css`, `esbuild.config.mjs`, `manifest.json`)**:
  - `src/core.ts` — Pure domain helpers (HTTPS URL check, exclusions, vault Markdown filter, graph force layout, `RevisionCache`); NEVER imports `obsidian`, `child_process`, or `process.env`.
  - `src/wiki.ts` — Read-only Wiki HTTPS API v1 client (`/v1/related`, `/v1/search`, `Wiki-Contract: 1.x`, mandatory `**/R-Personal-Briefing`, error sanitization); NEVER imports `obsidian`.
  - `src/main.ts` — Obsidian `Plugin`, `RelatedView`, `SearchModal`, `SettingTab`, and `SecretStorage` wiring; bundles via `esbuild.config.mjs` to `main.js` (`<= 150 KiB`, `0` runtime dependencies).
- **Tests (`tests/application/`)**: Node 26 `node:test` unit, contract (`plugin-contract.test.mjs`), integration, and LCOV coverage (`main.js >= 95%`, `src/wiki.ts >= 90%`, `src/core.ts >= 90%`).
- **Native Harness (`.github/scripts/`, `.githooks/`, `.agents/`)**: 100% Node 26 ESM validators, hook runtime, secret scan, `anti_tamper` evaluator gate, weekly codifier, and `.agents/local/` Obsidian overlay.
- **Human Policies & Architecture (`docs/00.workspace/`)**: Korean-first policies, nested architecture (`docs/00.workspace/02.architecture/{01.descriptions,02.decisions,03.diagrams}`), Stage 05 guides (`docs/05.operations/`), Stage 90 audits (`docs/90.references/`), Stage 99 templates (`docs/99.templates/`).
