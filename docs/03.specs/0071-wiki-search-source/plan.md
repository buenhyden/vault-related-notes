---
title: "Wiki Search Source"
version: "0.1.1"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0071-PLAN-0001"
parent_ids: ["SPEC-0071"]
initial_authorization: "SPEC-0071-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Wiki Search Source

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

The plugin can use the Wiki, off by default, and is ready for a comparison on real notes.

###### Scope

`src/**`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `CLAUDE.md`, `docs/**` and this Spec Package.

##### Constraints

- This repository is public: no address, token, computer name or note name in code, tests or records.
- Write the client new from the API's contract; copy no code from another repository.
- Add no dependency; TypeScript stays at the version that `main` pins.

###### Risks and Mitigations

- The API changes before the first real test: `src/wiki.ts` is the only file that knows its shape. Owner: Frontend Engineer.
- Similarities of another model hide or show too much: the Wiki has its own lowest similarity, unset until the comparison. Owner: Frontend Engineer.

###### Escalation

Stop and ask the project owner before the merge, a release, a change of the default source or any removal.

#### Dependencies

##### Prerequisites

Builds on `main` (`4686f2c`). A real test needs the deployed Wiki, the registered vault, an open gateway route and a token, each approved by the project owner.

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `70` to `71`, `issued_high_water.ADR` from `30` to `31`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The Wiki client, the source setting, their tests, the decision and the user documentation | none | Frontend Engineer | the paths under Scope | AC-0001; AC-0002; AC-0003 | SPEC-0071-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0071-TSK-0001](01.tasks/tsk-0001-wiki-search-source.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

The setting goes back to Qdrant at once. One revert commit restores `main`. The issued numbers `71` and `31` stay reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0071-PLAN-0001-CHK-0001 | Plugin tests and the document contracts pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

`npm run check`, `documents.py contracts`, `documents.py cross-links`, `documents.py lifecycle`, `readiness.py doc-readiness`, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0071-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

ADR-0031, REQ-0001 and AD-0001 are updated directly, so nothing remains to promote.

##### Consumer Updates

`README.md` describes the setting.
