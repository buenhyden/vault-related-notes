---
title: "Active Document Templates"
version: "2.0.0"
type: "common/readme"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
scope: {"subject": "Vault Related Notes", "layer": "templates"}
---
# Active Document Templates (`docs/99.templates/02.templates/`)

모든 활성 템플릿은 중복 역할 섹션을 금지하며, 사람 대상 문서는 한글 기본(외국어 기술 용어 허용), AI Agent 대상 문서는 순수 영어를 기본으로 합니다.

## Template Tree

- `00.workspace/` — 워크스페이스 아키텍처·결정·용어집·유지보수 템플릿
- `01.requirements/` — 요구사항 패키지 템플릿 (`requirement-package.template.md`)
- `03.specs/` — SDD 표준 패키지: `spec.template.md`, `design.template.md`(폐지된 최상위 `docs/02.architecture/` 대체), `plan.template.md`, `task.template.md`(8필드 원자 `tasks.md` 강제), `02.contracts/data-model.template.md`
- `05.operations/` — 데스크톱 플러그인 운영 가이드 템플릿 (`guide.template.md`)
- `90.references/` — 감사(`audit-pack`, `audit`), 데이터(`data-pack`, `data`), 조사(`research-pack`, `research`) 템플릿
- `91.agent-governance/`, `92.runtime/`, `93.common/`, `94.evaluations/`, `98.archive/` — AI 표면, 공통 README/규칙, 평가 레코드, 동결 아카이브 템플릿

## Related Documents

- [Templates Hub](../README.md)
- [문서화 프로토콜](../../00.workspace/03.process/0002-documentation-protocol.md)
