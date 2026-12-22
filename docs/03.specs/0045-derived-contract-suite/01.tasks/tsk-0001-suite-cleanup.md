---
title: "Derived Contract Suite Cleanup"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "QA Inspector"
updated: "2026-12-22"
layer: "specs"
artifact_id: "SPEC-0045-TSK-0001"
parent_ids: ["SPEC-0045-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Derived Contract Suite Cleanup

## 문서 개요

### 목적과 독자

This Task records the execution, evidence and open points of [SPEC-0045](../spec.md). The project owner reads it to decide acceptance.

### 책임과 적용 범위

It is the single execution record for WU1, WU2 and WU3 of the [Plan](../plan.md).

## 내용 계약

### 입력과 전제

The project owner's instruction of 2026-12-22: write the Spec, Plan and Task on a work branch and carry out the first stage of the test cleanup. A later instruction of the same day authorizes commit, PR and merge.

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 to AC-0003 through the Plan's Work Units.

##### Inputs and Authority

###### Ownership

QA Inspector owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |
| Final candidate | `7c33d0722517a1e6d83aa61e74ee9d274e303f9d` | `main` after the merge of PR #40 |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0045 | draft->approved | Project owner, 2026-12-22: write the Spec, Plan and Task and carry out the first stage | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0045-derived-contract-suite/01.tasks/tsk-0001-suite-cleanup.md |
| SPEC-0045-PLAN-0001 | draft->approved | Project owner, 2026-12-22: write the Spec, Plan and Task and carry out the first stage | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0045-derived-contract-suite/01.tasks/tsk-0001-suite-cleanup.md |

#### Execution Log

##### Work Performed

2026-12-22, before-state: `main` at `ace342f`, where 74 of 214 modules failed on Linux. A revert commit restores it; the issued Spec number stays used.

2026-12-22, WU1: stale folder names, heading levels and contract values in the tests follow the current contract. Tests that named one template document now use the first existing document of the same stage folder where the test does not depend on its content.

2026-12-22, WU2: 90 `template_only` markers name what a test needs. The shared release-fixture helper and the diagnostic seed loader skip for the same reason.

2026-12-22, WU3: each module ran in its own process in a Linux clone. 19 of 215 modules still fail; [Remaining Conditions](#remaining-conditions) names each. In that run `test_native_push_guard` failed only because the shell had no `pre-commit` on its path, and `test_parallel_dispatch` failed because interrupted runs had left execution reservations and the computer was busy. The first passed in a login shell. The five failing cases of the second passed when repeated after the reservations were released with the repository's own recovery function (EVD-0002, EVD-0003).

2026-12-22, status record: the work ran while this Task still read `draft`. The `ready` and `in-progress` states are recorded now, in their own commits, so that completion follows the declared order; they do not date the work.

2026-12-22, acceptance: the project owner's instruction of 2026-12-22, "SPEC-0045, 0046, 0047의 최종 수락", accepts AC-0001 to AC-0003 on the recorded evidence.

##### Blockers and Decisions

The open failures need decisions outside this package. None blocks this change, because each fails the same way at `ace342f` or was hidden there by an earlier error in the same module.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU3 | automated | All 215 modules in a Linux clone, one process each | Python 3.12, WSL Ubuntu | `python3 -m unittest -v tests.template_contract.<area>.<module>` | 1 | FAIL | [Remaining Conditions](#remaining-conditions) | false | none |
| EVD-0002 | AC-0001 | WU3 | automated | The committed change in a Linux clone, login shell | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.delivery.test_native_push_guard` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0003 | AC-0001 | WU3 | automated | The five dispatch cases that failed, repeated with no stale reservation | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.runtime.test_parallel_dispatch.DispatchTests.<case>` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0004 | AC-0002 | WU2 | automated | A derived, a template and an unreadable identity | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.workspace.test_template_scope` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0005 | AC-0003 | WU1 | review | The diff against `ace342f` | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0003 | WU1 | review | The corrections after EVD-0005 | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0003 | WU1 | review | The corrections after EVD-0006 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0005; EVD-0006 |
| EVD-0008 | AC-0003 | WU1 | review | The EVD-0005 to EVD-0007 mapping and the Criterion Decisions in the working tree on `7c33d07` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0005 asked for eight corrections: one failing case had been replaced by a passing one, one check no longer matched, and six skips covered more than the missing input. EVD-0006 found them resolved and asked for two more tests to be split. EVD-0007 is the same reviewer's third review; it finds no removed or weakened assertion. The review read the code and ran nothing.

EVD-0008 is a separate independent review of this record. It confirms that EVD-0007 resolves EVD-0005 and EVD-0006, because the same review of the same criterion found every requested correction made. It did not read the original diff again.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0003 | Every module passed, was skipped with a reason or was named with its cause and owner, which is what the criterion asks; EVD-0001 records the named failures and SPEC-0047 settled them; accepted by the project owner's instruction (2026-12-22) | project owner | QA Inspector | none |
| AC-0002 | accept | accepted | EVD-0004 | Evidence passes; accepted by the project owner's instruction (2026-12-22) | project owner | QA Inspector | none |
| AC-0003 | accept | accepted | EVD-0007; EVD-0008 | EVD-0007 resolves the review findings EVD-0005 and EVD-0006 (independent review EVD-0008); accepted by the project owner's instruction (2026-12-22) | project owner | QA Inspector | none |

##### Remaining Conditions

The list below is the state when this Task's work ended. SPEC-0047 settled every row, and the whole suite passed in the hosted job at `5def9bd` (SPEC-0047-TSK-0001::EVD-0007).

These tests failed and were not skipped. The Owner column names who was responsible when this Task ended.

| Test module | Cause | Owner |
| --- | --- | --- |
| `test_form_generations`, `test_form_generation_eleven`, `test_role_core_conformance`, `test_spec_package_contracts`, `test_diagnostic_emission_documents` | `sdlc-forms-generation-10.json` differs from its pinned digest since `48c10bb`. With the earlier file restored in a disposable clone, all five passed | Project owner: restore the form or raise the digest |
| `test_docs_build`, `test_registered_profile_coverage` | The import fallback in `scripts/lib/document_identity.py` cannot find `common_document` | Platform Engineer |
| `test_delivery_workflows` | `scripts/lib/release_pr_body.py` looks for a marker that the PR template no longer has | Platform Engineer |
| `test_shared_memory_store` | `memory-store.py` calls Git before it checks for secure file access when it stores an entry | Platform Engineer |
| `test_workspace_shell_tokens` | The path check does not see a look-alike such as `.workspace-cache` | Platform Engineer: confirm whether that is intended |
| `test_workspace_paths`, `test_workspace_topology`, `test_preview_ignore` | The tests and the Registry expect a tracked index README for `.workspace/**`, while `.gitignore` excludes it | Governance Architect |
| `test_decision_reachability` | No current Stage 01 or Stage 02 document names ADR-0029 | System Architect |
| `test_document_registration` | Ten `ws-*.md` templates have no Registry profile | Governance Architect |
| `test_role_ownership_boundary` | Two role claims, for Ops Manager and Security Engineer, state no condition | Governance Architect |
| `test_document_lifecycle_contracts` | The root README row for `docs/03.specs/` uses other words than the test expects | Technical Writer |
| `test_generation_nine_package` | The fixture package number 0095 is above the Spec numbers issued here | QA Inspector |
| `test_gitleaks_temp_isolation` | The Linux environment used here has no `node` | QA Inspector: repeat where `node` is installed |

Not run: the suite on native Windows. Owner: Platform Engineer.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The `contract-tests` CI job runs the suite; Platform Engineer maintains it. The package stays in Stage 03 until the project owner authorizes its removal.

## 적용과 확인

### 적용 방법

Read Results for the evidence and Remaining Conditions for the failures and who settled them.

### 확인 기준

A passing check is evidence, not acceptance.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| implements | [SPEC-0045-PLAN-0001](../plan.md) | The Plan this Task executes |

### 외부 근거

None.
