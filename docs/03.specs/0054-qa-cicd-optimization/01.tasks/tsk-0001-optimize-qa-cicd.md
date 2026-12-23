---
title: "QA and CI/CD Without Gaps or Repeats"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Governance Architect"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0054-TSK-0001"
parent_ids: ["SPEC-0054-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# QA and CI/CD Without Gaps or Repeats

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
| SPEC-0054 | draft->approved | Project owner, 2026-12-23 (translated from Korean): approve all of the reported plan | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0054-qa-cicd-optimization/01.tasks/tsk-0001-optimize-qa-cicd.md |
| SPEC-0054-PLAN-0001 | draft->approved | Project owner, 2026-12-23 (translated from Korean): approve all of the reported plan | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0054-qa-cicd-optimization/01.tasks/tsk-0001-optimize-qa-cicd.md |

#### Execution Log

##### Work Performed

2026-12-23, before-state: `main` at `63833e5`. Work branch `ci/qa-cicd-optimization`. A revert commit restores that state. The approval covers this package, the files of the plan with two Stage 00 policies, the deletion of `.github/workflows/ai-remediation.yml`, four repository labels, commits, a push of the work branch and the pull request. It does not cover the merge.

2026-12-23, WU1: the `security-audit` job now runs `zizmor`, `actionlint` and `bandit`, because an edit by a bot or in the browser runs no local hook. The contract suite runs on two runners, and its parallel part takes module groups from a queue. `scripts/lib/git_lineage.py` keeps successful reads that a full commit SHA pins, inside one process. Three Markdown helpers, `scripts/lib/markdown_links.py`, `scripts/lib/common_document.py` and `scripts/lib/document_projection.py`, keep parsed text in the same way. The approved file list did not name these three. They were needed because a profile on Linux showed that repeated parsing, not the start of Git, took most of the time.

Before and after, on the same WSL host with a wrapper that counts Git launches: `scripts/validation/readiness.py doc-readiness` went from 57.1 s and 4,408 launches to 35.5 s and 1,754, and `scripts/validation/documents.py lifecycle` went from 29.2 s and 3,700 launches to 17.3 s and 1,334. The exit codes and the printed results stayed the same. The effect on Windows was not measured.

The workflow that copied the metadata of failed runs is deleted, because GitHub Actions already shows a failed run. The high-risk path list now has one copy. Applied to the last 18 merged pull requests, the new list marks 14, the same number as before, so it did not make the label rarer. The pull request template no longer repeats automated checks. Environment Readiness also names the new `--part` option, which the approved file list did not include.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | The change on `63833e5`, plugin lint, type check and 34 tests with coverage | Node 26, Windows | `npm run check` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | The change on `63833e5`, 6 workflows | Python 3.12 validation venv, Windows | `python3 scripts/validation/delivery.py workflows` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0003 | AC-0002 | WU1 | review | The first version of the change | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0001 | WU1 | review | The change on `63833e5` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0005 | AC-0002 | WU1 | review | The change on `63833e5` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0003 |

##### Resolution Links

EVD-0003 is the first independent review. Its blocking finding: the validator accepted a scan that `SKIP`, an early exit, an empty file range or another shell had disabled. The validator now compares the whole script and checks the environment and the shell.

EVD-0004 and EVD-0005 are the later review of the corrected change. Its non-blocking remarks are also closed and tested: a scan that checks out another revision, an aggregate that reads a fixed result or ignores its own failure, and a crash on a malformed checkout. The reviewer did not read the correction of the last two. The reviewer read the change and ran no test.

Another session ran tests on the same host at the same time, so the local suite run is not evidence: the parallel part reached its 900-second limit without a result, and 31 of 125 tests of the serial part failed or stopped, with the message that the shared execution capacity was reserved. The hosted pull request runs both parts.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await the project owner's decision | none | Governance Architect | none |
| AC-0002 | undecided | pending | none | Await the project owner's decision | none | Governance Architect | none |

##### Remaining Conditions

The hosted run of the changed workflows and the project owner's acceptance.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

The project owner decides the merge and the acceptance.
