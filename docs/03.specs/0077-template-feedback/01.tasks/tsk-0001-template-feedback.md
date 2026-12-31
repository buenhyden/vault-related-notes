---
title: "Template Feedback"
version: "0.3.1"
type: "sdlc/task"
status: "in-progress"
owner: "Platform Engineer"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0077-TSK-0001"
parent_ids: ["SPEC-0077-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Template Feedback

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
| SPEC-0077 | draft->approved | Project owner, 2026-12-31 (translated from Korean): register improvements of the template with a Skill once a week, able to be switched on and off, and start today, after the architecture move; and approval to switch it on without the template's name in the record | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0077-template-feedback/01.tasks/tsk-0001-template-feedback.md |
| SPEC-0077-PLAN-0001 | draft->approved | Project owner, 2026-12-31 (translated from Korean): register improvements of the template with a Skill once a week, able to be switched on and off, and start today, after the architecture move; and approval to switch it on without the template's name in the record | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0077-template-feedback/01.tasks/tsk-0001-template-feedback.md |

#### Execution Log

##### Work Performed

2026-12-31, before-state: `main` at `3d629c7`. The change is on the branch `feat/template-feedback`. One revert commit of the merge undoes it.

2026-12-31, Skill: the common files are edition 1.0.3, as the template published them after its own review. `references/project.md` holds the answers of this repository.

2026-12-31, connection: the session start of Claude and Codex calls `notice`. The check of Skill files now also covers `examples/`; without that it does not find an example that nothing links. The hosted contract tests run the tests of the Skill in their serial part.

2026-12-31, a new Skill starts as a draft: the lifecycle check wants `draft` first, but the catalog check refused every Skill without a catalog row and every listed Skill that is not active. No new Skill could pass both. A draft or a Skill in review now needs no row. The three commits of this change take the Skill to `active`, and the last one adds its row.

2026-12-31, switched on with `on --unnamed`: the record names the bootstrap commit and its day. `references/project.md` names three corrections made before that commit, which the script does not list.

2026-12-31, protected surfaces: the change adds a Skill and a session-start notice for Claude and Codex, and edits Stage 00 text that describes them. The project owner's instruction to implement the weekly reports as a Skill that can be switched on and off covers the Skill and its switch; the request for the merge names the notice and the policy text, so that the owner decides on them. The catalog check no longer asks for a row for a Skill that is a draft or in review; the request for the merge names this too.

2026-12-31, delivery authority: the standing Git delegation covers the work branch, commits, push and an open pull request. The merge waits for the project owner's approval.

2026-12-31, first hosted run on `4f088f4`: one contract test failed. The form and the example of the Skill had no named owner among the documents. The test now names `SKILL.md`, which links both. Run: https://github.com/buenhyden/vault-related-notes/actions/runs/52919879887

##### Blockers and Decisions

No blocker is open.

2026-12-31, independent review: request changes, with four blocking findings, all fixed. The provider policy keeps the one list of hooks and did not name the new notice. The project's reference missed the corrections made before the bootstrap commit. The maintenance procedure called the record an approval. No test ran the two hooks; one does now.

2026-12-31, second independent review: approve, with conditions. The four findings are resolved and nothing new blocks. The new hook test has to pass on hosted Linux, and the project owner decides on the merge.

2026-12-31, third independent review, of the catalog check for draft Skills: approve, on condition that the Plan names the changed test file. That is done, and the test now also covers a retired Skill and a listed draft.

2026-12-31, left as it is: the check of Skill files follows an example only through a Markdown link and not through a path in code text. It then reports the file, so nothing is missed. The change would also exceed the 800-line limit of `skill_quality.py`.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0002 | WU1 | automated | RED: the check of the hook files at `3d629c7` with the new hook files; the added notice is refused | Python 3.14, Windows 11 | `python scripts/validation/runtime.py contracts` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0002 | WU1 | automated | GREEN: the same check on this change | Python 3.14, Windows 11 | `python scripts/validation/runtime.py contracts` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0002 | WU1 | automated | RED: the new test of an unlinked example with the Skill check of `3d629c7` | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.runtime.test_skill_package_conformance.SkillPackageGraphTests.test_example_that_nothing_links_is_found` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0002 | WU1 | automated | GREEN: the same test on this change | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.runtime.test_skill_package_conformance.SkillPackageGraphTests.test_example_that_nothing_links_is_found` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0003 |
| EVD-0005 | AC-0001 | WU1 | automated | The 23 tests of the Skill | Python 3.14, Windows 11 | `python -B .agents/skills/template-feedback/scripts/test_template_feedback.py` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0002 | WU1 | automated | Every Skill and its files | Python 3.14, Windows 11 | `python scripts/validation/runtime.py skill-quality` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | The Claude hook on a copy with an old day in the record: one line while on, none while off | Python 3.14, Git Bash, Windows 11 | `bash .claude/hooks/session-start.sh` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0001 | WU1 | automated | The same copy through the command in `.codex/hooks.json`, which is shortened here: one line while on, none while off | Python 3.14, Git Bash, Windows 11 | `python3 -IB .agents/skills/template-feedback/scripts/template-feedback.py notice` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0002 | WU1 | automated | RED: the new test of a draft Skill with the catalog check of `3d629c7` | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.runtime.test_skill_catalog_agreement.SkillCatalogAgreementTests.test_a_draft_skill_needs_no_catalog_row` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0010 | AC-0002 | WU1 | automated | GREEN: the same test on this change | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.runtime.test_skill_catalog_agreement.SkillCatalogAgreementTests.test_a_draft_skill_needs_no_catalog_row` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0009 |

##### Resolution Links

- EVD-0002 resolves EVD-0001, EVD-0004 resolves EVD-0003, and EVD-0010 resolves EVD-0009.
- The new test of both hooks cannot start them on Windows, because `bash` is that of WSL there; EVD-0007 and EVD-0008 are runs by hand.
- Some contract tests cannot run on Windows. Hosted CI on Linux decides them.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await hosted CI and the final review | none | Platform Engineer | none |
| AC-0002 | undecided | pending | none | Await hosted CI and the final review | none | Platform Engineer | none |

##### Remaining Conditions

Hosted CI and the project owner's approval of the merge are pending.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

Platform Engineer, for the review and hosted CI; then the project owner, for the merge; then Ops Manager, for the first report.
