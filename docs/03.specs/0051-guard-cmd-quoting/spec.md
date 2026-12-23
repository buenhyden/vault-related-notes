---
title: "Guard Reading of cmd Scripts"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0051"
initial_authorization: "SPEC-0051-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Guard Reading of cmd Scripts

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

The Git delivery guard reads the script of `cmd /c` with the quoting rules of `cmd`, so a quote or a comment sign of another shell hides no forced merge and no push to `main` or `dev`.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

Claude Code sessions in this repository that call the Bash or PowerShell tool.

#### Scope

##### In Scope

- How `.claude/hooks/git-delivery-guard.py` reads the script of `cmd /c` and `cmd /k`.
- The guard's tests.

##### Out of Scope

- The two limits themselves, the settings and the pre-push hook.
- The unread forms that the guard's docstring lists.

#### Behavior Contract

##### Inputs and Outputs

- In a `cmd` script only `"` quotes. `'` and `#` are text, and `^` escapes the next character. One pair of quotes around the whole script is not part of it.
- The guard keeps its earlier readings of the script and adds this one. A denial in any reading wins.
- An argument that holds a space reaches `cmd` in double quotes, so an operator inside it separates no command.

##### Failure Behavior

A script that the guard cannot parse, or that holds an unmatched `)`, asks when it names a push or a merge and nothing is denied, as before.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0051-CHK-0001 | A `cmd` script with `'`, `#` or `^` before the operator is denied, and harmless scripts get no decision | Sample payloads | local Python process | every guard change | SPEC-0051-VER-0001 |
| SPEC-0051-CHK-0002 | No verdict became weaker | The diff and old and new verdicts | independent reader | before acceptance | SPEC-0051-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The new test fails on the earlier guard and passes on this one, and the whole guard test module passes | REQ-0001-NFR-0003 |
| AC-0002 | An independent review finds no command that a shell can run, that the earlier guard denied or asked about, and that this one lets through | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0051-VER-0001 | AC-0001 | The guard test module | contract-test | `tests/template_contract/runtime/test_git_delivery_guard.py` |
| SPEC-0051-VER-0002 | AC-0002 | A read-only review with a comparison of verdicts | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0051-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0051-VER-0002 |
