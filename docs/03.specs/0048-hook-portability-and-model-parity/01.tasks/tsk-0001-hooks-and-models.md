---
title: "Hook Portability and Model Parity"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0048-TSK-0001"
parent_ids: ["SPEC-0048-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Hook Portability and Model Parity

## 문서 개요

### 목적과 독자

This Task records the execution, evidence and open points of [SPEC-0048](../spec.md). The project owner reads it to decide acceptance.

### 책임과 적용 범위

It is the single execution record for WU1, WU2 and WU3 of the [Plan](../plan.md).

## 내용 계약

### 입력과 전제

The project owner's instructions of 2026-12-22: audit the repository and correct legacy, stale and contradictory text; bring the agent settings up to date with equal model tiers and effort in Codex, Claude and Antigravity; fix the reported `PreToolUse` failure; review and improve the hooks, Skills, rules, roles, governance, agents, prompts and knowledge; apply the audit results; open the pull request and merge it. A later instruction of the same day directs this Task to review and settle three open points: the guard for PowerShell, the role that owns the plugin source, and the review criteria. The owner approved the three added lines of `CLAUDE.md` by name.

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
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Final candidate | `0cf0e5cdbfd2dd247629b68a78d91400be5118af` | The commit that this acceptance covers |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0048 | draft->approved | Project owner, 2026-12-22: refresh the agent settings, equal tiers and effort across providers, fix the reported hook failure, review and improve hooks, Skills, rules, roles, governance, agents, prompts and knowledge; later the same day: settle the plugin code owner, the review criteria and the PowerShell guard | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0048-hook-portability-and-model-parity/01.tasks/tsk-0001-hooks-and-models.md |
| SPEC-0048-PLAN-0001 | draft->approved | Project owner, 2026-12-22: refresh the agent settings, equal tiers and effort across providers, fix the reported hook failure, review and improve hooks, Skills, rules, roles, governance, agents, prompts and knowledge; later the same day: settle the plugin code owner, the review criteria and the PowerShell guard | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0048-hook-portability-and-model-parity/01.tasks/tsk-0001-hooks-and-models.md |

#### Execution Log

##### Work Performed

2026-12-22, before-state: `main` at `a656e50`. On Windows the guard ended with exit 1 on every `Bash` call, so the guard enforced neither limit there; only the `Bash` deny rules in the settings remained. Work branch `chore/agent-surface-and-template-refresh`. A revert commit restores `a656e50`; the issued Spec number stays used.

2026-12-22, WU1: the guard's deadline is a daemon thread instead of an alarm signal, its input is read as UTF-8 bytes, and it reads `git.exe` and `gh.exe`. The `SessionStart` script compares physical paths. Native request intake and the handoff script report that they are unavailable where Python lacks the POSIX no-follow flags, instead of ending with a traceback.

2026-12-22, WU2: the Claude `bounded` class uses `high`; the adapters are regenerated; Provider Support names Gemini 4 Neon and Gemini Helium by class. The Codex models are unchanged.

2026-12-22, WU3: three read-only audits covered Skills and prompts; governance, knowledge and rules; roles, adapters, routers and READMEs. Each applied finding was checked against the repository first. The findings that still need the project owner are under [Remaining Conditions](#remaining-conditions); the plugin owner, the review criteria and the PowerShell guard were settled by the later instruction and are described below.

2026-12-22, PowerShell: the guard and the deny rules cover Claude's PowerShell tool. The new tests failed on the earlier guard and pass now (EVD-0004, EVD-0005). The change adds refusals and questions only; the allow and ask lists are unchanged. `git.exe checkout` before a bare push now asks, as `git checkout` does; before, the guard did not read `git.exe` and denied the push.

2026-12-22, plugin owner: the intake Requirement names Frontend Engineer as the writer of the plugin source and its tests, as SPEC-0042 already did for that work, and QA Inspector for the other tests.

2026-12-22, review criteria: the Change Review Skill asked for a separate reviewer every time. It now follows Quality Standards section 4, which owns the rule. `high` work still needs an independent review or the owner's direct review.

2026-12-22, affected tests: 67 modules that name a changed surface ran in a Linux clone before the PowerShell change. One failed: a corrected glossary row is pinned to an adopted edition, so the row is restored (EVD-0006).

2026-12-22, affected tests again: the same 67 modules ran in a Linux clone on the changed state. 66 passed. The guard module failed on one quoted Windows path, which is corrected; the module then passed on Linux and on Windows (EVD-0009 to EVD-0011). After the second review the module, now 39 tests, passed again on both.

2026-12-22, whole suite: a run in a Linux clone, taken before the WU3 corrections, failed 12 of 2575 tests: one needs `node`, which is not installed there, and the others test timeouts, cancellation and host capacity. Other work used the same computer at the time (EVD-0003). The hosted `contract-tests` job runs the whole suite on the final revision.

2026-12-23, guard forms after the merge: an automated security review of the pushed change named three ways past the guard, and all three were reproduced on `4333797`: PowerShell assignments other than a plain `$x =`, separate words after `pwsh -Command`, and program names in another case or with `.exe`. The guard now reads them. Of the new tests, 31 cases fail on the merged guard (EVD-0019) and all 42 tests of the module pass on the corrected one (EVD-0022). Work branch `fix/guard-powershell-forms`; a revert commit restores the earlier guard. Verdicts that became weaker belong to text that runs no push, such as `$x='git push origin main'`, or to a script with an unclosed quote, which now asks. The gaps that stay are in the guard's docstring.

2026-12-23, open points: the project owner instructed (translated from Korean): approve SPEC-0048 and SPEC-0049, review session capture, review and correct the `rule-conformance-audit` Skill, and tidy the old name. That accepts this Task and settles three of its points. Before-state: `main` at `f2dc9d0`. Work branch `docs/accept-and-tidy-agent-surface`; a revert commit restores the earlier text.

- Old name: 47 files under `.agents` and `docs/99.templates` said "Project-Template" in their scope label and now say "Vault Related Notes", as do two script comments, one sentence of the Template Catalog and one of Environment Readiness. Text that names the upstream template itself is unchanged.
- `rule-conformance-audit`: the Skill rejected a population equal to the check's reach, and its reference table accepted it. Both now ask for a population listed without the check, a reach that covers it, and a seeded break that reports.
- Session capture: it stays off on Windows. Capture promises owner-only files and refuses symlinks. Windows Python lacks the no-follow open, so the hook reports a failure and records nothing; the missing file modes are a further reason not to enable it. Memory and Context now says so. No capture code or hook changed.

2026-12-23, checks after the merge: the hosted run 51197157861, job 158130715387, tested the merge of `e0f0d0a` into `main` and is EVD-0024. EVD-0025 ran every test module that names the common Agent sources, the Stage 99 forms, the Spec packages or the common document code, 126 in all, on Linux; each passed. In EVD-0028 one command in one of 42 tests failed: the guard asked about a harmless push that it should allow. Git calls on that computer took seconds, and the guard asks when it cannot decide in time, so the likely cause is the time limit; the failure did not come back in 19 repetitions of that command or in EVD-0029. The guard let no forbidden command through.

##### Blockers and Decisions

2026-12-23, acceptance: the project owner instructed (translated from Korean) to approve SPEC-0048 and SPEC-0049. That accepts every criterion of this Task.

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0002 | WU2 | automated | The working tree on `a656e50` | Python 3.12 validation venv, Windows | `python3 scripts/harness/render-provider-projections.py --check` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0002 | AC-0001 | WU1 | review | The hook and model diff on `a656e50` | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0001 | WU1 | automated | The whole suite in a Linux clone before WU3, 215 modules and 2575 tests | Python 3.12, WSL Ubuntu | `python3 scripts/qa/contract-shards.py` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0004 | AC-0001 | WU1 | automated | The new PowerShell tests against the guard before the change | Python 3.12 validation venv, Windows | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard.PowerShellTests` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0005 | AC-0001 | WU1 | automated | The same tests against the changed guard | Python 3.12 validation venv, Windows | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard.PowerShellTests` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0004 |
| EVD-0006 | AC-0003 | WU3 | automated | The one failing module of the 67, in a Linux clone before the PowerShell change | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.documents.test_repository_vocabulary` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0007 | AC-0003 | WU3 | automated | The same module with the glossary restored | Python 3.12 validation venv, Windows | `python3 -m unittest tests.template_contract.documents.test_repository_vocabulary` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0006 |
| EVD-0008 | AC-0003 | WU3 | review | The whole diff on `a656e50` before the PowerShell change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0009 | AC-0001 | WU1 | automated | The final change in a Linux clone, before quoted Windows paths were read on Linux | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0010 | AC-0001 | WU1 | automated | The staged change on `a656e50` after the second review, 39 tests | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0009 |
| EVD-0011 | AC-0001 | WU1 | automated | The staged change on `a656e50` after the second review, 39 tests | Python 3.12 validation venv, Windows | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0012 | AC-0001 | WU1 | automated | The staged change on `a656e50`; the summary was printed | Git Bash, Windows | `bash .claude/hooks/session-start.sh` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0013 | AC-0002 | WU2 | automated | The staged change on `a656e50` | Python 3.12 validation venv, Windows | `python3 scripts/harness/render-provider-projections.py --check` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0014 | AC-0003 | WU3 | automated | The staged change on `a656e50` | Python 3.12 validation venv, Windows | `python3 scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0015 | AC-0001 | WU1 | review | The whole staged diff on `a656e50` with the PowerShell change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0016 | AC-0001 | WU1 | review | The staged diff on `a656e50` after the corrections for EVD-0015 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0002; EVD-0015 |
| EVD-0017 | AC-0002 | WU2 | review | The staged diff on `a656e50` after the corrections for EVD-0015 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0018 | AC-0003 | WU3 | review | The staged diff on `a656e50` after the corrections for EVD-0015 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0008 |
| EVD-0019 | AC-0001 | WU1 | automated | The new tests against the guard at `4333797` | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard.PowerShellTests` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0020 | AC-0001 | WU1 | review | The first correction on `4333797` | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0021 | AC-0001 | WU1 | review | The second correction on `4333797` | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0022 | AC-0001 | WU1 | automated | The corrected guard on `4333797`, 42 tests | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0019 |
| EVD-0023 | AC-0001 | WU1 | review | The corrected guard on `4333797` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0020; EVD-0021 |
| EVD-0024 | AC-0001 | WU1 | automated | The whole suite on the merge commit `02a034d`, whose tree equals `f2dc9d0`, 215 modules and 2591 tests | hosted `contract-tests` job, Linux, four parallel jobs instead of the default eight | `python3 scripts/qa/contract-shards.py --jobs 4` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0003 |
| EVD-0025 | AC-0003 | WU3 | automated | The scope labels and the Skill change on `f2dc9d0` before the review corrections, 126 affected modules run one at a time; the command names one of them | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.documents.test_common_document` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0026 | AC-0003 | WU3 | review | The scope labels and the Skill change on `f2dc9d0` | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0027 | AC-0003 | WU3 | review | The same change after the corrections for EVD-0026 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0026 |
| EVD-0028 | AC-0001 | WU1 | automated | The final guard, unchanged since `f2dc9d0`, 42 tests, on a loaded computer | Python 3.12 validation venv, Windows | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0029 | AC-0001 | WU1 | automated | The final guard, unchanged since `f2dc9d0`, 42 tests, run again | Python 3.12 validation venv, Windows | `python3 -m unittest tests.template_contract.runtime.test_git_delivery_guard` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0028 |
| EVD-0030 | AC-0003 | WU3 | review | The resolution claims of this record for AC-0003 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0031 | AC-0001 | WU1 | review | The resolution claims of this record for AC-0001 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0002 found no blocking defect in the hooks and two in the evidence: a deadline test that passed without a deadline, and this Task, which did not exist yet. Both are corrected, with the smaller guard findings.

EVD-0008 found four blocking points: the guard followed `cd.exe` in Bash, which gave one weaker verdict than before; a false statement in a Skill; two files outside the Plan's write scope; and no passing evidence for AC-0001. It also found that a draft of the PowerShell change applied PowerShell names to Bash. The guard now reads those names in PowerShell text only, with a test that failed first, and the other points are corrected.

EVD-0015 found three blocking points: an unreadable inner script hid a later command on the line, which asked where the earlier guard denied; two owners for `tests/application/README.md`; and missing evidence for AC-0001. It also named PowerShell forms that got through or were not listed. New tests failed first; the guard, the intake rows, the residual list and the evidence are corrected.

EVD-0016 to EVD-0018 are one review, which approves the change. The reviewer compared both guard versions on 10,752 generated Bash commands and found one weaker family, the `git.exe checkout` form named under [Work Performed](#work-performed). The hosted `contract-tests` job on the final revision covers the other modules.

EVD-0020 found one blocking point: `cmd /c` with a quoted program path that has a space, such as the default Git install path, went from a refusal to no decision. The guard now checks both ways in which `cmd` can read a quoted first argument, and the cases are tests. EVD-0021 found one more weaker form, a `cmd /c` script separated by tabs, which is corrected and tested. EVD-0023 approves the result after the reviewer compared the old and the corrected guard on generated commands.

EVD-0026 found one blocking point: the example for `enforced` in the `rule-conformance-audit` reference described a check that did not read the whole population. The example is now labelled as an illustration with a check that does. EVD-0027 approves the result. Its one remark, a new sentence that disagreed with two other places, is settled by removing that sentence.

EVD-0031 is a separate independent review of this record for AC-0001. It confirms that EVD-0005 resolves EVD-0004, EVD-0010 resolves EVD-0009 and EVD-0022 resolves EVD-0019, because the same tests pass on the changed guard; that EVD-0016 resolves EVD-0002 and EVD-0015, and EVD-0023 resolves EVD-0020 and EVD-0021, because the later review approved the change after the recorded corrections; and that EVD-0024 resolves EVD-0003, because the whole suite passes on the merged result; and that EVD-0029 resolves EVD-0028, because the same module passes on the same guard.

EVD-0030 is the same independent review for AC-0003. One reviewer, who did not write the change, gave EVD-0026, EVD-0027 and this confirmation. It confirms that EVD-0007 resolves EVD-0006, EVD-0018 resolves EVD-0008 and EVD-0027 resolves EVD-0026.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0005; EVD-0010; EVD-0011; EVD-0012; EVD-0016; EVD-0022; EVD-0023; EVD-0024; EVD-0029; EVD-0031 | EVD-0005 resolves EVD-0004, EVD-0010 resolves EVD-0009, EVD-0022 resolves EVD-0019, EVD-0024 resolves EVD-0003, EVD-0029 resolves EVD-0028 and the independent reviews EVD-0016 and EVD-0023 resolve EVD-0002, EVD-0015, EVD-0020 and EVD-0021 (independent review EVD-0031); accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |
| AC-0002 | accept | accepted | EVD-0001; EVD-0013; EVD-0017 | The adapters match their source (independent review EVD-0017); accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |
| AC-0003 | accept | accepted | EVD-0007; EVD-0014; EVD-0018; EVD-0025; EVD-0027; EVD-0030 | EVD-0007 resolves EVD-0006 and the independent reviews EVD-0018 and EVD-0027 resolve EVD-0008 and EVD-0026 (independent review EVD-0030); accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |

##### Remaining Conditions

One point stays open: the question budget has a ledger that no provider hook calls. Owner: Governance Architect. Session capture on Windows stays off until an equal protection exists and the project owner approves it. SPEC-0049 settled the six optional outer sections of the document forms. On a slow Windows computer the guard can ask about a harmless push, and its test can then fail; it errs on the safe side.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.

## 적용과 확인

### 적용 방법

Read Results for the evidence and Remaining Conditions for the accepted limits.

### 확인 기준

A passing check is evidence, not acceptance.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| implements | [SPEC-0048-PLAN-0001](../plan.md) | The Plan this Task executes |

### 외부 근거

None.
