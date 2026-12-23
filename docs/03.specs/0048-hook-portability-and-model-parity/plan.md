---
title: "Hook Portability and Model Parity"
version: "0.2.0"
type: "sdlc/plan"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0048-PLAN-0001"
parent_ids: ["SPEC-0048"]
initial_authorization: "SPEC-0048-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Hook Portability and Model Parity

## 문서 개요

### 목적과 독자

This Plan orders the work that carries out [SPEC-0048](spec.md). The project owner directed the work on 2026-12-22, and the agent that does it follows this order.

### 책임과 적용 범위

It covers the hooks, their tests, the model manifests and the agent documents. What counts as done stays in the Spec, and the results go to the Task.

## 내용 계약

### 입력과 전제

The observed hook failure, the manifests of both providers, and the provider pages the Spec cites.

### 본문과 규칙

#### Overview

##### Outcome

Repair the guard first, because it protects the delivery of everything after it; then align the models and correct the agent documents. Rejected: skipping the deadline where alarm signals are missing, because a slow Git would then hold the hook until the provider's timeout lets the command through.

###### Scope

`.claude/**`, `.codex/**`, `.agents/**`, `scripts/harness/**`, `scripts/validation/**`, `tests/template_contract/**`, the intake Requirement, the READMEs, folder routers, the root `CLAUDE.md` and `CONTRIBUTING.md`, the scope labels and wording in `docs/99.templates/**`, `docs/00.workspace/05.environment/0001-environment-readiness.md`, `scripts/ws.sh` and `scripts/qa/validate-security.sh`, the issued Spec number in the Registry and this package.

##### Constraints

The two limits the guard enforces and the approval gates do not change. The guard and its deny rules also cover Claude's PowerShell tool; no permission becomes wider. ADR-0029 stays as it is.

###### Risks and Mitigations

- A thread cannot stop a check that overruns: it is a daemon thread, so it ends with the process. Owner Governance Architect.
- `bounded` roles cost more at `high` effort: the project owner asked for equal effort. Owner Governance Architect.

###### Escalation

Stop and ask the project owner when a finding needs a safety rule or a permission to change.

#### Dependencies

##### Prerequisites

The project validation environment on Windows and a Linux environment for the contract tests.

##### Shared Resources

The issued Spec number in the Registry.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The Claude hooks work on Windows and Linux | none | Governance Architect | `.claude/hooks/**`, `.claude/settings.json`, `scripts/harness/**`, `scripts/validation/**`, `tests/**` | AC-0001 | SPEC-0048-PLAN-0001-CHK-0001 |
| WU2 | Tiers and effort agree across the providers | none | Governance Architect | `.claude/**`, `.agents/governance/provider-support.md` | AC-0002 | SPEC-0048-PLAN-0001-CHK-0002 |
| WU3 | The agent documents match the repository | WU1, WU2 | Governance Architect | `.agents/**`, `.claude/**`, `.codex/**`, `docs/01.requirements/0001-project-intake.md`, READMEs, folder routers, root `CLAUDE.md`, `CONTRIBUTING.md`, the scope labels and wording in `docs/99.templates/**`, `docs/00.workspace/05.environment/0001-environment-readiness.md`, `scripts/ws.sh`, `scripts/qa/validate-security.sh` | AC-0003 | SPEC-0048-PLAN-0001-CHK-0003 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0048-TSK-0001](01.tasks/tsk-0001-hooks-and-models.md) |
| WU2 | [SPEC-0048-TSK-0001](01.tasks/tsk-0001-hooks-and-models.md) |
| WU3 | [SPEC-0048-TSK-0001](01.tasks/tsk-0001-hooks-and-models.md) |

##### Dependency Edges

WU1 and WU2 are independent. WU3 follows both, because it describes their result.

###### Change and Rollback

A revert commit restores the earlier files, and with them the guard that fails on Windows. The issued Spec number stays used after a revert.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0048-PLAN-0001-CHK-0001 | The hooks behave as stated | Synthetic hook input | local Python process | after WU1 | Task Results |
| SPEC-0048-PLAN-0001-CHK-0002 | Adapters equal their sources | Both role manifests | local Python process | after WU2 | Task Results |
| SPEC-0048-PLAN-0001-CHK-0003 | Corrected text matches the repository | The diff against `main` | independent reader | after WU3 | Task Results |

##### Selected Checks

CHK-0001 runs the guard tests on Windows and the whole contract suite on Linux. CHK-0002 runs the renderer with `--check`. CHK-0003 is an independent read-only review of the diff.

##### Evidence Plan

Record the results in the Task. The commit-stage changed validation runs with the commit.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. Provider Support already states the durable facts.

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
| implements | [SPEC-0048](spec.md) | The contract this Plan carries out |

### 외부 근거

None beyond the Spec.
