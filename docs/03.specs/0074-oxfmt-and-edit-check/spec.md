---
title: "Oxfmt and Edit Check"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0074"
initial_authorization: "SPEC-0074-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Oxfmt and Edit Check

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

One formatter owns TypeScript, JavaScript, CSS and JSON, and an AI agent learns of a shape or lint fault right after the edit that made it.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003 (operations). The plugin does not change.

##### Consumers

Contributors, the Claude and Codex agents, and the hosted workflows.

#### Scope

##### In Scope

- Oxfmt `0.85.0` as an exact development dependency, its settings, and one formatting of the files it owns.
- `npm run lint`, which now checks the shape before it runs Oxlint; the commit hook and CI already call it.
- One read-only edit check for Claude and Codex, and the contracts that fix their hooks.
- The whitespace repair hooks, which leave TypeScript, JavaScript, CSS and Python to Oxfmt and Ruff.

##### Out of Scope

- Python lint rules, ty and Bandit; they are the next change.
- Markdown, YAML, TOML and HTML, which Oxfmt is told to ignore.
- `docs/99.templates/**`, whose JSON is pinned or written by scripts, and the fixtures of `tests/template_contract/**`.
- Antigravity, whose hook after a tool can only replace the tool's result.

#### Behavior Contract

##### Inputs and Outputs

- `npm run format` writes the shape; `npm run lint` only checks it.
- The edit check reads the edited paths from the provider's input, checks only those files, and writes no file.
- A finding goes to the model with exit code 2. The edit stays.

##### Failure Behavior

The edit check passes in silence when a tool is not installed, the input cannot be read or a check takes too long. The commit hook and CI still find the fault.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0074-CHK-0001 | Every file in the scope of Oxfmt has its shape | The files `.oxfmtrc.json` leaves in scope | local process and hosted runner | every change in this package | SPEC-0074-VER-0001 |
| SPEC-0074-CHK-0002 | The edit check reports a fault and writes nothing | the edit payload of Claude and Codex | local process and hosted runner | every change in this package | SPEC-0074-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | `npm run lint` fails on a file with another shape, passes on the repository, and the built plugin does the same as before | REQ-0001-NFR-0003 |
| AC-0002 | After an edit by Claude or Codex, a shape or lint fault in the edited file is reported to the model and the file is unchanged | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0074-VER-0001 | AC-0001 | The Oxfmt check before and after, the plugin tests, and a comparison of the built files | behavior-test | The Task's Results |
| SPEC-0074-VER-0002 | AC-0002 | The tests of the edit check and of the hook contracts | behavior-test | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0074-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0074-VER-0002 |
