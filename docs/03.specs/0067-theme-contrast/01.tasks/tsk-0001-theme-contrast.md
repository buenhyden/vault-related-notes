---
title: "Theme Contrast and 0.9.0"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0067-TSK-0001"
parent_ids: ["SPEC-0067-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Theme Contrast and 0.9.0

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
| SPEC-0067 | draft->approved | Project owner, 2026-12-30 (translated from Korean): approved SPEC-0067 as a separate pull request after SPEC-0066, with theme variables first and mixed darker where they fail, every measured item including the edges, the high-contrast setting, the 24px button height and the inline action style, and release 0.9.0 | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0067-theme-contrast/01.tasks/tsk-0001-theme-contrast.md |
| SPEC-0067-PLAN-0001 | draft->approved | Project owner, 2026-12-30 (translated from Korean): approved SPEC-0067 as a separate pull request after SPEC-0066, with theme variables first and mixed darker where they fail, every measured item including the edges, the high-contrast setting, the 24px button height and the inline action style, and release 0.9.0 | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0067-theme-contrast/01.tasks/tsk-0001-theme-contrast.md |

#### Execution Log

##### Work Performed

2026-12-30, before-state: `main` at `d132eb2` (release `0.8.0`). The change is delivered on the branch `feat/theme-contrast`. One revert commit undoes it.

2026-12-30, baseline: the panel was rendered headless with the CSS of Obsidian 1.16.2 and Minimal 9.0.2, light and dark. Below the floor were excerpts and hints (1.88 to 2.57), active buttons and the badge (3.14 to 4.26), links in light themes (3.53 and 3.94), input borders (1.14 to 1.33), plain edges (1.28 to 1.53) and several light nodes (1.73 to 2.97). `prefers-contrast: more` changed nothing, and the lowest button was 19px high.

2026-12-30, change: `styles.css` derives its text, accent, link, line and node colours from the theme variables with `color-mix`. The score opacity of the edges was removed, because it lowered their real contrast; peer lines now show the score by width. The new unit test computes the mixes from `styles.css` and the theme colours in `tests/application/fixtures/theme-colors.json`.

2026-12-30, result: in the four renderings the lowest text value is 5.35 and the lowest graphic value 3.24, and no control is lower than 24px. The live application, other themes and user snippets were not measured; the project owner checks live Obsidian after the release.

2026-12-30, review: an independent read-only review requested changes. One finding was blocking: Obsidian's `a:hover` colour replaced the readable link colour, 2.55 in the default light theme. Links now keep it, and a rendering with every `:hover` rule active measured 5.35 or more. Six of the seven other findings were fixed: the README wording, the high-contrast shares of the accent and link colours, the test's panel background and high-contrast check, the control-border fallback, a redundant `stroke-opacity` and the thinnest peer line. The legend chip's own colours, which Obsidian's button rule overrides since before this change, stay as they are, because the chips measure 8.56 or more.

2026-12-30, hosted CI: the first run on PR #73 failed `doc-readiness`, because the Spec traced AC-0001 to REQ-0001-FR-0001 (project intake) instead of REQ-0001-FR-0002 (panel and search). That check had not been run locally for this package. The Spec now names the right requirement.

2026-12-30, delivery authority: the project owner approved the work branch, commits, pull request, merge after review and CI, the `0.9.0` tag and release, and removal of the merged branch.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | Theme contrast test | Node 26.15.1, Windows 11 | `node --test --test-name-pattern="theme colour" tests/application/core.unit.test.mjs` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | Headless rendering of four theme modes, no value below the floor | Chromium headless, Windows 11 | `node work/run.mjs` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0002 | WU1 | automated | Lint, typecheck and 106 tests at `0.9.0` | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0002 | WU1 | automated | Document contracts with this package | Python venv, Windows 11 | `python3 scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0001 | WU1 | review | Whole change: 1 blocking finding (hovered links) | independent read-only code-reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0001 | WU1 | automated | Headless rendering of four theme modes with every `:hover` rule active, links 5.35 or more | Chromium headless, Windows 11 | `node work/run.mjs` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0005 |
| EVD-0007 | AC-0001 | WU1 | review | Follow-up independent review: approve, and EVD-0006 resolves EVD-0005 | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0002 | WU1 | review | Follow-up independent review: approve, 0 blocking | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0001 | WU1 | automated | Coverage job on PR #73 candidate `c92874b` | GitHub-hosted Ubuntu, Node 26.15.1 | `bash .github/checks/prepare-coverage.sh coverage/coverage.xml` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52708772075 | true | none |
| EVD-0010 | AC-0002 | WU1 | automated | Selected PR plan checks on PR #73 candidate `c92874b` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/validation/plan_contract.py --execute` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52708772075 | true | none |
| EVD-0011 | AC-0002 | WU1 | automated | Parallel contract test suite on PR #73 candidate `c92874b` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52708772075 | true | none |
| EVD-0012 | AC-0002 | WU1 | automated | Serial contract test suite on PR #73 candidate `c92874b` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52708772075 | true | none |

##### Resolution Links

- The commands ran in the working tree of this branch. The measuring script of `EVD-0002` and `EVD-0006` is session scratch and is not kept; `EVD-0001` repeats its colour check in the repository.
- `EVD-0006` resolves `EVD-0005`: hovered links keep the readable colour. The independent review `EVD-0007` confirmed it against the code.
- `EVD-0009` to `EVD-0012` record the hosted runs on PR #73. The security run https://github.com/buenhyden/vault-related-notes/actions/runs/52708772173 passed as well; its two optional jobs were skipped. The commit that completes this Task needs its own hosted run before the merge.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0001; EVD-0002; EVD-0006; EVD-0007; EVD-0009 | EVD-0006 resolves EVD-0005 (independent review EVD-0007); accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |
| AC-0002 | accept | accepted | EVD-0003; EVD-0004; EVD-0008; EVD-0010; EVD-0011; EVD-0012 | No failed evidence is open; accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |

##### Remaining Conditions

No condition blocks completion. The contrast test does not protect the two dark graphic shares, because those colours meet 3:1 unmixed. The project owner checks live Obsidian after the release.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Frontend Engineer, for the merge, the `0.9.0` tag and the check of the published release.
