---
title: "QA and CI/CD Without Gaps or Repeats"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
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
| Final candidate | `1aab02ba3c572a9848f37b92b50b929f71275e8b` | The commit that this acceptance covers |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0054 | draft->approved | Project owner, 2026-12-23 (translated from Korean): approve all of the reported plan | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0054-qa-cicd-optimization/01.tasks/tsk-0001-optimize-qa-cicd.md |
| SPEC-0054-PLAN-0001 | draft->approved | Project owner, 2026-12-23 (translated from Korean): approve all of the reported plan | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0054-qa-cicd-optimization/01.tasks/tsk-0001-optimize-qa-cicd.md |

#### Execution Log

##### Work Performed

2026-12-23, before-state: `main` at `63833e5`. Work branch `ci/qa-cicd-optimization`. A revert commit restores that state. The approval covers this package, the files of the plan with two Stage 00 policies, the deletion of `.github/workflows/ai-remediation.yml`, four repository labels, commits, a push of the work branch and the pull request. It does not cover the merge.

2026-12-23, WU1: the `security-audit` job now runs `zizmor`, `actionlint` and `bandit`, because an edit by a bot or in the browser runs no local hook. The contract suite runs on two runners, and its parallel part takes module groups from a queue. `scripts/lib/git_lineage.py` keeps successful reads that a full commit SHA pins, inside one process. Three Markdown helpers, `scripts/lib/markdown_links.py`, `scripts/lib/common_document.py` and `scripts/lib/document_projection.py`, also keep parsed text inside one process, for at most 256 texts each. The approved file list did not name these three. They were needed because a profile on Linux showed that repeated parsing, not the start of Git, took most of the time.

Before and after, on the same WSL host with a wrapper that counts Git launches: `scripts/validation/readiness.py doc-readiness` went from 57.1 s and 4,408 launches to 35.5 s and 1,754, and `scripts/validation/documents.py lifecycle` went from 29.2 s and 3,700 launches to 17.3 s and 1,334. The exit codes and the printed results stayed the same. The effect on Windows was not measured.

The workflow that copied the metadata of failed runs is deleted, because GitHub Actions already shows a failed run. The high-risk path list now has one copy. Applied to the last 18 merged pull requests, the new list marks 14, the same number as before, so it did not make the label rarer. The pull request template no longer repeats the commit title, secret and local test items. Environment Readiness also names the new `--part` option, which the approved file list did not include.

2026-12-23, delivery: the four repository labels exist, the branch is pushed and pull request 52 is open. Its hosted runs on the merge of the final candidate into `63833e5` passed (EVD-0007, EVD-0008, EVD-0011, EVD-0012).

2026-12-23, acceptance: the project owner instructed (translated from Korean) to give the final approval of SPEC-0054, including the change of Environment Readiness, to add the record commit and to merge pull request 52 into `main`. That accepts every criterion of this Task with the limits under Remaining Conditions.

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
| EVD-0006 | AC-0001 | WU1 | automated | The serial part, 5 modules and 125 tests, on a host that another session used | Python 3.12, WSL Ubuntu | `python3 scripts/qa/contract-shards.py --part serial` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | Both parts on the merge commit `8a5a6d0`: 211 modules and 2485 tests, 5 modules and 125 tests, 203 of them skipped | GitHub-hosted Ubuntu, Python 3.12 | `python3 scripts/qa/contract-shards.py --jobs 4 --part "$PART"` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51293451848 | true | EVD-0006 |
| EVD-0008 | AC-0001 | WU1 | automated | The pull request scan with `zizmor` on the merge commit `8a5a6d0` | GitHub-hosted Ubuntu, Python 3.12 | `pre-commit run zizmor --all-files` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51293452054 | true | none |
| EVD-0009 | AC-0001 | WU1 | review | The final candidate and the resolution claims of this record for AC-0001 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0010 | AC-0002 | WU1 | review | The final candidate and the resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0011 | AC-0001 | WU1 | automated | The pull request scan with `actionlint` on the merge commit `8a5a6d0` | GitHub-hosted Ubuntu, Python 3.12 | `pre-commit run actionlint --all-files` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51293452054 | true | none |
| EVD-0012 | AC-0001 | WU1 | automated | The pull request scan with `bandit` on the merge commit `8a5a6d0` | GitHub-hosted Ubuntu, Python 3.12 | `pre-commit run bandit --hook-stage pre-push --all-files` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/51293452054 | true | none |

##### Resolution Links

EVD-0003 is the first independent review. Its blocking finding: the validator accepted a scan that `SKIP`, an early exit, an empty file range or another shell had disabled. The validator now compares the whole script and checks the environment and the shell.

EVD-0004 and EVD-0005 are the later review of the working tree after the correction of EVD-0003. The reviewer approved AC-0001 by reading only, so EVD-0004 does not show that the suite passes. EVD-0007 shows it.

The non-blocking remarks of the review rounds are closed and tested, with two exceptions. Closed are another shell for the contract step, two missing high-risk paths, a scan that checks out another revision, an aggregate that reads a fixed result or ignores its own failure, and a crash on a malformed checkout. First, the validator does not compare the commands of the aggregate step, so it accepts an early exit there. A contract test in `test_ci_boundaries.py` refuses that change. Second, a `steps` value that is a number still stops the validator with an error instead of a finding, and the check still fails.

EVD-0006 had 31 failures and errors, and its output shows that the shared execution capacity of the host was reserved. The parallel part reached its 900-second limit on the same host and gave no result. EVD-0007 runs the same modules on a host of their own.

EVD-0009 and EVD-0010 are the last independent review. It read the final corrections and this record, and it confirms that EVD-0005 resolves EVD-0003 and that EVD-0007 resolves EVD-0006. After it, the scanner evidence was split into one row for each command, with no other change of a result. The reviewer ran no test in any round.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0001; EVD-0002; EVD-0004; EVD-0007; EVD-0008; EVD-0009; EVD-0011; EVD-0012 | EVD-0007 resolves EVD-0006 (independent review EVD-0009); accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |
| AC-0002 | accept | accepted | EVD-0005; EVD-0010 | EVD-0005 resolves EVD-0003 (independent review EVD-0010); accepted by the project owner's instruction (2026-12-23) | project owner | Governance Architect | none |

##### Remaining Conditions

No condition blocks completion. The accepted limits: the new path list does not make the high-risk label rarer, the effect on Windows was not measured, and a commit there can still take minutes.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
