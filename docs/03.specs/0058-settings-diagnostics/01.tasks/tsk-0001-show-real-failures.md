---
title: "Settings That Show Real Failures"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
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
| Final candidate | `faec8718686c2ec06c9a2252d36bd7573307007b` | The commit that this acceptance covers |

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

2026-12-25, delivery: the branch is pushed and pull request 59 is open. Its hosted runs on the merge of the final candidate into `024c9ac` passed (EVD-0006, EVD-0007, EVD-0008, EVD-0009). Before the commits, the document contract, lifecycle, readiness, transition, link, script inventory, runtime and Markdown checks passed locally.

2026-12-25, Registry: the branch of SPEC-0059 issued that number while this package was open. The validator reads every branch, so this branch records 59 as the highest issued Spec number too. Apart from this Task, no other content of the final candidate changed.

2026-12-25, acceptance: the project owner instructed (translated from Korean) to accept the result of SPEC-0058 and, after CI passes, to merge pull request 59 into `main`. That accepts both criteria of this Task with the limits that were reported to the project owner. The question that the instruction answers named the completion record on the work branch and a merge commit.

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
| EVD-0006 | AC-0001 | WU1 | automated | All 64 plugin tests on the merge commit `a67f64a`, none skipped, with coverage | GitHub-hosted Ubuntu, Node 26.15.0 | `bash .github/checks/prepare-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51768131094 | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | `main.js` 97.00% with floor 90%, total 100%, on the merge commit `a67f64a` | GitHub-hosted Ubuntu | `bash .github/checks/check-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51768131094 | true | none |
| EVD-0008 | AC-0001 | WU1 | automated | The parallel part of the contract tests on the merge commit `a67f64a`: 211 modules and 2494 tests with 180 skipped | GitHub-hosted Ubuntu, Python 3.12 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51768131094 | true | none |
| EVD-0009 | AC-0001 | WU1 | automated | The serial part of the contract tests on the merge commit `a67f64a`: 5 modules and 125 tests with 23 skipped | GitHub-hosted Ubuntu, Python 3.12 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51768131094 | true | none |
| EVD-0010 | AC-0001 | WU1 | review | The final candidate and the resolution claims of this record for AC-0001 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0011 | AC-0002 | WU1 | review | The final candidate and the resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0001 is the expected failure before the change. EVD-0002 runs the same tests on the changed source.

EVD-0004 found a typed secret that closing the settings could lose, a failed save without a notice, a mask that left parts of the credential, and a check that did not send the panel's requests. Its second round found a toggle that saved outside the retry and a test that also accepted the earlier message. EVD-0005 is the review after both corrections. The reviewer read the files and the diff against `main`, and ran no test.

EVD-0010 and EVD-0011 are the last independent review. It read this record against the working tree of the final candidate and an excerpt of the hosted logs, and it ran no test.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0003; EVD-0006; EVD-0007; EVD-0008; EVD-0009; EVD-0010 | EVD-0002 resolves EVD-0001 (independent review EVD-0010); accepted by the project owner's instruction (2026-12-25) | project owner | Frontend Engineer | none |
| AC-0002 | accept | accepted | EVD-0005; EVD-0011 | EVD-0005 resolves EVD-0004 (independent review EVD-0011); accepted by the project owner's instruction (2026-12-25) | project owner | Frontend Engineer | none |

##### Remaining Conditions

No condition blocks completion. The limits below were reported to the project owner before the acceptance, in the conversation or in pull request 59. Nobody has tried the settings in Obsidian yet, and the stubs do not show the order of its events when the settings close.

Obsidian does not guarantee its quit event, so quitting while a field is being edited can still lose that text. The search CLI has no time limit, so its check waits as long as the CLI runs. Users get the change only with the next release.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
