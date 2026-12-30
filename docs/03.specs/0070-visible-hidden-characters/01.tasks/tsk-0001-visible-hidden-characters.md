---
title: "Visible Hidden Characters"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0070-TSK-0001"
parent_ids: ["SPEC-0070-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Visible Hidden Characters

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit (`WU1`).

##### Inputs and Authority

###### Ownership

Frontend Engineer owns the change; the project owner accepts the work.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0070 | draft->approved | Project owner, 2026-12-30 (translated from Korean): approved the proposal to show hidden characters in a new pull request and merge it into main after review and CI, without a release of its own | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0070-visible-hidden-characters/01.tasks/tsk-0001-visible-hidden-characters.md |
| SPEC-0070-PLAN-0001 | draft->approved | Project owner, 2026-12-30 (translated from Korean): approved the proposal to show hidden characters in a new pull request and merge it into main after review and CI, without a release of its own | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0070-visible-hidden-characters/01.tasks/tsk-0001-visible-hidden-characters.md |

#### Execution Log

##### Work Performed

2026-12-30, before-state: `main` at `6db7548` (release `0.9.2`). The change is delivered on the branch `feat/visible-hidden-characters`. One revert commit undoes it.

2026-12-30, change: `core.visible` turns a character that cannot be seen into its code, and `core.place` builds the path and heading line that four places had built themselves. `src/main.ts` uses them for every title, path, heading and excerpt it shows, and for labels for assistive technology. Links still come from `core.wikilink`, which uses the original text.

2026-12-30, origin: the idea came from another project's interface. No code was copied; the rule and its tests were written here.

2026-12-30, delivery authority: the project owner's approval covers the work branch, commits, pull request, merge after review and CI, and removal of the merged branch. It does not cover a release.

##### Blockers and Decisions

No blocker is open.

2026-12-30, independent review, first pass: one blocking finding, the graph's own label and tooltip still showed the open note's name unchanged. It also named characters the rule missed, a byte order mark that the excerpt dropped, a joiner after a letter, the legend's sort key and the search error. All were fixed before the first commit, and the tests now give the open note, a folder, a message and an error hidden characters.

2026-12-30, independent review, follow-up: approve. Its three non-blocking findings were settled before the first commit: a stored title that is a number no longer breaks the panel, a variation selector after a plain digit is shown, and the Spec says that an excerpt folds white space.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | Two new tests before the change: 106 pass, 2 fail | Node 26.15.1, Windows 11 | `npm test` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | The same tests after the change: 108 pass | Node 26.15.1, Windows 11 | `npm test` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0002 | WU1 | automated | Lint, typecheck and 108 tests | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0001 | WU1 | review | Follow-up independent review: approve, and EVD-0002 resolves EVD-0001 | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU1 | review | Follow-up independent review: approve, 0 blocking | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0001 | WU1 | automated | Coverage job on PR #76 candidate `17085c0` | GitHub-hosted Ubuntu, Node 26.15.1 | `bash .github/checks/prepare-coverage.sh coverage/coverage.xml` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52726661406 | true | none |
| EVD-0007 | AC-0002 | WU1 | automated | Selected PR plan checks on PR #76 candidate `17085c0` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/validation/plan_contract.py --execute` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52726661406 | true | none |
| EVD-0008 | AC-0002 | WU1 | automated | Parallel contract test suite on PR #76 candidate `17085c0` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52726661406 | true | none |
| EVD-0009 | AC-0002 | WU1 | automated | Serial contract test suite on PR #76 candidate `17085c0` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52726661406 | true | none |

##### Resolution Links

- `EVD-0002` resolves `EVD-0001`: the same tests pass after the change.
- The commands ran in the working tree of this branch.
- The independent review `EVD-0004` confirmed that `EVD-0002` resolves `EVD-0001`. The blocking finding of the first pass and the other findings were fixed before the first commit; Blockers and Decisions records them.
- `EVD-0006` to `EVD-0009` record the hosted runs on PR #76. The security run https://github.com/buenhyden/vault-related-notes/actions/runs/52726661341 passed as well; its two optional jobs were skipped. The commit that completes this Task needs its own hosted run before the merge.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0004; EVD-0006 | EVD-0002 resolves EVD-0001 (independent review EVD-0004); accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |
| AC-0002 | accept | accepted | EVD-0003; EVD-0005; EVD-0007; EVD-0008; EVD-0009 | No failed evidence is open; accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |

##### Remaining Conditions

No condition blocks completion.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Frontend Engineer, for the merge. The change ships with the next release.
