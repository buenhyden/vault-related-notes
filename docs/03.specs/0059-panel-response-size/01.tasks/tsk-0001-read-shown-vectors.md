---
title: "Smaller Panel Responses"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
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
| Final candidate | `69df8b788f9d09366992117999b400d44f51131d` | The commit that this acceptance covers |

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

2026-12-25, delivery: the branch is pushed and pull request 60 is open. After 0.5.3 was released without this change, `main` was merged into the branch in three steps, because the lifecycle check refuses a jump in the recorded states of SPEC-0058. The final candidate is the last of these merges. Its source and plugin tests equal those of the reviewed commit `551eaf0`; the changelog entry moved to Unreleased. The hosted runs on the merge of the final candidate into `f8ed420` passed (EVD-0007, EVD-0008, EVD-0009, EVD-0010).

2026-12-26, measurement: the project owner ran a read-only script against the real server, with the key in `VAULT_RELATED_QDRANT_API_KEY` and in alternating order, for 12 notes. One request with all vectors took 140 ms at the median and 660 ms at most, with a median response of 804 KiB. The two requests of this change took 60 ms and 122 ms, with 149 KiB. Both returned the same candidates in the same order, and the server accepted `/points`. The times leave out the panel's first read of the open note's chunks. The project owner kept the data in the server's memory with a repeated read, which took 0.15 seconds a few minutes earlier and 21 seconds before that; the script itself does not show where the server read from.

2026-12-26, acceptance: the project owner instructed (translated from Korean) to accept the result of SPEC-0059, to commit and push the completion record on the work branch `perf/panel-response-size` and, after CI passes, to merge pull request 60 into `main` with a merge commit. That accepts both criteria of this Task with the limits that were reported to the project owner.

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
| EVD-0007 | AC-0001 | WU1 | automated | All 66 plugin tests on the merge commit `edac5da`, none skipped, with coverage | GitHub-hosted Ubuntu, Node 26.15.0 | `bash .github/checks/prepare-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51787024784 | true | none |
| EVD-0008 | AC-0001 | WU1 | automated | `main.js` 96.76% with floor 90%, total 100%, on the merge commit `edac5da` | GitHub-hosted Ubuntu | `bash .github/checks/check-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51787024784 | true | none |
| EVD-0009 | AC-0001 | WU1 | automated | The parallel part of the contract tests on the merge commit `edac5da`: 211 modules and 2494 tests with 180 skipped | GitHub-hosted Ubuntu, Python 3.12 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51787024784 | true | none |
| EVD-0010 | AC-0001 | WU1 | automated | The serial part of the contract tests on the merge commit `edac5da`: 5 modules and 125 tests with 23 skipped | GitHub-hosted Ubuntu, Python 3.12 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51787024784 | true | none |
| EVD-0011 | AC-0001 | WU1 | review | The final candidate and the resolution claims of this record for AC-0001 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0012 | AC-0002 | WU1 | review | The final candidate and the resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0001 is the expected failure before the change. EVD-0002 runs the same tests on the changed source. Assertions on unchanged behavior pass on both sources; the deliberate defects cover the one-note skip.

EVD-0004 found no code defect. It asked for a test of a refused vector request and of the connection check reaching that request, for a test transport that also filters the first read, and for exact wording about the check and the server's route. EVD-0005 is the review after those corrections. EVD-0006 found no write path, no lost note or line and no other change of behavior. The reviewer read the files and the diff, and ran no test.

EVD-0011 and EVD-0012 are the last independent review. It read this record against the files of the final candidate and an excerpt of the hosted logs, and it ran no test.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0003; EVD-0005; EVD-0007; EVD-0008; EVD-0009; EVD-0010; EVD-0011 | EVD-0002 resolves EVD-0001 and EVD-0005 resolves EVD-0004 (independent review EVD-0011); accepted by the project owner's instruction (2026-12-26) | project owner | Frontend Engineer | none |
| AC-0002 | accept | accepted | EVD-0006; EVD-0012 | Accepted by the project owner's instruction (2026-12-26) | project owner | Frontend Engineer | none |

##### Remaining Conditions

No condition blocks completion. The limits below were reported to the project owner before the acceptance, in the conversation or in pull request 60. The speed was measured in one run while the data was kept in memory, not while the server's disk was overloaded. This change alone does not prevent a server timeout. Users get it only with the next release.

Nobody has tried this change in Obsidian yet. The request for the acceptance did not say so.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
