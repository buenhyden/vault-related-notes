---
title: "Dead Leases of Lost Workspaces"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Platform Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0056-TSK-0001"
parent_ids: ["SPEC-0056-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Dead Leases of Lost Workspaces

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit.

##### Inputs and Authority

###### Ownership

Platform Engineer owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0056 | draft->approved | Project owner, 2026-12-25 (translated from Korean): change the files as planned, with one Stage 00 policy, commit and push on a new work branch, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0056-dead-foreign-leases/01.tasks/tsk-0001-drop-dead-foreign-leases.md |
| SPEC-0056-PLAN-0001 | draft->approved | Project owner, 2026-12-25 (translated from Korean): change the files as planned, with one Stage 00 policy, commit and push on a new work branch, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0056-dead-foreign-leases/01.tasks/tsk-0001-drop-dead-foreign-leases.md |

#### Execution Log

##### Work Performed

2026-12-25, before-state: `main` at `1679421`. Work branch `fix/dead-lease-recovery`. A revert commit restores that state. The approval does not cover the merge.

2026-12-25, cause: two leases of 2026-12-22 and 2026-12-23 filled the pool of the local host, and 31 tests of the serial part failed. Their processes, scopes and paths were gone, but recovery is limited to the same workspace, and those workspaces were temporary directories that no longer existed. With the project owner's approval, `recover()` released both, and the serial part then passed on `1679421`.

2026-12-25, WU1: the admission step drops a record of another workspace when nothing of it is left on the host. The test `test_admission_counts_foreign_leases_without_recovering_their_resources` assumed that such a record stays even with nothing left. Its assertions are unchanged; its fixture now holds an owned directory, so it still proves that admission does not stop or release the resources of another workspace.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The new tests on the module of `1679421`, 31 tests | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_execution_resources` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | The new tests on the changed module, 31 tests with 1 skipped | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_execution_resources` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0001 | WU1 | automated | The parallel part with the change, 211 modules and 2494 tests | Python 3.12, WSL Ubuntu | `python3 scripts/qa/contract-shards.py --part parallel` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0004 | AC-0001 | WU1 | automated | The serial part with the change, 125 tests, on a host that another session used | Python 3.12, WSL Ubuntu | `python3 scripts/qa/contract-shards.py --part serial` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0001 | WU1 | automated | The two modules that reserve capacity through the dispatcher, 36 tests with 1 skipped, after the other session ended | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_parallel_dispatch tests.template_contract.runtime.test_parallel_codex_standin` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0002 | WU1 | review | The first version of the change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0002 | WU1 | review | The corrected change | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0006 |

##### Resolution Links

EVD-0001 is the expected failure before the fix: only the test of a dropped lease fails. EVD-0002 runs the same tests on the changed module. Ten variants of the module, each with one condition removed or loosened, each fail at least one test.

EVD-0004 is open. One of 125 tests failed, `test_a_failure_blocks_only_its_dependents`: a unit that should run was reported as failed, and the output does not name the reason. A recorder saw another session run the dispatcher tests from its own checkout against the same pool: 55 of the 120 leases that it saw during both parts were of that session. The failed test then passed three times alone and once in EVD-0005. The change can only remove a lease, so it cannot fill the pool. The hosted pull request runs the serial part on a host of its own and decides this evidence.

EVD-0006 found one blocking defect. The first version looked at the paths before it knew that the processes had ended, so a path that a dying run creates in between was missed. The paths now come last, and `test_admission_sees_a_path_that_a_foreign_run_creates_while_it_ends` fails on the first version. EVD-0007 is the review after the correction. Its two remarks on wording are closed. The reviewer read the files only and ran no test.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await the project owner's decision | none | Platform Engineer | none |
| AC-0002 | undecided | pending | none | Await the project owner's decision | none | Platform Engineer | none |

##### Remaining Conditions

The hosted run of both parts of the suite and the project owner's acceptance.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

The project owner decides the merge and the acceptance.
