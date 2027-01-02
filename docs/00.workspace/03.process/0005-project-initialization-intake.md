---
title: "파생 프로젝트 초기화 인테이크 기록"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
artifact_id: "POL-0006"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 파생 프로젝트 초기화 인테이크 기록

## 1. 파생 저장소 정체성 및 활성화 팩

- **저장소 모드**: `.project-template.json` `workspace_mode: "derived"` (`Vault Related Notes`, `plugin-extension` + `ts-node`).
- **네이티브 스택**: TypeScript `7.1.2`, Node `26.15.1` ESM, Obsidian API `1.16.0`, `esbuild`, `Oxfmt`, `Oxlint`, `node:test`.
- **Phase 2B 슬림화 확정 결과**: 외래 Python/Bash 스크립트 `447`건(`scripts/`, `tests/template_contract/`, `.github/checks/`, 루트 Python 설정)과 최상위 `docs/02.architecture/`를 완전 제거하고, 6개 슬림 역할·6개 공통 스킬·4개 Obsidian 로컬 스킬(`.agents/local/`)만 활성화했습니다.

## 2. 승인 경계 확인 기록 (`Approval Boundaries` R9)

- 2027-01-01~2027-01-02 감사(`AUD-0003`, `AUD-0004`) 및 Phase 2B 지시서(`PT-HUB-2B-VRN-20270102`)를 통해 본 파생 저장소의 고자율 허용 범위(`commit`, `push`, `pr`, `review`, 4대 게이트 충족 시 `guarded-merge`)와 승인/거부 경계(`Approval Boundaries` R9~R12)가 확정되었습니다.
- `template-feedback`은 순수 Node 26 ESM(`.agents/skills/template-feedback/scripts/template-feedback.mjs`)으로 격리되어 루트 스크립트·테스트 의존성 `0`건을 유지합니다.
