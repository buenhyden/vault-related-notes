---
title: "Question Budget Enforced by Hooks"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0053"
initial_authorization: "SPEC-0053-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Question Budget Enforced by Hooks

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

The provider hooks count each question of a question tool call and refuse those beyond the limit of the interaction policy.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

Claude, Codex and Antigravity sessions in this repository.

#### Scope

##### In Scope

- A `question` command in `scripts/harness/runtime-guard.py`, and its hook in the settings of the three providers.
- A lock and private directories in the ledger, `scripts/lib/question_budget.py`.
- The hook contract check, the tests and the documents that describe the hooks.

##### Out of Scope

- The limit of five and the other values of the interaction policy.
- Questions in plain text, which no hook sees.
- Session capture, which stays as it is.

#### Behavior Contract

##### Inputs and Outputs

- The hook reads the payload of a question tool call and reserves one place for each question. A call that fits gets no objection; a call that would pass the limit is denied whole, with the reason.
- The task is the work branch of the working directory that the provider reports, or of the checkout that runs the hook when that directory is unknown or outside this repository, and the session on `main`, `dev` or a detached head.
- The ledger holds hashes and times, no question or answer text.
- A denial grants no approval. An action that needs approval stays undone.

##### Failure Behavior

An unreadable payload, policy or ledger, a lock that stays held and a memory identity that is not active deny the question. A missing or too old interpreter or a hook timeout lets it through, because the providers decide so.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0053-CHK-0001 | The hook counts and denies as described, also for parallel calls | Sample payloads of each provider | local Python process | every change of the hook or the ledger | SPEC-0053-VER-0001 |
| SPEC-0053-CHK-0002 | The design meets the policy and weakens no approval rule | The diff against `main` | independent reader | before acceptance | SPEC-0053-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The tests of the guard, the ledger and the hook contract pass, and at most five questions of one task pass the hook, across providers and for parallel calls | REQ-0001-NFR-0003 |
| AC-0002 | An independent review finds that the hook matches the interaction policy and the documents, stores no question text and weakens no approval rule or existing hook | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0053-VER-0001 | AC-0001 | The named test modules | contract-test | The Task's Results |
| SPEC-0053-VER-0002 | AC-0002 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0053-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0053-VER-0002 |
