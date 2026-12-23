---
title: "QA and CI/CD Without Gaps or Repeats"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0054"
initial_authorization: "SPEC-0054-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# QA and CI/CD Without Gaps or Repeats

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

Each check runs at the stage that needs it, no required check can be bypassed, and the two slowest routes, the contract suite and the Task history checks, take less time with the same coverage.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

The maintainer, contributors, Dependabot and agent sessions in this repository.

#### Scope

##### In Scope

- `zizmor`, `actionlint` and `bandit` on pull requests.
- Two runners for the contract suite, and a queue of small module groups.
- Reuse, inside one process, of commit-pinned Git reads and of parsed Markdown.
- Removal of the workflow that copied the metadata of failed runs.
- The high-risk path list, the pull request template and the documents that describe these checks.

##### Out of Scope

- The branch model, the merge policy, the required status checks and the number of approvals.
- Which tests exist in the contract suite, and the skipped tests in it.
- The release workflow and the plugin.

#### Behavior Contract

##### Inputs and Outputs

- The required `security-audit` job runs the three hooks at the versions of `.pre-commit-config.yaml` on the files that a pull request changes, or on all files when a scanner's configuration changed. On the weekly run it scans all workflows, and `security-deep` keeps its own Bandit run.
- `contract-shards.py --part parallel` and `--part serial` together run every module once. `ci-result` fails when either part fails.
- A successful `show <sha>:<path>` or `ls-tree <sha>` with a full commit SHA is kept in memory for one process. Moving names, other subcommands and failed reads start Git again. Nothing is stored between runs.
- `review/high-risk` marks permissions, secrets, CI trust, release, and approval or review procedure. The path list is in `.github/scripts/triage-pr-review.mjs` only.

##### Failure Behavior

A scanner finding, a scanner that cannot start, a failing part and a part that discovers no module fail the pull request. The delivery validator refuses a workflow that drops, skips or masks these steps.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0054-CHK-0001 | The gates run what the contract states, and the reuse changes no finding | The contract suite, the plugin tests and the validators | local process and hosted runner | every change of these files | SPEC-0054-VER-0001 |
| SPEC-0054-CHK-0002 | No check is lost or weakened, and the documents match the files | The diff against `main` | independent reader | before acceptance | SPEC-0054-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The whole contract suite, the plugin tests and the delivery validators pass, the two parts run as many tests as discovery finds, and the hosted pull request runs the three scanners | REQ-0001-NFR-0003 |
| AC-0002 | An independent review finds that no required check is lost, that the reuse cannot return a stale read, and that the documents match the workflows | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0054-VER-0001 | AC-0001 | The test and validator runs | contract-test | The Task's Results |
| SPEC-0054-VER-0002 | AC-0002 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0054-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0054-VER-0002 |
