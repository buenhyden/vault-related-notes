---
title: "작업 완료 검증 및 인계 기준 (Postflight)"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "QA Inspector"
updated: "2027-01-02"
artifact_id: "POL-0014"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 작업 완료 검증 및 인계 기준 (`Postflight`)

## 1. 완료 차단 조건

아래 중 하나라도 충족되지 않으면 작업을 완료로 보고할 수 없습니다.

1. `npm run verify:fast -- --strict-clean` 통과(종료 코드 `0`, `.workspace-tmp/` 잔존 0건, 금지 레거시 0건).
2. `npm run test:contract` 및 `npm run check`(린트, 타입체크, 커버리지 바닥값, `secret:scan`, `validate:workspace`) 통과.
3. 문서 변경 시 `npm run docs:upkeep` 통과(차단 결함 0건).
4. 고위험 또는 Phase 전환 변경 시 작성 세션과 독립된 `code-reviewer`(`reasoning` 계층) 및 `evaluator-gate.mjs`(`anti_tamper`)의 `VERDICT: PASS`.
5. 실행하지 못한 검사(예: 미푸시 상태의 원격 Hosted GitHub Actions)는 추정 성공으로 보고하지 않고 명시적으로 `NOT_RUN`과 사유를 기재.

## 2. 임시 자산 정리 의무

- 작업 종료 시 `.workspace-tmp/` 내부 임시 파일과 `.workspace-tmp/` 폴더 자체, 그리고 일회성 스크립트를 완전히 삭제합니다(`npm run clean:tmp -- --verify-clean`).
