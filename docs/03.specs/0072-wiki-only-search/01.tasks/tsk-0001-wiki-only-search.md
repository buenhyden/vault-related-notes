---
title: "Wiki Only Search"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0072-TSK-0001"
parent_ids: ["SPEC-0072-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Wiki Only Search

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
| SPEC-0072 | draft->approved | Project owner, 2026-12-30 (translated from Korean): remove Qdrant and Ollama | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0072-wiki-only-search/01.tasks/tsk-0001-wiki-only-search.md |
| SPEC-0072-PLAN-0001 | draft->approved | Project owner, 2026-12-30 (translated from Korean): remove Qdrant and Ollama | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0072-wiki-only-search/01.tasks/tsk-0001-wiki-only-search.md |
| ADR-0032 | proposed->accepted | Project owner, 2026-12-30 (translated from Korean): remove Qdrant and Ollama | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0072-wiki-only-search/01.tasks/tsk-0001-wiki-only-search.md |

#### Execution Log

##### Work Performed

2026-12-30, before-state: `main` at `e85fb88` with pull request 77 (`d66e3b3`) on top. The change is on the branch `feat/wiki-only`. One revert commit undoes it.

2026-12-30, change: the Qdrant client, the search CLI runner, the index update, their settings and their tests are removed. The panel, graph and search tests now run on made-up Wiki answers. The bundle went from 110 KB to 74 KB.

2026-12-30, records: the decision, the requirement, the architecture description, its two diagrams and the guides describe the Wiki alone. ADR-0030 and the withdrawn requirement rows keep their numbers and say that they are withdrawn, because completed Specs cite them.

2026-12-30, delivery authority: the standing Git delegation covers the work branch, commits, push and an open pull request. The merge waits for the project owner's approval after the comparison.

##### Blockers and Decisions

The comparison on real notes is open. The project owner has a test build with both sources.

2026-12-30, independent review: no blocking finding. Eleven minor findings covered missing tests for the commands, the settings and the search window's late answers, inexact sentences in four documents, an old plain-text address that stayed in the settings file until the next save, and unused code. All were corrected before the first commit except one: the review could not see in the published types that Obsidian can delete a secret, and the installed application does have that function.

2026-12-30, diagrams: both were changed from their Mermaid source and exported again with the `diagram-design` Skill.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | Lint, typecheck and all tests | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0002 | WU1 | automated | Panel, graph and search on Wiki answers | Node 26.15.1, Windows 11 | `npm test` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0003 | WU1 | automated | Retired settings and secrets, token | Node 26.15.1, Windows 11 | `npm test` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |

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

Independent review, hosted CI, the comparison on real notes, the merge of pull request 77 and the project owner's approval of this merge are pending.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Frontend Engineer, for the review and hosted CI; then the project owner, for the comparison and the merge.
