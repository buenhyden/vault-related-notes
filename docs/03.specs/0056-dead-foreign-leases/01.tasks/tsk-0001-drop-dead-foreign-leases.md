---
title: "Dead Leases of Lost Workspaces"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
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
| Final candidate | `eabf82c21c740c960803cffc749e729b2b45311b` | The commit that this acceptance covers |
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

2026-12-25, delivery: the branch is pushed and pull request 56 is open. Its hosted runs on the merge of the final candidate into `1679421` passed (EVD-0008, EVD-0009).

2026-12-25, acceptance: the project owner instructed (translated from Korean) to accept the result of SPEC-0056, to commit and push the completion record to the work branch and, after CI passes, to merge pull request 56 into `main` with a merge commit. That accepts every criterion of this Task with the limits that were reported to the project owner.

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
| EVD-0008 | AC-0001 | WU1 | automated | The serial part on the merge commit `9702aa1`: 5 modules and 125 tests with 23 skipped | GitHub-hosted Ubuntu, Python 3.12 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51736585806 | true | EVD-0004 |
| EVD-0009 | AC-0001 | WU1 | automated | The parallel part on the merge commit `9702aa1`: 211 modules and 2494 tests with 180 skipped | GitHub-hosted Ubuntu, Python 3.12 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51736585806 | true | none |
| EVD-0010 | AC-0001 | WU1 | review | The final candidate and the resolution claims of this record for AC-0001 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0011 | AC-0002 | WU1 | review | The final candidate and the resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0001 is the expected failure before the fix: only the test of a dropped lease fails. EVD-0002 runs the same tests on the changed module. Ten variants of the module, each with one condition changed, each fail at least one test.

EVD-0004 is resolved by EVD-0008. One of 125 tests failed, `test_a_failure_blocks_only_its_dependents`: a unit that should run was reported as failed, and the output does not name the reason. A recorder saw another session run the dispatcher tests from its own checkout against the same pool: it could not trace 55 of the 120 leases that it saw during both parts to this checkout. The failed test then passed three times alone and once in EVD-0005. The change can only remove a lease, so it cannot fill the pool. The hosted run of EVD-0008 ran the same 125 tests on a host of its own without a failure. It skipped 23 tests. Those 23 are the Windows-only tests of these modules, so the failed test ran there and passed. The option `--jobs` sets only the number of parallel groups and does not change the serial part. The cause of the local failure is not proven.

EVD-0006 found one blocking defect. The first version looked at the paths before it knew that the processes had ended, so a path that a dying run creates in between was missed. The paths now come last, and `test_admission_sees_a_path_that_a_foreign_run_creates_while_it_ends` fails on the first version. EVD-0007 is the review after the correction. Its two remarks on wording are closed. The reviewer read the files only and ran no test.

EVD-0010 and EVD-0011 are the last independent review. It read this record against the final candidate and the hosted logs, and it ran no test. Its remarks on wording and limits are included here.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0003; EVD-0005; EVD-0008; EVD-0009; EVD-0010 | EVD-0002 resolves EVD-0001 and EVD-0008 resolves EVD-0004 (independent review EVD-0010); accepted by the project owner's instruction (2026-12-25) | project owner | Platform Engineer | none |
| AC-0002 | accept | accepted | EVD-0007; EVD-0011 | EVD-0007 resolves EVD-0006 (independent review EVD-0011); accepted by the project owner's instruction (2026-12-25) | project owner | Platform Engineer | none |

##### Remaining Conditions

No condition blocks completion. The limits reported to the project owner before the acceptance: a dead run whose files remain keeps its lease; an admission in a separate PID namespace that can write the host `/tmp` does not see the processes of the host; and one serial test failed once on the shared local host for a reason that its output does not name.

The Plan and the last review name further limits. A hung systemd manager can hold the pool lock for up to 10 seconds for each dead record. Owned files that were moved, or whose file system is not mounted, count as gone. Work that has left both its scope and its token is not seen, as in the recovery of the same workspace.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
