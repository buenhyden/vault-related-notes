---
title: "Contract Suite in CI and Open Policy Conflicts"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0047-PLAN-0001"
parent_ids: ["SPEC-0047"]
initial_authorization: "SPEC-0047-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Contract Suite in CI and Open Policy Conflicts

## 문서 개요

### 목적과 독자

This Plan orders the work that carries out [SPEC-0047](spec.md). The project owner approved the approach on 2026-12-22, and the agent that does the work follows it.

### 책임과 적용 범위

It covers the failing tests with their causes, the CI job and the policy texts. What counts as done stays in the Spec, and the results go to the Task.

## 내용 계약

### 입력과 전제

The open failures of SPEC-0045, the open conditions of SPEC-0046, and the user's instruction of 2026-12-22 to review and settle them.

### 본문과 규칙

#### Overview

##### Outcome

Correct the causes first, then make the suite a required result. Rejected: removing the `template_only` mark of the `regression` leaf, because the authoring stage would then need Linux on every computer; a separate workflow, because `main` requires only the existing aggregate; and raising the pinned digest of the frozen form, because a frozen edition may not change.

###### Scope

`tests/template_contract/**`, `scripts/**`, `.github/**`, `.agents/**`, the generated provider adapters, `docs/00.workspace/**`, `docs/99.templates/**`, `docs/01.requirements/0001-project-intake.md`, `docs/05.operations/01.guides/0003-qa-cicd-workflow.md`, the root `README.md`, `tests/README.md`, `docs/03.specs/README.md` and this package.

##### Constraints

Provider adapters come from the renderer. An earlier edition of a contract keeps its bytes and its digest. ADR-0029 stays as it is.

###### Risks and Mitigations

- The suite makes every pull request wait: it runs in parallel groups and beside the other checks. Owner Platform Engineer.
- A test that depends on time fails on a busy runner: the job limits its groups to the runner's processors. Owner QA Inspector.
- A policy is corrected toward the wrong side: the machine contract and the documents that already agree decide, and a reviewer reads each decision. Owner Governance Architect.

###### Escalation

Stop and ask the project owner when a fix needs a changed branch protection setting or a weaker check.

#### Dependencies

##### Prerequisites

A Linux environment with Git, Python and the packages the suite imports.

##### Shared Resources

WU1 and WU3 both write `docs/99.templates/registry.json`; one agent does them in order.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The 19 failing modules pass at their cause | none | Platform Engineer | `tests/template_contract/**`, `scripts/**`, `.agents/roles/**`, `docs/99.templates/**`, `docs/01.requirements/0001-project-intake.md`, `README.md` | AC-0002 | SPEC-0047-PLAN-0001-CHK-0002 |
| WU2 | The suite is part of the required aggregate | WU1 | Platform Engineer | `.github/**`, `scripts/validation/workflow_phase.py`, `tests/template_contract/delivery/**`, `docs/05.operations/01.guides/0003-qa-cicd-workflow.md`, `tests/README.md` | AC-0001 | SPEC-0047-PLAN-0001-CHK-0001 |
| WU3 | The eight conditions are settled | none | Governance Architect | `docs/00.workspace/**`, `.agents/**`, `docs/99.templates/**`, `scripts/**`, `docs/03.specs/**` | AC-0003 | SPEC-0047-PLAN-0001-CHK-0003 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0047-TSK-0001](01.tasks/tsk-0001-suite-in-ci.md) |
| WU2 | [SPEC-0047-TSK-0001](01.tasks/tsk-0001-suite-in-ci.md) |
| WU3 | [SPEC-0047-TSK-0001](01.tasks/tsk-0001-suite-in-ci.md) |

##### Dependency Edges

WU2 waits for WU1 because a failing suite would block every pull request.

###### Change and Rollback

A revert commit restores the earlier state. The issued Spec number stays used after a revert.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0047-PLAN-0001-CHK-0001 | The suite passes and gates a pull request | The pull request candidate | hosted job and required aggregate | after WU2 | Task Results |
| SPEC-0047-PLAN-0001-CHK-0002 | The changed code keeps its failure behavior | The corrected modules | local Python process | after WU1 | Task Results |
| SPEC-0047-PLAN-0001-CHK-0003 | Each settled condition has one answer | The diff against `main` | independent reader | before acceptance | Task Results |

##### Selected Checks

CHK-0001 reads the hosted job of the pull request. CHK-0002 runs the corrected modules on Linux. CHK-0003 is a review by an agent that did not write the change.

##### Evidence Plan

Run the corrected modules while working and the full suite with the CI command once before the pull request. The commit-stage changed validation runs with the commit. Record the results in the Task.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. The settled rules are written in their current policy owners.

##### Consumer Updates

No consumer needs an update, because nothing is promoted.

## 적용과 확인

### 적용 방법

Work through the Work Units in order.

### 확인 기준

Record actual commands, failures and checks not run in the Task.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| implements | [SPEC-0047](spec.md) | The contract this Plan carries out |

### 외부 근거

None beyond the Spec.
