---
title: "Prompt Contracts That Fit Their Use"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0052-TSK-0001"
parent_ids: ["SPEC-0052-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Prompt Contracts That Fit Their Use

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 and AC-0002 through the Plan's Work Unit.

##### Inputs and Authority

###### Ownership

Governance Architect owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Final candidate | `b4a25aa65754cdfa2d6a6ea907a6829a67ea3526` | The commit that this acceptance covers |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0052 | draft->approved | Project owner, 2026-12-23: analyze each prompt document under .agents/prompts, correct, improve and update it, with regard to token use, purpose, role and current content; and add the two proposed lines to CLAUDE.md in the prompt pull request | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0052-prompt-contract-fit/01.tasks/tsk-0001-fit-prompt-contracts.md |
| SPEC-0052-PLAN-0001 | draft->approved | Project owner, 2026-12-23: analyze each prompt document under .agents/prompts, correct, improve and update it, with regard to token use, purpose, role and current content; and add the two proposed lines to CLAUDE.md in the prompt pull request | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0052-prompt-contract-fit/01.tasks/tsk-0001-fit-prompt-contracts.md |

#### Execution Log

##### Work Performed

2026-12-23, before-state: `main` after SPEC-0051. Work branch `docs/tighten-prompt-contracts`. A revert commit restores that state.

2026-12-23, WU1: the intake hook told the agent on every request to read the whole handoff contract, about 14 KB. It now names the intake section, about 3 KB, which holds the whole procedure for an ordinary request. The handoff contract also states that `changed_paths` equals the changed files in the write list, that listed files exist, and that every checker command refuses to run on native Windows. The scoped task contract asks for the goal and the exclusions once. The commit message contract covers the pull request draft that its role already produces, and the Skill uses it for that. The dispatch draft gained the fields it lacked: non-goals, named writer, approval context, redaction state, source extent and unit-specific reads. `CLAUDE.md` gained the two notes; the first joins the existing bullet on the same subject, because the section may hold 20 lines.

2026-12-23, check on the pull request: the hosted run 51246723954, job 158295983035, ran the whole suite on the merge of the final candidate into `6c96e94` and is EVD-0006. Pull request 48 is merged, and the merged tree equals the tree of the final candidate.

2026-12-23, acceptance: the project owner instructed (translated from Korean) to approve the results of SPEC-0050, SPEC-0051 and SPEC-0052 and to complete the three Tasks. That accepts every criterion of this Task.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The change on `main` after SPEC-0051, 102 tests | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_native_request_brief tests.template_contract.runtime.test_handoff tests.template_contract.runtime.test_generation_seven_handoff tests.template_contract.runtime.test_knowledge_prompt_consumption tests.template_contract.delivery.test_commit_subject_limit tests.template_contract.workspace.test_workspace_paths tests.template_contract.profiles.test_validation_profiles` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | The change on `main` after SPEC-0051 | Python 3.12 validation venv, Windows | `python3 scripts/validation/runtime.py doc-governance` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0003 | AC-0002 | WU1 | review | The first version of the change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0001 | WU1 | review | The change on `main` after SPEC-0051 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU1 | review | The change on `main` after SPEC-0051 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0003 |
| EVD-0006 | AC-0001 | WU1 | automated | The whole suite on the merge commit `dcd2b91`, 215 modules and 2593 tests | hosted `contract-tests` job, Linux, four parallel jobs instead of the default eight | `python3 scripts/qa/contract-shards.py --jobs 4` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0007 | AC-0002 | WU1 | review | The resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0003 found five points: a wrong rule on how a breaking change is marked, a weaker fallback for failed intake, a lost deadline for pending checks, fields described at the wrong level, and an intake section that was not enough on its own. A second pass of that review, before EVD-0004 and EVD-0005, found that `CLAUDE.md` exceeded its section limit. All are corrected.

EVD-0004 and EVD-0005 are one independent review of the corrected change. It finds no lost or weaker rule and finds that the text matches the code and the roles. EVD-0006 is the hosted run of the whole suite.

EVD-0007 is a separate independent review of this record. It confirms that EVD-0005 resolves EVD-0003, because the later review approved the change after the recorded corrections. The reviewer did not repeat the earlier reviews.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0001; EVD-0002; EVD-0004; EVD-0006 | The related tests and the router check pass (independent review EVD-0004); accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |
| AC-0002 | accept | accepted | EVD-0005; EVD-0007 | EVD-0005 resolves EVD-0003 (independent review EVD-0007); accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |

##### Remaining Conditions

How much the shorter intake changes an agent's behavior was not measured.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
