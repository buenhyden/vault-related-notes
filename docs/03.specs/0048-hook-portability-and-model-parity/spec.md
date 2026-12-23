---
title: "Hook Portability and Model Parity"
version: "0.2.0"
type: "sdlc/spec"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0048"
initial_authorization: "SPEC-0048-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Hook Portability and Model Parity

## 문서 개요

### 목적과 독자

This Spec states how the Claude hooks behave on a Windows host and which model tier and effort each provider uses. The project owner and the agents that change or review them read it.

### 책임과 적용 범위

It owns the observable result. The [Plan](plan.md) owns the order of work and the [Task](01.tasks/tsk-0001-hooks-and-models.md) owns the execution record.

## 내용 계약

### 입력과 전제

The input is `main` at `a656e50`, the project owner's instruction of 2026-12-22 to bring the agent settings and hooks up to date, and the owner's report of the same day that the Bash `PreToolUse` hook fails with `module 'signal' has no attribute 'alarm'`.

### 본문과 규칙

#### Overview

##### Goal

The Git delivery guard decides on every `Bash` and `PowerShell` call on Windows and Linux, the three providers run the same model tier at the same effort for the same class of work, and the agent documents state what the repository holds.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

Claude, Codex and Antigravity sessions in this repository, and the maintainers who review their work.

#### Scope

##### In Scope

- The Claude `PreToolUse` guard and `SessionStart` script on Windows and Linux.
- The effort of the Claude `bounded` class, the generated adapters, and the stated Antigravity models.
- The same guard and deny rules for Claude's PowerShell tool, by the project owner's instruction of 2026-12-22.
- The writer of the plugin source and its tests in the intake Requirement, and the reviewer that the Change Review Skill asks for.
- What Provider Support says about these hooks and models.
- Statements in the Skills, rules, roles, governance, agent projections, prompts, knowledge and READMEs that differ from the repository or from each other.
- By the project owner's instruction of 2026-12-23: the old project name in the scope labels, including those of the Stage 99 files; the `enforced` criterion of `rule-conformance-audit`; and a stated reason why session capture stays off on Windows.

##### Out of Scope

The two limits the guard enforces, any permission that would become wider, approval gates and the structure of Stage 99 forms. Session capture on Windows: turning it on would start to record conversations on that host, which the project owner decides.

#### Behavior Contract

##### Inputs and Outputs

- The guard denies a forced merge and a direct push to `main` or `dev` on a Python without POSIX alarm signals, and reads its input as UTF-8 in any locale.
- The guard reads `git.exe` and `gh.exe` as `git` and `gh`, and a byte that is not UTF-8 does not hide the rest of a command.
- The guard and the deny rules hold for Claude's PowerShell tool as for Bash. The guard reads backtick escapes, script blocks, here-strings, comments and `Set-Location`, and looks into `powershell -Command`, `pwsh -c` and `cmd /c`.
- Intake names one writer for each plugin path, so Frontend Engineer can be activated for the plugin.
- The Change Review Skill takes its reviewer from the review risk that Quality Standards section 4 defines.
- Where native request intake cannot open its files, it tells the session to use explicit intake instead of failing without a message.
- The `SessionStart` script accepts a repository whose root Git prints in Windows form.
- Every model class uses `high` effort in all three providers. SPEC-0046 set the Claude `bounded` class to `medium`; this Spec replaces that value. It also replaces the single Antigravity session model of SPEC-0046 with one model per class.
- Antigravity uses `gemini-4-neon-high` for `reasoning`, `operations` and `implementation`, and `gemini-helium-high` for `bounded`. The Codex models stay as SPEC-0046 set them, because they are still the newest of their tiers.

##### Failure Behavior

- When its deadline passes, the guard asks on a line that holds a push or a merge and gives no decision on any other line, as before.
- A model that the account does not offer fails at the provider. No role falls back to another model.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0048-CHK-0001 | The guard decides without alarm signals and in any locale | Synthetic hook input | local Python process | every guard change | SPEC-0048-VER-0001 |
| SPEC-0048-CHK-0002 | Adapters equal their sources | Both role manifests | local Python process | every manifest change | SPEC-0048-VER-0002 |
| SPEC-0048-CHK-0003 | Corrected text matches the repository | The diff against `main` | independent reader | before acceptance | SPEC-0048-VER-0003 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | On Windows and on Linux the guard tests pass, and on Windows the `SessionStart` script prints its summary and exits 0 | REQ-0001-NFR-0003 |
| AC-0002 | Every class has the same effort in the Claude and Codex manifests, the adapters are current, and Provider Support names an Antigravity model for every class | REQ-0001-NFR-0003 |
| AC-0003 | An independent review finds no statement in the changed files that the repository contradicts, except those the Task lists for the project owner, and no weakened rule | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0048-VER-0001 | AC-0001 | The guard tests and the observed script output | behavior-test | `tests/template_contract/runtime/test_git_delivery_guard.py` |
| SPEC-0048-VER-0002 | AC-0002 | The renderer reports current projections | contract-test | The Task's Results |
| SPEC-0048-VER-0003 | AC-0003 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0048-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0048-VER-0002 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0003 | SPEC-0048-VER-0003 |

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

- [Python signal module](https://docs.python.org/3/library/signal.html): `alarm` and `SIGALRM` exist on Unix only
- [OpenAI models](https://developers.openai.com/api/docs/models) and [GPT-6.3 Astra](https://learn.chatgpt.com/docs/whats-new/gpt-63-astra): the released models
- [Antigravity models](https://antigravity.google/docs/models/) and [Gemini Helium](https://antigravity.google/blog/gemini-helium-in-google-antigravity/): the plans, tiers and thinking levels
