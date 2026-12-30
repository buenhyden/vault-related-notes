---
title: "Visible Hidden Characters"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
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

##### Resolution Links

- `EVD-0002` resolves `EVD-0001`: the same tests pass after the change.
- The commands ran in the working tree of this branch.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await independent review and hosted CI | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | none | Await independent review and hosted CI | none | Frontend Engineer | none |

##### Remaining Conditions

Independent review and hosted CI are pending.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Frontend Engineer, for review, hosted CI and the merge.
