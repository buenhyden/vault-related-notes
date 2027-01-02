---
title: "문서화 프로토콜 및 언어·구조 규칙"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
artifact_id: "POL-0003"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 문서화 프로토콜 및 언어·구조 규칙

## 1. D2-A 문서 작성 언어 표준

- **사람 대상 문서(한글 기본)**: `docs/00.workspace/`, `docs/01.requirements/`, `docs/03.specs/`, `docs/05.operations/`, `docs/90.references/`는 한글 작성을 기본으로 하며 기술 용어·명령어·규칙 ID는 영어를 허용합니다.
- **AI Agent 대상 표면(순수 영어)**: `.agents/**`, `.claude/**`, `.codex/**`, `AGENTS.md`, `CLAUDE.md`는 순수 영어로 작성합니다(로컬 골든 평가 픽스처 등 데이터 파일 예외).
- **npm/AI 공용 영문 예외**: `DESIGN.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, 루트 `README.md`는 영문 작성을 허용합니다.

## 2. 문서 계층·헤더·아카이브 규칙

- **최상위 `docs/02.architecture/` 폐지**: 전역 워크스페이스 아키텍처는 `docs/00.workspace/02.architecture/{01.descriptions,02.decisions,03.diagrams}`에, 기능 단위 설계는 `docs/03.specs/{묶음}/design.md`에 작성합니다.
- **표준 YAML Header**: 활성 문서는 `title`, `version`, `type`, `status`, `owner`, `updated`, `scope`(및 발행 ID가 있는 경우 `artifact_id`)를 포함하며 `status`는 `draft`, `in-review`, `active`, `published`, `deprecated`, `superseded`, `archived`, `retired`, `resolved` 중 하나를 사용합니다.
- **중복 섹션 금지 및 2단 외피 폐지**: 템플릿과 신규/갱신 문서는 불필요한 `## 내용 계약` 2단 외피와 중복 목적 섹션을 배제하고 명확한 단일 구조로 작성합니다.
- **동결 아카이브(R2)**: 완료된 Spec은 승격 확인 후 `git-history-only`로 은퇴하며, `docs/98.archive/`는 최소 4필드 프론트매터와 시크릿 스캔만 적용하고 일반 린트·링크 검사는 면제합니다.

## 3. 자동 검증 및 위생 정비

- 상대 링크·프론트매터·D2-A 언어·원자 Task 검증: `npm run validate:workspace`
- 7대 문서 위생 결함 감사(`docs-upkeep` / `doc-hygiene-auditor`): `npm run docs:upkeep`
