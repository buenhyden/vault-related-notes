---
title: "Document Form Deduplication"
version: "1.0.0"
type: "sdlc/task"
status: "completed"
owner: "Docs Governance"
updated: "2026-12-23"
layer: "specs"
artifact_id: "SPEC-0049-TSK-0001"
parent_ids: ["SPEC-0049-PLAN-0001"]
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Document Form Deduplication

## 문서 개요

### 책임과 적용 범위

It is the single execution record for WU1 and WU2 of the [Plan](../plan.md).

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
| Final candidate | `0cf0e5cdbfd2dd247629b68a78d91400be5118af` | The commit that this acceptance covers |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0049 | draft->approved | Project owner, 2026-12-22: remove duplicated sections and headings from the template documents, tidy the content that follows from it, and apply the changed templates to the documents that use them | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0049-document-form-deduplication/01.tasks/tsk-0001-optional-outer-sections.md |
| SPEC-0049-PLAN-0001 | draft->approved | Project owner, 2026-12-22: remove duplicated sections and headings from the template documents, tidy the content that follows from it, and apply the changed templates to the documents that use them | docs/00.workspace/04.quality/0001-approval-boundaries.md | docs/03.specs/0049-document-form-deduplication/01.tasks/tsk-0001-optional-outer-sections.md |

#### Execution Log

##### Work Performed

2026-12-22, before-state: `main` with SPEC-0048. The common outer required four H2 and eight H3 headings in every document. In 147 documents and template definitions the six optional H3 headings held only a link to the same document's payload or an authoring comment. In ten template definitions (eight `ws-*` forms and the two product architecture forms) those comments were specific to the form. A revert commit restores that state; the issued Spec number stays used.

2026-12-22, WU1: `WORKSPACE-DOCUMENT-CORE` 1.2.0 lists six optional H3 headings. One function compares the outer for both validators. The wrapper no longer generates link-only sections, so the code that built them is removed. Before the documents changed, all of them passed the new contract, which shows that 1.2.0 accepts 1.1.1 documents. After the review noted that nothing refused a new pointer-only section, `docs_a02b.py` got that check. It skips the archive and the Spec packages whose Tasks are all completed.

2026-12-22, WU2: the 147 files lost those sections and the documents among them moved `version` and `updated`. The root README, ADR-0029 and the QA and CI/CD guide keep their optional sections, because these hold their own text. The 60 form-specific comments of the ten template definitions moved unchanged into one authoring comment under `책임과 적용 범위`, after the first review found them removed. That keeps the `ws-*` guidance against links to files in `03.specs`, which no validator enforces.

##### Blockers and Decisions

2026-12-23, acceptance: the project owner instructed (translated from Korean) to approve SPEC-0048 and SPEC-0049. That accepts every criterion of this Task.

No blocker is open.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0003 | WU2 | review | The first staged change on `a656e50` | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0002 | AC-0002 | WU2 | review | The staged change on `cc029d9` with the first version of the pointer-section check | independent read-only reviewer | review | n/a | FAIL | [Resolution Links](#resolution-links) | true | none |
| EVD-0003 | AC-0001 | WU1 | automated | The staged change on `cc029d9`, in a Linux clone | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.documents.test_common_document tests.template_contract.documents.test_common_document_bindings` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0004 | AC-0002 | WU2 | automated | The staged change on `cc029d9`, 259 documents | Python 3.12 validation venv, Windows | `python3 scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0005 | AC-0002 | WU2 | automated | The staged change on `cc029d9` after the review of the check | Python 3.12 validation venv, Windows | `python3 scripts/validation/docs_a02b.py` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0006 | AC-0002 | WU2 | automated | The staged change on `cc029d9` after the review of the check, 12 tests | Python 3.12, WSL Ubuntu | `python3 -m unittest tests.template_contract.documents.test_a02b_contract` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0007 | AC-0001 | WU1 | review | The staged change on `cc029d9` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0008 | AC-0002 | WU2 | review | The staged change on `cc029d9` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0002 |
| EVD-0009 | AC-0003 | WU2 | review | The staged change on `cc029d9` | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | EVD-0001 |
| EVD-0010 | AC-0002 | WU2 | review | The resolution claims of this record for AC-0002 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |
| EVD-0011 | AC-0003 | WU2 | review | The resolution claims of this record for AC-0003 | independent read-only reviewer | review | n/a | PASS | [Resolution Links](#resolution-links) | true | none |

##### Resolution Links

EVD-0001 found two blocking points: a stale edition in the adoption table, and 60 form-specific authoring comments removed from ten template definitions. The table is regenerated from the ledger and the comments moved to a kept section.

EVD-0002 found one blocking point: the first pattern of the pointer-section check refused some sections that hold real text and passed some that hold only links. The pattern now knows only the labels that the wrapper generated, and the reported cases are tests.

EVD-0007 to EVD-0009 are one reviewer's approval, given in steps on the staged change. The reviewer compared all 60 moved comments with their source, found every line of SPEC-0048 kept in the files both changes touch, and found no pointer-only section in the current documents. The hosted `contract-tests` job on the final revision runs the whole suite.

EVD-0010 and EVD-0011 are a separate independent review of this record. It confirms that EVD-0008 resolves EVD-0002 and EVD-0009 resolves EVD-0001, because the later review approved the change after the recorded corrections. The reviewer did not repeat the earlier reviews.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | accept | accepted | EVD-0003; EVD-0007 | The outer tests pass (independent review EVD-0007); accepted by the project owner's instruction (2026-12-23) | project owner | Docs Governance | none |
| AC-0002 | accept | accepted | EVD-0004; EVD-0005; EVD-0006; EVD-0008; EVD-0010 | EVD-0008 resolves EVD-0002 (independent review EVD-0010); accepted by the project owner's instruction (2026-12-23) | project owner | Docs Governance | none |
| AC-0003 | accept | accepted | EVD-0009; EVD-0011 | EVD-0009 resolves EVD-0001 (independent review EVD-0011); accepted by the project owner's instruction (2026-12-23) | project owner | Docs Governance | none |

##### Remaining Conditions

One known limit stays: the TemplateDefinition 18.0.0 descriptor lists the eight headings without marking the six optional ones. It names WORKSPACE-DOCUMENT-CORE 1.2.0, which holds that list, and in this repository only the projection script and its test read it, so no new descriptor edition was adopted.

#### Handoff

##### Promotion Receipt

This Task promotes nothing.

| Promotion ID | Durable contract | Promoted to | Where | Target Commit | Consumer Updated | Verification Result | Accepted By | Residual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | none | none | none | none | not-needed | NOT_APPLICABLE | none | none |

##### Next Owner

None for this package. The package stays in Stage 03 until the project owner authorizes its removal.
