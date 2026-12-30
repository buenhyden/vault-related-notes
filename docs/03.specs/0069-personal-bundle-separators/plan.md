---
title: "Personal Bundle Separators and 0.9.2"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0069-PLAN-0001"
parent_ids: ["SPEC-0069"]
initial_authorization: "SPEC-0069-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Personal Bundle Separators and 0.9.2

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Release `0.9.2` excludes the personal bundle for the same paths as the search CLI.

###### Scope

`src/core.ts`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `manifest.json`, `package.json`, `package-lock.json`, `docs/**` and this Spec Package.

##### Constraints

- The CLI rule is the source; the plugin adds no meaning of its own.
- Add no dependency; TypeScript stays at `7.0.2`.

###### Risks and Mitigations

- The CLI rule changes again: the fixture records the commit and both blobs, so a comparison finds it. Owner: Frontend Engineer.

###### Escalation

Stop and ask the project owner before a new function, a dependency or a change in blog-data.

#### Dependencies

##### Prerequisites

Builds on `main` (`4132701`, release `0.9.1`) and blog-data commit `c2a4a31830`.

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `68` to `69`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The personal-bundle rule, its fixture, the pinned commit and the version | none | Frontend Engineer | the paths under Scope | AC-0001; AC-0002 | SPEC-0069-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0069-TSK-0001](01.tasks/tsk-0001-personal-bundle-separators.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores `main`. A published release is corrected by a patch release. The issued Spec number `69` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0069-PLAN-0001-CHK-0001 | Plugin tests and the document contracts pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

`npm run check`, `documents.py contracts`, `documents.py cross-links`, `documents.py lifecycle`, `readiness.py doc-readiness`, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0069-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

AD-0001 and the fixture are updated directly, so nothing remains to promote.

##### Consumer Updates

`README.md` and AD-0001 name the new blog-data commit; they and the workspace description name version `0.9.2`.
