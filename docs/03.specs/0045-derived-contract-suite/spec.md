---
title: "Derived Contract Suite Cleanup"
version: "0.2.0"
type: "sdlc/spec"
status: "approved"
owner: "QA Inspector"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0045"
initial_authorization: "SPEC-0045-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Derived Contract Suite Cleanup

## 문서 개요

### 목적과 독자

This Spec states how the contract tests under `tests/template_contract/` are made to tell the truth in this derived repository. The project owner and the agents that implement and review the change read it.

### 책임과 적용 범위

It owns which contract tests apply here, how an inapplicable test is marked, and how the result is accepted. The [Plan](plan.md) owns how the work is done and the [Task](01.tasks/tsk-0001-suite-cleanup.md) owns the execution record.

## 내용 계약

### 입력과 전제

The input is `main` at `ace342f`. On Linux, 140 of the 214 test modules pass there and 74 fail. `scripts/validation/profiles.py` marks the whole suite `template_only`, so neither CI nor `validate` runs it in this repository and nothing reported those failures.

### 본문과 규칙

#### Overview

##### Goal

A failing contract test in this repository means a defect. Today a failure can also mean a stale path or a document that only the template has, so a new defect cannot be told apart.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) is the only architecture decision record here. It covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

Agents and maintainers who run the contract suite here, and the later change that decides whether CI runs it.

#### Scope

##### In Scope

- Tests that still name a moved folder, an earlier heading level or an earlier contract value follow the current one.
- Tests that need documents, history or an identity that only the template has are skipped in a derived workspace, each with its reason.
- Failures caused by the local environment are told apart from the others.

Open question, owner the project owner: whether the frozen generation-10 form is restored or its pinned digest is raised. No criterion depends on the answer; the affected tests stay failing until it is decided.

##### Out of Scope

The production scripts, the validation profiles, the workflows and the Stage 99 contracts, apart from the issued Spec number. Running the suite in CI needs its own approval. Porting the suite to Windows is also excluded.

#### Behavior Contract

##### Inputs and Outputs

- A test marked template-only is skipped when `workspace_mode` is `derived` and runs when it is `template`. The skip message states what the test needs.
- A corrected test keeps its assertion and follows the current contract that a production script or governed document states.
- Test discovery still finds every earlier test. Splitting a test may add one.

##### Failure Behavior

- An unreadable workspace identity fails the run and never skips a test.
- A failure that points to a possible production defect stays failing and is recorded in the Task with its owner. It is not skipped.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0045-CHK-0001 | Only recorded open failures remain | The full suite in a clean Linux clone | local Python process | every change to the suite in this package | SPEC-0045-VER-0001 |
| SPEC-0045-CHK-0002 | A template-only skip follows the workspace identity | A derived, a template and an unreadable identity | local Python process | every change to the marker | SPEC-0045-VER-0002 |
| SPEC-0045-CHK-0003 | No check is weakened | The diff against `main` | independent reader | before acceptance | SPEC-0045-VER-0003 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | In a clean Linux clone, every contract test passes, is skipped with a reason, or is named in the Task as an open failure with its cause and owner | REQ-0001-NFR-0003 |
| AC-0002 | A template-only test is skipped in a derived workspace, runs in a template workspace, and fails when the identity cannot be read | REQ-0001-NFR-0003 |
| AC-0003 | No production script, profile or workflow changes, and no assertion is removed or weakened | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0045-VER-0001 | AC-0001 | The per-module result of the full suite | contract-test | The Task's Results |
| SPEC-0045-VER-0002 | AC-0002 | The marker's own test passes | behavior-test | `tests/template_contract/workspace/test_template_scope.py` |
| SPEC-0045-VER-0003 | AC-0003 | A read-only review of the diff | manual-review | The Task's Results |

An independent reviewer judges SPEC-0045-VER-0003.

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0045-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0045-VER-0002 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0003 | SPEC-0045-VER-0003 |

## 적용과 확인

### 적용 방법

Implement in the order of the Plan's Work Units.

### 확인 기준

Record actual commands, failures and checks not run in the Task. The project owner decides acceptance; passing checks do not replace that decision.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| requires | [REQ-0001](../../01.requirements/0001-project-intake.md) | The owning Requirement |

### 외부 근거

None. The findings come from this repository's own test runs.
