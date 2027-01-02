---
title: "Formatting, Linting, and Bounded Self-Healing"
version: "3.0.0"
type: "governance/rule"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
---
# Formatting, Linting, and Bounded Self-Healing

- **Native Formatter & Linter**: `Oxfmt` (`npm run format` / `npm run format:check`) and `Oxlint --deny-warnings` (`.oxlintrc.json`, enforcing `node/no-process-env` and `no-restricted-imports` for `child_process` and one-way `obsidian` layering in `src/`).
- **Fast Verification Loop (`< 5s`)**: `npm run verify:fast` runs 2B-R1 layout check (exit `2`), `oxfmt --check`, `oxlint --deny-warnings`, incremental `tsc --noEmit`, and quiet dot-reported unit tests.
- **PostToolUse Guidance**: Default read-only diagnostics with opt-in formatting (`npm run format`).
- **Bounded Stop Self-Healing**: Max `2` retries, immediate `2-strike` halt on identical failure SHA-256 hash, `stop_hook_active`/`continuationActive` recursion guard, `<= 15s` timeout, and automatic `.workspace-tmp/` deletion on clean completion.
- **1 Mistake = 1 Harness Patch**: Recurring review defects are codified into `.oxlintrc.json`, `.github/scripts/`, or a weekly `request-codification-review` upgrade with a negative-control test.
