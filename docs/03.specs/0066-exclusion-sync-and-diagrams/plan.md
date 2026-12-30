---
title: "Search CLI Exclusion Sync and Governed Diagrams"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0066-PLAN-0001"
parent_ids: ["SPEC-0066"]
initial_authorization: "SPEC-0066-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Search CLI Exclusion Sync and Governed Diagrams

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

The personal bundle never appears in the plugin, and three governed diagrams describe the plugin.

###### Scope

`src/core.ts`, `src/main.ts`, `tests/application/**`, `README.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `docs/**`, `scripts/lib/document_validation.py`, `scripts/lib/diagram_blocks.py`, `scripts/validation/docs_topology.py`, `scripts/validation/documents.py`, `scripts/README.md`, `tests/template_contract/documents/**` and this Spec Package.

##### Constraints

- Read only code from blog-data; open no personal note.
- Add no dependency.

###### Risks and Mitigations

- The CLI rule changes again: the fixture names the commit and blob it was generated from. Owner: Frontend Engineer.
- A diagram grows stale: Documentation Protocol R82 binds the source and the SVG to the change that alters the flow. Owner: System Architect.

###### Escalation

Stop and ask the project owner before a change to blog-data, the index or the plugin's styles.

#### Dependencies

##### Prerequisites

Builds on `main` (`5b2f248`, release `0.8.0`) and blog-data commit `c9b2decaec`.

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `65` to `66`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Exclusion rule, connection check, tests, baseline, diagrams and diagram rule | none | Frontend Engineer | the paths under Scope | AC-0001; AC-0002 | SPEC-0066-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0066-TSK-0001](01.tasks/tsk-0001-exclusion-sync-and-diagrams.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores `main`. The issued Spec number `66` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0066-PLAN-0001-CHK-0001 | Plugin tests, document contracts and diagram tests pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

`npm run check`, `documents.py contracts`, `documents.py cross-links`, `documents.py lifecycle`, `readiness.py doc-readiness`, the diagram tests, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0066-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

`README.md`, `AD-0001`, `WS-AD-0002` and the Documentation Protocol are updated directly, so nothing remains to promote.

##### Consumer Updates

`CONTRIBUTING.md` and the description README point to the diagrams and their rule.
