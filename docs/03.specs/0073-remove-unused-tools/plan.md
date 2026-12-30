---
title: "Remove Unused Tools"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0073-PLAN-0001"
parent_ids: ["SPEC-0073"]
initial_authorization: "SPEC-0073-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Remove Unused Tools

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

The repository holds no settings for tools it does not use, and Gitleaks alone looks for secrets.

###### Scope

`scripts/**`, `.github/**`, `tests/**`, the settings files in the repository root, `.agents/**`, the rendered provider files, `docs/00.workspace/**`, `docs/99.templates/**` and this Spec Package.

##### Constraints

- Remove only; add no dependency.
- A check goes only when another check still finds the same fault.
- Completed Spec Packages stay as they are.

###### Risks and Mitigations

- A removed branch was still used: the contract tests and the hosted checks run on the result. Owner: Platform Engineer.
- Gitleaks misses a value that the script found: both ran on the same made-up values before the script's scan was removed. Owner: Platform Engineer.

###### Escalation

Stop and ask the project owner before the merge.

#### Dependencies

##### Prerequisites

SPEC-0072 is merged.

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `72` to `73`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The removal, its tests and the documents | none | Platform Engineer | the paths under Scope | AC-0001; AC-0002 | SPEC-0073-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0073-TSK-0001](01.tasks/tsk-0001-remove-unused-tools.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the removed parts. The issued number `73` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0073-PLAN-0001-CHK-0001 | Contract tests and document checks pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

The contract tests, `documents.py contracts`, `documents.py cross-links`, `workspace.py script-inventory`, `readiness.py doc-readiness`, a Gitleaks scan, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0073-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

The policies and guides are updated directly, so nothing remains to promote.

##### Consumer Updates

`scripts/README.md` and the Stage 00 policies describe the remaining tools.
