---
title: "Workspace Architecture"
version: "2.0.1"
type: "common/readme"
status: "active"
owner: "System Architect"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Workspace Architecture

## 내용 계약

### 본문과 규칙

#### Responsibility

##### Purpose

현재 `Vault Related Notes` 파생 워크스페이스(`workspace_mode: "derived"`)의 거버넌스·검증·에이전트·메모리 제어 평면(`WS-AD-0001`)과 플러그인 개발·QA·CI/CD·BRAT 릴리스 워크스페이스 바인딩(`WS-AD-0002`), 플러그인의 구조(`WS-AD-0003`)와 Wiki만 쓰는 검색의 결정(`WS-ADR-0001`)을 설명합니다. 구현된 제품의 구조와 결정도 이곳이 소유하며, 작업환경의 설명과는 다른 파일에 적습니다.
아직 구현하지 않은 설계는 [설계 허브](../../02.architecture/README.md)에 둡니다.

###### Audience

제품과 작업환경의 현재 구조를 찾는 유지 관리자, 아키텍트, QA와 에이전트.

###### Inputs and Outputs

코드와 설정에 있는 구조만 적습니다. 실제 실행
결과와 인수는 해당 Task에 남기며 이 색인이 대신 기록하지 않습니다.

##### Excluded Responsibilities

공통 용어 정의, 정책 본문, 요구사항의 글과 실행 일지는 각 정본이 소유합니다.

#### Current Contents

##### Paths

현재 실제 설명 문서 컬렉션은 아래와 같습니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [01.descriptions](./01.descriptions/) | 현재 구조와 소유 관계 설명 |
| [02.decisions](./02.decisions/) | 구현된 결정과 거절한 선택 |
| [03.diagrams](./03.diagrams/) | `docs/00.workspace/` 문서의 다이어그램 SVG |

###### Diagrams

원본 Mermaid는 그림을 보여 주는 문서의 `DIAGRAM:START` 주석에 있고, 규칙은
[문서 작성 절차](../03.process/0002-documentation-protocol.md)의 R82가 소유합니다.

| id | 보여 주는 것 | 문서와 절 |
| --- | --- | --- |
| `plugin-runtime-lifecycle` | 플러그인 시작부터 관련 노트 표시, 종료까지의 순서 | `WS-AD-0003`, Runtime |
| `plugin-data-pipeline` | 열린 노트와 검색어가 화면과 링크가 되기까지의 흐름 | `WS-AD-0003`, Runtime |
| `plugin-delivery-pipeline` | 소스 편집부터 BRAT 설치까지의 배포 흐름 | `WS-AD-0002`, Runtime |

##### Owners

System Architect가 현재 구조 설명을 소유합니다. 유지 절차는
[Workspace Maintenance](../06.maintenance/README.md)가 소유합니다.

#### Usage

##### Entry Points

###### Upstream and Downstream

- [Workspace Governance](../README.md)
- [구현하지 않은 설계](../../02.architecture/README.md)
- [Workspace Maintenance](../06.maintenance/README.md)

###### Policy and Templates

무엇을 어디로 옮기는지는 [문서 작성 절차](../03.process/0002-documentation-protocol.md)
2절이, 문서 양식은 [문서 양식 허브](../../99.templates/README.md)가 정합니다.

##### Checks

###### Create and Review

설명은 `governance:workspace-architecture`(`WS-AD-####`), 결정은
`governance:workspace-decision`(`WS-ADR-####`) 양식으로 쓰고, 번호는 파일 번호와
같게 합니다. 결정은 `02.decisions/`에 둡니다.
제품의 기준선 설명은 `###### Adoption Boundaries` 아래에 요구사항 번호, 소유 문서와
맡은 구성 요소의 세 칸 표를 둡니다. 요구사항의 소유 검사가 이 표를 읽습니다.
정책 정의를 복제하지 않고 해당 소유자를 연결합니다.

###### Transition and Exit

구성원이 바뀌면 이 Documents 표와 실제 경로 소비자를 함께 갱신합니다. 현재
구조 설명을 실행 성공이나 승인 근거로 사용하지 않습니다.
