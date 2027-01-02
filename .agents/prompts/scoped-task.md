---
title: "Atomic Scoped Task Prompt"
version: "3.0.0"
type: "governance/prompt"
status: "active"
owner: "QA Inspector"
updated: "2027-01-02"
---
# Atomic Scoped Task (8 Required Fields)

Every task in `tasks.md` MUST specify all 8 fields:
1. **Status**: `pending | in_progress | done | blocked`
2. **Risk Tier**: `Tier 0 | Tier 1 | Tier 2 | Tier 3`
3. **Depends On**: Task IDs or `none`
4. **Design Ref**: `docs/03.specs/{bundle}/design.md#anchor` or `docs/00.workspace/02.architecture/...`
5. **Context Inputs**: Minimal JIT read-only file list
6. **Allowed Touch Paths**: Explicit paths (wildcard `**/*` is prohibited)
7. **Deterministic Verify Command**: Native Node 26 ESM command (e.g. `npm run verify:fast`)
8. **Done Criteria**: Objective, verifiable completion condition
