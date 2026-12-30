---
title: "Active Button Text and 0.9.1"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0068-PLAN-0001"
parent_ids: ["SPEC-0068"]
initial_authorization: "SPEC-0068-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Active Button Text and 0.9.1

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Release `0.9.1` shows readable text on active buttons with a wallpaper snippet.

###### Scope

`styles.css`, `tests/application/**`, `DESIGN.md`, `README.md`, `CHANGELOG.md`, `manifest.json`, `package.json`, `package-lock.json`, `docs/**` and this Spec Package.

##### Constraints

- Host variables stay first (`DESIGN.md`), except the text on accent fills, which the project owner approved as a fixed plugin colour on 2026-12-30.
- Add no dependency; TypeScript stays at `7.0.2`.

###### Risks and Mitigations

- Another snippet changes a different variable: the unit test refuses a host background as a `color` or `fill`; it does not cover other variables. Owner: Frontend Engineer.

###### Escalation

Stop and ask the project owner before a new function, a dependency or a fixed plugin colour that overrides a theme.

#### Dependencies

##### Prerequisites

Builds on `main` (`0c93f72`, release `0.9.0`).

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `67` to `68`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Text colour on accent fills, its test, the design contract and the version | none | Frontend Engineer | the paths under Scope | AC-0001; AC-0002 | SPEC-0068-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0068-TSK-0001](01.tasks/tsk-0001-active-button-text.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores `main`. A published release is corrected by a patch release. The issued Spec number `68` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0068-PLAN-0001-CHK-0001 | Plugin tests, the measurement and the document contracts pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

`npm run check`, the rendered contrast measurement, `documents.py contracts`, `documents.py cross-links`, `documents.py lifecycle`, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0068-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

`DESIGN.md` is updated directly, so nothing remains to promote.

##### Consumer Updates

`README.md` and the architecture descriptions name version `0.9.1`.
