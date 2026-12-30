---
title: "Oxfmt and Edit Check"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0074-TSK-0001"
parent_ids: ["SPEC-0074-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Oxfmt and Edit Check

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit (`WU1`).

##### Inputs and Authority

###### Ownership

Platform Engineer owns the change; the project owner accepts the work.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0074 | draft->approved | Project owner, 2026-12-31 (translated from Korean): add Oxfmt 0.85.0 and format the code once, unify the checks that do the same as Oxfmt, and set up as AI agent hooks what can work as a hook | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0074-oxfmt-and-edit-check/01.tasks/tsk-0001-oxfmt-and-edit-check.md |
| SPEC-0074-PLAN-0001 | draft->approved | Project owner, 2026-12-31 (translated from Korean): add Oxfmt 0.85.0 and format the code once, unify the checks that do the same as Oxfmt, and set up as AI agent hooks what can work as a hook | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0074-oxfmt-and-edit-check/01.tasks/tsk-0001-oxfmt-and-edit-check.md |

#### Execution Log

##### Work Performed

2026-12-31, before-state: `main` at `53e9f53`. The change is on the branch `feat/oxfmt-and-edit-hook`. One revert commit of the merge undoes it.

2026-12-31, dependency: `oxfmt` `0.85.0` is an exact development dependency. `npm audit` reports no vulnerability. It is not part of the bundle.

2026-12-31, formatting: 18 files changed their shape. The built `main.js` differs only in line breaks; both builds are identical after minification. One test read colour codes in capitals only and now reads both cases.

2026-12-31, one check: `npm run lint` runs Oxfmt before Oxlint, so the commit hook, CI and `npm run check` need no new step. The whitespace repair hooks skip TypeScript, JavaScript, CSS and Python; JSON stays with them too, because Oxfmt ignores some of it.

2026-12-31, edit check: Claude runs it after `Edit` and `Write`, Codex after `apply_patch`. A file with a wrong shape was reported and stayed unchanged.

2026-12-31, delivery authority: the standing Git delegation covers the work branch, commits, push and an open pull request. The merge waits for the project owner's approval.

##### Blockers and Decisions

No blocker is open.

2026-12-31, independent review of the staged change: request changes, with three blocking findings, all fixed. The hint of `ws.sh format` ran `npm ci` through backticks. A test used the checkout as its working directory, so it could run that installation or the real formatter there; it now uses stubs in a temporary folder. On Windows the edit check could not read an edit with Korean text and passed in silence; it now reads UTF-8 and has a test.

2026-12-31, minor findings, applied: a file name cannot become an option, a missing script does not count as a finding, the edit check lints only what `npm run lint` lints, CI checks the shape when only provider JSON changes, the lint hook skips the JSON that Oxfmt ignores, more file types are refused, and more documents name Oxfmt. ADR-0029 stays as it was accepted; the Stage 00 documents hold the current tool list.

2026-12-31, second independent review: the three corrections are confirmed; one new blocking finding, fixed. Two tests in `test_folder_router_hook.py` still expected no `PostToolUse` hook, so hosted CI would have failed. The reviewer sees no other reason to withhold approval.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | RED: the files of `53e9f53` with the new settings; 18 files have another shape | Node 26.15.1, Oxfmt 0.85.0, Windows 11 | `npx oxfmt --check .` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | GREEN: the files of this change | Node 26.15.1, Oxfmt 0.85.0, Windows 11 | `npx oxfmt --check .` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0002 | WU1 | automated | RED: the new hook test on the settings of `53e9f53`; no `PostToolUse` hook | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.runtime.test_runtime_contracts.NativeProviderBoundaryTests.test_claude_hooks_are_advisory_and_provider_local` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0002 | WU1 | automated | GREEN: the same test on the changed settings | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.runtime.test_runtime_contracts.NativeProviderBoundaryTests.test_claude_hooks_are_advisory_and_provider_local` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0003 |
| EVD-0005 | AC-0002 | WU1 | automated | The tests of the edit check: 5 pass | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.runtime.test_edit_check_hook` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0001 | WU1 | automated | The plugin tests on the formatted code: 81 pass | Node 26.15.1, Windows 11 | `npm test` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | A change of provider JSON selects the application checks: 1 test passes | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.profiles.test_changed_profile_selection -k derived` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

- EVD-0002 resolves EVD-0001, and EVD-0004 resolves EVD-0003. The runs on the old state were made in a temporary copy of `53e9f53`.
- Some runtime contract tests cannot run on Windows. Hosted CI on Linux decides them. The test of the format script in `test_formatter_scope.py` is one of them and did not run here; its cases were run by hand in Git Bash with stub programs: success, a failing hook, a failing formatter and a missing Oxfmt gave exit 0, 1, 1 and 0.
- Both registered hook commands were run by hand on a file with a wrong shape and Korean text: exit 2, and the file stayed unchanged. The Claude command exits 0 when the script is missing.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await independent review and hosted CI | none | Platform Engineer | none |
| AC-0002 | undecided | pending | none | Await independent review and hosted CI | none | Platform Engineer | none |

##### Remaining Conditions

Independent review, hosted CI and the project owner's approval of the merge are pending.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Platform Engineer, for the review and hosted CI; then the project owner, for the merge.
