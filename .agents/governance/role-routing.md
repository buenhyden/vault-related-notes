---
title: "Path-to-Role Routing"
version: "3.0.0"
type: "governance/rule"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
---
# Path-to-Role Routing

| Path Pattern | Primary Owner | Mandatory Reviewer |
| --- | --- | --- |
| `src/**`, `styles.css`, `esbuild.config.mjs`, `manifest.json` | `frontend-engineer` | `code-reviewer` (+ `security-engineer` for `src/wiki.ts` or SecretStorage) |
| `tests/application/**`, `.agents/local/evaluations/**` | `qa-inspector` | `code-reviewer` |
| `.github/**`, `.githooks/**`, `package.json`, `workspace-profile.yaml` | `infra-devops` | `code-reviewer` + `security-engineer` |
| `.agents/**`, `.claude/**`, `.codex/**`, `AGENTS.md`, `CLAUDE.md` | `infra-devops` | `code-reviewer` |
| `docs/00.workspace/**`, `docs/05.operations/**`, `docs/99.templates/**` | `frontend-engineer` | `code-reviewer` |
