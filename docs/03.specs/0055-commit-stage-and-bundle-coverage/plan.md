---
title: "Faster Commit Checks and Bundle Coverage"
version: "0.1.0"
type: "sdlc/plan"
status: "approved"
owner: "Governance Architect"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0055-PLAN-0001"
parent_ids: ["SPEC-0055"]
initial_authorization: "SPEC-0055-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Faster Commit Checks and Bundle Coverage

## 내용 계약

### 본문과 규칙

#### Overview

##### Outcome

Move the two checks that evaluate every Spec Package out of the commit hook, make the remaining readers start Git less often, and measure the bundle. Rejected: a cache between runs, because an earlier PASS is no evidence for a new input; a long-lived Git process, because it would hold files open on Windows; and one threshold for both files, because it would either fail now or hide a drop in `core.ts`.

###### Scope

`.github/**`, `scripts/**`, `tests/**`, `docs/**`, `package.json`, `README.md`, `CONTRIBUTING.md`, the merge sentence of the `git-flow-pr-policy` Skill, the issued Spec number in the Registry, this package and the two GitHub settings.

##### Constraints

No required check becomes optional before a merge. The names of the three required status checks and the commands that the delivery validator compares stay the same.

###### Risks and Mitigations

- A document defect can pass a commit and appear on the pull request. The pull request blocks the merge when it selects the check, and the guide names the local commands. As before this change, a pull request limited to ordinary documents does not select `doc-readiness`. Owner Governance Architect.
- A reused read could be stale. Only names that a full commit SHA pins are kept, and tests cover moving names and failures. Owner Governance Architect.
- A pull request can lower its own floor. The change is visible in `package.json`, a path that the high-risk label marks. Owner Governance Architect.

###### Escalation

Stop and ask the project owner when a required check, branch protection or another server setting would have to change.

#### Dependencies

##### Prerequisites

This work waits for no other package.

##### Shared Resources

The Registry: the issued Spec number.

#### Work Breakdown

| Work Unit | Outcome | Depends On | Owner | Write Scope | Acceptance | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| WU1 | The stages, the readers, the coverage and the documents follow the Spec | none | Governance Architect | `.github/**`, `scripts/**`, `tests/**`, `docs/**`, `package.json`, `README.md`, `CONTRIBUTING.md`, the merge sentence of the `git-flow-pr-policy` Skill | AC-0001; AC-0002 | SPEC-0055-PLAN-0001-CHK-0001 |

##### Work Units

| Work Unit | Task |
| --- | --- |
| WU1 | [SPEC-0055-TSK-0001](01.tasks/tsk-0001-commit-stage-and-coverage.md) |

##### Dependency Edges

WU1 is the only unit, so no edge exists.

###### Change and Rollback

One revert commit restores the earlier files. The issued Spec number stays used. The squash title returns with `squash_merge_commit_title=COMMIT_OR_PR_TITLE` and the label with its earlier description, which the Task records.

#### Verification Plan

| Check ID | Guarantee | Input | Trust Boundary | Required When | Evidence |
| --- | --- | --- | --- | --- | --- |
| SPEC-0055-PLAN-0001-CHK-0001 | The change works and loses nothing | The suite, the validators and the diff | local process, hosted runner and independent reader | after WU1 | Task Results |

##### Selected Checks

CHK-0001 runs both parts of the contract suite on Linux, `npm run check` with the coverage check, the delivery validators, a comparison of the three readers before and after, and an independent read-only review.

##### Evidence Plan

Record the results in the Task. The hosted pull request runs the changed workflows.

#### Promotion Map

##### Durable Owners

| Promotion ID | Origin | Target Owner | Target Document | Consumer Update | Verification | Receipt Task |
| --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | none | none |

###### Durable Meaning

This package promotes nothing. CI/CD Workflow and Git Workflow describe the checks.

##### Consumer Updates

The `git-flow-pr-policy` Skill repeats the merge rule, so this change updates that sentence.
