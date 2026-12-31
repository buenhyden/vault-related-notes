---
name: antigravity-workspace
trigger: always_on
description: Workspace instruction routing and governance boundaries for Antigravity sessions in Vault Related Notes.
---

# Antigravity Workspace Rule

- Always read root `AGENTS.md` before modifying files.
- Before editing inside any governed directory (`docs/`, `scripts/`, `src/`, `tests/`), explicitly read the closest folder `AGENTS.md` on the target path; Antigravity does not automatically re-discover nested `AGENTS.md` files from the repository root.
- Follow `.agents/config/interaction-policy.json` (`2.0.0`, task-scoped question budget) and `.agents/config/shared-memory-contract.json` (`2.0.0`, `.workspace-memory/` boundary).
- Do not edit policy prose here; canonical rules live under `docs/00.workspace/` and `.agents/governance/`.
