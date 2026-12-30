---
title: "Wiki Only Search"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0072-PLAN-0001"
parent_ids: ["SPEC-0072"]
initial_authorization: "SPEC-0072-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Wiki Only Search

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

The plugin uses the Wiki alone and is ready to merge once the owner has compared the results on real notes.

###### Scope

`src/**`, `styles.css`, `tests/application/**`, `manifest.json`, `package.json`, `.env.example`, `AGENTS.md`, `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `DESIGN.md`, `.agents/knowledge/project-map.md`, `.github/**`, `docs/**` and this Spec Package.

##### Constraints

- This repository is public: no address, token, computer name or note name in code, tests or records.
- Remove only; add no feature and no dependency.
- Completed Spec Packages stay as they are.

###### Risks and Mitigations

- The Wiki's results are worse than the old ones: the merge waits for a comparison on real notes. Owner: Frontend Engineer.
- The user goes back to `0.9.2` and finds the Qdrant keys gone: `README.md` and `CHANGELOG.md` say so. Owner: Frontend Engineer.

###### Escalation

Stop and ask the project owner before the merge, a release or any deletion on a server.

#### Dependencies

##### Prerequisites

Builds on SPEC-0071 (pull request 77), which is merged first.

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `71` to `72`, `issued_high_water.ADR` from `31` to `32`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The removal, its tests, the decision and the documents | none | Frontend Engineer | the paths under Scope | AC-0001; AC-0002; AC-0003 | SPEC-0072-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0072-TSK-0001](01.tasks/tsk-0001-wiki-only-search.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores both sources. The issued numbers `72` and `32` stay reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0072-PLAN-0001-CHK-0001 | Plugin tests and the document contracts pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

`npm run check`, `documents.py contracts`, `documents.py cross-links`, `documents.py lifecycle`, `readiness.py doc-readiness`, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0072-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

ADR-0032, REQ-0001 and AD-0001 are updated directly, so nothing remains to promote.

##### Consumer Updates

`README.md` describes the settings and the way back.
