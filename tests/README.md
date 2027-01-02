---
title: "Project Test Surface"
version: "2.0.0"
type: "common/readme"
status: "active"
owner: "QA Inspector"
updated: "2027-01-02"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Project Test Surface

이 디렉터리는 `Vault Related Notes` Obsidian 데스크톱 플러그인과 Node 26 ESM 하네스 스크립트를 검증하는 애플리케이션 테스트 트리(`tests/application/`)를 소유합니다. 구 템플릿 개발용 Python 계약 테스트(`tests/template_contract/`)는 Phase 2B 전환으로 완전 제거되었습니다.

## Contents

| Path | Purpose |
| --- | --- |
| [application/README.md](./application/README.md) | 플러그인 단위(`test:unit`), 계약(`test:contract`), 통합(`test:integration`), 커버리지 바닥값(`check`), PR Diff 커버리지(`test:coverage:diff`), 네이티브 하네스 단위 테스트 |

## Commands

- 빠른 개발 루프(<5초): `npm run verify:fast`
- 계약·골든 평가·Oxlint 음성 대조: `npm run test:contract`
- 전체 품질 게이트(린트 + 타입체크 + 커버리지 + 시크릿 스캔 + 워크스페이스 검증): `npm run check`
- 독립 `template-feedback` 스킬 테스트: `node --test .agents/skills/template-feedback/scripts/template-feedback.test.mjs`

## Related Documents

- [Application Test Surface](./application/README.md)
- [Quality Standards](../docs/00.workspace/04.quality/0005-quality-standards.md)
- [QA 및 CI/CD 운영 가이드](../docs/05.operations/01.guides/0003-qa-cicd-workflow.md)
