---
title: "Python Checks"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0075-PLAN-0001"
parent_ids: ["SPEC-0075"]
initial_authorization: "SPEC-0075-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Python Checks

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

One tool owns each kind of check on Python, at the edit, at the commit and on a pull request.

###### Scope

`.ruff.toml`, `ty.toml`, `bandit.yaml`, `.pre-commit-config.yaml`, `scripts/**`, `tests/**`, `.github/**`, `.agents/**`, `.claude/**`, `.codex/**`, `README.md`, `CONTRIBUTING.md`, `docs/00.workspace/**`, `docs/05.operations/**`, `docs/99.templates/registry.json` and this Spec Package.

##### Constraints

- The Python tools behave as before.
- Bandit goes only after a comparison shows what Ruff does not find.
- Completed Spec Packages stay as they are.

###### Risks and Mitigations

- The removal of an unused import breaks a module that hands the name on: ty checks names and module attributes, and the contract tests run. Owner: Platform Engineer.
- A rule that is off hides a fault: `ty.toml` lists each one with its count, so it can be turned on later. Owner: Platform Engineer.

###### Escalation

Stop and ask the project owner before the merge.

#### Dependencies

##### Prerequisites

SPEC-0074 is merged.

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `74` to `75`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Ruff, ty, the edit check, their tests and the documents | none | Platform Engineer | the paths under Scope | AC-0001; AC-0002 | SPEC-0075-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0075-TSK-0001](01.tasks/tsk-0001-python-checks.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit of the merge undoes the change. The issued number `75` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0075-PLAN-0001-CHK-0001 | Contract tests and document checks pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

The Ruff and ty hooks, the affected contract tests, `documents.py contracts`, `documents.py cross-links`, `workspace.py script-inventory`, `readiness.py doc-readiness`, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0075-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

The policies and guides are updated directly, so nothing remains to promote.

##### Consumer Updates

The guides, the Stage 00 policies, the role of the Platform Engineer and `scripts/README.md` name Ruff and ty and no longer name Bandit.
