---
title: "개발 환경 준비 및 크로스 OS 표준"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
artifact_id: "POL-0016"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 개발 환경 준비 및 크로스 OS 표준 (`Environment Readiness`)

## 1. 단일 런타임 요구사항 (Zero-Python)

- **필수 런타임**: Node.js `>= 26.15.1` (`.node-version` 고정) 및 npm (`package-lock.json` 잠금 설치 `npm ci --ignore-scripts`). Python·Bash·WSL 설치는 더 이상 필요하지 않습니다.
- **크로스 OS 줄바꿈**: `.gitattributes`가 모든 `.ts`, `.mjs`, `.css`, `.json`, `.md`, `.yml` 파일을 `LF`로 강제합니다.
- **Git 훅 활성화**: 클론 후 `npm run hooks:install` (`git config core.hooksPath .githooks`) 1회 실행으로 Windows PowerShell·Git Bash·Linux·macOS 전 환경에서 순수 Node 26 ESM 훅을 구동합니다.

## 2. 로컬 검증 및 Windows 네이티브 한계 명시

- 모든 핵심 명령(`verify:fast`, `test:contract`, `check`, `docs:upkeep`, `secret:scan`, `harness:codify`)은 Windows 11 네이티브에서 `100%` 동작합니다.
- Linux 전용 OS 네임스페이스/cgroups 자원 격리는 Windows 네이티브에서 직접 제공되지 않으므로, `.worktrees/` 디렉터리 격리·`PreToolUse` 경로/명령 가드(`hook-runtime.mjs`)·4축 예산 상한으로 보완합니다.

## 3. 제한된 독립 리뷰 실행 (`restricted-review-execution`)

- 독립 `code-reviewer`는 쓰기 도구가 차단된 읽기 전용 서브에이전트(`Read`, `Grep`, `Glob`)로 실행하며, 실제 명령 실행 결과는 호출자가 최종 리비전에서 산출한 검증 증거로 제공합니다.
