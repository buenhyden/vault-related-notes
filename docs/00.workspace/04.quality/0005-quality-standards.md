---
title: "품질 기준, 테스트 전략 및 독립 검수 정책"
version: "3.0.0"
type: "workspace/policy"
status: "active"
owner: "QA Inspector"
updated: "2027-01-02"
artifact_id: "POL-0015"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 품질 기준, 테스트 전략 및 독립 검수 정책 (`Quality Standards`)

## 1. 위험 가중 커버리지 및 계약 검증 (`R11`, `R22`, `R23`, `R26`, `R29`)

- **전역 커버리지 바닥값** (`package.json` `coverageFloors` + `.github/scripts/check-coverage-local.mjs`):
  - `main.js` >= `95%`
  - `src/wiki.ts` >= `90%` (현행 `100%`)
  - 잔여 `src/`(`src/core.ts`) >= `90%`
- **PR Diff 커버리지**: 변경된 `src/` 실행 라인 기준 `>= 90%` (`npm run test:coverage:diff`).
- **경계·음성 대조 테스트**: 보안·가드레일(`guarded-merge-check.mjs`, `verify-fast.mjs`, `secret-scan.mjs`, `.oxlintrc.json`)은 정상 경로뿐 아니라 우회 시도·경계 실패를 입증하는 음성 대조 테스트를 필수 보유하며, 읽을 수 없는 입력이나 누락된 설정은 반드시 **fail-closed**(종료 코드 `2`)로 실패해야 합니다.
- **Obsidian 골든 평가**: `.agents/local/evaluations/`의 20개 고정 평가 케이스(SHA-256 루브릭 연동)는 `npm run test:contract`에서 매 PR 무비용 결정론적으로 검증합니다.

## 2. 독립 검수 및 `anti_tamper` 경계 (`R15`, `R24`, `R41`)

- 독립 검수자(`code-reviewer`)는 읽기 전용 표면에서 변경된 diff, 계약, 테스트 증거를 검토해 `VERDICT: PASS` 또는 `FAIL`을 판정합니다.
- `.github/scripts/evaluator-gate.mjs`는 테스트 `.skip()`/`.only()`, `@ts-ignore`, 단언 제거 등 테스트 조작(`anti_tamper`)을 기계적으로 차단합니다.
- 독립 검수의 `VERDICT: PASS`는 기술적·의미적 검토 승인이며, `Require Approval` 작업에 대한 인간의 Git/릴리스 승인을 대체하지 않습니다(`R24`).
- 추적 문서·테스트에서 실제 시크릿·개인 경로·사설 호스트 노출을 금지하고(`R15`), 파일 추가·삭제 시 해당 표면 `README.md`를 동기화합니다(`R41`).
