---
title: "Architecture Hub"
version: "5.0.1"
type: "common/readme"
status: "active"
owner: "System Architect"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Architecture Hub

## 내용 계약

### 본문과 규칙

#### Responsibility

##### Purpose

Stage 02는 아직 구현하지 않은 설계와 그 결정만 소유합니다. 구현된 구조와 결정은 [현재 구조](../00.workspace/02.architecture/README.md)로 옮기고, 이 폴더에서 지웁니다. 구조적 경계와 그 결과를 평가하는 아키텍트, Spec 작성자, runtime maintainer, 리뷰어와 agent가 대상입니다.

###### Inputs and Outputs

현재 승인된 [Requirements](../01.requirements/README.md)를 근거로 삼습니다. 구조적인 선택이 필요할 때 여기에 설계를 쓰며, [Spec Package](../03.specs/README.md)를 통해 경계가 정해진 작업을 실행합니다.

##### Excluded Responsibilities

구현된 제품의 구조와 작업환경의 구조는 [Workspace Architecture](../00.workspace/02.architecture/README.md)가, 유지 절차는 [Workspace Maintenance](../00.workspace/06.maintenance/README.md)가 소유합니다.

아래 문서들은 이 구분을 정하기 전에 쓴 것이며 이미 구현되어 있습니다. [SPEC-0076](../03.specs/0076-architecture-placement/spec.md)이 내용을 옮기고 지웁니다.

#### Current Contents

##### Paths

현재 하위 컬렉션은 아래 Documents 표가 나열합니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [01.descriptions](./01.descriptions/) | 삭제를 기다리는 옛 제품 아키텍처 설명서 (`AD-0001`); 현재 문서는 [WS-AD-0003](../00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md) |
| [02.decisions](./02.decisions/) | 삭제를 기다리는 옛 결정 문서; 현재 문서는 [WS-ADR-0001](../00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md) |
| [AGENTS.md](./AGENTS.md) | AI 에이전트용 폴더 라우트 |
| [CLAUDE.md](./CLAUDE.md) | Claude가 같은 폴더의 `AGENTS.md`를 읽게 하는 import |

##### Owners

`02.decisions/`와 `01.descriptions/`의 소유 역할은 [System Architect](../../.agents/roles/system-architect.md)입니다.

###### Classification

`01.descriptions/`는 설계의 구조 설명을, `02.decisions/`는 설계의 결정을 소유합니다. `AGENTS.md`는 이 폴더에서 작업하는 agent에게 소유 role, 절차, 양식과 검증을 안내합니다.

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

- [문서 작성 절차](../00.workspace/03.process/0002-documentation-protocol.md)
- [문서 양식 안내](../99.templates/README.md)

##### Checks

###### Create and Review

`AD-####` 또는 `ADR-####`와 짝을 이루는 `####-slug.md`를 사용하고, 양식은 [Stage 99 Registry](../99.templates/registry.json)의 `sdlc:architecture-description`과 `sdlc:architecture-decision` profile로 결정합니다. 하나의 architectural concern에는 하나의 current decision만 유지합니다. 작성 후 `python3 scripts/validation/documents.py contracts --mode paths --path <file>`로 문서 계약을, `python3 scripts/validation/documents.py lifecycle`로 생애주기를 확인하고, 전체 검증은 `bash scripts/ws.sh validate`로 실행합니다.

###### Transition and Exit

설계를 구현한 Spec Package를 완료하기 전에, 아직 유효한 내용을 [문서 작성 절차](../00.workspace/03.process/0002-documentation-protocol.md) 2절의 표에 따라 옮기고 설계를 지웁니다. 철회한 설계도 지웁니다. 지운 문서는 Git 이력에 남습니다.
