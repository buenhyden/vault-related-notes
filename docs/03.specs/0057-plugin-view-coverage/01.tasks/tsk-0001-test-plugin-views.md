---
title: "Tested Plugin Views"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Frontend Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0057-TSK-0001"
parent_ids: ["SPEC-0057-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Tested Plugin Views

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
| Review risk | medium | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0057 | draft->approved | Project owner, 2026-12-25 (translated from Korean): change the files as planned, with the three fixes and one Stage 00 policy, commit and push on a new work branch, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0057-plugin-view-coverage/01.tasks/tsk-0001-test-plugin-views.md |
| SPEC-0057-PLAN-0001 | draft->approved | Project owner, 2026-12-25 (translated from Korean): change the files as planned, with the three fixes and one Stage 00 policy, commit and push on a new work branch, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0057-plugin-view-coverage/01.tasks/tsk-0001-test-plugin-views.md |

#### Execution Log

##### Work Performed

2026-12-25, before-state: `main` at `3d12f5c`, line coverage of `main.js` 62.58% with a floor of 60%. Work branch `test/plugin-view-coverage`. A revert commit restores that state. The approval does not cover the merge or a release.

2026-12-25, WU1, tests: the bundle loader moved from `plugin.integration.test.mjs` to `plugin-harness.mjs` and got a fake DOM. The assertions of the existing tests are unchanged. `plugin.view.integration.test.mjs` holds the new tests. Line coverage of `main.js` is 97.25%, and its floor is 90%.

2026-12-25, WU1, fixes: a graph node ignores other buttons than the primary one, a cancelled press no longer opens the note, and a refused clipboard shows a notice.

2026-12-25, deliberate defects: 33 variants of `src/main.ts`, each with one defect, ran against the integration tests. The first run missed one, an exclusion list that is not saved, because a later setting saved it. The test now checks each setting on its own. The review named further defects that the tests missed, and 10 of the variants hold them. All 33 variants fail now.

The approved file list did not name `CHANGELOG.md` and `tests/README.md`. The first records the fixes for users, and the second lists the test files.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0002 | WU1 | automated | The new tests on `src/main.ts` of `3d12f5c`, 29 tests with 3 failures | Node 26.13.1, Windows 11 | `npm run test:integration` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0002 | WU1 | automated | The same tests on the changed `src/main.ts`, 29 tests | Node 26.13.1, Windows 11 | `npm run test:integration` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0001 | WU1 | automated | Lint, type check and all 56 plugin tests with coverage | Node 26.13.1, Windows 11 | `npm run check` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0004 | AC-0001 | WU1 | automated | `main.js` 97.25% with floor 90%, total 100% | Git Bash, `COVERAGE_THRESHOLD=90` | `bash .github/checks/check-coverage.sh coverage/lcov.info` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0005 | AC-0001 | WU1 | review | The first version of the tests | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0001 | WU1 | review | The corrected tests | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0005 |
| EVD-0007 | AC-0002 | WU1 | review | The three fixes and the difference from `3d12f5c` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0001 is the expected failure before the fixes. The failing tests are the click with another button, the cancelled press and the refused clipboard, one for each defect. Both runs use the final tests.

EVD-0005 found two tests that would pass without the behavior they name: a node that still follows the pointer after a cancelled press, and a refresh command that does not refresh. EVD-0006 is the review after the correction. The reviewer read the files only and ran no test.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await the project owner's decision | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | none | Await the project owner's decision | none | Frontend Engineer | none |

##### Remaining Conditions

The hosted run and the project owner's acceptance. Nobody has tried the three fixes in Obsidian yet, and the fake DOM does not check the conversion from screen to graph coordinates.

The review named three cases of the graph that this change leaves as they were: a second button pressed during a press can still open the note, a second finger on another node can open that node's note, and a click with the Ctrl key on macOS can open the note in a new tab.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

The project owner decides the merge and the acceptance.
