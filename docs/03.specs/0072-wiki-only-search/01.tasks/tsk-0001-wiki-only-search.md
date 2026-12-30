---
title: "Wiki Only Search"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Frontend Engineer"
updated: "2026-12-31"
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

2026-12-30, comparison on real notes: the project owner used a test build of pull request 77 with the real Wiki. The connection check succeeded, and the project owner judged the Wiki better than Qdrant. The owner reported no counts or times.

2026-12-30, merge authority: the project owner approved merging pull request 77 and then pull request 79 into `main` after their checks pass, and deleting both merged branches. A release is not covered.

2026-12-30, independent review: no blocking finding. Eleven minor findings covered missing tests for the commands, the settings and the search window's late answers, inexact sentences in four documents, an old plain-text address that stayed in the settings file until the next save, and unused code. All were corrected before the first commit except one: the review could not see in the published types that Obsidian can delete a secret, and the installed application does have that function.

2026-12-30, diagrams: both were changed from their Mermaid source and exported again with the `diagram-design` Skill.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | Lint, typecheck and all tests | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0002 | WU1 | automated | Panel, graph and search on Wiki answers | Node 26.15.1, Windows 11 | `npm test` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0003 | WU1 | automated | Retired settings and secrets, token | Node 26.15.1, Windows 11 | `npm test` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0002 | WU1 | automated | RED: the tests of `b59c944` on the source of `d66e3b3`, with the harness extended so that the old source loads: 61 pass, 20 fail | Node 26.15.1, Windows 11 | `npm test` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU1 | automated | GREEN: the same tests on the source of `b59c944`: 81 pass | Node 26.15.1, Windows 11 | `npm test` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0004 |
| EVD-0006 | AC-0002 | WU1 | review | Independent review of the before and after runs: EVD-0005 resolves EVD-0004 | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0001 | WU1 | review | Independent review: 0 blocking, minor findings corrected | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0002 | WU1 | review | Independent review: 0 blocking, minor findings corrected | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0003 | WU1 | review | Independent review: 0 blocking, minor findings corrected | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0010 | AC-0001 | WU1 | automated | Coverage job on PR #79 candidate `0a9cca8` | GitHub-hosted Ubuntu, Node 26.15.1 | `bash .github/checks/prepare-coverage.sh coverage/coverage.xml` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52772771506 | true | none |
| EVD-0011 | AC-0002 | WU1 | automated | Coverage job on PR #79 candidate `0a9cca8` | GitHub-hosted Ubuntu, Node 26.15.1 | `bash .github/checks/prepare-coverage.sh coverage/coverage.xml` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52772771506 | true | none |
| EVD-0012 | AC-0003 | WU1 | automated | Coverage job on PR #79 candidate `0a9cca8` | GitHub-hosted Ubuntu, Node 26.15.1 | `bash .github/checks/prepare-coverage.sh coverage/coverage.xml` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52772771506 | true | none |
| EVD-0013 | AC-0001 | WU1 | automated | Selected PR plan checks on PR #79 candidate `0a9cca8` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/validation/plan_contract.py --execute` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52772771506 | true | none |
| EVD-0014 | AC-0001 | WU1 | automated | Parallel contract test suite on PR #79 candidate `0a9cca8` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52772771506 | true | none |
| EVD-0015 | AC-0001 | WU1 | automated | Serial contract test suite on PR #79 candidate `0a9cca8` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52772771506 | true | none |

##### Resolution Links

- No failed evidence is open.
- The commands ran in the working tree of this branch.
- `EVD-0005` resolves `EVD-0004`: the independent review `EVD-0006` read both logs and confirmed that the same tests fail before the change and pass after it. One of the 20, `an old address leaves the settings file on load`, depends on the fake secret store and is not counted as evidence. An earlier run without that extension failed 44 tests, 43 of them from the harness; it is not evidence. The 61 tests that pass on both sources are regression tests. The runs were made on 2026-12-31 in temporary copies of the two commits, after the change was written.
- `EVD-0010` to `EVD-0015` record the hosted runs on PR #79. The security run https://github.com/buenhyden/vault-related-notes/actions/runs/52772771486 passed as well; its two optional jobs were skipped. The commit that completes this Task needs its own hosted run before the merge.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0001; EVD-0007; EVD-0010; EVD-0013; EVD-0014; EVD-0015 | No failed evidence is open; accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |
| AC-0002 | accept | accepted | EVD-0002; EVD-0005; EVD-0006; EVD-0008; EVD-0011 | EVD-0005 resolves EVD-0004 (independent review EVD-0006); accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |
| AC-0003 | accept | accepted | EVD-0003; EVD-0009; EVD-0012 | No failed evidence is open; accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |

##### Remaining Conditions

No condition blocks completion. This build itself was not run in a live Obsidian window; that belongs to the release.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Frontend Engineer, for the merge. The change ships with the next release, which needs its own approval.
