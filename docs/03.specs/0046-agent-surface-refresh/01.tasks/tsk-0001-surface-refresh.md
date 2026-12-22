---
title: "Agent Surface Refresh"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Governance Architect"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0046-TSK-0001"
parent_ids: ["SPEC-0046-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Agent Surface Refresh

## 문서 개요

### 목적과 독자

This Task records the execution, evidence and open points of [SPEC-0046](../spec.md). The project owner reads it to decide acceptance.

### 책임과 적용 범위

It is the single execution record for WU1, WU2 and WU3 of the [Plan](../plan.md).

## 내용 계약

### 입력과 전제

The project owner's instruction of 2026-12-22: audit the repository's agent surface, remove legacy text, correct what differs from the repository, resolve contradictions, and refresh agent settings, hooks, Skills, rules, roles, governance, agents, prompts, knowledge and READMEs. For models: Codex on the newest actually released models rather than the subscribed ones, Antigravity and Claude on the newest models of the subscription plans. A later instruction of the same day authorizes commit, PR and merge.

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 to AC-0003 through the Plan's Work Units.

##### Inputs and Authority

###### Ownership

Governance Architect owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |
| Final candidate | `7c33d0722517a1e6d83aa61e74ee9d274e303f9d` | `main` after the merge of PR #40 |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0046 | draft->approved | Project owner, 2026-12-22: audit, correct and refresh the agent surface, with the stated model basis | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0046-agent-surface-refresh/01.tasks/tsk-0001-surface-refresh.md |
| SPEC-0046-PLAN-0001 | draft->approved | Project owner, 2026-12-22: audit, correct and refresh the agent surface, with the stated model basis | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0046-agent-surface-refresh/01.tasks/tsk-0001-surface-refresh.md |

#### Execution Log

##### Work Performed

2026-12-22, before-state: `main` at `ace342f`; after the move, `main` at `3eaca51`. Work branch `docs/agent-surface-refresh`. A revert commit restores `3eaca51`; the issued Spec number stays used.

2026-12-22, WU1: set both role manifests to `configured` with the models the Spec names, and regenerated the Codex and Claude adapters. Installed runtimes: Claude Code 2.1.354, codex-cli 0.179.0, Antigravity CLI 1.6.1. `codex debug models` on the owner's account did not list `gpt-6.3-astra` or `gpt-6.2-sol`. `agy models` first timed out; a second run listed `gemini-4-neon-low` to `gemini-4-neon-xhigh` on the owner's account. The owner then directed the newest Antigravity model by name. The [subagent reference](https://antigravity.google/docs/subagents) accepts only `inherit`, `flash` and `pro` in an agent file, so the name is stated as the session model in Provider Support and the projection inherits it.

2026-12-22, WU2: rewrote `.agents/hooks.json` to the documented Antigravity format, dropped its folder-router entry, which had no effect because `PreToolUse` has no context output, and its `PostToolUse` capture, which the memory policy does not allow. The runtime guard now exits 0 on every decision and denies on its own exceptions. Session capture reads Antigravity's camelCase fields. The Codex `SessionEnd` timeout is 3 seconds.

2026-12-22, WU3: corrected documents from three read-only audits, each finding checked against the repository first. This record was written after the implementation started, when the review found that no Task owned the change.

2026-12-22, tests: the new hook tests were written with the fix, so the failing run was observed afterwards by running them against the code of `ace342f` (EVD-0004). `test_workspace_paths` fails with the same 45 findings at `ace342f` and here (EVD-0007); SPEC-0045 owns those tests.

2026-12-22, model policy: the owner's request to name the newest Antigravity model needed an exception, because the policy kept concrete models in the Codex and Claude sources only. The policy now makes Provider Support the one place that states it, and a derived project replaces or removes it at intake.

2026-12-22, combined run: 20 of 215 modules failed. 19 are the open failures that the SPEC-0045 Task lists. The other, `test_contract_convergence`, still expected the archive folder names without their numbers, which `.pre-commit-config.yaml` no longer uses. The Registry and the style check use the numbered names, so the test now does too (EVD-0022, EVD-0023).

2026-12-22, status record: the work ran while this Task still read `draft`. The `ready` and `in-progress` states are recorded now, in their own commits, so that completion follows the declared order; they do not date the work.

2026-12-22, acceptance: the project owner's instruction of 2026-12-22, "SPEC-0045, 0046, 0047의 최종 수락", accepts AC-0001 to AC-0003 on the recorded evidence.

##### Blockers and Decisions

None. SPEC-0045 merged as `3eaca51`, and this change was moved onto it, so the Registry check passes (EVD-0021). The findings that need the project owner's decision are under [Remaining Conditions](#remaining-conditions).

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The working tree on `ace342f` | Python 3.12 validation venv, Windows | `python3 scripts/harness/render-provider-projections.py --check` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0002 | AC-0002 | WU2 | automated | The working tree in a Linux clone of `ace342f` | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_runtime_guard tests.template_contract.runtime.test_session_capture tests.template_contract.runtime.test_antigravity_hooks` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0003 | AC-0003 | WU3 | review | The diff against `ace342f` before the review fixes | independent read-only reviewer | review | n/a | FAIL | [Work Performed](#work-performed) | true | none |
| EVD-0004 | AC-0002 | WU2 | automated | The new guard, hook and capture tests against the code of `ace342f` | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_runtime_guard tests.template_contract.runtime.test_antigravity_hooks tests.template_contract.runtime.test_session_capture.CaptureTests.test_antigravity_camel_case_fields_are_captured` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0005 | AC-0002 | WU2 | automated | The same tests against the changed code | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_runtime_guard tests.template_contract.runtime.test_antigravity_hooks tests.template_contract.runtime.test_session_capture.CaptureTests.test_antigravity_camel_case_fields_are_captured` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0004 |
| EVD-0006 | AC-0003 | WU3 | automated | The working tree on `ace342f` | Python 3.12 validation venv, Windows | `python3 scripts/validation/documents.py contracts --mode all` | 1 | FAIL | [Blockers and Decisions](#blockers-and-decisions) | true | none |
| EVD-0007 | AC-0002 | WU2 | automated | The working tree in a Linux clone, and `ace342f` unchanged | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.workspace.test_workspace_paths` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0008 | AC-0003 | WU3 | review | The diff against `ace342f` after the first review fixes | independent read-only reviewer | review | n/a | FAIL | [Work Performed](#work-performed) | true | none |
| EVD-0009 | AC-0002 | WU2 | review | The corrections after EVD-0008 and the EVD-0004 to EVD-0005 mapping | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0010 | AC-0003 | WU3 | review | The Antigravity model text, the model policy and the Spec form fields | independent read-only reviewer | review | n/a | FAIL | [Work Performed](#work-performed) | true | none |
| EVD-0011 | AC-0003 | WU3 | review | The corrections after EVD-0010 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0003; EVD-0008; EVD-0010 |
| EVD-0012 | AC-0002 | WU2 | automated | The working tree on `ace342f` after the fourth review's fixes | Python 3.12 validation venv, Windows | `python3 scripts/validation/runtime.py contracts` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0013 | AC-0003 | WU3 | automated | The working tree on `ace342f` after the fourth review's fixes | Python 3.12 validation venv, Windows | `python3 scripts/validation/runtime.py skill-quality` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0014 | AC-0003 | WU3 | automated | The working tree on `ace342f` after the fourth review's fixes | Python 3.12 validation venv, Windows | `python3 scripts/validation/runtime.py doc-governance` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0015 | AC-0002 | WU2 | automated | The working tree on `ace342f` after the fourth review's fixes | Python 3.12 validation venv, Windows | `python3 scripts/validation/runtime.py harness-contract` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0016 | AC-0002 | WU2 | automated | The working tree on `ace342f` after the fourth review's fixes | Python 3.12 validation venv, Windows | `python3 scripts/validation/workspace.py script-inventory` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0017 | AC-0003 | WU3 | automated | The working tree on `ace342f` after the fourth review's fixes | Python 3.12 validation venv, Windows | `python3 scripts/validation/documents.py cross-links` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0018 | AC-0003 | WU3 | automated | The working tree on `ace342f` after the fourth review's fixes | Python 3.12 validation venv, Windows | `python3 scripts/validation/transitions.py` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0019 | AC-0003 | WU3 | automated | The working tree on `ace342f` after the fourth review's fixes | Python 3.12 validation venv, Windows | `python3 scripts/validation/documents.py lifecycle` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0020 | AC-0003 | WU3 | automated | The working tree on `ace342f` after the fourth review's fixes | Python 3.12 validation venv, Windows | `python3 scripts/validation/readiness.py doc-readiness` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0021 | AC-0003 | WU3 | automated | The working tree on `3eaca51` | Python 3.12 validation venv, Windows | `python3 scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0006 |
| EVD-0022 | AC-0003 | WU3 | automated | SPEC-0045 and this change together in a Linux clone, each of 215 modules in its own process | Python 3.12, WSL Ubuntu | `python3 -m unittest -v tests.template_contract.<area>.<module>` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0023 | AC-0003 | WU3 | automated | The corrected test in the same clone | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.documents.test_contract_convergence` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0024 | AC-0003 | WU3 | review | The archive-name test, the Task record and the Spec index on `3eaca51` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0025 | AC-0003 | WU3 | automated | The staged change on `3eaca51`, run by the commit hook | Python 3.12 validation venv, Windows | `python3 scripts/validation/cli.py --profile changed --base HEAD --stage commit` | 0 | PASS | [Work Performed](#work-performed) | true | none |

##### Resolution Links

EVD-0003 requested changes: two hook regressions, two contradicting passages and this missing record. EVD-0008 found the hook regressions and contradicting passages fixed and the record partly fixed; it asked for corrections to this package and to one Provider Support sentence. EVD-0009 is the same reviewer's third, independent review: it confirms that EVD-0005 resolves EVD-0004, because both ran the same tests and only the code under test differs. EVD-0010, the fourth review, found that naming the Antigravity model in Provider Support contradicted the model policy, and three inaccurate or missing statements. EVD-0011, the fifth, found them corrected and confirms that the contradictions behind EVD-0003, EVD-0008 and EVD-0010 are fixed or listed under Remaining Conditions. EVD-0021 resolves EVD-0006: the same command passes once SPEC-0045 supplies the missing number. EVD-0024, the sixth independent review, confirms that EVD-0021 resolves EVD-0006. The reviews read files and ran nothing.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0001 | Evidence passes; accepted by the project owner's instruction (2026-12-22) | project owner | Governance Architect | none |
| AC-0002 | accept | accepted | EVD-0002; EVD-0005; EVD-0009; EVD-0012; EVD-0015; EVD-0016 | EVD-0005 resolves the expected RED EVD-0004 (independent review EVD-0009); EVD-0007 failed the same way before this change and SPEC-0047 settled it; accepted by the project owner's instruction (2026-12-22) | project owner | Governance Architect | none |
| AC-0003 | accept | accepted | EVD-0011; EVD-0013; EVD-0014; EVD-0017; EVD-0018; EVD-0019; EVD-0020; EVD-0021; EVD-0023; EVD-0024; EVD-0025 | EVD-0011 resolves the review findings EVD-0003, EVD-0008 and EVD-0010, and EVD-0021 resolves EVD-0006; EVD-0022 failed on the 19 modules SPEC-0045 named and one test corrected in EVD-0023; accepted by the project owner's instruction (2026-12-22) | project owner | Governance Architect | none |

##### Remaining Conditions

None was changed here. The list below is the state when this Task's work ended. SPEC-0047 settled seven of them. The Antigravity session model stays a provider limitation. Owner: Governance Architect.

- The CI/CD policy requires a self-hosted worker for PR code, while every workflow runs on GitHub-hosted runners.
- The Documentation Protocol says validation inspects no Stage 98 body, while the readiness check requires four archive fields there.
- Template Document Lifecycle and the Documentation Protocol disagree on whether a Stage 02 document may enter Stage 98.
- The Registry still registers the `governance:readme-workspace` profile for README files that are no longer tracked.
- The glossary rows that say `_workspace/**` and `dev` are pinned by a Stage 99 vocabulary snapshot.
- Session capture takes no operating-system lock, although Memory and Context states a lock wait of at most two seconds.
- An Antigravity session starts on the model the user selected last; the repository can state `gemini-4-neon-high` but cannot enforce it.
- The runtime guard reads the memory identity of its own checkout, so from a linked worktree it does not see the shared one and allows the call.

Not observed: hook delivery in a live Antigravity or Codex session, and a Codex run on the selected models.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. A later model or hook change opens a new Spec Package. The package stays in Stage 03 until the project owner authorizes its removal.

## 적용과 확인

### 적용 방법

Read Results for the evidence and Remaining Conditions for the conditions and their outcome.

### 확인 기준

A passing check is evidence, not acceptance.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| implements | [SPEC-0046-PLAN-0001](../plan.md) | The Plan this Task executes |

### 외부 근거

The provider pages are listed in the [Spec](../spec.md).
