---
title: "Faster Commit Checks and Bundle Coverage"
version: "0.1.0"
type: "sdlc/spec"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0055"
initial_authorization: "SPEC-0055-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Faster Commit Checks and Bundle Coverage

## 내용 계약

### 본문과 규칙

#### Overview

##### Goal

A commit waits only for checks that a commit needs, the coverage gate also measures the bundle that Obsidian loads, and the merge rule, the pull request template and the documents state what the repository does.

###### Owning Requirements

[REQ-0001](../../01.requirements/0001-project-intake.md): REQ-0001-NFR-0003, derived validation. [ADR-0029](../../02.architecture/02.decisions/0029-plugin-build-and-delivery.md) covers the plugin's build and delivery, and this change does not alter it.

##### Consumers

The maintainer, contributors, Dependabot and agent sessions in this repository.

#### Scope

##### In Scope

- The commit-stage selection of the changed-impact check.
- Fewer Git launches in the readers of Task history, with the same results.
- A coverage floor for `main.js`, and tests for its credential, CLI and error paths.
- Python in the weekly CodeQL analysis.
- The merge rule, the pull request template, the Dependabot comments and the documents that describe these checks.
- Two settings on GitHub: the squash title follows the pull request title, and the `status: stale` label says what the workflow does.

##### Out of Scope

- The branch model, branch protection, the required status checks and the number of approvals.
- The contract suite's runners, and a path filter for it.
- The plugin source and the release workflow.

#### Behavior Contract

##### Inputs and Outputs

- At the commit stage, `doc-readiness` and `lifecycle-corpus` are not selected. `document-relations` takes the place of `doc-readiness`. The selection of the author and pull request stages does not change: except for a change limited to application files, both run `lifecycle-corpus`, and also `doc-readiness` unless the change is limited to ordinary documents.
- A Git read that names only full commit SHAs is answered once in a process. The commits of one path are read by one `git cat-file --batch`. A moving name and a failed read start Git again.
- `coverageFloors` in `package.json` maps a file to its own line floor. That file leaves the total, which stays at 90%.
- CodeQL analyses `actions`, `javascript-typescript` and `python`.
- A pull request that changes a Spec Package, carries a lifecycle-transition sequence or has commits that a Task names merges with a merge commit. Every other pull request is squashed.

##### Failure Behavior

A finding of the two moved checks fails the pull request instead of the commit. A file below its floor, a floor without a measured file, a floor outside 0 to 100 and a floor with an XML report fail the coverage check.

#### Acceptance Criteria

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0055-CHK-0001 | The stages, the floors and the readers do what the contract states | The contract suite, the plugin tests and the validators | local process and hosted runner | every change of these files | SPEC-0055-VER-0001 |
| SPEC-0055-CHK-0002 | No obligation is lost, and the documents match the files | The diff against `main` | independent reader | before acceptance | SPEC-0055-VER-0002 |

##### Criteria

| ID | Observable result | Requirement ID |
| --- | --- | --- |
| AC-0001 | The whole contract suite, the plugin tests and the validators pass; the three readers print the same results as before with at most half of the Git launches; `main.js` meets its floor | REQ-0001-NFR-0003 |
| AC-0002 | An independent review finds that the pull request still runs both moved checks, that the reuse cannot return a stale read, and that the documents match the files | REQ-0001-NFR-0003 |

##### Verification Strategy

| Verification ID | Acceptance ID | Observable evidence | Method | Test or evidence location |
| --- | --- | --- | --- | --- |
| SPEC-0055-VER-0001 | AC-0001 | The test and validator runs | contract-test | The Task's Results |
| SPEC-0055-VER-0002 | AC-0002 | A read-only review of the diff | manual-review | The Task's Results |

###### Normative and Evidence

| Requirement ID | Architecture ID | Acceptance ID | Verification ID |
| --- | --- | --- | --- |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0001 | SPEC-0055-VER-0001 |
| REQ-0001-NFR-0003 | ADR-0029 | AC-0002 | SPEC-0055-VER-0002 |
