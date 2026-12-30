---
title: "Graph View Upgrade and Panel Discovery Workflow Enhancements"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0064-TSK-0001"
parent_ids: ["SPEC-0064-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Graph View Upgrade and Panel Discovery Workflow Enhancements

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit (`WU1`).

##### Inputs and Authority

###### Ownership

Frontend Engineer owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0064 | draft->approved | Project owner, 2026-12-30 (translated from Korean): implement Graph View upgrades 1-4 (canvas toolbar, auto-fit viewBox, label collision avoidance, interactive legend filters, node inspector strip and right-click context menu, score-proportional edges, dynamic folder coloring) and panel feature upgrades 1-3 (panel pin toggle, unlinked-only filter with safe editor wikilink insertion falling back to clipboard copy, and client-side sorting plus inline keyword filter), verify with tests, independent review, and CI, merge to main with a merge commit and clean up the work branch, then prepare and publish release 0.8.0 while keeping PR #55 held | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0064-graph-and-panel-enhancements/01.tasks/tsk-0001-graph-and-panel-enhancements.md |
| SPEC-0064-PLAN-0001 | draft->approved | Project owner, 2026-12-30 (translated from Korean): implement Graph View upgrades 1-4 (canvas toolbar, auto-fit viewBox, label collision avoidance, interactive legend filters, node inspector strip and right-click context menu, score-proportional edges, dynamic folder coloring) and panel feature upgrades 1-3 (panel pin toggle, unlinked-only filter with safe editor wikilink insertion falling back to clipboard copy, and client-side sorting plus inline keyword filter), verify with tests, independent review, and CI, merge to main with a merge commit and clean up the work branch, then prepare and publish release 0.8.0 while keeping PR #55 held | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0064-graph-and-panel-enhancements/01.tasks/tsk-0001-graph-and-panel-enhancements.md |

#### Execution Log

##### Work Performed

2026-12-30, before-state: `main` at `77c204c` (release `0.7.0`). Work branch `feat/graph-and-panel-enhancements` starts there. One revert commit restores that state. PR #55 (`typescript 7.0.2 -> 7.1.2`) remains open and held.

2026-12-30, RED baseline (`EVD-0001`): added unit tests in `tests/application/core.unit.test.mjs` and integration tests in `tests/application/plugin.view.integration.test.mjs` (plus `MarkdownView` and `FakeElement` test helpers in `tests/application/plugin-harness.mjs`); `npm test` failed on all 8 new SPEC-0064 tests (88 existing passing, 8 failing).

2026-12-30, implementation & review-fix pass: implemented `core.wikilink`, `core.folderGroup`, `core.filterAndSort`, `core.filterGraph`, `core.fitViewBox`, `core.labelOffsets`, and `core.edgeStyle` in `src/core.ts`; implemented panel pin, inline filter/sort/unlinked-only controls, per-item copy and safe editor-or-clipboard wikilink insertion, graph toolbar, score-proportional spoke edges, interactive legend filter chips, right-click node context menu, and persistent `.vrn-inspector` strip in `src/main.ts`; updated `styles.css`, `DESIGN.md`, `README.md`, and `CHANGELOG.md`. Addressed all blocking and advisory findings from the initial independent read-only review (`EVD-0007`: removed CSS `stroke-width` overrides on `.vrn-edge`/`.vrn-edge-linked`, scoped graph-only legend filters out of List mode, suppressed orphan legend/hint on empty Graph results, shared `fit()` across toolbar/`dblclick`/`0`, added `color-mix` accent tint fallback, and added sidebar `markdown` leaf fallback & CSS cascade tests).

2026-12-30, delivery and acceptance: committed implementation (`9ab8321`), pushed `feat/graph-and-panel-enhancements`, and opened PR #69 targeting `main`. All hosted PR #69 CI checks passed on `9ab8321` (`EVD-0010`–`EVD-0014`: `Test Coverage / project threshold`, `Contract Tests` parallel & serial, `Pre-commit Checks` / `CI Result / selected checks`, and `Local security and secret checks`, plus `lint-pr`, `triage`, and `GitGuardian Security Checks`; `Optional CodeQL analysis` and `Scheduled and manual security review` were skipped as scheduled/optional jobs). Final independent read-only review (`EVD-0015`, `EVD-0016`) confirmed `PASS` with 0 blocking and 0 advisory findings. Accepted under the project owner's 2026-12-30 instruction covering SPEC-0064 completion, merge-commit integration to `main`, branch cleanup, and follow-up release `0.8.0`.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | RED baseline before implementation (8 new SPEC-0064 tests failing, 88 existing passing) | Node 26.15.1, Windows 11 | `npm test` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | Full lint, typecheck, build, 104/104 tests passing (`src/core.ts` 100.00%, `main.js` 98.30%) | Node 26.15.1, oxlint, tsc 7.0.2, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0001 | WU1 | automated | LCOV coverage floors (`src/core.ts` 100.00%, `main.js` 98.30% >= 90%) | Git Bash, check-coverage.sh | `COVERAGE_THRESHOLD=90 bash .github/checks/check-coverage.sh coverage/lcov.info` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0001 | WU1 | automated | Design system initialization for frontend specs including SPEC-0064 | Python venv, readiness.py | `python3 scripts/validation/readiness.py design-initialization` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0001 | WU1 | automated | Document contract validation (`mode=all validated=305 diagnostics=0`) | Python venv, documents.py | `python3 scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0001 | WU1 | automated | Template/document readiness against `main` | Python venv, readiness.py | `python3 scripts/validation/readiness.py doc-readiness --base main` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0001 | WU1 | review | Initial independent read-only review (`REQUEST_CHANGES`: CSS `stroke-width` override, List-mode legend filter leak, pending Task evidence) | independent read-only reviewer `77fdf6fc-2fdc-4616-845a-4683aff763b5` | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0001 | WU1 | review | Follow-up independent read-only review (`PASS`: all 7 findings closed; graph toolbar, legend, inspector, pin, filter, sort, link insert verified) | independent read-only reviewer `77fdf6fc-2fdc-4616-845a-4683aff763b5` | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0007 |
| EVD-0009 | AC-0002 | WU1 | review | Independent read-only security review (`PASS`: zero runtime deps `ADR-0029`, zero write-key exposure `ADR-0030`, zero background disk writes, PR #55 held) | independent read-only reviewer `77fdf6fc-2fdc-4616-845a-4683aff763b5` | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0010 | AC-0001 | WU1 | automated | All 104 plugin tests and coverage floor check on PR #69 candidate `9ab8321` | GitHub-hosted Ubuntu, Node 26.15.1, Python 3.14.11 | `bash .github/checks/check-coverage.sh "${COVERAGE_FILE:-coverage/coverage.xml}"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52651579701 | true | EVD-0001 |
| EVD-0011 | AC-0001 | WU1 | automated | Parallel repository contract test suite on PR #69 candidate `9ab8321` | GitHub-hosted Ubuntu, Python 3.14.11, Node 26.15.1 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52651579701 | true | none |
| EVD-0012 | AC-0001 | WU1 | automated | Serial repository contract test suite on PR #69 candidate `9ab8321` | GitHub-hosted Ubuntu, Python 3.14.11, Node 26.15.1 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52651579701 | true | none |
| EVD-0013 | AC-0001 | WU1 | automated | Selected PR plan checks (`Pre-commit Checks` and `CI Result / selected checks`) on PR #69 candidate `9ab8321` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/validation/plan_contract.py --execute` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52651579701 | true | none |
| EVD-0014 | AC-0002 | WU1 | automated | Local security and secret checks (`gitleaks`, `zizmor`, `actionlint`, `bandit`) on PR #69 candidate `9ab8321` | GitHub-hosted Ubuntu, Security CI | `pre-commit run gitleaks --all-files` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52651579698 | true | none |
| EVD-0015 | AC-0001 | WU1 | review | Final candidate (`9ab8321`, PR #69) and resolution claims (`EVD-0002`/`EVD-0010` -> `EVD-0001`, `EVD-0008` -> `EVD-0007`) for AC-0001 | independent read-only reviewer `77fdf6fc-2fdc-4616-845a-4683aff763b5` | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0016 | AC-0002 | WU1 | review | Final candidate (`9ab8321`, PR #69) security invariants and resolution claims for AC-0002 | independent read-only reviewer `77fdf6fc-2fdc-4616-845a-4683aff763b5` | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

- `EVD-0002` and `EVD-0010` resolve `EVD-0001` after implementing SPEC-0064 and fixing all initial review findings (`oxlint` 0 warnings/errors, `tsc --noEmit` exit 0, 104/104 tests passing, `src/core.ts` 100.00% line coverage, `main.js` 98.30% line coverage; hosted `ci-global` run `52651579701`).
- `EVD-0008` resolves `EVD-0007` after independent read-only verification that all 7 blocking, advisory, and nit findings are closed; `EVD-0009` and `EVD-0014` confirm all `AC-0002` security and governance invariants hold.
- `EVD-0010`–`EVD-0014` record the hosted GitHub Actions CI checks on PR #69 (`9ab8321`), and `EVD-0015`/`EVD-0016` record final independent read-only approval of the candidate and all resolution claims with 0 blocking and 0 advisory findings.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0003; EVD-0004; EVD-0005; EVD-0006; EVD-0008; EVD-0010; EVD-0011; EVD-0012; EVD-0013; EVD-0015 | EVD-0002 and EVD-0010 resolve EVD-0001, and EVD-0008 resolves EVD-0007 (independent review EVD-0015); accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |
| AC-0002 | accept | accepted | EVD-0009; EVD-0014; EVD-0016 | No failed evidence is open (independent review EVD-0016 and Security CI EVD-0014); accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |

##### Remaining Conditions

No condition blocks completion. Known non-blocking limits: live visual rendering and interactive DOM behavior in Obsidian Desktop Electron were verified via stubbed DOM tests rather than a live Obsidian window; PR #55 (`typescript 7.0.2 -> 7.1.2`) stays open and held per project owner direction; release `0.8.0` proceeds in a separate release-prep PR after merge.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
