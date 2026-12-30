---
title: "Visible Hidden Characters"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0070-PLAN-0001"
parent_ids: ["SPEC-0070"]
initial_authorization: "SPEC-0070-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Visible Hidden Characters

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Hidden characters in note text are visible in the plugin, and links are unchanged.

###### Scope

`src/**`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `docs/**` and this Spec Package.

##### Constraints

- Change what is displayed only, never the stored or copied text.
- Write the rule new; copy no code from another repository.
- Add no dependency; TypeScript stays at `7.0.2`.

###### Risks and Mitigations

- A later screen shows raw text: the view test looks at every text and label in the panel, the graph and the search, with hidden characters in the open note, a result, a folder, a message and an error. Owner: Frontend Engineer.

###### Escalation

Stop and ask the project owner before a new setting, a dependency or a release.

#### Dependencies

##### Prerequisites

Builds on `main` (`6db7548`, release `0.9.2`).

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `69` to `70`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The display rule, its use on every screen, its tests and the user documentation | none | Frontend Engineer | the paths under Scope | AC-0001; AC-0002 | SPEC-0070-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0070-TSK-0001](01.tasks/tsk-0001-visible-hidden-characters.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores `main`. The issued Spec number `70` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0070-PLAN-0001-CHK-0001 | Plugin tests and the document contracts pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

`npm run check`, `documents.py contracts`, `documents.py cross-links`, `documents.py lifecycle`, `readiness.py doc-readiness`, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0070-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

`README.md` is updated directly, so nothing remains to promote.

##### Consumer Updates

`README.md` describes the display.
