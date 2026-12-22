---
title: "{{TITLE}}"
version: "0.1.0"
type: "reference/research"
status: "draft"
owner: "{{OWNER}}"
updated: "{{UPDATED}}"
layer: "references"
artifact_id: "{{ARTIFACT_ID}}"
scope: {"subject": "{{SCOPE_SUBJECT}}", "layer": "reference"}
---
# {{TITLE}}

## 문서 개요

### 책임과 적용 범위

<!-- 작성 규칙: Owns one study's evidence; decisions stay with the role that owns them. 다른 문서의 승인·인수 책임을 복제하지 않습니다. -->

## 내용 계약

### 본문과 규칙

<!-- 작성 규칙: 조사 질문과 범위; 1차 출처·확인 시점; 사실·추론·한계; 채택·제외와 적용 설계의 의미를 아래 역할 payload에서만 작성합니다. 적용되지 않는 payload는 조건과 이유에 따라 제외합니다. -->

#### Question and Scope

<!-- 작성 규칙: The decision or knowledge gap this Research addresses and its boundary. -->

##### Question

<!-- 작성 규칙: The specific questions a later decision needs answered, including any question that remains open. If nothing applies, state why and what would change that; never write a bare N/A. -->

- {{QUESTION}}

##### Scope

<!-- 작성 규칙: How sources were selected, inspected and compared, the search boundary and the checks used to verify claims. If nothing applies, state why and what would change that; never write a bare N/A. -->

{{METHOD}}

#### Sources

<!-- 작성 규칙: The primary sources and the editions read. -->

| Source ID | Source | Version | Checked At | Finding | Application | Limits |
| --- | --- | --- | --- | --- | --- | --- |
| {{SOURCE_ID}} | {{SOURCE}} | {{SOURCE_VERSION}} | {{CHECKED_AT}} | {{FINDING}} | {{RECOMMENDATION}} | {{LIMITATION}} |

##### Primary Sources

<!-- 작성 규칙: Each primary source, its evidence grade and why it directly supports a finding. If nothing applies, state why and what would change that; never write a bare N/A. -->

- {{SOURCE}}

##### Versions and Dates

<!-- 작성 규칙: The version or revision and the date each source was checked. If nothing applies, state why and what would change that; never write a bare N/A. -->

{{SOURCE_VERSION}}

#### Analysis

<!-- 작성 규칙: The source-supported answers and the alternatives considered. -->

##### Findings

<!-- 작성 규칙: The source-supported answers to the questions, separating directly observed facts from inference, with each claim mapped to its source and observed verification state. If nothing applies, state why and what would change that; never write a bare N/A. -->

- {{FINDING}}

##### Alternatives

<!-- 작성 규칙: The alternatives considered and why the findings favour one over another. If nothing applies, state why and what would change that; never write a bare N/A. -->

- {{ALTERNATIVE}}

#### Application and Limits

<!-- 작성 규칙: What the findings mean for a decision and what they leave open. -->

##### Design Implications

<!-- 작성 규칙: Actions supported by the findings, their intended decision owner, the verification needed before adoption, and links to the package index, informed authorities and follow-up Audits. If nothing applies, state why and what would change that; never write a bare N/A. -->

- {{RECOMMENDATION}}

##### Unverified Conditions

<!-- 작성 규칙: Missing sources, sampling and method limits, stale evidence, and the effect each has on the findings. If nothing applies, state why and what would change that; never write a bare N/A. -->

- {{LIMITATION}}
