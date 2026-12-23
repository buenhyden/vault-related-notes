---
title: "Question Budget Enforced by Hooks"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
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

##### Resolution Links

EVD-0003 and EVD-0004 are one independent review with three blocking findings: the path contract did not list the ledger directory, the hook counted against the branch of the checkout that holds the script instead of the branch the session works on, and a failing Git command looked like a detached head and started a new budget. All three are corrected and tested.

EVD-0005 and EVD-0006 are the later independent review of the corrected change and approve both criteria. Its remarks on one test and one missing sentence are applied after it. The reviewer read the change and ran no test. Without the lock, the parallel test failed in two of three runs.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await the project owner's decision | none | Governance Architect | none |
| AC-0002 | undecided | pending | none | Await the project owner's decision | none | Governance Architect | none |

##### Remaining Conditions

The project owner's acceptance. Each provider's live delivery of the hook was not observed. Five questions on `main` and five more on a new branch are possible for the same piece of work, because the hook cannot tell a new task from a new branch. Codex runs it only after the operator reviews and trusts the changed hooks.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
