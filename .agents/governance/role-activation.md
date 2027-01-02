---
title: "Role Activation & Routing"
version: "3.0.0"
type: "governance/rule"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
---
# Role Activation

Vault Related Notes uses a lean 6-role profile ([role-projections.json](../roles/role-projections.json)):

- `frontend-engineer`: Obsidian plugin code (`src/`, `styles.css`, `esbuild.config.mjs`) and UI accessibility.
- `code-reviewer`: Independent read-only pre-merge evaluator (`reasoning` tier, `VERDICT: PASS` / `FAIL`).
- `qa-inspector`: Unit, contract, integration, LCOV coverage floors, diff coverage, and Golden Eval verification.
- `security-engineer`: SecretStorage isolation, Wiki API sanitization, 3-tier autonomy/secret guards, and R1 advisories.
- `infra-devops`: `.github/workflows/`, `.github/scripts/`, `.githooks/`, release automation, and harness configs.
- `researcher`: Read-only technical investigation and external reference gathering (`fast` tier).
