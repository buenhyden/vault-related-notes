---
title: "Agent Surface Refresh"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0046-PLAN-0001"
parent_ids: ["SPEC-0046"]
initial_authorization: "SPEC-0046-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Agent Surface Refresh

## 문서 개요

### 목적과 독자

This Plan orders the work that carries out [SPEC-0046](spec.md). The project owner directed the work on 2026-12-22, and the agent that does it follows this order.

### 책임과 적용 범위

It covers the agent surface, its hooks and tests, and the READMEs. What counts as done stays in the Spec, and the results go to the Task.

## 내용 계약

### 입력과 전제

Three read-only audits of the READMEs, the agent sources and the Stage 00 policies, and the official provider pages the Spec cites.

### 본문과 규칙

#### Overview

##### Outcome

Configure models and hooks first, because the documents describe them; then correct the documents; then review. Rejected: editing generated adapters by hand, because the renderer would overwrite them.

###### Scope

`.agents/**`, `.claude/**`, `.codex/**`, `docs/**` policies and READMEs, `scripts/**` hook code and catalog, `tests/**`, `.pre-commit-config.yaml`, `.github/repository-surface.md` and this package.

##### Constraints

No prohibition, limit, approval gate, safety rule or permission changes. ADR-0029 stays as it is.

###### Risks and Mitigations

- The account may not offer a released Codex model: the Task records it for the project owner. Owner Governance Architect.
- A guard denial now really stops Antigravity tools: Provider Support states the effect and the recovery route. Owner Governance Architect.
- A corrected sentence contradicts another file: an independent reviewer searches for siblings. Owner Code Reviewer.

###### Escalation

Stop and ask the project owner when a finding needs a safety rule, a permission or a Stage 99 form to change.

#### Dependencies

##### Prerequisites

The project validation environment and a Linux environment for the contract tests.

##### Shared Resources

SPEC-0045 also raises the issued Spec number in the Registry and edits contract tests on its own branch. Issued numbers may leave no gap, so SPEC-0045 merges first.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | Models are configured and the adapters regenerated | none | Governance Architect | `.agents/**`, `.claude/**`, `.codex/**` | AC-0001 | SPEC-0046-PLAN-0001-CHK-0001 |
| WU2 | Hooks, guard and capture follow the provider contracts | WU1 | Governance Architect | `.agents/hooks.json`, `.codex/hooks.json`, `scripts/**`, `tests/**` | AC-0002 | SPEC-0046-PLAN-0001-CHK-0002 |
| WU3 | Documents match the repository and each other | WU2 | Governance Architect | `.agents/**`, `docs/**`, `README.md`, `.pre-commit-config.yaml`, `.github/repository-surface.md` | AC-0003 | SPEC-0046-PLAN-0001-CHK-0003 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0046-TSK-0001](01.tasks/tsk-0001-surface-refresh.md) |
| WU2 | [SPEC-0046-TSK-0001](01.tasks/tsk-0001-surface-refresh.md) |
| WU3 | [SPEC-0046-TSK-0001](01.tasks/tsk-0001-surface-refresh.md) |

##### Dependency Edges

WU3 describes what WU1 and WU2 configure, so it follows them.

###### Change and Rollback

A revert commit restores the earlier files. The issued Spec number stays used after a revert.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0046-PLAN-0001-CHK-0001 | Adapters equal their sources | Both role manifests | local Python process | after WU1 | Task Results |
| SPEC-0046-PLAN-0001-CHK-0002 | Hooks behave as stated | Synthetic hook input | local Python process | after WU2 | Task Results |
| SPEC-0046-PLAN-0001-CHK-0003 | Text matches the repository | The diff against `main` | independent reader | before acceptance | Task Results |

##### Selected Checks

CHK-0001 runs the renderer with `--check`. CHK-0002 runs the runtime tests. CHK-0003 is a review by an agent that did not write the change. The document and governance checks run once on the final input.

##### Evidence Plan

Record the results in the Task. The commit-stage changed validation runs with the commit.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. The changed policies and provider documents already state the durable rules.

##### Consumer Updates

No consumer outside the write scope needs a change.

## 적용과 확인

### 적용 방법

Work through the Work Units in order.

### 확인 기준

Record actual commands, failures and checks not run in the Task.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| implements | [SPEC-0046](spec.md) | The contract this Plan carries out |

### 외부 근거

None beyond the Spec.
