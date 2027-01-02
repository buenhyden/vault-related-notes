---
title: "Harness Script Library"
version: "3.0.0"
type: "governance/rule"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
---
# Harness Script Library (100% Node 26 ESM)

| Script | Purpose |
| --- | --- |
| `.github/scripts/verify-fast.mjs` | Sub-5s dev loop + 2B-R1 3-dir/2-file layout guard (exit `2`) |
| `.github/scripts/validate-workspace.mjs` | Full doc/frontmatter/link/D2-A/model/role/atomic-task/commit validator |
| `.github/scripts/hook-runtime.mjs` | Unified Windows-native hook runtime (`PreToolUse`, `PostToolUse`, `SessionStart`, `UserPromptSubmit`, `PreCompact`, `Stop`) |
| `.github/scripts/guarded-merge-check.mjs` | 3-tier High-Autonomy security/deletion classifier & 4-gate Guarded Autonomous Merge evaluator |
| `.github/scripts/secret-scan.mjs` | Fail-closed `.agents/config/secret-scan-allowlist.json` (`1.0.0`) validator and secret scanner |
| `.github/scripts/evaluator-gate.mjs` | Independent `anti_tamper` diff gate detecting test skips or assertion removal |
| `.github/scripts/clean-workspace-tmp.mjs` | Complete deletion of `.workspace-tmp/` (files and directory) |
| `.github/scripts/request-codification-review.mjs` | Weekly periodic request-to-guard/skill/rule codification analyzer |
| `.github/scripts/check-coverage-local.mjs` | Local LCOV floor checker (`main.js >= 95%`, `src/wiki.ts >= 90%`, remaining `src >= 90%`) |
| `.github/scripts/check-diff-coverage.mjs` | PR changed-line LCOV diff coverage gate (`>= 90%`) |
| `.github/scripts/triage-pr-review.mjs` | PR size & high-risk surface triage for `labeler.yml` |
| `.githooks/{pre-commit,commit-msg,pre-push}` | Native Node 26 ESM Git hooks installed via `npm run hooks:install` |
