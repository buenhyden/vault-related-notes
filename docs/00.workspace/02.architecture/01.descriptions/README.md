---
title: "Workspace Architecture Descriptions"
version: "1.1.1"
type: "common/readme"
status: "active"
owner: "System Architect"
updated: "2026-12-30"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Workspace Architecture Descriptions

## 내용 계약

### 본문과 규칙

#### Responsibility

##### Purpose

현재 `Vault Related Notes` 파생 워크스페이스의 제어 평면과 플러그인 개발·검증·배포 도구 체인의 구조·흐름·상태 소유자를 설명하는 binding view를 담습니다.
템플릿 유지보수 모드 전용 흐름과 파생 모드 바인딩의 경계를 구분해 표시합니다.

###### Audience

작업환경 모델과 현재 정책·도구의 연결을 확인하는 사람과 에이전트.

###### Inputs and Outputs

현재 소유 문서와 실제 소비자를 참조하며, 실행 관측은 해당 Task로 연결합니다.

##### Excluded Responsibilities

제품의 배포 인터페이스, 공통 용어 정의와 운영 규칙은 각 정본을 따릅니다.

#### Current Contents

##### Paths

실제 설명 문서는 다음과 같습니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [0001-workspace-control-plane.md](./0001-workspace-control-plane.md) | 거버넌스·검증·프로바이더·공유 상태 제어 평면 (`WS-AD-0001`) |
| [0002-plugin-dev-and-delivery-workspace.md](./0002-plugin-dev-and-delivery-workspace.md) | Vault Related Notes 플러그인 개발·QA·CI/CD·BRAT 릴리스 워크스페이스 바인딩과 배포 흐름 다이어그램 (`WS-AD-0002`) |
| [assets](./assets/) | 다이어그램 SVG; 원본 Mermaid는 삽입한 문서의 `DIAGRAM:START` 주석에 있음 |

##### Owners

System Architect가 이 컬렉션의 설명을 소유합니다.

#### Usage

##### Entry Points

###### Upstream and Downstream

- [Workspace Architecture](../README.md)
- [Product Architecture](../../../02.architecture/README.md)

###### Policy and Templates

문서 양식은 [문서 양식 허브](../../../99.templates/README.md)에서,
제품의 구조와 소유권 결정은 [제품 아키텍처 허브](../../../02.architecture/README.md)에서
찾습니다. 제품 문서를 이 workspace의 runtime 정책으로 사용하지 않습니다.

##### Checks

###### Create and Review

경로 기반 workspace architecture profile을 사용하며 제품 Requirement
Disposition 표나 별도 AD 번호를 만들지 않습니다.

###### Transition and Exit

문서를 이동하면 이 색인과 링크 소비자를 함께 갱신하고 기존 실행 근거는 보존합니다.
