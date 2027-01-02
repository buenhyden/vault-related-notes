---
title: "Conventional Commit Message Prompt"
version: "3.0.0"
type: "governance/prompt"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
---
# Conventional Commit Message Prompt

Draft commit subjects matching `.github/scripts/validate-workspace.mjs --commit-msg`:
- Format: `<type>(<scope>): <imperative summary <= 100 chars>`
- Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`
- Include factual scope and verification results; never claim unexecuted checks.
