---
title: "Remove Unused Tools"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0073"
initial_authorization: "SPEC-0073-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Remove Unused Tools

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Keep only the settings, scripts, forms and checks that this workspace uses, and let one tool own each check.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0001 (security). The plugin does not change.

##### Consumers

Contributors and agents who run the local checks, and the hosted workflows.

#### Scope

##### In Scope

- MkDocs, Graphify, pnpm, Yarn, Corepack, Docker and other-language support in scripts, checks, settings and tests.
- The OpenAPI, GraphQL and Protocol Buffers document forms.
- The secret scan that a script repeated beside Gitleaks.
- Every current document that names a removed part.

##### Out of Scope

- Oxfmt, Ruff lint rules, ty, Bandit and agent hooks; each is a later change of its own.
- The pinned common document contract, which must equal its adopted edition and still lists the removed forms.
- Completed Spec Packages, accepted decisions and the changelog.

#### Behavior Contract

##### Inputs and Outputs

- Only `package-lock.json` selects a package manager. Another lockfile is refused as unsupported.
- Gitleaks reports a literal of 12 or more characters assigned to a credential name, also when the value is easy to guess.
- `validate-security.sh` checks the Gitleaks allowlists and the Python and JavaScript analysis. It no longer searches for secrets.

##### Failure Behavior

A Gitleaks policy that cannot be read, or whose allowlist covers passwords or the forms folder, fails the check.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0073-CHK-0001 | No setting, script or form remains for an unused tool | The tracked files | local process and hosted runner | every change in this package | SPEC-0073-VER-0001 |
| SPEC-0073-CHK-0002 | Gitleaks finds what the script's own scan found | `.gitleaks.toml` | local process and hosted runner | every change in this package | SPEC-0073-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The files of the unused tools are gone, a Yarn lockfile is refused, and the repository checks pass | REQ-0001-NFR-0001 |
| AC-0002 | Gitleaks reports made-up credentials, random and guessable, and reports nothing in the tracked files or in the history of `main` | REQ-0001-NFR-0001 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0073-VER-0001 | AC-0001 | A search of the tracked files, the contract tests and the document checks | behavior-test | The Task's Results |
| SPEC-0073-VER-0002 | AC-0002 | A test of the rule and a scan with Gitleaks | behavior-test | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0001 | ADR-0029 | AC-0001 | SPEC-0073-VER-0001 |
| REQ-0001-NFR-0001 | ADR-0029 | AC-0002 | SPEC-0073-VER-0002 |
