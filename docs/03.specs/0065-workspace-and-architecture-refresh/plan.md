---
title: "Workspace Governance Refresh and Dual-Layer Architecture Documentation"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0065-PLAN-0001"
parent_ids: ["SPEC-0065"]
initial_authorization: "SPEC-0065-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Workspace Governance Refresh and Dual-Layer Architecture Documentation

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Deliver up-to-date, deduplicated, conflict-free Stage 00 workspace policies (`docs/00.workspace/**`), dual workspace architecture descriptions (`WS-AD-0001` refreshed and `WS-AD-0002` created), and the canonical `Vault Related Notes` `v0.8.0` product architecture description (`AD-0001`) synchronized with `REQ-0001` and `docs/99.templates/registry.json`.

###### Scope

`docs/00.workspace/**`, `docs/01.requirements/0001-project-intake.md`, `docs/02.architecture/**`, `docs/03.specs/0065-workspace-and-architecture-refresh/**`, `docs/03.specs/README.md`, and `docs/99.templates/registry.json`.

##### Constraints

- Keep `docs/00.workspace/**` strictly `scope.layer: "workspace"` and `docs/02.architecture/01.descriptions/0001-*.md` strictly `scope.layer: "product"`.
- Never violate `docs_a02b.py` reference boundaries (Stage 00 files link only to `docs/02.architecture/README.md`, never to `docs/02.architecture` payload files).
- Preserve 100% compatibility with existing `tests/template_contract/` tests.
- Keep plugin runtime code (`src/**`, `styles.css`, `manifest.json`, `package.json`, `0.8.0`) and held PR #55 (`typescript 7.0.2`) untouched.

###### Risks and Mitigations

- Editing Stage 00 policy prose could accidentally drop strings asserted by `tests/template_contract/`: run `test_responsibility_layers.py`, document/runtime validators, and full hosted `Contract Tests` (parallel & serial) before merge. Owner: Governance Architect.
- Introducing `AD-0001` activates `docs_relations.py` disposition checks against `REQ-0001`: run `scripts/docs/derive-requirement-owners.py` and `scripts/validation/docs_relations.py` locally before committing. Owner: System Architect.
- `sdlc:architecture-description` requires single-step lifecycle transitions (`draft -> in-review -> active`) across commits: sequence commits cleanly and merge PR via merge commit (`0003-git-workflow.md` R16). Owner: Governance Architect.

###### Escalation

Stop and escalate to the project owner if any contract test requires relaxing a template contract or if any change would affect plugin runtime code or held PR #55.

#### Dependencies

##### Prerequisites

Builds on `main` (`452345f`, release `0.8.0`).

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.AD: 1`, `issued_high_water.SPEC: 65`, and `governance:workspace-architecture.targets`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Create `AD-0001` (with `REQ-0001` & Registry sync), refresh `WS-AD-0001`, add `WS-AD-0002`, and modernize/deduplicate/link-clean all `docs/00.workspace/**` files | none | Governance Architect | `docs/00.workspace/**`, `docs/01.requirements/0001-project-intake.md`, `docs/02.architecture/**`, `docs/03.specs/**`, `docs/99.templates/registry.json` | AC-0001; AC-0002 | SPEC-0065-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0065-TSK-0001](01.tasks/tsk-0001-workspace-and-architecture-refresh.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores `main` cleanly. Issued numbers `AD-0001` and `SPEC-0065` remain reserved in `registry.json` high-water history.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0065-PLAN-0001-CHK-0001 | Document contracts, cross-links, relation sync, runtime contracts, responsibility layers, lifecycle transitions, independent review, and hosted PR CI all pass | Local validators, unit/contract tests, independent review, and hosted PR CI | local process, hosted runner, and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs `documents.py contracts`, `documents.py cross-links`, `docs_relations.py`, `runtime.py contracts`, `runtime.py harness-contract`, `readiness.py doc-readiness --base main`, `test_responsibility_layers.py`, `npm run test:unit`, independent read-only review, and full hosted PR CI (`ci-global`, `ci-security`, `lint-pr`, `triage`).

##### Evidence Plan

Record all actual local, review, and hosted CI observations in `SPEC-0065-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

All durable Stage 00, Stage 01, Stage 02, and Stage 99 documents are updated directly inside this slice, so nothing remains to promote separately.

##### Consumer Updates

`docs/00.workspace/**`, `docs/01.requirements/0001-project-intake.md`, `docs/02.architecture/{README,AGENTS}.md`, `docs/03.specs/README.md`, and `docs/99.templates/registry.json` are updated in lockstep.
