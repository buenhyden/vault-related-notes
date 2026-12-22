---
title: "Derived Contract Suite Cleanup"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "QA Inspector"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0045-PLAN-0001"
parent_ids: ["SPEC-0045"]
initial_authorization: "SPEC-0045-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Derived Contract Suite Cleanup

## 문서 개요

### 목적과 독자

This Plan orders the work that carries out [SPEC-0045](spec.md). The project owner approved the approach on 2026-12-22, and the agent that does the work follows it.

### 책임과 적용 범위

It covers the contract tests and their support modules. What counts as done stays in the Spec, and the results go to the Task.

## 내용 계약

### 입력과 전제

The per-module Linux results at `ace342f`, the approved Spec, and the user's instruction of 2026-12-22 to write these documents and carry out the first stage on a work branch.

### 본문과 규칙

#### Overview

##### Outcome

Correct the stale tests first, then mark what is left as template-only or as an open failure. Rejected: skipping every failing module, because that would hide the real defects among them; and a list of excluded modules in the runner, because it would drop the passing tests of a module and carry no reason.

###### Scope

`tests/template_contract/**`, this package, its row in `docs/03.specs/README.md`, and the issued Spec number in `docs/99.templates/registry.json`.

##### Constraints

No production script, validation profile or workflow changes. An assertion may follow the current contract, but may not be removed or loosened. ADR-0029 stays as it is.

###### Risks and Mitigations

- A skip hides a defect: each marker names what the test needs, and an independent reviewer reads every one. Owner QA Inspector.
- A test is corrected toward a wrong contract: where two current authorities disagree, the test keeps its expectation and the conflict is recorded. Owner QA Inspector.
- A slow computer looks like a failure: modules with time or capacity limits are run again on their own.

###### Escalation

Stop and ask the project owner when a fix needs a production script, a Stage 00 policy or a Stage 99 form to change.

#### Dependencies

##### Prerequisites

A Linux environment with Git, Python and the packages the suite imports.

##### Shared Resources

WU1 and WU2 both write `tests/template_contract/**`. WU3 only reads it.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Stale names, headings and values follow the current contract | none | QA Inspector | `tests/template_contract/**` | AC-0003 | SPEC-0045-PLAN-0001-CHK-0003 |
| WU2 | Template-only tests carry a marker with a reason | WU1 | QA Inspector | `tests/template_contract/**` | AC-0002 | SPEC-0045-PLAN-0001-CHK-0002 |
| WU3 | Every remaining failure is named with its cause and owner | WU2 | QA Inspector | `docs/03.specs/0045-derived-contract-suite/**`, `docs/03.specs/README.md`, `docs/99.templates/registry.json` | AC-0001 | SPEC-0045-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0045-TSK-0001](01.tasks/tsk-0001-suite-cleanup.md) |
| WU2 | [SPEC-0045-TSK-0001](01.tasks/tsk-0001-suite-cleanup.md) |
| WU3 | [SPEC-0045-TSK-0001](01.tasks/tsk-0001-suite-cleanup.md) |

##### Dependency Edges

WU2 waits for WU1 because a stale name can hide what a test really needs. WU3 waits for WU2 because it records what neither of them resolved.

###### Change and Rollback

Only tests and documents change, so a revert commit restores the earlier state. The issued Spec number stays used after a revert.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0045-PLAN-0001-CHK-0001 | Only recorded open failures remain | The full suite in a clean Linux clone | local Python process | after WU2 | Task Results |
| SPEC-0045-PLAN-0001-CHK-0002 | The marker follows the workspace identity | `test_template_scope.py` | local Python process | after WU2 | Task Results |
| SPEC-0045-PLAN-0001-CHK-0003 | No check is weakened | The diff against `main` | independent reader | before acceptance | Task Results |

##### Selected Checks

CHK-0001 runs each module in its own process and compares it with the result at `ace342f`. CHK-0002 covers a derived, a template and an unreadable identity. CHK-0003 is a review by an agent that did not write the change.

##### Evidence Plan

Run the changed modules while working and the full suite once at the end. The commit-stage changed validation runs with the commit. Record the results in the Task.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. The marker's docstring states its rule where tests use it.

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
| implements | [SPEC-0045](spec.md) | The contract this Plan carries out |

### 외부 근거

None beyond the Spec.
