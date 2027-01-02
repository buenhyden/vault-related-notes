---
title: "버전 관리 및 보안 우선 업데이트 정책"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
artifact_id: "POL-0010"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 버전 관리 및 보안 우선 업데이트 정책

## 1. 플러그인 SemVer 및 BRAT 정렬

- `manifest.json`, `package.json`, `package-lock.json`, `CHANGELOG.md`의 버전은 `v` 접두사 없는 순수 SemVer(`X.Y.Z`)로 항상 일치해야 하며 `plugin-contract.test.mjs` 및 `verify-version-sync.mjs`가 이를 강제합니다.
- 릴리스 태그는 반드시 `main` 브랜치 위의 검증된 커밋에만 부착하고, `plugin-release.yml`(`environment: release`)로 `main.js`, `manifest.json`, `styles.css`를 게시합니다.

## 2. R1 보안 등급 High/Critical 즉시 업데이트 정책

- **일반 업데이트**: `.github/dependabot.yml`의 7일(minor/patch) · 14일(major) 쿨다운을 준수합니다.
- **보안 예외 (`R1`)**: `severity in {high, critical}`(`CVSS >= 7.0`, KEV/EPSS 우선) 취약점이 확인되면 쿨다운 경과 기준 미충족 시에도 **0일 즉시 업데이트**를 진행합니다. 단, `security_automerge: false` 원칙에 따라 자동 병합하지 않고 CI(`npm run check`, `npm run audit:high`)와 수동 리뷰 통과 후 병합합니다.
