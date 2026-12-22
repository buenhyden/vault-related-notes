---
title: "Agent Surface Refresh"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0046"
initial_authorization: "SPEC-0046-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Agent Surface Refresh

## 문서 개요

### 목적과 독자

This Spec states what the agent instructions, model choices and hooks of this repository must say and do after the refresh. The project owner and the agents that change or review them read it.

### 책임과 적용 범위

It owns the observable result. The [Plan](plan.md) owns the order of work and the [Task](01.tasks/tsk-0001-surface-refresh.md) owns the execution record.

## 내용 계약

### 입력과 전제

The input is `main` at `ace342f` and the project owner's instruction of 2026-12-22. Codex roles use the newest released models, whether or not the owner's subscription offers them. Claude and Antigravity use the newest models of the subscription plans.

### 본문과 규칙

#### Overview

##### Goal

An agent that reads this repository finds one current answer: no instruction names a missing file, contradicts another, or describes the template instead of this plugin.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) is the only architecture decision record here. It covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

Codex, Claude and Antigravity sessions in this repository, and the maintainers who review their work.

#### Scope

##### In Scope

- Common policies, roles, Skills, prompts, knowledge and READMEs that differ from the repository or from each other.
- Model and effort selection for the Codex and Claude roles, the generated adapters, and the stated Antigravity session model.
- The Antigravity hook file and agent projection, the runtime guard, and session capture for Antigravity input.
- The Codex `SessionEnd` hook timeout.

##### Out of Scope

A prohibition, limit, approval gate or safety rule; a Stage 99 form; a permission. A finding that needs one of these is recorded in the Task for the project owner.

#### Behavior Contract

##### Inputs and Outputs

- Codex `reasoning` roles use `gpt-6.3-astra`, `operations` and `implementation` use `gpt-6.2-sol`, and `bounded` uses `gpt-6-luna`, all at `high` effort.
- Claude `reasoning` roles use `opus` at `high`, `operations` and `implementation` use `sonnet` at `high`, and `bounded` uses `haiku` at `medium`. The aliases follow the newest version.
- The stated Antigravity session model is `gemini-4-neon-high`. The user selects it, and the agent projection inherits the session's model, because an agent file cannot name one.
- The runtime guard prints one decision as JSON and exits 0.
- Session capture stores an Antigravity session's start and stop as markers and reports no gap for the prompt that Antigravity never sends.

##### Failure Behavior

- The runtime guard denies when the interaction policy or the memory identity cannot be read. A missing interpreter or a timeout still lets an Antigravity tool call through.
- A model that the account does not offer fails at the provider. No role falls back to another model.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0046-CHK-0001 | Adapters equal their sources | Both role manifests | local Python process | every manifest or role change | SPEC-0046-VER-0001 |
| SPEC-0046-CHK-0002 | Guard and capture behave as stated | Synthetic hook input | local Python process | every hook change | SPEC-0046-VER-0002 |
| SPEC-0046-CHK-0003 | Corrected text matches the repository | The diff against `main` | independent reader | before acceptance | SPEC-0046-VER-0003 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | Every generated Codex and Claude adapter carries the model and effort of its class | REQ-0001-NFR-0003 |
| AC-0002 | The guard's denial exits 0 with a `deny` decision, and an Antigravity session with only a start and a stop reports no gap | REQ-0001-NFR-0003 |
| AC-0003 | An independent review finds no open statement in the changed files that the repository contradicts, except those the Task lists for the project owner under Remaining Conditions, and no weakened rule | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0046-VER-0001 | AC-0001 | The renderer reports current projections | contract-test | The Task's Results |
| SPEC-0046-VER-0002 | AC-0002 | The guard, capture and hook tests pass | behavior-test | `tests/template_contract/runtime/` |
| SPEC-0046-VER-0003 | AC-0003 | A read-only review of the diff | manual-review | The Task's Results |

An independent reviewer judges SPEC-0046-VER-0003.

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0046-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0046-VER-0002 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0003 | SPEC-0046-VER-0003 |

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

Read on 2026-12-22; they state facts and grant no authority.

- [OpenAI models](https://developers.openai.com/api/docs/models) and [Codex models](https://learn.chatgpt.com/docs/models): the released models
- [Codex hooks](https://learn.chatgpt.com/docs/hooks): the 3-second `SessionEnd` limit
- [Claude Code model configuration](https://code.claude.com/docs/en/model-config) and [subagents](https://code.claude.com/docs/en/sub-agents): aliases and effort
- [Antigravity hooks](https://antigravity.google/docs/hooks), [subagents](https://antigravity.google/docs/subagents) and [models](https://antigravity.google/docs/models): the hook format and model tiers
