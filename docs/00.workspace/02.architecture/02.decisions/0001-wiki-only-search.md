---
title: "읽기 전용 Wiki API v1 단일 검색 소스 채택"
version: "2.0.0"
type: "workspace/decision"
status: "active"
owner: "Security Engineer"
updated: "2027-01-02"
artifact_id: "WS-ADR-0001"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 읽기 전용 Wiki API v1 단일 검색 소스 채택 (`WS-ADR-0001`)

## 배경 및 결정

`Vault Related Notes`는 로컬 임베딩 인덱스나 쓰기 권한 API를 플러그인 내부에 두지 않고, **읽기 전용 Wiki HTTPS API v1(`/v1/related`, `/v1/search`)**만을 단일 관련 노트·의미 검색 소스로 사용합니다.

## 핵심 계약 및 보안 제약

1. **전송 최소화(Zero Note-Body Transmission)**: 플러그인은 노트 경로·검색어·제외 규칙만 전송하며 볼트 노트 본문 텍스트를 외부로 전송하지 않습니다.
2. **자격증명 격리**: Wiki HTTPS URL과 읽기 전용 Bearer 토큰은 Obsidian `SecretStorage`에만 보관하며 `data.json`에는 절대 기록하지 않습니다. 구 쓰기/읽기 레거시 키는 `onload()` 시 즉시 삭제합니다.
3. **계약 검증 및 마스킹**: 모든 응답은 `Wiki-Contract: 1.x` 헤더를 검증하고, 실패 시 URL·호스트·토큰·원시 서버 본문을 사용자 오류 메시지에 노출하지 않습니다.
4. **개인 브리핑 강제 제외**: 사용자 제외 설정이 비어 있더라도 `**/R-Personal-Briefing`을 항상 최우선 제외 규칙으로 강제합니다.

## 결과 및 검증

- `tests/application/wiki.unit.test.mjs`(100% 라인 커버리지)와 `tests/application/plugin-contract.test.mjs`(샘플 볼트 비파괴·본문 비전송·50종 적대적 오류 마스킹)가 이 결정을 자동 검증합니다.
