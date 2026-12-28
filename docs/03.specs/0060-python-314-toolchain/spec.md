---
title: "Python 3.14 and Current Tools"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-28"
layer: "specs"
artifact_id: "SPEC-0060"
initial_authorization: "SPEC-0060-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Python 3.14 and Current Tools

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

The repository runs on Python 3.14 and Node 26, two root files state these versions, and the pinned Python tools and the linter are current.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

The maintainer, contributors and agent sessions in this repository.

#### Scope

##### In Scope

- `.python-version`, `.node-version` and the workflows that read them.
- PyYAML, jsonschema, pre-commit, ruff, check-jsonschema, commitizen, pip-audit and oxlint, with their lock files.
- The Python syntax and the calls that these versions replace.
- The ES2025 target of the type check and the plugin build.
- The isolated check on Linux, `ws env`, which refused a Python outside `/usr`.
- The documents that name these versions.

##### Out of Scope

- TypeScript, which stays at 7.0.2, and pull request 55.
- Tools that are not Python packages, such as shellcheck and gitleaks.
- The removal of `from __future__ import annotations`.
- A plugin release.

#### Behavior Contract

##### Inputs and Outputs

- `.python-version` holds `3.14.11` and `.node-version` holds `26.15.1`. A later update changes these files. Every CI job that runs repository Python sets up this version, the coverage job included, which used the Python of the runner before. The workflows that check out the whole repository read these files. `labeler.yml` and `pr-lint.yml` check out the base branch, so they state the number.
- Ruff formats every Python file for Python 3.14, the guard hooks included.
- `ws env` accepts a Python in a tree of its own, such as one from uv, and shows only its `bin` and `lib` to the sandbox, read-only.
- The schema checks give the same result with jsonschema 4.26.0 as with 4.10.3.
- Every Python hook of pre-commit runs on Python 3.14. Bandit names it itself, because it skips a file that it cannot parse.
- `main.js` built for ES2025 equals the released file.

##### Failure Behavior

Python 3.13 and earlier refuse most repository scripts with a syntax error. A guard hook that such a Python runs cannot parse, and so it lets the call through. `ws env` refuses a Python whose tree holds the user's home or has no standard library.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0060-CHK-0001 | The repository works on the stated versions | The contract suite, the plugin tests and the validators | local process and hosted runner | every change of these versions | SPEC-0060-VER-0001 |
| SPEC-0060-CHK-0002 | No check is lost, and the documents match the files | The diff against `main` | independent reader | before acceptance | SPEC-0060-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The whole contract suite passes on Python 3.14, the plugin tests and the validators pass, and `main.js` equals the released file | REQ-0001-NFR-0003 |
| AC-0002 | An independent review finds no lost check, no guard that fails on Python 3.14 and no document that names an earlier version as current | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0060-VER-0001 | AC-0001 | The test and validator runs | contract-test | The Task's Results |
| SPEC-0060-VER-0002 | AC-0002 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0060-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0060-VER-0002 |
