---
title: "워크스페이스 정기 유지보수 및 주기적 코드화 정책"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
artifact_id: "POL-0017"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 워크스페이스 정기 유지보수 및 주기적 코드화 정책

## 1. 주간 요청→거버넌스/스킬 전환 (`weekly`)

- `workspace-profile.yaml`의 `periodic_request_codification` 설정(`cadence: "weekly"`, `min_recurrence_threshold: 2`, `stale_rule_prune_days: 30`)에 따라 주 1회 `npm run harness:codify -- --json`(및 `.github/workflows/codification-weekly.yml`)을 실행합니다.
- 반복 요구사항은 **0토큰 결정론적 가드(`.oxlintrc.json`/`.github/scripts/`) → 기존 스킬 병합 → 신규 온디맨드 스킬 → 조건부 규칙 → Stage 00 정책** 순으로 승격하며, 30일 이상 미사용/미변경 규칙은 가지치기 대상으로 검토합니다.

## 2. 문서 위생 및 템플릿 피드백

- **문서 위생 정비**: 구조 변경 후 `npm run docs:upkeep`(`docs-upkeep` / `doc-hygiene-auditor`)으로 7대 결함(비대화·노후화·미흡·SSOT 위배·코드-문서 괴리·교차 충돌·미문서화 구현)을 0건으로 유지합니다.
- **템플릿 피드백**: 사용자가 활성화한 경우 주 1회 독립형 Node 26 ESM 스킬(`node .agents/skills/template-feedback/scripts/template-feedback.mjs status`)로 `Project-Template`에 환류할 공통 개선점을 정리합니다.
- **의존성 보안**: 매주 `ci-security.yml`이 `npm audit --audit-level=high`와 CodeQL을 실행하며, `high`/`critical` 취약점은 R1 정책에 따라 0일 즉시 대응합니다.
