---
title: "Smaller Panel Responses"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Frontend Engineer"
updated: "2026-12-26"
layer: "specs"
artifact_id: "SPEC-0059-TSK-0001"
parent_ids: ["SPEC-0059-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Smaller Panel Responses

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
| SPEC-0059 | draft->approved | Project owner, 2026-12-25 (translated from Korean): after the settings pull request, implement the reduction of the data that the panel receives as a new Spec on a new work branch of vault-related-notes, commit and push it, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0059-panel-response-size/01.tasks/tsk-0001-read-shown-vectors.md |
| SPEC-0059-PLAN-0001 | draft->approved | Project owner, 2026-12-25 (translated from Korean): after the settings pull request, implement the reduction of the data that the panel receives as a new Spec on a new work branch of vault-related-notes, commit and push it, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0059-panel-response-size/01.tasks/tsk-0001-read-shown-vectors.md |

#### Execution Log

##### Work Performed

2026-12-25, before-state: `feat/settings-diagnostics` at `faec871`, the head of the open pull request for SPEC-0058. Work branch `perf/panel-response-size` starts there, because the connection check of SPEC-0058 runs the same code. A revert commit restores that state. The approval does not cover the merge or a release.

2026-12-25, reason: the panel asked for 80 chunks with their vectors to show at most 10 notes. On a local stand-in with synthetic chunks, one lookup took 1382 KiB, and 370 KiB with the vectors read separately.

2026-12-25, WU1: the candidate query leaves the vectors out, and a second request reads those of the shown notes. The final run has 66 plugin tests.

2026-12-25, deliberate defects: 10 variants of the request, each with one defect, ran against all plugin tests. The first run missed a point id left in the result, so its test now checks that too. Every variant fails.

The shared test transport now returns only the vectors and payload fields that a request asks for, as Qdrant does, and answers `/points` in another order than asked.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The final tests on the source of `faec871`, 66 tests with 4 failures | Node 26.13.1, Windows 11 | `npm test` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | Lint, type check and all 66 plugin tests with coverage on the changed source | Node 26.13.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0001 | WU1 | automated | `main.js` 96.76% with floor 90%, `src/core.ts` 100% | Git Bash, `COVERAGE_THRESHOLD=90` | `bash .github/checks/check-coverage.sh coverage/lcov.info` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0004 | AC-0001 | WU1 | review | The first version of the tests and documents | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0001 | WU1 | review | The corrected tests and documents | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0004 |
| EVD-0006 | AC-0002 | WU1 | review | The change against `faec871` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0001 is the expected failure before the change. EVD-0002 runs the same tests on the changed source.

EVD-0004 found no code defect. It asked for a test of a refused vector request and of the connection check reaching that request, for a test transport that also filters the first read, and for exact wording about the check and the server's route. EVD-0005 is the review after those corrections. EVD-0006 found no write path, no lost note or line and no other change of behavior. The reviewer read the files and the diff, and ran no test.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await the project owner's decision | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | none | Await the project owner's decision | none | Frontend Engineer | none |

##### Remaining Conditions

The hosted run and the project owner's acceptance. The measurement on the real server is open: its Qdrant did not answer reads within 70 seconds on 2026-12-25. Until it runs, the speed of the two requests and the answer of the read-only key to `/points` are not confirmed.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

The project owner decides the merge and the acceptance.
