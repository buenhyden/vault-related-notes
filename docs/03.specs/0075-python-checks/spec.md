---
title: "Python Checks"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0075"
initial_authorization: "SPEC-0075-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Python Checks

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Ruff and ty are the only linters, formatter and type checker of this repository's Python, and an AI agent learns of a Ruff finding right after the edit that made it.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003 (operations). The plugin does not change.

##### Consumers

Contributors, the Claude and Codex agents, and the hosted workflows.

#### Scope

##### In Scope

- Ruff `0.17.8` for lint and security rules besides the format, in `.ruff.toml`.
- ty `1.5.0` for names, imports, module attributes and calls, in `ty.toml`.
- The removal of Bandit from the hooks, the hosted workflow, the scripts and the documents.
- The edit check, which now runs Ruff on Python files.

##### Out of Scope

- The ty rules that `ty.toml` turns off; their findings come from loose annotations.
- A new structure for the modules that share names with `import *`.
- `pip-audit`, which reads dependencies and not source.

#### Behavior Contract

##### Inputs and Outputs

- The commit runs `ruff-check` on the staged Python files and ty on all of them. A pull request runs both again in the security job.
- `.ruff.toml` and `ty.toml` name each rule that is off, with the reason.
- The edit check runs `ruff check` and `ruff format --check` on the edited Python files and writes no file.

##### Failure Behavior

The edit check passes in silence when a tool is not installed, Ruff cannot run, the input cannot be read or a check takes too long. The commit hook and CI still find the fault.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0075-CHK-0001 | Ruff and ty pass on every Python file and stop a planted fault | The tracked Python files | local process and hosted runner | every change in this package | SPEC-0075-VER-0001 |
| SPEC-0075-CHK-0002 | The edit check reports a Python fault and writes nothing | the edit payload of Claude and Codex | local process and hosted runner | every change in this package | SPEC-0075-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | A commit or pull request with an unsafe call, an unused import, or a name, import or module attribute that does not exist is refused by Ruff or ty, apart from the rules and files that their settings name; no check runs Bandit | REQ-0001-NFR-0003 |
| AC-0002 | After an edit by Claude or Codex, a Ruff finding in the edited Python file is reported to the model and the file is unchanged | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0075-VER-0001 | AC-0001 | Both tools before and after, planted faults, and the contract of the hosted scan | behavior-test | The Task's Results |
| SPEC-0075-VER-0002 | AC-0002 | The tests of the edit check | behavior-test | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0075-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0075-VER-0002 |
