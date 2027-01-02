---
title: "SDLC 게이트 및 비례 기록 기준"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "QA Inspector"
updated: "2027-01-02"
artifact_id: "POL-0007"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# SDLC 게이트 및 비례 기록 기준

## 1. 병목 없는 2-Track 비례 기록

모든 변경은 규모와 위험도에 비례하는 최소 기록으로 진행해 구현 병목을 방지합니다.

| 트랙 | 대상 | 필수 산출물 및 게이트 |
| --- | --- | --- |
| **Fast-Track (`Tier 0~1`)** | 소규모 버그 수정, 문서 최신화, 단일 모듈 리팩터링 | `request-brief`(`RB-YYYYMMDD-SEQ.md`) + `npm run verify:fast` + PR 설명 |
| **Full SDD Track (`Tier 2~3`)** | 신규 기능, 보안/API 계약 변경, 아키텍처·거버넌스 전환 | `docs/03.specs/{묶음}/` (`spec.md` → `design.md` → `plan.md` → 8필드 원자 `tasks.md`) + `npm run check` + `npm run test:contract` + 독립 `code-reviewer` (`VERDICT: PASS`) + `evaluator-gate.mjs` |

## 2. 통과 조건

- 로컬/CI 검증 중 하나라도 실패하거나 `NOT_RUN`이면 게이트를 통과할 수 없습니다([Postflight](../04.quality/0004-postflight.md)).
- 모든 원자적 `tasks.md`는 8대 필수 필드를 충족해야 하며 `Allowed Touch Paths`에 `**/*` 와일드카드를 사용할 수 없습니다.
