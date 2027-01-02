---
title: "문서 생명주기 및 상태 전이 정책"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
artifact_id: "POL-0009"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 문서 생명주기 및 상태 전이 정책

## 1. 표준 상태 집합 및 전이

- **규범·가이드 문서**: `draft` (`0.x.y`) → `in-review` → `active` (`1.0.0+`) → `deprecated` / `superseded` / `retired`
- **감사·참고 패키지 (`Stage 90`)**: `draft` (`0.1.0`) → `in-review` (`0.2.0`) → `published` (`1.0.0+`) → `archived` / `superseded`
- **아카이브 (`Stage 98`)**: `superseded`, `retired`, `resolved`, `archived` 상태로 동결 보관하며 최소 4필드(`title`, `status` 포함)와 시크릿 스캔만 유지합니다.

## 2. 검증

- 모든 활성 문서의 프론트매터 필수 키(`title`, `version`, `status`, `owner`, `updated`)와 허용 상태값은 `npm run validate:workspace`가 검사합니다.
