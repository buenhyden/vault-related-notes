---
title: "Smaller Panel Responses"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0059-PLAN-0001"
parent_ids: ["SPEC-0059"]
initial_authorization: "SPEC-0059-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Smaller Panel Responses

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

The candidate query keeps its text, because a heading-only best chunk takes its excerpt from the next chunk. Only the vectors move to a second request. Rejected: reading the text in the second request, because it needs more ids or loses those excerpts; the grouped query, because the gateway does not allow its route; and a cache service such as Valkey, because the panel already caches in memory and the plugin would need a second service and credential.

###### Scope

`src/core.ts`, `tests/application/**`, `CHANGELOG.md`, `docs/**`: the issued Spec number in the Registry, the Stage 03 index and this package.

##### Constraints

No new dependency, no write access and no change on the server. The second request uses `/points`, which the route list in the server's configuration repository allows as read on 2026-12-25.

###### Risks and Mitigations

- Two requests can be slower than one on a slow server. A measurement on the real server decides the merge. Owner Frontend Engineer.
- Qdrant does not promise the order of the points. The vectors are matched by id. Owner Frontend Engineer.

###### Escalation

Stop and ask the project owner when the measurement shows a slower panel or the read-only key refuses the second request.

#### Dependencies

##### Prerequisites

This work waits for no other package.

##### Shared Resources

The Registry: the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Vectors only for the shown notes | none | Frontend Engineer | `src/core.ts`, `tests/application/**`, `CHANGELOG.md`, `docs/**` | AC-0001; AC-0002 | SPEC-0059-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0059-TSK-0001](01.tasks/tsk-0001-read-shown-vectors.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier files. The issued Spec number stays used.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0059-PLAN-0001-CHK-0001 | The panel shows the same notes and lines | The plugin tests and the diff | local process, hosted runner and independent reader | after WU1 | Task Results |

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

This package promotes nothing. `CHANGELOG.md` describes the change.

##### Consumer Updates

`CHANGELOG.md` describes the change.
