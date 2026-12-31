---
title: "Template Feedback"
version: "0.1.1"
type: "sdlc/plan"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0077-PLAN-0001"
parent_ids: ["SPEC-0077"]
initial_authorization: "SPEC-0077-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Template Feedback

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

The Skill is installed, connected and switched on, and the first report can start after the merge.

###### Scope

`.agents/**`, `.claude/**`, `.codex/**`, `.github/workflows/ci-global.yml`, `scripts/validation/**`, `tests/template_contract/runtime/test_skill_package_conformance.py`, `tests/template_contract/runtime/test_skill_catalog_agreement.py`, `tests/template_contract/runtime/test_session_analysis.py`, `tests/template_contract/documents/test_document_registration.py`, `tests/README.md`, `.github/repository-surface.md`, `docs/00.workspace/**`, `docs/03.specs/README.md`, `docs/99.templates/registry.json` and this Spec Package.

##### Constraints

- The common files of the Skill stay as the template publishes them; only `references/project.md` differs.
- No commit or push hook runs the tests of the Skill.
- This repository is public: no text of the template's private issues is copied, and the record leaves out the template's name.

###### Risks and Mitigations

- A report publishes something private: the Skill stops before such a text, and `references/project.md` names what no issue may hold. Owner: Ops Manager.
- The notice slows or stops a session start: the script waits at most five seconds for each call of Git, and each hook ignores its failure. Owner: Platform Engineer.

###### Escalation

Stop and ask the project owner before the merge.

#### Dependencies

##### Prerequisites

The architecture move of SPEC-0076 is on `main`.

##### Shared Resources

`docs/99.templates/registry.json` (`issued_high_water.SPEC` raised from `76` to `77`).

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The Skill, its hooks, its hosted test step, the checks and the documents | none | Platform Engineer | the paths under Scope | AC-0001; AC-0002 | SPEC-0077-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0077-TSK-0001](01.tasks/tsk-0001-template-feedback.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit of the merge undoes the change. `off` alone stops the notices. The issued number `77` stays reserved in `registry.json`.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0077-PLAN-0001-CHK-0001 | Contract tests and document checks pass | The working tree | local process and hosted runner | after WU1 | Task Results |

##### Selected Checks

The tests of the Skill, `runtime.py`, `documents.py contracts`, `documents.py cross-links`, `delivery.py workflows`, `readiness.py doc-readiness`, independent review and hosted PR CI.

##### Evidence Plan

Record each actual result in `SPEC-0077-TSK-0001`.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

The policies and guides are updated directly, so nothing remains to promote.

##### Consumer Updates

The Skill catalog, the maintenance procedure, the provider policy and the guide of `.codex/` name the Skill or its notice.
