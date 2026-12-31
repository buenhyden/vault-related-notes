---
title: "Obsidian Plugin Test and Coverage Matrix"
version: "0.2.0"
type: "governance/skill-reference"
status: "in-review"
owner: "Frontend Engineer"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes agent execution", "layer": "agent"}
---
# Obsidian Plugin Test and Coverage Matrix

## 내용 계약

### 본문과 규칙

#### Purpose

Step 1 of [Obsidian Plugin Testing](../SKILL.md) sends the reader here to map
each source module to its owning test suite, command, and coverage floor.

#### Reference

| Target | Test Suite | Coverage Floor |
| --- | --- | --- |
| `src/core.ts` | `tests/application/core.unit.test.mjs` | `>= 90%` (remainder threshold after `coverageFloors` exclusion) |
| `src/wiki.ts` | `tests/application/wiki.unit.test.mjs` | `>= 90%` (`package.json` `coverageFloors["src/wiki.ts"]`) |
| `main.js` (bundled `src/main.ts`) | `tests/application/plugin.integration.test.mjs`, `tests/application/plugin.view.integration.test.mjs` | `>= 95%` (`package.json` `coverageFloors["main.js"]`) |
| `.github/scripts/triage-pr-review.mjs` | `tests/application/triage-pr-review.unit.test.mjs` (QA Inspector owned) | Verified in `npm run test:unit` and `npm test` |

- `npm run test:unit` runs `core.unit.test.mjs`, `wiki.unit.test.mjs`, and
  `triage-pr-review.unit.test.mjs` directly under Node 26 without bundling.
- `npm run test:coverage` builds `main.js`, runs all `tests/application/*.test.mjs`
  files with `--experimental-test-coverage`, and emits `coverage/lcov.info`.
- `npm run check` runs `oxfmt --check`, `oxlint --deny-warnings`, `tsc --noEmit`,
  `npm run test:coverage`, and `node .github/scripts/check-coverage-local.mjs`,
  matching the CI logic in `.github/checks/check-coverage.sh`.

#### Related Documents

- [Obsidian Plugin Testing](../SKILL.md)
- [Application Tests](../../../../tests/application/README.md)
- [Quality Standards](../../../../docs/00.workspace/04.quality/0005-quality-standards.md)
