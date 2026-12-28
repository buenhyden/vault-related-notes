---
title: "Index Update from the Settings"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Frontend Engineer"
updated: "2026-12-28"
layer: "specs"
artifact_id: "SPEC-0061-TSK-0001"
parent_ids: ["SPEC-0061-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Index Update from the Settings

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit.

##### Inputs and Authority

###### Ownership

Frontend Engineer owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0061 | draft->approved | Project owner, 2026-12-28 (translated from Korean): change the plugin's read-only principle to "the index can be updated and pruned through the search CLI only when the user confirms it", change the code, tests and documents as planned, commit and push them on a new work branch of vault-related-notes, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0061-index-from-settings/01.tasks/tsk-0001-confirmed-index-update.md |
| SPEC-0061-PLAN-0001 | draft->approved | Project owner, 2026-12-28 (translated from Korean): change the plugin's read-only principle to "the index can be updated and pruned through the search CLI only when the user confirms it", change the code, tests and documents as planned, commit and push them on a new work branch of vault-related-notes, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0061-index-from-settings/01.tasks/tsk-0001-confirmed-index-update.md |
| ADR-0030 | proposed->accepted | Project owner, 2026-12-28 (translated from Korean): change the plugin's read-only principle to "the index can be updated and pruned through the search CLI only when the user confirms it", change the code, tests and documents as planned, commit and push them on a new work branch of vault-related-notes, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0061-index-from-settings/01.tasks/tsk-0001-confirmed-index-update.md |

#### Execution Log

##### Work Performed

2026-12-28, before-state: `main` at `929bc7a`. Work branch `feat/index-from-settings` starts there. A revert commit restores that state. The approval does not cover the merge or a release.

2026-12-28, reason: the user updates the index with a terminal command and asked for a click in the settings. Version 0.4.0 had removed indexing to keep the write key out of the plugin.

2026-12-28, WU1: the settings preview, confirm, run and stop the CLI's `index`, and the documents state the changed principle. The final run has 80 plugin tests.

2026-12-28, deliberate defects: 34 variants of the source, each with one defect, ran against the unit tests and the new integration tests. Every variant fails, and the unchanged source passes.

2026-12-28, process check: real Node 26.15.1 started a fake CLI with the plugin's argument form, from a path with a space. The fake key reached it only from the env file, and an abort ended a running process.

2026-12-28, delivery: the branch is pushed and pull request 64 is open. Its final candidate is `4d5a2dd`. The coverage job, both contract-test jobs and the job of the selected checks passed on the merge of that candidate into `929bc7a` (EVD-0008 to EVD-0012). CodeQL and the scheduled and manual security review did not run for the pull request.

2026-12-28, acceptance: the project owner instructed (translated from Korean) to accept the result of SPEC-0061, to commit and push the completion record on the work branch `feat/index-from-settings` and, after CI passes, to merge pull request 64 into `main` with a merge commit. That accepts both criteria of this Task with the limits that were reported to the project owner.

The row for the new test file in `tests/application/README.md` was written in the QA Inspector role, which owns that file.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The final tests on the source of `929bc7a`, 80 tests with 16 failures | Node 26.15.1, Windows 11 | `npm test` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | Lint, type check and all 80 plugin tests with coverage on the changed source | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0001 | WU1 | automated | `main.js` 97.08% with floor 90%, `src/core.ts` 100% | Git Bash, `COVERAGE_THRESHOLD=90` | `bash .github/checks/check-coverage.sh coverage/lcov.info` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0004 | AC-0001 | WU1 | review | The first version of the change against `929bc7a` | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU1 | review | The first version of the change against `929bc7a` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0001 | WU1 | review | The corrected change against `929bc7a` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0004 |
| EVD-0007 | AC-0002 | WU1 | review | The corrected change against `929bc7a` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0001 | WU1 | automated | All 80 plugin tests on the merge commit `2aa87b4`, none skipped, with coverage | GitHub-hosted Ubuntu, Node 26.15.1 | `bash .github/checks/prepare-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52313709854 | true | EVD-0001 |
| EVD-0009 | AC-0001 | WU1 | automated | `main.js` 97.08% with floor 90%, `src/core.ts` 100%, on the merge commit `2aa87b4` | GitHub-hosted Ubuntu, Python 3.14.11, Node 26.15.1 | `bash .github/checks/check-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52313709854 | true | none |
| EVD-0010 | AC-0001 | WU1 | automated | The parallel part of the contract tests on the merge commit `2aa87b4`: 211 modules and 2494 tests with 180 skipped | GitHub-hosted Ubuntu, Python 3.14.11, Node 26.15.1 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52313709854 | true | none |
| EVD-0011 | AC-0001 | WU1 | automated | The serial part of the contract tests on the merge commit `2aa87b4`: 5 modules and 126 tests with 23 skipped | GitHub-hosted Ubuntu, Python 3.14.11, Node 26.15.1 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52313709854 | true | none |
| EVD-0012 | AC-0001 | WU1 | automated | The checks that the pull request plan selects, on the merge commit `2aa87b4` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/validation/plan_contract.py --execute` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52313709854 | true | none |
| EVD-0013 | AC-0001 | WU1 | review | The final candidate and the resolution claims of this record for AC-0001 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0014 | AC-0002 | WU1 | review | The final candidate and the resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0001 is the expected failure before the change. EVD-0002 runs the same tests on the changed source, and EVD-0008 runs them on the hosted runner. Both resolve EVD-0001. EVD-0002 and EVD-0003 ran on the final files. EVD-0001 ran before the last small edits to two test files, which were not run on the old source again.

One check of EVD-0012 did not run: `template-distribution`, `not-applicable` (a template-maintenance check in a derived workspace).

EVD-0004 found no blocking defect in the source. It asked for tests of the reload after a stopped or failed update and of the env file setting. It also found a stop that could still open the window, a run that could outlive Obsidian, two misleading texts and inexact documents. All are corrected, except two limits of the CLI, which the documents now state. EVD-0005 found no path for a write key through the plugin and no index change without a confirmation. EVD-0006 and EVD-0007 are the second review, after the corrections. EVD-0006 closes EVD-0004. Its six advisory points changed only two test files, the Plan, ADR-0030 and this Task, and the second review did not cover those changes. The reviewer read the files and ran no test.

EVD-0013 and EVD-0014 are the last independent review. It read this record, the files changed after the second review and an excerpt of the hosted logs, and it ran no test.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0003; EVD-0006; EVD-0008; EVD-0009; EVD-0010; EVD-0011; EVD-0012; EVD-0013 | EVD-0002 and EVD-0008 resolve EVD-0001, and EVD-0006 resolves EVD-0004 (independent review EVD-0013); accepted by the project owner's instruction (2026-12-28) | project owner | Frontend Engineer | none |
| AC-0002 | accept | accepted | EVD-0005; EVD-0007; EVD-0014 | No failed evidence is open (independent review EVD-0014); accepted by the project owner's instruction (2026-12-28) | project owner | Frontend Engineer | none |

##### Remaining Conditions

No condition blocks completion. The limits below were reported to the project owner before the acceptance. No run against a real index was made: the first one is the user's own click after a release. The CLI has no limit on what a prune removes, and it counts a note without text as changed every time. A release needs its own approval.

The last review added two more limits. Nobody has tried the button and its window in real Obsidian, because the tests use a stub. Obsidian does not guarantee its `quit` event, so stopping a run on quit is best effort.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
