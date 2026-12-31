---
title: "Workspace Architecture Decisions"
version: "1.0.0"
type: "common/readme"
status: "active"
owner: "System Architect"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Workspace Architecture Decisions

## 내용 계약

### 본문과 규칙

#### Responsibility

##### Purpose

현재 코드에 구현된 결정 가운데 신뢰 경계나 쉽게 되돌릴 수 없는 선택을 지키는 것을 담습니다. 거절한 선택과 다시 살펴볼 조건도 함께 적습니다.

###### Audience

플러그인의 경계를 바꾸려는 유지 관리자, 검토자와 에이전트.

###### Inputs and Outputs

구현과 사용자의 결정을 읽고, 앞으로의 변경이 지켜야 할 선택과 이유를 남깁니다.

##### Excluded Responsibilities

아직 구현하지 않은 설계, 구조의 설명과 실행 기록은 각 정본을 따릅니다.

#### Current Contents

##### Paths

실제 결정 문서는 다음과 같습니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [0001-wiki-only-search.md](./0001-wiki-only-search.md) | 관련 노트와 검색을 Wiki에서만 얻는 결정 (`WS-ADR-0001`) |

##### Owners

System Architect가 이 컬렉션의 결정을 소유합니다.

#### Usage

##### Entry Points

###### Upstream and Downstream

- [Workspace Architecture](../README.md)
- [구현하지 않은 설계](../../../02.architecture/README.md)

###### Policy and Templates

문서 양식은 [문서 양식 허브](../../../99.templates/README.md)에서 찾습니다.

##### Checks

###### Create and Review

workspace decision 양식을 사용하고 `WS-ADR-####`를 파일 번호와 같게 씁니다. 결정 문서에는
다이어그램을 넣지 않고, 그 구조를 적은 설명 문서에 둡니다.

###### Transition and Exit

문서를 이동하면 이 색인과 링크 소비자를 함께 갱신하고 기존 실행 근거는 보존합니다.
