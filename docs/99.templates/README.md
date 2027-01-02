---
title: "Templates and Document Contracts"
version: "2.0.0"
type: "common/readme"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
scope: {"subject": "Vault Related Notes", "layer": "templates"}
---
# Templates and Document Contracts (`docs/99.templates/`)

이 디렉터리는 문서 스키마(`01.contracts/`), 활성 템플릿(`02.templates/`), 그리고 문서 ID 발행 레지스트리(`registry.json`)를 보유합니다. Phase 2B에서 폐지된 최상위 `02.architecture` 템플릿과 플러그인에 불필요한 Stage 05 템플릿(`incident`, `policy`, `postmortem`, `runbook`)은 제거되었고, `03.specs/task.template.md`(8필드 원자 Task)와 `03.specs/design.template.md`가 추가되었습니다.

## Contents

- [02.templates/README.md](./02.templates/README.md) — 활성 Stage별 문서 템플릿 목록
- `01.contracts/` — 문서 프론트매터·프로파일·소유권 JSON 스키마
- `registry.json` — 문서 ID(`REQ`, `AUD`, `GDE` 등) 발행 이력 및 계약 정의

## Verification

- 템플릿 및 문서 계약 검증: `npm run validate:workspace`
