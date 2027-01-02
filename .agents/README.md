# Common Agent Control Plane (`.agents/`)

> Vendor-neutral AI agent SSOT for Antigravity, Claude, and Codex (`schema_version: 2027.01.3`).

## Layout

- `config/` — machine contracts: [harness-routing.json](./config/harness-routing.json), [interaction-policy.json](./config/interaction-policy.json), [shared-memory-contract.json](./config/shared-memory-contract.json), [workspace-runtime-profile.json](./config/workspace-runtime-profile.json), [secret-scan-allowlist.json](./config/secret-scan-allowlist.json), [project-binding.json](./config/project-binding.json), and `template-feedback.json`.
- `governance/` — provider-neutral execution, routing, memory, budget, formatting, and postflight contracts ([index](./governance/README.md)).
- `roles/` — lean 6 canonical roles and [role-projections.json](./roles/role-projections.json) ([index](./roles/README.md)).
- `skills/` — 6 common skills (`docs-upkeep`, `template-feedback`, `request-codification-review`, `spec-driven-sdlc`, `change-review`, `git-flow-pr-policy`) ([index](./skills/README.md)).
- `local/` — repository-specific Obsidian plugin skills (4), path rules, and 20 frozen Golden Evals ([index](./local/README.md)).
- `knowledge/`, `prompts/`, `rules/`, `agents/`, `hooks.json` — project map, reusable handoff prompts, Antigravity rules, and native Node 26 ESM hook bindings.

## Policy & Profile Links

- Root workspace profile: [workspace-profile.yaml](../workspace-profile.yaml)
- Human-facing policies (Korean): [Stage 00 Workspace Policies](../docs/00.workspace/README.md)
- Provider native surfaces: [Claude](../.claude/README.md), [Codex](../.codex/README.md)
