---
title: "Settings That Show Real Failures"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0058-PLAN-0001"
parent_ids: ["SPEC-0058"]
initial_authorization: "SPEC-0058-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Settings That Show Real Failures

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

The two checks reuse the code that the panel and the search window run. Rejected: a check of each service on its own, because the CLI already covers Node, Ollama and Qdrant in one run; and a delay timer for typed text, because the browser already reports when a field is left.

###### Scope

`src/core.ts`, `src/main.ts`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `docs/**`: the issued Spec number in the Registry, the Stage 03 index and this package.

##### Constraints

No new dependency and no write access. No setting or environment value appears in a message.

###### Risks and Mitigations

- Closing the settings can remove a field before the browser reports the change. The tab also saves when it is hidden. Owner Frontend Engineer.
- A server can repeat a sent credential in its error text. The text is masked and shortened. Owner Frontend Engineer.

###### Escalation

Stop and ask the project owner when a fix needs a write key or a change on the Qdrant server.

#### Dependencies

##### Prerequisites

This work waits for no other package.

##### Shared Resources

The Registry: the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Settings that show real failures and save once | none | Frontend Engineer | `src/**`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `docs/**` | AC-0001; AC-0002 | SPEC-0058-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0058-TSK-0001](01.tasks/tsk-0001-show-real-failures.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier files. The saved settings keep their format. The issued Spec number stays used.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0058-PLAN-0001-CHK-0001 | The settings work and show no credential | The plugin tests and the diff | local process, hosted runner and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs the new tests on the earlier and the new source, `npm run check`, the coverage check, the document validators and an independent read-only review.

##### Evidence Plan

Record the results in the Task. The hosted pull request runs the tests again.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. `README.md` describes the settings.

##### Consumer Updates

`README.md` and `CHANGELOG.md` describe the change.
