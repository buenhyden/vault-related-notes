---
title: "One Form and One Heading"
version: "0.3.0"
type: "sdlc/task"
status: "in-progress"
owner: "Docs Governance"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0050-TSK-0001"
parent_ids: ["SPEC-0050-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# One Form and One Heading

## 내용 계약

### 본문과 규칙

#### Scope

##### Objective and Parent

Implement AC-0001 to AC-0003 through the Plan's Work Units.

##### Inputs and Authority

###### Ownership

Docs Governance owns the work; the project owner accepts it.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Review risk | high | [Quality Standards](../../../00.workspace/04.quality/0005-quality-standards.md) |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0050 | draft->approved | Project owner, 2026-12-23: remove duplicated sections and headings from the template documents, tidy the content that follows from it and apply the changed templates to the documents that use them, including the structure in which English headings repeat Korean H2 headings, the mismatch between templates and documents, redundant slots, and Korean and English headings with the same meaning | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0050-one-form-and-one-heading/01.tasks/tsk-0001-merge-forms-and-headings.md |
| SPEC-0050-PLAN-0001 | draft->approved | Project owner, 2026-12-23: remove duplicated sections and headings from the template documents, tidy the content that follows from it and apply the changed templates to the documents that use them, including the structure in which English headings repeat Korean H2 headings, the mismatch between templates and documents, redundant slots, and Korean and English headings with the same meaning | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0050-one-form-and-one-heading/01.tasks/tsk-0001-merge-forms-and-headings.md |

#### Execution Log

##### Work Performed

2026-12-23, before-state: `main` after SPEC-0049. Work branch `docs/one-form-and-one-heading`. A revert commit restores that state; the issued Spec number stays used.

2026-12-23, WU1: `WORKSPACE-DOCUMENT-CORE` 2.0.0 requires only `본문과 규칙`, lists the payload headings with the same meaning as each optional heading, and holds no second form for a document kind. `docs_a02b.py` refuses a section that repeats the front matter or a payload heading. The wrapper no longer writes the owner and scope sentence, so the bootstrap no longer rewrites it. The Stage 02 prefix rule names `AD-` and `ADR-`, which every such document uses, instead of `PROD-AD-` and `PROD-ADR-`, and no longer holds a rule for a Stage 00 decision folder, which does not exist. The project owner confirmed on 2026-12-23 that the contract changes and that the templates and documents then follow it.

2026-12-23, WU2: 88 documents lost a section that only repeated their front matter. In 48 template definitions the authoring rule of that section moved unchanged into the payload. The ten second-form templates are removed; no document was written from the two product forms, and the Stage 00 documents already follow the Registry forms. The 61 Korean sections appended to the Stage 00 documents are removed. Seven of them stated a rule that the English body did not, and those rules moved there: approval boundaries, data handling, postflight, SDLC, SDLC gates, environment readiness and workspace maintenance. The root README, ADR-0029 and the QA and CI/CD guide keep one heading for each meaning.

2026-12-23, WU1: `test_environment_readiness` writes a file at the repository root and did not say so, so on the hosted run of the change before this one a parallel module saw the checkout change and failed. It now declares `MUTATES_LIVE_TREE`, and the runner runs it alone.

##### Blockers and Decisions

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0002 | WU2 | automated | The change on `ca70b3e`, 262 documents | Python 3.12 validation venv, Windows | `python3 scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0002 | AC-0002 | WU2 | automated | The change on `ca70b3e` | Python 3.12 validation venv, Windows | `python3 scripts/validation/docs_a02b.py` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0003 | AC-0001 | WU1 | automated | The new tests against the 1.2.0 contract and code | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.documents.test_a02b_contract` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0004 | AC-0001 | WU1 | automated | The change on `ca70b3e`, in a Linux clone | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.documents.test_common_document tests.template_contract.documents.test_a02b_contract` | 0 | PASS | [Work Performed](#work-performed) | true | EVD-0003 |
| EVD-0005 | AC-0003 | WU2 | review | The first version, on `f2dc9d0` | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0006 | AC-0001 | WU1 | review | The change on `ca70b3e` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0007 | AC-0002 | WU2 | review | The change on `ca70b3e` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0003 | WU2 | review | The change on `ca70b3e` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0005 |

##### Resolution Links

EVD-0005 found one blocking point: a stop condition of the postflight policy became narrower when it moved, because it then named required checks only. The condition covers every nonzero exit and `NOT_RUN` again. The review also found two cases in which the new check refused real content, which are corrected and tested.

EVD-0006 to EVD-0008 are one independent review of the whole change. It confirms that EVD-0004 resolves EVD-0003, because the same tests pass on the new contract, and that no rule became weaker. The hosted `contract-tests` job on the final revision runs the whole suite.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | none | Await the project owner's decision | none | Docs Governance | none |
| AC-0002 | undecided | pending | none | Await the project owner's decision | none | Docs Governance | none |
| AC-0003 | undecided | pending | none | Await the project owner's decision | none | Docs Governance | none |

##### Remaining Conditions

The project owner's acceptance. The TemplateDefinition 18.0.0 descriptor still lists the eight headings without marking the seven optional ones, as SPEC-0049 recorded. Two authoring comments went with the retired forms and no check ever enforced them: a decision names at least two alternatives, and a persistent document does not link to a file under `docs/03.specs/`.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
