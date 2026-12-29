---
title: "Search Modal UX, Graph Accessibility, Similarity Threshold, and QA Guide Activation"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0063-TSK-0001"
parent_ids: ["SPEC-0063-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Search Modal UX, Graph Accessibility, Similarity Threshold, and QA Guide Activation

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit (`WU1`).

##### Inputs and Authority

###### Ownership

Frontend Engineer owns the plugin changes; Ops Manager owns the `GDE-0003` guide activation recorded here; the project owner accepts the package.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0063 | draft->approved | Project owner, 2026-12-30 (translated from Korean): implement all four SPEC-0063 items (SearchModal excerpts/hover/drag, inline confirmed index update buttons on stale notices, graph role=group and keyboard zoom/reset plus abortable settings search check, and minScore similarity threshold), graduate GDE-0003 to active, verify with tests, independent review, and CI, merge to main with a merge commit and clean up the work branch, then prepare and publish release 0.7.0 while keeping PR #55 held | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0063-search-ux-a11y-and-guide-activation/01.tasks/tsk-0001-search-ux-a11y-and-guide-activation.md |
| SPEC-0063-PLAN-0001 | draft->approved | Project owner, 2026-12-30 (translated from Korean): implement all four SPEC-0063 items (SearchModal excerpts/hover/drag, inline confirmed index update buttons on stale notices, graph role=group and keyboard zoom/reset plus abortable settings search check, and minScore similarity threshold), graduate GDE-0003 to active, verify with tests, independent review, and CI, merge to main with a merge commit and clean up the work branch, then prepare and publish release 0.7.0 while keeping PR #55 held | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0063-search-ux-a11y-and-guide-activation/01.tasks/tsk-0001-search-ux-a11y-and-guide-activation.md |

#### Execution Log

##### Work Performed

2026-12-30, before-state: `main` at `87cbd8c` (after PR #66 / `SPEC-0062`). Work branch `feat/search-ux-a11y-and-guide-activation` starts there. One revert commit restores that state. PR #55 (`typescript 7.0.2 -> 7.1.2`) remains open and held.

2026-12-30, WU1: added optional `text` validation to `SearchRow` and wired `SearchModal` excerpts (`showExcerpt`), hover preview, and drag-to-link via shared `wireLink`; added inline `.vrn-inline-action` confirmed `노트 색인 갱신` buttons on stale/withheld status notices in `RelatedView` and `SearchModal` routing strictly through `startOrStopIndex()` (`ADR-0030`); updated `.vrn-graph` to `role="group"` with `tabindex="0"`, `aria-label`, and keyboard `+`/`=`/`-`/`0` zoom/reset; added `AbortController` cleanup to settings diagnostics (`activeChecks`) on `hide()`, `onunload()`, and `quit`; added `Settings.minScore` (`0-1`, default `0`, `core.normalizeMinScore`, pre-vector filtering in `core.related`, `최소 유사도` setting); updated `DESIGN.md`, `styles.css`, `README.md`, `CHANGELOG.md`, and refreshed `GDE-0003` (`docs/05.operations/01.guides/0003-qa-cicd-workflow.md`) for `draft -> in-review -> active` graduation.

2026-12-30, review polish: applied advisory/informational notes from independent review EVD-0008 (F1: `this.status.empty?.()` before `"찾는 중…"` in `SearchModal.search`; F2: `notifyIndexState()` live-syncing `.vrn-inline-action` button labels between `"노트 색인 갱신"` and `"중지"`; F4: ignoring `Ctrl`/`Meta`/`Alt` in graph `keydown` zoom handler so Obsidian app shortcuts pass through) and re-ran `npm run check` (`96/96` pass, `src/core.ts` 100.00%, `main.js` 98.52%).

2026-12-30, delivery and acceptance: committed implementation (`25ead85`) and `GDE-0003` `in-review -> active` transition with `review_trigger` (`2787bc2`), pushed `feat/search-ux-a11y-and-guide-activation`, and opened PR #67 targeting `main`. All hosted PR #67 CI checks passed on `2787bc2` (`EVD-0010`–`EVD-0014`: `Test Coverage / project threshold`, `Contract Tests` parallel & serial, `Pre-commit Checks` / `CI Result / selected checks`, and `Local security and secret checks`, plus `lint-pr`, `triage`, and `GitGuardian Security Checks`; `Optional CodeQL analysis` and `Scheduled and manual security review` were skipped as scheduled/optional jobs). Final independent read-only review (`EVD-0015`, `EVD-0016`) approved with 0 blocking and 0 advisory findings. Accepted under the project owner's 2026-12-30 instruction covering SPEC-0063 completion, merge-commit integration to `main`, branch cleanup, and follow-up release `0.7.0`.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | New tests against unmodified `87cbd8c` source (`core.unit.test.mjs` missing `MAX_SCORE`, 5 new integration tests failing/timing out) | Node 26.15.1, Windows 11 | `npm test` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | Lint (`0` warnings/errors), typecheck, and all 96 plugin tests with coverage on final source (`main.js` 98.52%, `src/core.ts` 100.00%, total 98.92%) | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0001 | WU1 | automated | `main.js` 98.64% (floor 90%), `src/core.ts` 100.00% | Git Bash, `COVERAGE_THRESHOLD=90` | `bash .github/checks/check-coverage.sh coverage/lcov.info` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0004 | AC-0001 | WU1 | automated | Initialized `DESIGN.md` detected via `SPEC-0062` and `SPEC-0063` | Python 3.14.11, Windows 11 | `python3 scripts/validation/readiness.py design-initialization` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0001 | WU1 | automated | Document contracts (`validated=302 diagnostics=0`) | Python 3.14.11, Windows 11 | `python3 scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0001 | WU1 | automated | Template readiness (`--base main`) | Python 3.14.11, Windows 11 | `python3 scripts/validation/readiness.py doc-readiness --base main` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | Lifecycle corpus (`documents=166 diagnostics=0`) | Python 3.14.11, Windows 11 | `python3 scripts/validation/documents.py lifecycle` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0001 | WU1 | review | Commit 1 diff against `main` (`87cbd8c`) | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0002 | WU1 | review | Commit 1 diff against `main` (`87cbd8c`) for `ADR-0029`, `ADR-0030`, `REQ-0001-NFR-0001` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0010 | AC-0001 | WU1 | automated | All 96 plugin tests and coverage floor check on PR #67 candidate `2787bc2` | GitHub-hosted Ubuntu, Node 26.15.1, Python 3.14.11 | `bash .github/checks/check-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52627937755 | true | EVD-0001 |
| EVD-0011 | AC-0001 | WU1 | automated | Parallel repository contract test suite on PR #67 candidate `2787bc2` | GitHub-hosted Ubuntu, Python 3.14.11, Node 26.15.1 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52627937755 | true | none |
| EVD-0012 | AC-0001 | WU1 | automated | Serial repository contract test suite on PR #67 candidate `2787bc2` | GitHub-hosted Ubuntu, Python 3.14.11, Node 26.15.1 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52627937755 | true | none |
| EVD-0013 | AC-0001 | WU1 | automated | Selected PR plan checks (`Pre-commit Checks` and `CI Result / selected checks`) on PR #67 candidate `2787bc2` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/validation/plan_contract.py --execute` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52627937755 | true | none |
| EVD-0014 | AC-0002 | WU1 | automated | Local security and secret checks (`gitleaks`, `zizmor`, `actionlint`, `bandit`) on PR #67 candidate `2787bc2` | GitHub-hosted Ubuntu, Security CI | `pre-commit run gitleaks --all-files` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52627937773 | true | none |
| EVD-0015 | AC-0001 | WU1 | review | Final candidate (`2787bc2`, F1–F4 closed, `GDE-0003` active) and resolution claims for AC-0001 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0016 | AC-0002 | WU1 | review | Final candidate (`2787bc2`) security invariants and resolution claims for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0001 is the expected RED baseline failure before implementation. EVD-0002 resolves EVD-0001 (all 96 unit and integration tests pass with `src/core.ts` 100.00% and `main.js` 98.52% coverage; EVD-0003 confirms the 90% coverage floor). EVD-0004 through EVD-0007 confirm `DESIGN.md` initialization, document contracts (`302` validated, `0` diagnostics), template readiness, and lifecycle corpus (`166` documents, `0` diagnostics). EVD-0008 and EVD-0009 record independent read-only review approval (`0` blocking findings; advisory F1/F2 and informational F4 were applied immediately before Commit 1, and advisory F3 adds `review_trigger` for Commit 2 `GDE-0003` `in-review -> active`).

EVD-0010 through EVD-0014 record the hosted GitHub Actions CI checks on PR #67 (`2787bc2`); EVD-0010 also resolves EVD-0001 on the final committed candidate. `template-distribution` was reported `not-applicable` in this derived workspace, and `Optional CodeQL analysis` / `Scheduled and manual security review` were skipped as scheduled/optional jobs. EVD-0015 and EVD-0016 record the final independent read-only review confirming F1–F4 closure, `GDE-0003` `active` frontmatter compliance, and all resolution claims with 0 blocking and 0 advisory findings.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0003; EVD-0004; EVD-0005; EVD-0006; EVD-0007; EVD-0008; EVD-0010; EVD-0011; EVD-0012; EVD-0013; EVD-0015 | EVD-0002 and EVD-0010 resolve EVD-0001 (independent review EVD-0015); accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |
| AC-0002 | accept | accepted | EVD-0009; EVD-0014; EVD-0016 | No failed evidence is open (independent review EVD-0016 and Security CI EVD-0014); accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |

##### Remaining Conditions

No condition blocks completion. Known non-blocking limits: live visual rendering and interactive DOM behavior in Obsidian Desktop Electron were verified via stubbed DOM tests rather than a live Obsidian window; PR #55 (`typescript 7.0.2 -> 7.1.2`) stays open and held per project owner direction; release `0.7.0` proceeds in a separate release-prep PR after merge.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
