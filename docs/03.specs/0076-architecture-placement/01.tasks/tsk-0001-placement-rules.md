---
title: "Architecture Placement Rules"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "System Architect"
updated: "2026-12-31"
layer: "specs"
artifact_id: "SPEC-0076-TSK-0001"
parent_ids: ["SPEC-0076-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Architecture Placement Rules

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 through the Plan's Work Unit (`WU1`).

##### Inputs and Authority

###### Ownership

System Architect owns the change; the project owner accepts the work.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0076 | draft->approved | Project owner, 2026-12-31 (translated from Korean): approval of the change of the registry, of the merge of the three pull requests and of the deletion of the five original documents; and the instruction to move the architecture first | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0076-architecture-placement/01.tasks/tsk-0001-placement-rules.md |
| SPEC-0076-PLAN-0001 | draft->approved | Project owner, 2026-12-31 (translated from Korean): approval of the change of the registry, of the merge of the three pull requests and of the deletion of the five original documents; and the instruction to move the architecture first | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0076-architecture-placement/01.tasks/tsk-0001-placement-rules.md |

#### Execution Log

##### Work Performed

2026-12-31, before-state: `main` at `991dd3e`. The change is on the branch `docs/architecture-placement`. One revert commit of the merge undoes it.

2026-12-31, trial: a copy without the five documents passed the owner check in silence, and 32 finished Spec Packages lost their architecture number. The check now reports a lost table whatever architecture number the Requirement names, and an owner description that is not active, and a finished package follows the map of moved designs.

2026-12-31, rules: the Documentation Protocol states what goes where, in which order a design moves, and why the workspace decision form exists. The other policies and the guides follow it.

2026-12-31, forms: `governance:workspace-decision` is new. A workspace description needs its `WS-AD` number, and the number of both forms equals the file number. The common contract is `2.1.0` with the `WS-ADR-` prefix.

2026-12-31, retention: a Stage 02 document that leaves goes to the Git history and no longer to Stage 98.

2026-12-31, delivery authority: the project owner approved the merge after independent review and hosted CI.

##### Blockers and Decisions

No blocker is open.

2026-12-31, review: the first review asked for three corrections (a lost table that names `AD` owners, an owner description that is not active, and the Promotion rows of this package). They and the minor findings are corrected, and the second review approved. One function then moved to `docs_relations.py` because of the line limit for scripts; the reviewer approved that too.

2026-12-31, correction: hosted CI failed on `ee02fe0`, because the Registry required the number of a workspace architecture document and did not declare it as its identity. `7d1f186` declares it, and the reviewer approved it with three minor findings. The commit that completes this Task corrects the two sentences that they name. The third concerns the release script of a template repository, which stops in this repository before that step; it is left as it is.

2026-12-31, hosted CI passed for `7d1f186`, with both contract test groups.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | RED: the new tests on the checks of `991dd3e` | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.documents.test_current_architecture_owners` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0001 | WU1 | automated | GREEN: the same tests on this change: 8 pass | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.documents.test_current_architecture_owners` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0003 | AC-0001 | WU1 | automated | RED: the changed test on the contract of `991dd3e`, which takes any number | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.documents.test_a02b_contract` | 1 | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0004 | AC-0001 | WU1 | automated | GREEN: the same tests on this change | Python 3.14, Windows 11 | `python -m unittest tests.template_contract.documents.test_a02b_contract` | 0 | PASS | [Resolution Links](#resolution-links) | true | EVD-0003 |
| EVD-0005 | AC-0001 | WU1 | automated | Every governed document | Python 3.14, Windows 11 | `python scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0001 | WU1 | automated | The owners of every requirement | Python 3.14, Windows 11 | `python scripts/validation/docs_relations.py` | 0 | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0001 | WU1 | review | Independent review of the change in `7d1f186`: 0 blocking; EVD-0002 resolves EVD-0001, EVD-0004 resolves EVD-0003 | independent read-only code-reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0001 | WU1 | automated | Parallel contract test suite on PR #83 candidate `7d1f186` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part parallel` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52900653896 | true | none |
| EVD-0009 | AC-0001 | WU1 | automated | Serial contract test suite on PR #83 candidate `7d1f186` | GitHub-hosted Ubuntu, Python 3.14.11 | `python3 scripts/qa/contract-shards.py --jobs 4 --part serial` | 0 | PASS | https://github.com/buenhyden/vault-related-notes/actions/runs/52900653896 | true | none |

##### Resolution Links

- EVD-0002 resolves EVD-0001, and EVD-0004 resolves EVD-0003.
- Some contract tests cannot run on Windows. The affected test files gave the same failures on `991dd3e` and on this change, on the same computer. Hosted CI on Linux decides them.
- `EVD-0002` resolves `EVD-0001` and `EVD-0004` resolves `EVD-0003`: the independent review `EVD-0007` confirmed it.
- `EVD-0008` and `EVD-0009` record the hosted runs. The commit that completes this Task needs its own hosted run before the merge.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0002; EVD-0004; EVD-0005; EVD-0006; EVD-0007; EVD-0008; EVD-0009 | EVD-0002 resolves EVD-0001; EVD-0004 resolves EVD-0003 (independent review EVD-0007); accepted under the project owner's instruction (2026-12-31) | project owner | System Architect | none |

##### Remaining Conditions

No condition blocks completion. SPEC-0076-TSK-0002 writes the new documents.

#### Handoff

##### Promotion Receipt

This Task promotes nothing; SPEC-0076-TSK-0003 owns the promotion.

##### Next Owner

System Architect, for the merge and SPEC-0076-TSK-0002.
