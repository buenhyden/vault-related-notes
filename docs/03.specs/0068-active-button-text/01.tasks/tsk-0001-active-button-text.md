---
title: "Active Button Text and 0.9.1"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Frontend Engineer"
updated: "2026-12-30"
layer: "specs"
artifact_id: "SPEC-0068-TSK-0001"
parent_ids: ["SPEC-0068-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Active Button Text and 0.9.1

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
| SPEC-0068 | draft->approved | Project owner, 2026-12-30 (translated from Korean): approved that a problem found in live Obsidian after 0.9.0 is fixed with a patch release, then reported that the text on the button colour, such as the label and peer-line toggles, is hard to read | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0068-active-button-text/01.tasks/tsk-0001-active-button-text.md |
| SPEC-0068-PLAN-0001 | draft->approved | Project owner, 2026-12-30 (translated from Korean): approved that a problem found in live Obsidian after 0.9.0 is fixed with a patch release, then reported that the text on the button colour, such as the label and peer-line toggles, is hard to read | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0068-active-button-text/01.tasks/tsk-0001-active-button-text.md |

#### Execution Log

##### Work Performed

2026-12-30, before-state: `main` at `0c93f72` (release `0.9.0`). The change is delivered on the branch `fix/active-button-text`. One revert commit undoes it.

2026-12-30, cause: `0.9.0` took the text colour on accent fills from the theme's `--background-primary`. The project owner's vault uses Minimal with a wallpaper snippet that sets that variable to `#20202040`, so the text was 25% opaque. A headless rendering with the snippet's five variables gave 1.3 to 1.5 on active buttons, the inline action and the badge. The measurement for `0.9.0` had used the themes without snippets.

2026-12-30, change: the text now uses the plugin's opaque surface colour of the current mode. With and without the snippet's values the lowest ratio is 5.78. The unit test failed on the old rule and passes on the new one.

2026-12-30, delivery authority: the project owner's approval for the patch release covers the work branch, commits, pull request, merge after review and CI, the `0.9.1` tag and release, and removal of the merged branch.

##### Blockers and Decisions

No blocker is open.

2026-12-30, decision: the independent review found that the Plan asks for the project owner's decision before a fixed plugin colour. The owner was asked whether the text on active buttons, the inline action and the `링크됨` badge may be fixed (light `#FFFFFF`, dark `#121A28`) while the fill keeps the theme's colour, and allowed it.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | Contrast test with the old rule | Node 26.15.1, Windows 11 | `node --test --test-name-pattern="theme colour" tests/application/core.unit.test.mjs` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | Contrast test with the new rule | Node 26.15.1, Windows 11 | `node --test --test-name-pattern="theme colour" tests/application/core.unit.test.mjs` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0001 | WU1 | automated | Headless rendering with the snippet's values, 5.78 or more | Chromium headless, Windows 11 | `node work/run.mjs` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0002 | WU1 | automated | Lint, typecheck and 106 tests at `0.9.1` | Node 26.15.1, Windows 11 | `npm run check` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0001 | WU1 | review | Follow-up independent review: approve, and EVD-0002 resolves EVD-0001 | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0002 | WU1 | review | Follow-up independent review: approve, 0 blocking | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | Coverage job on PR #74 candidate `874eeb8` | GitHub-hosted Ubuntu, Node 26.15.1 | `bash .github/checks/prepare-coverage.sh coverage/coverage.xml` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52715597442 | true | none |
| EVD-0008 | AC-0002 | WU1 | automated | Selected PR plan checks on PR #74 candidate `874eeb8` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/validation/plan_contract.py --execute` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52715597442 | true | none |
| EVD-0009 | AC-0002 | WU1 | automated | Parallel contract test suite on PR #74 candidate `874eeb8` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52715597442 | true | none |
| EVD-0010 | AC-0002 | WU1 | automated | Serial contract test suite on PR #74 candidate `874eeb8` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52715597442 | true | none |

##### Resolution Links

- `EVD-0002` resolves `EVD-0001`: the same test passes after the change.
- The commands ran in the working tree of this branch. The measuring script of `EVD-0003` is session scratch and is not kept.
- The independent review `EVD-0005` confirmed that `EVD-0002` resolves `EVD-0001`. The first pass had one blocking finding, the missing owner decision; it is recorded above and the follow-up closed it.
- `EVD-0007` to `EVD-0010` record the hosted runs on PR #74. The security run https://github.com/buenhyden/vault-related-notes/actions/runs/52715597378 passed as well; its two optional jobs were skipped. The commit that completes this Task needs its own hosted run before the merge.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0003; EVD-0005; EVD-0007 | EVD-0002 resolves EVD-0001 (independent review EVD-0005); accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |
| AC-0002 | accept | accepted | EVD-0004; EVD-0006; EVD-0008; EVD-0009; EVD-0010 | No failed evidence is open; accepted under the project owner's instruction (2026-12-30) | project owner | Frontend Engineer | none |

##### Remaining Conditions

No condition blocks completion. The project owner checks live Obsidian after the release. With the snippet's values in light mode, the inspector's path and excerpt measured 3.32 to 4.35 and the muted badge 2.04 to 2.68, below 4.5; both pass in dark mode. They are not on an accent fill and stay open for a later change.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Frontend Engineer, for the merge, the `0.9.1` tag and the check of the published release.
