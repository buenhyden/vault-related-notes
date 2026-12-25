---
title: "Settings That Show Real Failures"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Frontend Engineer"
updated: "2026-12-25"
layer: "specs"
artifact_id: "SPEC-0058-TSK-0001"
parent_ids: ["SPEC-0058-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Settings That Show Real Failures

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
| SPEC-0058 | draft->approved | Project owner, 2026-12-25 (translated from Korean): change the settings tab code, tests and documents of vault-related-notes as planned, commit and push on a new work branch, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0058-settings-diagnostics/01.tasks/tsk-0001-show-real-failures.md |
| SPEC-0058-PLAN-0001 | draft->approved | Project owner, 2026-12-25 (translated from Korean): change the settings tab code, tests and documents of vault-related-notes as planned, commit and push on a new work branch, and open a pull request to main | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0058-settings-diagnostics/01.tasks/tsk-0001-show-real-failures.md |

#### Execution Log

##### Work Performed

2026-12-25, before-state: `main` at `024c9ac`. Work branch `feat/settings-diagnostics`. A revert commit restores that state. The approval does not cover the merge or a release.

2026-12-25, reason: the Qdrant server timed out on every vector search while reads worked. The connection check of 0.5.2 only reads, so it could not show that failure, and the panel showed `Qdrant HTTP 500` alone.

2026-12-25, WU1: the connection check sends the panel's requests, a new check runs the search CLI, a failed request shows the server's reason, and typed text is saved once. The final run has 64 plugin tests. Line coverage is 100% for `core.ts` and 97.00% for `main.js`.

2026-12-25, deliberate defects: 18 variants of the source, each with one defect, ran against all plugin tests. Every variant failed.

The harness gained an empty `hide` method. It also records the workspace events and passes typed text to the change handler, as Obsidian does. The existing settings test types its values now, because a value is saved on leaving the field.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The final tests on the source of `024c9ac`, 64 tests with 10 failures | Node 26.13.1, Windows 11 | `npm test` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | Lint, type check and all 64 plugin tests with coverage on the changed source | Node 26.13.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0001 | WU1 | automated | `main.js` 97.00% with floor 90%, `src/core.ts` 100% | Git Bash, `COVERAGE_THRESHOLD=90` | `bash .github/checks/check-coverage.sh coverage/lcov.info` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0004 | AC-0002 | WU1 | review | The first version of the change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU1 | review | The corrected change | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0004 |

##### Resolution Links

EVD-0001 is the expected failure before the change. EVD-0002 runs the same tests on the changed source.

EVD-0004 found a typed secret that closing the settings could lose, a failed save without a notice, a mask that left parts of the credential, and a check that did not send the panel's requests. Its second round found a toggle that saved outside the retry and a test that also accepted the earlier message. EVD-0005 is the review after both corrections. The reviewer read the files and the diff against `main`, and ran no test.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await the project owner's decision | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | none | Await the project owner's decision | none | Frontend Engineer | none |

##### Remaining Conditions

The hosted run and the project owner's acceptance. Nobody has tried the settings in Obsidian yet, and the stubs do not show the order of its events when the settings close.

Obsidian does not guarantee its quit event, so quitting while a field is being edited can still lose that text. The search CLI has no time limit, so its check waits as long as the CLI runs.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

The project owner decides the merge and the acceptance.
