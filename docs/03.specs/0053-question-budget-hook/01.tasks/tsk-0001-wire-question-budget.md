---
title: "Question Budget Enforced by Hooks"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0053-TSK-0001"
parent_ids: ["SPEC-0053-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Question Budget Enforced by Hooks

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
| Final candidate | `4df37ef3c8d1a4a1942afcc453d05dba90b65a84` | The commit that this acceptance covers |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0053 | draft->approved | Project owner, 2026-12-23 (translated from Korean): question limit, connect it | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0053-question-budget-hook/01.tasks/tsk-0001-wire-question-budget.md |
| SPEC-0053-PLAN-0001 | draft->approved | Project owner, 2026-12-23 (translated from Korean): question limit, connect it | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0053-question-budget-hook/01.tasks/tsk-0001-wire-question-budget.md |

#### Execution Log

##### Work Performed

2026-12-23, before-state: `main` at `35e25f0`. Work branch `feat/enforce-question-budget`. A revert commit restores that state; the ignored ledger files can stay.

2026-12-23, WU1: the project owner chose to connect the question ledger, which no hook called. `scripts/harness/runtime-guard.py question` now reserves each question before the tool runs, and each provider's settings call it on that provider's question tool. The tool names and payloads come from the official documents of the three providers and, for Codex, from its source; no live hook run was observed. The ledger could lose a reservation when two agents wrote at once, so it now holds a lock, and it creates its directories as owner-only. The runtime profile named one file under `.workspace-memory/runtime/`. It now names a directory beside the state of the other hooks, because a ledger file holds one task and because `memory-store.py init` refused a memory root that already held the ledger, which a trial run showed. The expected hook settings moved unchanged from `runtime_contracts.py` to `hook_contracts.py`, because the file passed the 800-line limit.

2026-12-23, checks after the merge: the hosted run 51264175662, job 158353149241, ran the whole suite on the merge of the final candidate into `35e25f0` and is EVD-0007. Pull request 50 is merged, and the merged tree equals the tree of the final candidate. On the merged `main`, the command from `.claude/settings.json` with sample payloads let five questions through and denied the sixth.

2026-12-23, acceptance: the project owner instructed (translated from Korean) to approve the result of SPEC-0053 with the limits reported to them and to complete the Task. The reported limits are those under Remaining Conditions. That accepts every criterion of this Task.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The change on `35e25f0`, 177 tests | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_runtime_guard tests.template_contract.runtime.test_question_budget tests.template_contract.runtime.test_runtime_contracts tests.template_contract.runtime.test_folder_router_hook tests.template_contract.runtime.test_antigravity_hooks tests.template_contract.runtime.test_governance_runtime_contracts tests.template_contract.runtime.test_session_capture tests.template_contract.runtime.test_shared_memory_lifecycle tests.template_contract.workspace.test_workspace_paths` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | The change on `35e25f0`, the guard and ledger modules, 21 tests | Python 3.12 validation venv, Windows | `python3 -m unittest tests.template_contract.runtime.test_runtime_guard tests.template_contract.runtime.test_question_budget` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0003 | AC-0001 | WU1 | review | The first version of the change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0002 | WU1 | review | The first version of the change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0001 | WU1 | review | The change on `35e25f0` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0003 |
| EVD-0006 | AC-0002 | WU1 | review | The change on `35e25f0` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0004 |
| EVD-0007 | AC-0001 | WU1 | automated | The whole suite on the merge commit `f803495`, 215 modules and 2604 tests | hosted `contract-tests` job, Linux, four parallel jobs instead of the default eight | `python3 scripts/qa/contract-shards.py --jobs 4` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0008 | AC-0001 | WU1 | review | The resolution claims of this record for AC-0001 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0002 | WU1 | review | The resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0003 and EVD-0004 are one independent review with three blocking findings: the path contract did not list the ledger directory, the hook counted against the branch of the checkout that holds the script instead of the branch the session works on, and a failing Git command looked like a detached head and started a new budget. All three are corrected and tested.

EVD-0005 and EVD-0006 are the later independent review of the corrected change and approve both criteria. Its remarks on one test and one missing sentence are applied after it. The reviewer read the change and ran no test. Without the lock, the parallel test failed in two of three runs.

EVD-0008 and EVD-0009 are a separate independent review of this record by the same reviewer, who read the files and ran no test. It confirms that EVD-0005 resolves EVD-0003 and EVD-0006 resolves EVD-0004, because the later review approved the change after the recorded corrections. It also read the parts that changed after that review: the move of the expected hook settings to `hook_contracts.py`, the test of another repository and the added sentences.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0001; EVD-0002; EVD-0005; EVD-0007; EVD-0008 | EVD-0005 resolves EVD-0003 (independent review EVD-0008); accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |
| AC-0002 | accept | accepted | EVD-0006; EVD-0009 | EVD-0006 resolves EVD-0004 (independent review EVD-0009); accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |

##### Remaining Conditions

No condition blocks completion. The accepted limits: questions in plain text pass no hook. Each provider's live delivery of the hook was not observed. Five questions on `main` and five more on a new branch are possible for the same piece of work, because the hook cannot tell a new task from a new branch. Codex runs it only after the operator reviews and trusts the changed hooks.

Provider Support documents one more limit, which the report before the acceptance did not name: a missing interpreter, a Python older than 3.11 or a hook timeout lets the question through. The project owner is told of it with the completion.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
