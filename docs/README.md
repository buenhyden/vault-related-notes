---
title: "Vault Related Notes Documentation Hub"
version: "2.0.0"
type: "common/readme"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
scope: {"subject": "Vault Related Notes", "layer": "docs"}
---
# Vault Related Notes Documentation Hub

이 문서는 `Vault Related Notes` 저장소의 문서 계층을 안내합니다. 최상위 `docs/02.architecture/`는 Phase 2B에서 영구 폐지되었으며 전역 워크스페이스 아키텍처는 `docs/00.workspace/02.architecture/`에, 기능 단위 기술 설계는 `docs/03.specs/{묶음}/design.md`에 위치합니다.

## Documentation Stages

| Stage | Path | Language | Responsibility |
| --- | --- | --- | --- |
| Stage 00 | [00.workspace/README.md](./00.workspace/README.md) | 한글 기본 (D2-A) | 워크스페이스 거버넌스, 전역 아키텍처(`02.architecture/`), 개발·CI/CD·Git·SDLC 프로세스, 품질·승인·보안 정책, 환경·유지보수 |
| Stage 01 | [01.requirements/README.md](./01.requirements/README.md) | 한글 기본 | 제품 요구사항 및 자율성·HITL 기준 (`REQ-0001`) |
| Stage 03 | [03.specs/README.md](./03.specs/README.md) | 한글 기본 | 활성 변경 Spec / Design(`design.md`) / Plan / 8필드 원자 `tasks.md` 패키지 (완료된 Spec은 R2 `git-history-only` 정책으로 은퇴) |
| Stage 05 | [05.operations/README.md](./05.operations/README.md) | 한글 기본 | 플러그인 QA·CI/CD 운영 가이드 (`GDE-0003`) |
| Stage 90 | [90.references/README.md](./90.references/README.md) | 한글 기본 | 감사 기록 (`AUD-0001`~`AUD-0004`) 및 외부/기술 참고 증적 |
| Stage 98 | [98.archive/README.md](./98.archive/README.md) | 동결 보관 (R2) | 감사 보관용 은퇴 문서 (최소 4필드 + 시크릿 스캔만 적용) |
| Stage 99 | [99.templates/README.md](./99.templates/README.md) | 표준 형식 | 문서 스키마, 레지스트리(`registry.json`), 활성 SDLC·감사 템플릿 |

## Verification

- 문서 위생 검사 (`docs-upkeep` / `doc-hygiene-auditor`): `npm run docs:upkeep`
- 전체 워크스페이스·링크·프론트매터·언어 검증: `npm run validate:workspace`
