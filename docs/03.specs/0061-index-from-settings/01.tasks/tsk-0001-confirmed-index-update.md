---
title: "Index Update from the Settings"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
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

##### Resolution Links

EVD-0001 is the expected failure before the change. EVD-0002 runs the same tests on the changed source.

EVD-0004 found no blocking defect in the source. It asked for tests of the reload after a stopped or failed update and of the env file setting. It also found a stop that could still open the window, a run that outlived Obsidian, two misleading texts and inexact documents. All are corrected. EVD-0005 found no path for a write key through the plugin and no index change without a confirmation. EVD-0006 and EVD-0007 are the second review, after the corrections. EVD-0006 closes EVD-0004. Its six advisory points changed only two test files, the Plan, ADR-0030 and this Task, and no reviewer read them again. The reviewer read the files and ran no test.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await the project owner's decision | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | none | Await the project owner's decision | none | Frontend Engineer | none |

##### Remaining Conditions

The hosted run and the project owner's acceptance. No run against the real index was made: the first one is the user's own click after a release.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

The project owner decides the merge and the acceptance.
