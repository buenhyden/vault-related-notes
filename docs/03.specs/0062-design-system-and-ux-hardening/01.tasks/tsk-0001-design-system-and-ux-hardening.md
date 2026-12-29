---
title: "Design System Alignment and Plugin UX Hardening"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Frontend Engineer"
updated: "2026-12-29"
layer: "specs"
artifact_id: "SPEC-0062-TSK-0001"
parent_ids: ["SPEC-0062-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Design System Alignment and Plugin UX Hardening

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
| SPEC-0062 | draft->approved | Project owner, 2026-12-29 (translated from Korean): hold TypeScript 7.x upgrade (PR #55), adopt buenhyden/hy.design-system v3.16.3 console/Operate tokens in DESIGN.md and styles.css with Obsidian host CSS variables taking priority, implement all four items (DESIGN.md/styles alignment, query CLI timeout and abort, graph multi-pointer and keyboard accessibility, panel/command index update entrypoint and configurable limit), verify with tests, independent review, and CI, then merge to main with a merge commit and clean up the work branch without tagging a release | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0062-design-system-and-ux-hardening/01.tasks/tsk-0001-design-system-and-ux-hardening.md |
| SPEC-0062-PLAN-0001 | draft->approved | Project owner, 2026-12-29 (translated from Korean): hold TypeScript 7.x upgrade (PR #55), adopt buenhyden/hy.design-system v3.16.3 console/Operate tokens in DESIGN.md and styles.css with Obsidian host CSS variables taking priority, implement all four items (DESIGN.md/styles alignment, query CLI timeout and abort, graph multi-pointer and keyboard accessibility, panel/command index update entrypoint and configurable limit), verify with tests, independent review, and CI, then merge to main with a merge commit and clean up the work branch without tagging a release | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0062-design-system-and-ux-hardening/01.tasks/tsk-0001-design-system-and-ux-hardening.md |

#### Execution Log

##### Work Performed

2026-12-29, before-state: `main` at `99b7f9d` (`0.6.0`). Work branch `feat/design-system-and-ux-hardening` starts there. One revert commit restores that state. PR #55 (`typescript 7.0.2 -> 7.1.2`) remains open and held per project owner direction.

2026-12-29, reason: `DESIGN.md` still contained template placeholders, `SPEC-0057` and `SPEC-0058` recorded residual graph pointer/keyboard and search CLI timeout limits, and `SPEC-0061` left the confirmed index update accessible only from the settings tab while the panel result limit remained hardcoded to 10.

2026-12-29, WU1: initialized root `DESIGN.md` from `buenhyden/hy.design-system` (`v3.16.3`, `console` archetype, `Operate` mode) and aligned `styles.css` with Obsidian host CSS variables first and scoped `--vrn-*` light/dark fallbacks (`.vrn-view`, `.vrn-search`, `.vrn-search-modal`), `>= 12px` metadata readability floor, `tabular-nums`, `word-break: keep-all`, `:focus-visible` outlines, and `prefers-contrast: more` / `prefers-reduced-motion: reduce`; added 30s query timeout and `AbortController` cancellation in `src/main.ts` (`spawnCli`, `SearchModal`); hardened graph `pointerId` / primary-button tracking, macOS-aware `core.isNewTabModifier`, keyboard `focus`/`blur` highlighting, `aria-label`, and `Space`/`Enter` opening; added `표시할 관련 노트 수` (`1-50`, default `10`, `core.normalizeLimit`) and shared `startOrStopIndex()` entrypoints in the panel `⋯` menu and command palette (`index-update`), keeping `ADR-0029` zero runtime dependencies and `ADR-0030` confirmed-only indexing intact.

2026-12-29, review fixes: resolved all 5 findings (F1–F5) from independent review EVD-0009: scoped `SearchModal.contentEl` with `.vrn-search-modal` so `.vrn-status` and `.vrn-list` inherit `--vrn-*` tokens, made the list-link new-tab click test platform-aware for macOS (`darwin`), guarded `spawnCli` `close` with `if (settled) return;` against stale warning notices after abort/timeout, strengthened multi-pointer coordinate snapshot assertions and `modal.invalidate()` / `plugin.onunload()` abort tests, and populated actual RED/GREEN verification evidence in this Task.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | Placeholder `DESIGN.md` with new frontend spec `SPEC-0062` before initialization | Python 3.14.11, Windows 11 | `python3 scripts/validation/readiness.py design-initialization` | 2 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | New tests against unmodified `99b7f9d` source (`core.unit.test.mjs` missing exports, 6 new integration tests failing/timing out) | Node 26.15.1, Windows 11 | `npm test` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0001 | WU1 | automated | Lint (`0` warnings/errors), typecheck, and all 89 plugin tests with coverage on final source (`main.js` 97.27%, `src/core.ts` 100.00%, total 98.03%) | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0002 |
| EVD-0004 | AC-0001 | WU1 | automated | `main.js` 97.27% (floor 90%), `src/core.ts` 100.00% on post-fix coverage | Git Bash, `COVERAGE_THRESHOLD=90` | `bash .github/checks/check-coverage.sh coverage/lcov.info` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0005 | AC-0001 | WU1 | automated | Initialized `DESIGN.md` detected via `SPEC-0062` Frontend Design Contract | Python 3.14.11, Windows 11 | `python3 scripts/validation/readiness.py design-initialization` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0006 | AC-0001 | WU1 | automated | Document contracts (`validated=299 diagnostics=0`) | Python 3.14.11, Windows 11 | `python3 scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | Template readiness (`--base main`) | Python 3.14.11, Windows 11 | `python3 scripts/validation/readiness.py doc-readiness --base main` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0001 | WU1 | automated | Lifecycle corpus (`documents=163 diagnostics=0`) | Python 3.14.11, Windows 11 | `python3 scripts/validation/documents.py lifecycle` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0001 | WU1 | review | Pre-fix diff against `main` (`99b7f9d`) | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0010 | AC-0002 | WU1 | review | Pre-fix diff against `main` (`99b7f9d`) for `ADR-0029`, `ADR-0030`, `REQ-0001-NFR-0001` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0011 | AC-0001 | WU1 | review | Post-fix diff against `main` (`99b7f9d`) confirming F1–F5 closure | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0009 |
| EVD-0012 | AC-0002 | WU1 | review | Post-fix diff against `main` (`99b7f9d`) confirming `ADR-0029`, `ADR-0030`, `REQ-0001-NFR-0001` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0001 and EVD-0002 are the expected RED baseline failures before implementation. EVD-0005 resolves EVD-0001 (`DESIGN.md` initialized and detected via `SPEC-0062`). EVD-0003 resolves EVD-0002 (all 89 unit and integration tests pass with `src/core.ts` 100.00% and `main.js` 97.27% coverage; EVD-0004 confirms the 90% coverage gate).

EVD-0009 (`request-changes` on AC-0001) identified three blocking findings (F1: `SearchModal` `.vrn-status`/`.vrn-list` outside `.vrn-search` token scope; F2: placeholder evidence in this Task; F3: `plugin.view.integration.test.mjs` Ctrl-click test failing on macOS) and two advisory findings (F4: stale warning notice possible after `spawnCli` settle; F5: tautological `cx` assertion and missing `invalidate`/`onunload` abort assertions). All five findings were corrected and verified by follow-up independent review EVD-0011 (`approve`, resolving EVD-0009) and EVD-0012 (`PASS` on AC-0002). Advisory F6 (`@media (prefers-contrast: more)` selector parity for `.vrn-search-modal`) was also applied in `styles.css`. EVD-0010 and EVD-0012 confirmed AC-0002 (zero runtime dependencies, no write-key access, confirmed-only index update across settings, panel menu, and command palette, and TypeScript pinned at `7.0.2`).

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await follow-up independent review and hosted PR CI | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | none | Await follow-up independent review and hosted PR CI | none | Frontend Engineer | none |

##### Remaining Conditions

Follow-up independent review on the F1–F5 fixes, hosted PR CI runs, and Task completion transition remain. Live rendering in Obsidian Desktop was not tested directly (verified via stubbed DOM and static token/CSS contract assertions); a release tag remains held per project owner direction.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Frontend Engineer completes follow-up review, PR delivery, CI observation, and completion transition.
