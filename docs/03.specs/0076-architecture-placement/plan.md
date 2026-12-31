---
title: "Architecture Placement"
version: "0.1.3"
type: "sdlc/plan"
status: "approved"
owner: "System Architect"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0076-PLAN-0001"
parent_ids: ["SPEC-0076"]
initial_authorization: "SPEC-0076-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Architecture Placement

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

The current structure and the open designs have one folder each, and the five implemented documents have moved.

###### Scope

`docs/00.workspace/**`, `docs/01.requirements/**`, `docs/02.architecture/**`, `docs/05.operations/**`, `docs/99.templates/**`, `docs/README.md`, the links in open packages of `docs/03.specs/**`, `.agents/**`, `scripts/**`, `tests/**`, `README.md`, `CONTRIBUTING.md`, `DESIGN.md` and this Spec Package.

##### Constraints

- Each work unit is one pull request with its own Task, an independent review and hosted CI, and they merge in order. WU3 takes a further pull request, which completes its Task.
- The code and the settings decide whether a statement is implemented.
- The text and the links of finished Spec Packages do not change; `scripts/lib/policy_paths.py` maps the former paths.
- Each of the five documents is on `main` with a note that names its current document before it is deleted.

###### Risks and Mitigations

- A valid statement is lost: a reader who did not write the new documents compares both texts with the code. Owner: System Architect.
- A check ends in silence when its document moves: a lost owner table is a finding, with a test. Owner: Platform Engineer.
- A finished record points to a missing document: `scripts/lib/policy_paths.py` maps the former path and number. Owner: Platform Engineer.

###### Escalation

The project owner approved the three merges and the deletion of the five documents. Stop and ask when a statement and the code disagree and the right side is unclear.

#### Dependencies

##### Prerequisites

SPEC-0075 is merged.

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `75` to `76`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The rules, the decision form, the checks and their tests | none | System Architect | the paths under Scope, without the five documents | AC-0001 | SPEC-0076-PLAN-0001-CHK-0001 |
| WU2 | The baseline description, the decision record, a note in each of the five documents, and one folder and one section rule for diagrams | WU1 | System Architect | `docs/00.workspace/02.architecture/**`, `docs/01.requirements/**`, `docs/02.architecture/**`, `docs/00.workspace/03.process/0002-documentation-protocol.md`, `docs/99.templates/registry.json`, `CONTRIBUTING.md`, `scripts/lib/diagram_blocks.py`, `scripts/validation/docs_topology.py` and the tests of the two scripts | AC-0002 | SPEC-0076-PLAN-0001-CHK-0002 |
| WU3 | The links to the new documents and the deletion of the five documents | WU2 | System Architect | the paths under Scope | AC-0002; AC-0003 | SPEC-0076-PLAN-0001-CHK-0002 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0076-TSK-0001](01.tasks/tsk-0001-placement-rules.md) |
| WU2 | [SPEC-0076-TSK-0002](01.tasks/tsk-0002-current-structure.md) |
| WU3 | [SPEC-0076-TSK-0003](01.tasks/tsk-0003-remove-designs.md) |

##### Dependency Edges

WU2 depends on WU1, and WU3 depends on WU2.

Until WU3, `AD-0001` keeps the owner table, since two tables are ambiguous. WU3 changes these together: the owner table, the owners in the Requirement, the citation in this Spec, the map of moved designs and the deletion.

###### Change and Rollback

One revert commit of a merge undoes its work unit; undo the last one first. The deleted documents stay in the Git history. The issued number `76` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0076-PLAN-0001-CHK-0001 | Contract tests and document checks pass | The working tree | local process and hosted runner | after each work unit | Task Results |
| SPEC-0076-PLAN-0001-CHK-0002 | No valid meaning is lost or wrong | Old documents, new documents and code | independent reader | after WU2 and WU3 | Task Results |

##### Selected Checks

The affected contract tests, `documents.py contracts`, `documents.py cross-links`, `docs_relations.py`, `docs_a02b.py`, `readiness.py doc-readiness`, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in the Task of its work unit. SPEC-0076-TSK-0003 holds the record of the move and the acceptance of AC-0003. SPEC-0076-TSK-0002 holds the only decision row for AC-0002 and accepted the part of WU2; the deletion, the links and the statements that WU3 moved are the content of AC-0003.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| SPEC-0076-PLAN-0001-PRM-0001 | SPEC-0076 | System Architect | `docs/00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md` | Requirement owners, guides, `DESIGN.md`, tests and links | SPEC-0076-PLAN-0001-CHK-0002 | SPEC-0076-TSK-0003 |
| SPEC-0076-PLAN-0001-PRM-0002 | SPEC-0076 | System Architect | `docs/00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md` | Requirement owners and links | SPEC-0076-PLAN-0001-CHK-0002 | SPEC-0076-TSK-0003 |

###### Durable Meaning

The baseline description takes the components, boundaries, flows, invariants, trust boundaries, failure behavior, stores and accepted risks of AD-0001, and the decision on build and delivery of ADR-0029 as one line. The decision record takes the choice of the Wiki as the only search source from ADR-0031 and ADR-0032, because it protects a trust boundary. ADR-0030 was withdrawn; its choice stays only as a rejected one.

After the move, WU3 deletes these documents:

- `docs/02.architecture/01.descriptions/0001-vault-related-notes-architecture.md`; WU2 moved its two diagrams
- `docs/02.architecture/02.decisions/0029-plugin-build-and-delivery.md`
- `docs/02.architecture/02.decisions/0030-confirmed-index-update.md`
- `docs/02.architecture/02.decisions/0031-wiki-search-source.md`
- `docs/02.architecture/02.decisions/0032-wiki-only-search.md`

##### Consumer Updates

WU1 updates the checks, the policies and the guides. WU3 updates the links, the tests with the reachability of a `WS-ADR` and an empty Stage 02, `DESIGN.md` and `CONTRIBUTING.md`, and the map in `scripts/lib/policy_paths.py`.
