---
title: "Prompt Contracts That Fit Their Use"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0052"
initial_authorization: "SPEC-0052-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Prompt Contracts That Fit Their Use

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Each prompt contract states what its reader needs for its purpose and role, matches the code it describes, and costs no tokens for repeated text.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

Agents that take in a request, delegate a unit, hand work over, or draft a commit message or pull request, and the scripts that name these contracts.

#### Scope

##### In Scope

- The four documents under `.agents/prompts/`.
- The intake hook's pointer and the dispatch draft, which name the contracts.
- The Git Flow and PR Skill step that drafts the pull request.
- Two notes in the root `CLAUDE.md` that the project owner approved.

##### Out of Scope

- The fields and checks of the handoff validator.
- Any authority, approval or prohibition.

#### Behavior Contract

##### Inputs and Outputs

- The intake hook names the Native Request Intake section, and that section is enough for an ordinary request.
- The handoff contract states the fields and conditions that the validator checks.
- The scoped task contract asks for each fact once, and the dispatch draft holds every field it requires.
- The commit message contract also covers the pull request title and body that the Git Commit role drafts.

##### Failure Behavior

When native intake is unavailable, the reader takes the request from the user's actual message and shows the understanding before the first change.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0052-CHK-0001 | The prompt consumers and the scripts still work | The contract test modules that read them | local Python process | every prompt change | SPEC-0052-VER-0001 |
| SPEC-0052-CHK-0002 | No rule was lost and the text matches the code and the roles | The diff against `main` | independent reader | before acceptance | SPEC-0052-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The tests of the intake hook, the handoff, the prompt consumers and the commit schema pass, and the root router check passes | REQ-0001-NFR-0003 |
| AC-0002 | An independent review finds no lost or weaker prohibition, stop condition, approval rule or evidence rule, and finds that the text matches the code and the roles | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0052-VER-0001 | AC-0001 | The named test modules and the router check | contract-test | The Task's Results |
| SPEC-0052-VER-0002 | AC-0002 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0052-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0052-VER-0002 |
