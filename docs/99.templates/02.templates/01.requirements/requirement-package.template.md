---
title: "{{TITLE}}"
version: "0.1.0"
type: "sdlc/requirement"
status: "draft"
owner: "{{OWNER}}"
updated: "{{UPDATED}}"
layer: "requirements"
artifact_id: "{{ARTIFACT_ID}}"
scope: {"subject": "{{SCOPE_SUBJECT}}", "layer": "product"}
---
# {{TITLE}}

## 내용 계약

### 본문과 규칙

<!-- 작성 규칙: Owns the stable requirement IDs, their conditions and acceptance, and the trace to design and verification. 다른 문서의 승인·인수 책임을 복제하지 않습니다. -->

<!-- 작성 규칙: 문제와 실제 소비자; 기능·품질 요구; 제약과 인터페이스 참조; 관찰 가능한 수용 조건의 의미를 아래 역할 payload에서만 작성합니다. 적용되지 않는 payload는 조건과 이유에 따라 제외합니다. -->

#### Overview

<!-- 작성 규칙: The purpose of the requirement and its stakeholders. Do not take over implementation detail or Task status. -->

##### Problem and Outcome

<!-- 작성 규칙: The problem to solve and the measurable expected outcome, with facts kept apart from assumptions. If nothing applies, state why and what would change that; never write a bare N/A. -->

##### Stakeholders

<!-- 작성 규칙: Who writes, reviews and accepts these requirements. If nothing applies, state why and what would change that; never write a bare N/A. -->

#### Scope

<!-- 작성 규칙: Where the requirements apply. -->

##### In Scope

<!-- 작성 규칙: The users, situations and coverage these requirements apply to. If nothing applies, state why and what would change that; never write a bare N/A. -->

##### Constraints and Exclusions

<!-- 작성 규칙: Constraints, assumptions and non-goals. If nothing applies, state why and what would change that; never write a bare N/A. -->

<!-- 작성 규칙: For a statement that needs interpretation, record the question, the owner who decides and the decision or its pending state; a Spec does not start on that requirement until the owner decides. -->

#### Requirements

<!-- 작성 규칙: The functional and quality requirements currently in effect, with their acceptance conditions. -->

##### Functional Requirements

<!-- 작성 규칙: Each requirement by stable ID with its statement, rationale, acceptance and priority (must, should or could); then the observable pass and fail conditions per requirement ID, independent of the implementation, and how acceptance is judged, the evidence required and who judges it. If nothing applies, state why and what would change that; never write a bare N/A. -->

| Requirement ID | Statement | Rationale | Acceptance | Priority |
| --- | --- | --- | --- | --- |
| REQ-####-FR-#### | {{OBSERVABLE_PRODUCT_BEHAVIOR}} | {{PROBLEM_EVIDENCE}} | AC-001 | must |

| ID | Given | When | Then | Requirement |
| --- | --- | --- | --- | --- |
| AC-001 | {{PRECONDITION}} | {{ACTION}} | {{OBSERVABLE_RESULT}} | REQ-####-FR-#### |

###### Interface References

<!-- 작성 규칙: 인터페이스가 필요한 FR/NFR에만 행을 추가합니다. interface_refs는 인터페이스 표면의 참조이며 새 IF 요구를 발급하지 않습니다. Legacy reference는 기존 같은 Requirement 묶음의 IF 참조 또는 None입니다. -->

| Requirement ID | interface_refs | Interface contract | Legacy reference |
| --- | --- | --- | --- |
| REQ-####-FR-#### | {{INTERFACE_REF}} | {{INTERFACE_REQUIREMENT}} | None |

##### Quality Requirements

<!-- 작성 규칙: Quality characteristics, the measurement environment and the target or the value still to be decided. Name the quality attribute and usage scenario, the metric, unit and approved target, or record that the baseline is not measured. A static check never establishes a live target. If nothing applies, state why and what would change that; never write a bare N/A. -->

<!-- Conditional table: only when a quality requirement applies. -->

| Requirement ID | Attribute | Measure | Unit | Environment | Criterion |
| --- | --- | --- | --- | --- | --- |
| REQ-####-NFR-#### | {{QUALITY_CONSTRAINT}} | {{INSTRUMENT_OR_REVIEW}} | {{UNIT}} | {{MEASUREMENT_ENVIRONMENT}} | {{APPROVED_TARGET}} |

#### Traceability

<!-- 작성 규칙: The grounds that lead to design and verification; never copy execution state. -->

##### Sources

<!-- 작성 규칙: The user's original statement and the normative sources, with their effect. If nothing applies, state why and what would change that; never write a bare N/A. -->

##### Verification Links

<!-- 작성 규칙: One row per Adoption Boundaries row of the current description (or Requirement Disposition row of a Stage 02 description that still has it): the derived architecture owners and the implementation evidence, such as Task receipts. Do not write live Spec consumers here; `python3 scripts/docs/derive-requirement-owners.py` derives the owners column, and `python3 scripts/validation/docs_relations.py --consumers` derives each requirement's live Spec consumers. If nothing applies, state why and what would change that; never write a bare N/A. -->
