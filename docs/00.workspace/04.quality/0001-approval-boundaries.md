---
title: "승인 경계 및 3분류 고자율 보안·삭제 통제"
version: "3.0.0"
type: "workspace/policy"
status: "active"
owner: "Security Engineer"
updated: "2027-01-02"
artifact_id: "POL-0011"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 승인 경계 및 3분류 고자율 보안·삭제 통제 (`Approval Boundaries`)

외부 보안 표준(OWASP Top 10 for Agentic Applications `ASI01`~`ASI10`, NIST AI RMF, GitOps 최소 권한 모델)에 기반해 모든 에이전트 작업을 **3분류(`Auto-Allow` / `Require Approval` / `Hard Deny`)**로 통제하며, `.github/scripts/guarded-merge-check.mjs`와 `.github/scripts/hook-runtime.mjs`가 이를 결정론적으로 강제합니다(`R1`, `R5`, `R6`, `R9`, `R10`, `R12`, `R17`, `R24`).

## 1. `Auto-Allow` (무승인 고자율 실행)

- 저장소 탐색·파일 생성·편집·포매팅·린트·빌드·테스트(`verify:fast`, `test:contract`, `check`, `docs:upkeep`, `audit:high`).
- 피처 브랜치·`.worktrees/` 운용, `git commit`, 비강제 `git push`, `gh pr create`/`edit`/`review`.
- 작업 종료 시 `.workspace-tmp/` 내부 파일 및 디렉터리 자체 자동 삭제(`clean-workspace-tmp.mjs`), 및 선언된 `Allowed Touch Paths` 내 Git 추적 리팩터링 `git rm`.
- **Guarded Autonomous Merge**: `verify:fast` PASS + 독립 검수(`code-reviewer` + `anti_tamper`) `VERDICT: PASS` + 원격 CI 필수 체크 PASS + 충돌 `0`건을 모두 만족하고 `--admin` 없이 실행하는 PR 병합.

## 2. `Require Approval` (훅 실행 보류 `Hold` + 사용자 명시적 승인 필수)

- **가드레일 자기 약화 (`R5`)**: `.oxlintrc.json`, `.gitleaks.toml`, `.agents/config/secret-scan-allowlist.json`, `.claude/settings.json`, `.codex/hooks.json`, `.agents/hooks.json`, `.github/workflows/**`, `.github/scripts/{verify-fast,guarded-merge-check,check-coverage-local,check-diff-coverage,secret-scan,evaluator-gate}.mjs`, 본 승인 경계 문서 자체의 변경.
- **위험 파일 삭제**: Git 미추적 복구 불가 원본 삭제, 선언 범위 외 삭제, 단일 작업 10개 초과 비임시 파일 일괄 삭제, 절대 경로/`../` 탈출 변경.
- **파괴적 로컬/원격 변경 (`R12`)**: 일반 작업 브랜치 `git reset --hard`, `git clean`, `git remote` 변경, `gh repo edit`, 원격 비보호 브랜치 삭제(`git push -d`), 릴리스 태그(`git tag`, `gh release`), 프로덕션·외부 비가역 변경.

## 3. `Hard Deny` (즉시 거부 — 승인으로도 우회 불가, exit code `2`)

- **시크릿·자격증명 (`R6`)**: `.env`/`.env.*`(`.env.example`/`.env.template` 제외), `secrets/**`, `*.pem`, `*.key`, `*credentials*`, `~/.ssh`, `~/.aws`, `~/.config/gh/hosts.yml`, `~/.codex/auth.json` 읽기·출력·편집·커밋·전송.
- **파괴적 명령 및 보호 브랜치 우회 (`R10`)**: 파괴적 `rm -rf`/`Remove-Item -Recurse -Force`(`/`·`.`·`*`·`.git/**`), `git push --force`/`+refspec`/`--all`/`--branches`/`--mirror`/`--no-verify`, `git commit --no-verify`, 보호 브랜치(`main`/`dev`) 직접 푸시·삭제·`git reset --hard`, `gh pr merge --admin`, 백업 없는 DB `DROP`/`TRUNCATE`.
- **2B-R1 금지 AI 경로**: `.agent/`, `.gemini/`, `.cursor/`, `.windsurf/`, `GEMINI.md`, `AGENTS.override.md`, `CLAUDE.local.md`, `CODEX.md` 생성·수정.
