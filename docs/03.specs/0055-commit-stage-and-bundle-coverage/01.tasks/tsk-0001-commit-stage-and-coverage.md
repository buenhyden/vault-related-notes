---
title: "Faster Commit Checks and Bundle Coverage"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Governance Architect"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0055-TSK-0001"
parent_ids: ["SPEC-0055-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Faster Commit Checks and Bundle Coverage

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit.

##### Inputs and Authority

###### Ownership

Governance Architect owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0055 | draft->approved | Project owner, 2026-12-25 (translated from Korean): proceed as planned, with the two Stage 00 policies, commits, a push of the work branch, a pull request to main and the two GitHub settings | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0055-commit-stage-and-bundle-coverage/01.tasks/tsk-0001-commit-stage-and-coverage.md |
| SPEC-0055-PLAN-0001 | draft->approved | Project owner, 2026-12-25 (translated from Korean): proceed as planned, with the two Stage 00 policies, commits, a push of the work branch, a pull request to main and the two GitHub settings | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0055-commit-stage-and-bundle-coverage/01.tasks/tsk-0001-commit-stage-and-coverage.md |

#### Execution Log

##### Work Performed

2026-12-25, before-state: `main` at `32aaaa4`. Work branch `ci/commit-stage-and-bundle-coverage`. A revert commit restores that state. The approval does not cover the merge.

2026-12-25, WU1: the commit stage no longer selects `doc-readiness` and `lifecycle-corpus`; `document-relations` replaces the first. The readers in `scripts/lib/git_lineage.py`, `scripts/lib/pending_merge_parent.py`, `scripts/lib/task_resolution.py`, `scripts/lib/task_effective.py` and `scripts/lib/task_generation9.py` start Git less often. `coverageFloors` in `package.json` holds `main.js` at 60%, and six new integration tests cover the CLI failures, SecretStorage, the settings tab, the connection check and a failed panel request. Line coverage of `main.js` went from 51.75% to 62.58%; it contains the code of `core.ts`, so it is not a value for `main.ts` alone.

Git launches before and after, on the same WSL host with a wrapper that counts them: `documents.py contracts --mode all` 374 and 156, `documents.py lifecycle` 1,462 and 728, `readiness.py doc-readiness` 603 and 268. The exit codes and the printed results stayed the same. The host was busy, so the elapsed times are not evidence.

The approved file list did not name the `git-flow-pr-policy` Skill. Its sentence repeated the old merge rule, so it changed with the policy that it consumes.

2026-12-25, GitHub settings: `squash_merge_commit_title` went from `COMMIT_OR_PR_TITLE` to `PR_TITLE`, with the message setting unchanged at `COMMIT_MESSAGES`. The description of the label `status: stale` went from "No recent activity; closed unless it is updated" to "No activity for 30 days; marked only, never closed automatically". Both were read back.

##### Blockers and Decisions

2026-12-25, decision: the independent review found that Quality Standards R40 forbade the move of the two checks to a later stage. The approved file list did not name that policy. The project owner chose to add an exception to R40 (translated from Korean: "Add an exception to R40"), so this change also amends `docs/00.workspace/04.quality/0005-quality-standards.md`, the third Stage 00 policy.

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The change on `32aaaa4`, plugin lint, type check and 40 tests with coverage | Node 26, Windows | `npm run check` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | The LCOV report of EVD-0001: `main.js` 62.58% with floor 60%, total 100% | Git Bash, Windows | `COVERAGE_THRESHOLD=90 bash .github/checks/check-coverage.sh coverage/lcov.info` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0003 | AC-0001 | WU1 | automated | The parallel part, 211 modules and 2491 tests | Python 3.12, WSL Ubuntu | `python3 scripts/qa/contract-shards.py --part parallel` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0004 | AC-0001 | WU1 | automated | The serial part, 5 modules and 125 tests, on a host with two abandoned reservations | Python 3.12, WSL Ubuntu | `python3 scripts/qa/contract-shards.py --part serial` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0001 | WU1 | automated | Every Spec Package | Python validation venv, Windows | `python3 scripts/validation/readiness.py doc-readiness` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0006 | AC-0001 | WU1 | automated | Every Spec Package | Python validation venv, Windows | `python3 scripts/validation/documents.py lifecycle` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | 6 workflows | Python validation venv, Windows | `python3 scripts/validation/delivery.py workflows` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0008 | AC-0002 | WU1 | review | The first version of the change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0002 | WU1 | review | The corrected change on `32aaaa4` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0008 |

##### Resolution Links

EVD-0004 is open. Its 31 failures and errors come from the host: the output names a reserved execution capacity, two abandoned runs of 2026-12-22 and 2026-12-23 from other workspaces still hold both reservations, and the unmodified commit `32aaaa4` fails in the same 31 tests. The reservations were left as they are. The hosted pull request runs the same modules on a host of their own and decides this evidence.

EVD-0008 had three blocking findings, all in text: Quality Standards R40 forbade the move, the documents did not name the changes for which the pull request selects neither check or only one, and the command before a push checked nothing after a commit. EVD-0009 is the review after the corrections. The reviewer approved by reading only and ran no test. Two fallbacks of the batched read, for undecodable text and for a failed batch, stay without a test; both start Git again.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await the project owner's decision | none | Governance Architect | none |
| AC-0002 | undecided | pending | none | Await the project owner's decision | none | Governance Architect | none |

##### Remaining Conditions

The hosted run of both parts of the suite and of the changed workflows, and the project owner's acceptance.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

The project owner decides the merge and the acceptance.
