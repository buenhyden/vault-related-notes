---
title: "Architecture Hub"
version: "4.0.17"
type: "common/readme"
status: "active"
owner: "System Architect"
updated: "2026-12-30"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Architecture Hub

## 내용 계약

### 본문과 규칙

#### Responsibility

##### Purpose

Stage 02는 배포되는 Vault Related Notes의 제공 기능·공개 인터페이스·구조와 지속적인 제품 결정을 소유합니다. 구조적 경계와 그 결과를 평가하는 아키텍트, Spec 작성자, runtime maintainer, 리뷰어와 agent가 대상입니다.

###### Inputs and Outputs

현재 승인된 [Requirements](../01.requirements/README.md)를 근거로 삼습니다. 구조적이거나 지속적인 선택일 때 Stage 02를 변경하며, [Spec Package](../03.specs/README.md)를 통해 경계가 정해진 작업을 실행합니다.

##### Excluded Responsibilities

현재 작업환경의 설치·운영 binding은 [Workspace Architecture](../00.workspace/02.architecture/README.md)가, 유지 절차는 [Workspace Maintenance](../00.workspace/06.maintenance/README.md)가 소유합니다. 같은 하네스가 제품과 작업 도구로 사용돼도 각 설명은 자기 대상을 유지합니다.

superseded된 ADR 본문은 active decision log에 남지 않으며, 그 이동은 Usage의 Checks에 있는 Transition and Exit가 기록합니다.

#### Current Contents

##### Paths

현재 하위 컬렉션은 아래 Documents 표가 나열합니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [01.descriptions](./01.descriptions/) | 현재 제품 아키텍처 설명서 (`AD-0001`: Vault Related Notes v0.9.2)와 플러그인 수명주기·데이터 처리 흐름 다이어그램(`assets/`) |
| [02.decisions](./02.decisions/) | 02.decisions |
| [AGENTS.md](./AGENTS.md) | AI 에이전트용 폴더 라우트 |
| [CLAUDE.md](./CLAUDE.md) | Claude가 같은 폴더의 `AGENTS.md`를 읽게 하는 import |

##### Owners

`02.decisions/`와 `01.descriptions/`의 소유 역할은 [System Architect](../../.agents/roles/system-architect.md)입니다.

###### Classification

`01.descriptions/`는 현재 제품 아키텍처 설명서(`AD-0001`)와 requirement disposition을 소유하고, `02.decisions/`는 지속적인 아키텍처 결정(`ADR-0029`, `ADR-0030`, `ADR-0031`, `ADR-0032`)을 소유합니다. `AGENTS.md`는 이 폴더에서 작업하는 agent에게 소유 role, 절차, 양식과 검증을 안내합니다.

#### Usage

##### Entry Points

###### Upstream and Downstream

- [Requirements](../01.requirements/README.md)
- [Spec Packages](../03.specs/README.md)
- [Operations](../05.operations/README.md)
- [Workspace Architecture](../00.workspace/02.architecture/README.md)
- [Archive catalog](../98.archive/README.md)

###### Policy and Templates

개별 구조 설명과 결정은 위 Documents 표의 해당 컬렉션에서 찾습니다. 작성 절차와 양식은 다음 정본을 따릅니다.

공용 메모리 같은 현재 결정과 대체된 결정의 관계는 위 Documents 표의 결정 컬렉션에서 찾고, Architecture Description의 Requirement Disposition이 현재 요구사항별 owner를 연결합니다.

- [문서 작성 절차](../00.workspace/03.process/0002-documentation-protocol.md)
- [문서 양식 안내](../99.templates/README.md)

##### Checks

###### Create and Review

`AD-####` 또는 `ADR-####`와 짝을 이루는 `####-slug.md`를 사용하고, 양식은 [Stage 99 Registry](../99.templates/registry.json)의 `sdlc:architecture-description`과 `sdlc:architecture-decision` profile로 결정합니다. 하나의 architectural concern에는 하나의 current decision만 유지합니다. 작성 후 `python3 scripts/validation/documents.py contracts --mode paths --path <file>`로 문서 계약을, `python3 scripts/validation/documents.py lifecycle`로 생애주기를 확인하고, 전체 검증은 `bash scripts/ws.sh validate`로 실행합니다.

###### Transition and Exit

superseded된 ADR 본문은 `superseded_by`로 후속 decision을 가리키고 [Stage 98](../98.archive/README.md)의 `01.superseded/` 디렉터리로 이동하므로 active decision log에 남지 않습니다.
