---
title: "Wiki Search Source"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0071-TSK-0001"
parent_ids: ["SPEC-0071-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Wiki Search Source

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 to AC-0003 through the Plan's Work Unit (`WU1`).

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
| SPEC-0071 | draft->approved | Project owner, 2026-12-30 (translated from Korean): approved the proposal to build the Wiki source on a new branch, off by default, and to commit and push it as a pull request that is not merged | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0071-wiki-search-source/01.tasks/tsk-0001-wiki-search-source.md |
| SPEC-0071-PLAN-0001 | draft->approved | Project owner, 2026-12-30 (translated from Korean): approved the proposal to build the Wiki source on a new branch, off by default, and to commit and push it as a pull request that is not merged | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0071-wiki-search-source/01.tasks/tsk-0001-wiki-search-source.md |
| ADR-0031 | proposed->accepted | Project owner, 2026-12-30 (translated from Korean): approved the proposal to build the Wiki source as a setting beside Qdrant, off by default, with the address and token in SecretStorage and requests only on opening a note or refreshing by hand | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0071-wiki-search-source/01.tasks/tsk-0001-wiki-search-source.md |

#### Execution Log

##### Work Performed

2026-12-30, before-state: `main` at `4686f2c`. The change is on the branch `feat/wiki-search-source`. One revert commit undoes it.

2026-12-30, change: `src/wiki.ts` asks the Wiki's API and turns its answers into what the panel and the search window show. The new setting chooses the source, and its default keeps Qdrant. The search window's list is drawn by one function for both sources.

2026-12-30, contract: the Wiki's maintainers gave the API's shape. The tests use made-up values. No request was sent to a real Wiki, which is not deployed with this API yet.

2026-12-30, delivery authority: the project owner's approval covers the work branch, commits, push and an open pull request. It does not cover the merge, a release, a removal, or any step on the Wiki.

##### Blockers and Decisions

The real test waits for the deployed Wiki, the registered vault, the gateway route and a token. Each needs the project owner's approval outside this repository.

2026-12-30, independent review, first pass: two blocking findings. The connection check could send requests while Qdrant was chosen, and an exclusion such as `**/Templates` hid more in the Wiki than the plugin's own rule. Nine smaller findings covered the gateway's error page, a raw connection error, the check's exclusions and status, the order of links, spare results, a missing remark, requests on a rename or deletion, and two inexact texts. All were corrected before the first commit, with tests that failed on the earlier code.

2026-12-30, independent review, second pass: no blocking finding. A renamed open note kept its old name in the panel, a deleted one stayed there, and an emptied list had no message. These were corrected before the first commit, with a test that failed on the earlier code. The Wiki's maintainers confirmed that an excluded path ends at a folder boundary, as the plugin's own rule does.

A saved setting also asks once, so that the panel shows the new choice; it is the user's own action.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | Lint, typecheck and all tests, the earlier ones among them | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0002 | WU1 | automated | Wiki answers in the panel, the graph and the search | Node 26.15.1, Windows 11 | `npm test` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0003 | WU1 | automated | Token, exclusions and settings file | Node 26.15.1, Windows 11 | `npm test` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

- No failed evidence is open.
- The commands ran in the working tree of this branch.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await independent review, hosted CI and the real test | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | none | Await independent review, hosted CI and the real test | none | Frontend Engineer | none |
| AC-0003 | undecided | pending | none | Await independent review, hosted CI and the real test | none | Frontend Engineer | none |

##### Remaining Conditions

Independent review, hosted CI, a test against the real Wiki and the project owner's approval of the merge are pending.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Frontend Engineer, for the review and hosted CI; then the project owner, for the access to the Wiki and the merge.
