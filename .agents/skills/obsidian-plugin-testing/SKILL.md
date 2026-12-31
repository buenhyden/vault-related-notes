---
name: "obsidian-plugin-testing"
description: "Write and run Node 26 unit tests, bundled integration tests, and LCOV coverage floor checks for the Vault Related Notes Obsidian plugin. Use when adding plugin tests, raising coverage on src/core.ts, src/wiki.ts, or main.js, or diagnosing npm run check failures."
metadata:
  title: "Obsidian Plugin Testing"
  version: "0.2.0"
  type: "governance/skill"
  status: "in-review"
  owner: "Frontend Engineer"
  updated: "2026-12-31"
---

# Obsidian Plugin Testing

## Trigger

### When to Use

Use when adding or updating plugin tests under `tests/application/`, diagnosing
failures in `npm run check` or `npm run test:unit`, or verifying LCOV coverage
floors (`src/core.ts`, `src/wiki.ts`, `main.js`).

### When Not to Use

Do not use for Python governance contract tests under `tests/template_contract/`
or `.github/scripts/triage-pr-review.mjs` ownership (owned by QA Inspector and
`ci-quality-check`).

## Procedure

### Steps

1. Read [Test and Coverage Matrix](./references/test-and-coverage-matrix.md) to
   pick the right test file and confirm current coverage floors before editing.
2. Follow RED-GREEN-REFACTOR: write a failing synthetic test using Node 26's
   built-in `node:test` and `node:assert/strict`, confirm it fails for the right
   reason, implement the minimal fix, and re-run.
3. Keep tests self-contained and offline: import `src/core.ts` and `src/wiki.ts`
   directly for pure unit tests, and load the built `main.js` with the synthetic
   Obsidian host shim for view, modal, settings, and cache integration tests.
   Never read a real vault, network endpoint, or secret.
4. Run `npm run test:unit` for sub-second feedback on pure logic, then run
   `npm run format` and `npm run check` to verify formatting, Oxlint, TypeScript,
   production bundle, full test suite, and local LCOV coverage floors via
   `.github/scripts/check-coverage-local.mjs`.
5. Never lower `coverageFloors` in `package.json` or weaken an assertion to
   make a check pass.

#### Inputs

- Changed plugin source files or bug reproduction scenario.
- `package.json`, `tests/application/*.test.mjs`, and `.github/scripts/check-coverage-local.mjs`.
- Bundled [Test and Coverage Matrix](./references/test-and-coverage-matrix.md).

#### Related Documents

- [Test and Coverage Matrix](./references/test-and-coverage-matrix.md)
- [Application Tests](../../../tests/application/README.md)
- [Quality Standards](../../../docs/00.workspace/04.quality/0005-quality-standards.md)
- [Frontend Engineer](../../roles/frontend-engineer.md)
- [QA Inspector](../../roles/qa-inspector.md)

### Failure Handling

- STOP if `npm run check` fails on any LCOV floor (`src/core.ts < 90%`,
  `src/wiki.ts < 90%`, or `main.js < 95%`) and add behavior-focused tests for
  the uncovered branches rather than lowering thresholds.
- STOP if an integration test requires live network access or mutates tracked
  files outside temporary fixtures.

## Outputs

### Artifacts

- Updated unit/integration tests under `tests/application/` and passing stdout
  from `npm run test:unit` and `npm run check` showing exact test counts and
  per-file LCOV percentages.

### Handoff

Record exact commands, pass/fail counts, and measured coverage percentages in
the owning Spec Task or PR body (`Postflight`).

## Verification

### Checks

| Check | Command |
| --- | --- |
| Fast pure-logic unit suite | `npm run test:unit` |
| Full static, build, test, and LCOV coverage floor gate | `npm run check` |
| Standalone LCOV floor verification on existing `coverage/lcov.info` | `node .github/scripts/check-coverage-local.mjs` |

### Limits

`tests/application/` validates the plugin against Node 26 and a synthetic
Obsidian API host; Electron/Obsidian desktop runtime behavior and real community
themes remain outside automated test reach.
