---
title: "Faster Commit Checks and Bundle Coverage"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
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
| Final candidate | `254d9a557b79671fc178c1b3c4e4e779cd773267` | The commit that this acceptance covers |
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

2026-12-25, delivery: the branch is pushed and pull request 53 is open. Its hosted runs on the merge of the final candidate into `32aaaa4` passed (EVD-0010, EVD-0011).

2026-12-25, acceptance: the project owner instructed (translated from Korean) to accept the result of SPEC-0055, to commit and push the completion record to the work branch and, after CI passes, to merge pull request 53 into `main` with a merge commit. That accepts every criterion of this Task with the limits under Remaining Conditions.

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
| EVD-0010 | AC-0001 | WU1 | automated | Both parts on the merge commit `c969484`: 211 modules and 2491 tests with 180 skipped, 5 modules and 125 tests with 23 skipped | GitHub-hosted Ubuntu, Python 3.12 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51725152992 | true | EVD-0004 |
| EVD-0011 | AC-0001 | WU1 | automated | The coverage check on the merge commit `c969484`: `main.js` 62.58% with floor 60%, total 100% | GitHub-hosted Ubuntu | `bash .github/checks/check-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51725152992 | true | none |
| EVD-0012 | AC-0001 | WU1 | automated | The final candidate, with its readers and with the readers of `32aaaa4`: 156 and 374 Git launches, identical output | Python 3.12, WSL Ubuntu, a wrapper that counts `subprocess.run` | `python3 scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0013 | AC-0001 | WU1 | automated | The final candidate, with its readers and with the readers of `32aaaa4`: 734 and 1470 Git launches, identical output | Python 3.12, WSL Ubuntu, a wrapper that counts `subprocess.run` | `python3 scripts/validation/documents.py lifecycle` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0014 | AC-0001 | WU1 | automated | The final candidate, with its readers and with the readers of `32aaaa4`: 269 and 604 Git launches, identical output | Python 3.12, WSL Ubuntu, a wrapper that counts `subprocess.run` | `python3 scripts/validation/readiness.py doc-readiness --base HEAD` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0015 | AC-0001 | WU1 | review | The final candidate and the resolution claims of this record for AC-0001 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0016 | AC-0002 | WU1 | review | The final candidate and the resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0004 is resolved by EVD-0010. Its 31 failures and errors come from the host: the output names a reserved execution capacity, two abandoned runs of 2026-12-22 and 2026-12-23 from other workspaces still hold both reservations, and the unmodified commit `32aaaa4` fails in the same 31 tests. The reservations were left as they are. The hosted run of EVD-0010 runs the same 125 tests on a host of their own: 102 pass and 23 are skipped. Those 23 are the Windows-only tests of these modules, so the 31 tests ran there and passed.

EVD-0008 had three blocking findings, all in text: Quality Standards R40 forbade the move, the documents did not name the changes for which the pull request selects neither check or only one, and the command before a push checked nothing after a commit. A second round still found the stage sentences wrong for a change limited to application files. EVD-0009 is the third round, which approved. The reviewer approved by reading only and ran no test. Two fallbacks of the batched read, for undecodable text and for a failed batch, stay without a test; both start Git again.

EVD-0012, EVD-0013 and EVD-0014 repeat the comparison under Work Performed on one input, the final candidate, in two clones that differ only in the five reader modules. Each count is at most half. The elapsed times on Linux were almost equal: 6.3 and 6.0, 10.2 and 9.2, 11.4 and 10.9 seconds before and after.

EVD-0015 and EVD-0016 are the last independent review. It read this record against the final candidate and the hosted runs, and it confirms that EVD-0009 resolves EVD-0008 and that EVD-0010 resolves EVD-0004. After it, the reader comparison was split into one row for each command, with no change of a result.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0001; EVD-0002; EVD-0003; EVD-0005; EVD-0006; EVD-0007; EVD-0010; EVD-0011; EVD-0012; EVD-0013; EVD-0014; EVD-0015 | EVD-0010 resolves EVD-0004 (independent review EVD-0015); accepted by the project owner's instruction (2026-12-25) | project owner | Governance Architect | none |
| AC-0002 | accept | accepted | EVD-0009; EVD-0016 | EVD-0009 resolves EVD-0008 (independent review EVD-0016); accepted by the project owner's instruction (2026-12-25) | project owner | Governance Architect | none |

##### Remaining Conditions

No condition blocks completion. The accepted limits: a commit on Windows can still take minutes; the first four commits took 402, 171, 188 and 106 seconds in the hooks, the first three of them with the earlier selection because the new one was not yet staged, and their inputs differ, so this is no controlled comparison; fewer Git launches did not make the validators clearly faster on Linux; the CodeQL analysis of Python has not run yet; and the abandoned reservations still fail the serial part on the local host.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
