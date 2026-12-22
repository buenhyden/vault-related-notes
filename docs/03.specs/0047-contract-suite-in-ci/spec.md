---
title: "Contract Suite in CI and Open Policy Conflicts"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0047"
initial_authorization: "SPEC-0047-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Contract Suite in CI and Open Policy Conflicts

## 문서 개요

### 목적과 독자

This Spec states how the contract tests become a required check of a pull request, and how the open conflicts between policy, Registry and code are settled. The project owner and the agents that implement and review the change read it.

### 책임과 적용 범위

It owns the result of those two changes and how it is accepted. The [Plan](plan.md) owns how the work is done and the [Task](01.tasks/tsk-0001-suite-in-ci.md) owns the execution record.

## 내용 계약

### 입력과 전제

The input is `main` at `a2ef401`. The [SPEC-0045 Task](../0045-derived-contract-suite/01.tasks/tsk-0001-suite-cleanup.md) lists 19 failing contract test modules, and the [SPEC-0046 Task](../0046-agent-surface-refresh/01.tasks/tsk-0001-surface-refresh.md) lists eight open conditions. CI runs no contract test.

### 본문과 규칙

#### Overview

##### Goal

A pull request that breaks a repository contract cannot merge, and one question has one answer in policy, Registry and code.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) is the only architecture decision record here. It covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

Agents and maintainers who open or review a pull request here.

#### Scope

##### In Scope

- The frozen generation-10 form returns to the bytes its pinned digest names.
- Each of the 19 failing modules is corrected at its cause: the code, the document or the stale expectation.
- A `contract-tests` job runs the whole suite on every pull request, and `CI Result / selected checks` fails when it does not succeed.
- The eight conditions of SPEC-0046 are settled as the decision table states.

| Condition | Decision |
| --- | --- |
| Self-hosted worker for PR code | The policy states the GitHub-hosted runners in use; the self-hosted rules apply once such a runner is adopted |
| Stage 98 inspection | Validation judges the four archive fields and not the form of the body; the policy also names the identifiers that the relation check reads |
| Stage 02 documents in Stage 98 | A superseded or withdrawn registered document moves there, as the Registry, the Documentation Protocol and the Stage 02 router say; unregistered drafts do not |
| `governance:readme-workspace` | The profile and its form are removed, because no README under `.workspace/**` is tracked |
| Glossary names of the transient tree and `dev` | Edition 4.0.1 names `.workspace/**` and the template repository's `dev` branch; the 4.0.0 snapshot stays |
| Session capture lock | The policy states that capture and its analysis take no operating-system lock, and what can happen without it |
| Antigravity session model | Accepted limit of the provider; Provider Support states the start command |
| Guard in a linked worktree | The guard reads the identity of the main worktree |

##### Out of Scope

The plugin source, the suite on native Windows, the branch protection settings, the `regression` profile of the template, and a new lock for session capture.

#### Behavior Contract

##### Inputs and Outputs

- The job checks out the pull request candidate, installs the pinned tools and runs `python3 scripts/qa/contract-shards.py`.
- The guard resolves the main worktree from Git's own pointer files and starts no process for it.

##### Failure Behavior

- A failed, cancelled or skipped `contract-tests` job fails the required aggregate.
- An error while the guard resolves the main worktree denies the call.
- `memory-store.py` refuses an unsupported platform before it calls Git.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0047-CHK-0001 | The suite passes and gates a pull request | The pull request candidate | hosted job and required aggregate | every pull request | SPEC-0047-VER-0001 |
| SPEC-0047-CHK-0002 | The changed code keeps its failure behavior | A linked worktree, an unsupported platform and a failed job result | local Python process | every change to that code | SPEC-0047-VER-0002 |
| SPEC-0047-CHK-0003 | Each settled condition has one answer | The diff against `main` | independent reader | before acceptance | SPEC-0047-VER-0003 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | Every contract test passes or is skipped with a reason in the `contract-tests` job, and the aggregate fails for any other result of that job | REQ-0001-NFR-0003 |
| AC-0002 | The guard reads the main worktree's identity from a linked worktree, and the memory store refuses before it calls Git | REQ-0001-NFR-0003 |
| AC-0003 | Policy, Registry and code agree on each of the eight conditions, and no check is weakened to pass | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0047-VER-0001 | AC-0001 | The hosted job result and the aggregate's test | contract-test | The Task's Results |
| SPEC-0047-VER-0002 | AC-0002 | The guard and memory store tests pass | behavior-test | `tests/template_contract/runtime/` |
| SPEC-0047-VER-0003 | AC-0003 | A read-only review of the diff | manual-review | The Task's Results |

An independent reviewer judges SPEC-0047-VER-0003.

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0047-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0047-VER-0002 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0003 | SPEC-0047-VER-0003 |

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

None. The findings come from this repository's own files and test runs.
