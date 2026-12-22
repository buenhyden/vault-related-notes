---
title: "Contract Suite in CI and Open Policy Conflicts"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Platform Engineer"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0047-TSK-0001"
parent_ids: ["SPEC-0047-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Contract Suite in CI and Open Policy Conflicts

## 문서 개요

### 목적과 독자

This Task records the execution, evidence and open points of [SPEC-0047](../spec.md). The project owner reads it to decide acceptance.

### 책임과 적용 범위

It is the single execution record for WU1, WU2 and WU3 of the [Plan](../plan.md).

## 내용 계약

### 입력과 전제

The project owner's instruction of 2026-12-22: review and settle the frozen form defect, the contract tests in CI and the eight open conditions of SPEC-0046.

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 to AC-0003 through the Plan's Work Units.

##### Inputs and Authority

###### Ownership

Platform Engineer owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0047 | draft->approved | Project owner, 2026-12-22: review and settle the frozen form defect, the contract tests in CI and the eight open conditions of SPEC-0046 | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0047-contract-suite-in-ci/01.tasks/tsk-0001-suite-in-ci.md |
| SPEC-0047-PLAN-0001 | draft->approved | Project owner, 2026-12-22: review and settle the frozen form defect, the contract tests in CI and the eight open conditions of SPEC-0046 | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0047-contract-suite-in-ci/01.tasks/tsk-0001-suite-in-ci.md |

#### Execution Log

##### Work Performed

2026-12-22, before-state: `main` at `a2ef401`, where 19 of 215 contract test modules failed on Linux and CI ran none. A revert commit restores it; the issued Spec number stays used.

2026-12-22, WU1, corrected in code or documents:

- `sdlc-forms-generation-10.json` is the version before `48c10bb`. Its SHA-256 equals the pinned digest.
- `document_diagnostics.py` loads the identity module through its package, so its own imports resolve.
- `memory-store.py` checks for secure file access before it calls Git in every write command. A preview still works while the identity is fenced.
- The Ops Manager and Security Engineer roles name the owner of the neighbouring policies, the intake Requirement names ADR-0029, and the README row uses the terms of the Stage 03 contract.

2026-12-22, WU1, corrected in tests:

- No README under `.workspace/**` is tracked, as Documentation Protocol section 7 states; three modules expected the earlier exception.
- `.workspace-cache` is a separate directory name, like `.workspace-memory`, so the drift case now uses a path inside the tree.
- The ten architecture and workspace forms are registered in the common document contract, which the test now reads.
- The generation-nine fixture issues the number it uses.
- Four release body tests carry `template_only`: they fill the template's pull request form for a workflow that is retired here.

2026-12-22, WU2: `ci-global.yml` has a `contract-tests` job, and `ci-result` needs it. The workflow validator requires the three needs and refuses a contract job that is conditional, ignores a failure or does not run the suite.

The whole suite with the CI command then took 463 seconds on a shared computer and failed three tests: the README row for `docs/98.archive/` did not name recovery from Git history, the aggregate had joined two result checks on one line, and `node` is not installed there. The first two are corrected; the third needs a computer with `node`, which the hosted job installs (EVD-0005).

2026-12-22, WU2, hosted runs: the job failed three times and the required aggregate failed with it (EVD-0006). The causes and corrections:

- systemd 258 and later expand `$` in the arguments of `systemd-run --scope`, so `execution_resources.py` started workers with a changed command. The arguments now carry no `$`. The new test fails on the earlier code.
- Three modules reserve the two execution places that one user has. They declare `USES_HOST_CAPACITY = True` and run alone.
- Tests read the `GITHUB_*` variables of the job as their own input. The runner no longer passes them on.
- Fixture merges had no Git identity, so the job sets one.
- One test called a killed process an orphan before it had exited. It now waits up to five seconds.

The runner also prints every traceback, because the first failure had been cut from the log. The next run passed in 380 seconds, within the limit of about 10 minutes that Quality Standards names (EVD-0007).

2026-12-22, WU3: the decision table of the [Spec](../spec.md) is applied. The Antigravity condition needed no change.

2026-12-22, status record: the work ran while this Task still read `draft`. The `ready` and `in-progress` states are recorded now, in their own commits, so that completion follows the declared order; they do not date the work.

##### Blockers and Decisions

No blocker is open. The decisions on the eight conditions are in the scope section of the [Spec](../spec.md).

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0002 | WU1 | automated | The guard and memory modules in a Linux clone | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_shared_memory_store tests.template_contract.runtime.test_a04a_memory_layout tests.template_contract.runtime.test_runtime_guard` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0005 | AC-0001 | WU2 | automated | The whole suite in a Linux clone before the last two corrections, 215 modules and 2570 tests | Python 3.12, WSL Ubuntu | `python3 scripts/qa/contract-shards.py --jobs 4` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0002 | AC-0003 | WU3 | review | The diff against `a2ef401` | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0003 | WU3 | review | The corrections after EVD-0002 | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0003 | WU3 | review | The corrections after EVD-0003 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0002; EVD-0003 |
| EVD-0006 | AC-0001 | WU2 | automated | The first three hosted runs, at `2db6211`, `e6607bf` and `8813af9` | GitHub-hosted Ubuntu 26.04, Python 3.12 | `python3 scripts/qa/contract-shards.py --jobs 4` | 1 | FAIL | https://github.com/buenhyden/vault-related-notes/actions/runs/51020866132 | true | none |
| EVD-0007 | AC-0001 | WU2 | automated | The whole suite in the hosted job at `5def9bd`, 380 seconds for the job | GitHub-hosted Ubuntu 26.04, Python 3.12 | `python3 scripts/qa/contract-shards.py --jobs 4` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51026787795 | true | EVD-0005; EVD-0006 |
| EVD-0008 | AC-0001 | WU2 | review | The diff from `55ad92d` to `5def9bd` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0006 |

##### Resolution Links

EVD-0002 found five blocking defects. Two were new in this change: a removed lock parameter that session analysis and memory erase still used, and a check order that refused memory previews. The other three were an archived heading check that contradicted the policy, a glossary entry that named a `dev` branch, and a guard that allowed the call when a worktree pointer did not resolve. EVD-0003 found them resolved and named two policy sentences that still said the opposite. EVD-0004 is the same reviewer's third review and finds nothing that blocks. EVD-0008 is its review of the code changed after the hosted failures; it approves and asks for four corrections in documents and one test, which the following commit makes. The reviews read the files and ran nothing.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await the project owner's decision | none | Platform Engineer | none |
| AC-0002 | undecided | pending | none | Await the project owner's decision | none | Platform Engineer | none |
| AC-0003 | undecided | pending | none | Await the project owner's decision | none | Platform Engineer | none |

##### Remaining Conditions

- An Antigravity session still starts on the model the user selected last; the provider offers no repository setting for it.
- A line that session capture writes at the moment the spool is collected can be missed, and two analysis runs started together can both spend; only the newest commits.

Not run: the suite on native Windows.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

##### Next Owner

The project owner decides acceptance. The Task closes after that decision is recorded.

## 적용과 확인

### 적용 방법

Read Results for the evidence and Remaining Conditions for the accepted limits.

### 확인 기준

A passing check is evidence, not acceptance.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| implements | [SPEC-0047-PLAN-0001](../plan.md) | The Plan this Task executes |

### 외부 근거

None.
