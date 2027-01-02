# Canonical Roles (`.agents/roles/`)

Vault Related Notes uses a lean 6-role set ([role-projections.json](./role-projections.json)).

| Role | Model Tier | Authority Scope |
| --- | --- | --- |
| [code-reviewer](./code-reviewer.md) | `reasoning` (read-only) | Independent pre-merge evaluator (`VERDICT: PASS` / `FAIL`) & `anti_tamper` gate |
| [frontend-engineer](./frontend-engineer.md) | `implementation` | `src/**`, `styles.css`, `esbuild.config.mjs`, Obsidian UI & docs |
| [infra-devops](./infra-devops.md) | `implementation` | `.github/**`, `.githooks/**`, `workspace-profile.yaml`, harness & CI/CD |
| [qa-inspector](./qa-inspector.md) | `implementation` | `tests/application/**`, coverage floors, PR diff coverage, Golden Evals |
| [researcher](./researcher.md) | `fast` (read-only) | Pre-implementation codebase & external standards research |
| [security-engineer](./security-engineer.md) | `reasoning` | SecretStorage, Wiki API sanitization, 3-tier guards, secret allowlist, R1 advisories |
