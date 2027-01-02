---
title: "데이터 처리, 시크릿 격리 및 프라이버시 정책"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Security Engineer"
updated: "2027-01-02"
artifact_id: "POL-0012"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 데이터 처리, 시크릿 격리 및 프라이버시 정책

## 1. 플러그인 런타임 프라이버시 불변식

- **노트 본문 비전송**: 플러그인은 Wiki API에 노트 경로·검색 질의·제외 규칙만 전송하며 볼트 노트 본문이나 개인 일기를 절대 외부로 전송하지 않습니다.
- **자격증명 저장소 격리**: Wiki URL과 읽기 전용 Bearer 토큰은 Obsidian `SecretStorage`에만 저장하며 `data.json`, 로그, 오류 메시지, Git 추적 파일에 기록하지 않습니다.
- **강제 제외 경로**: `**/R-Personal-Briefing`은 사용자 설정과 무관하게 모든 API 요청과 결과 렌더링에서 무조건 제외합니다.
- **오류 마스킹**: `src/wiki.ts`는 네트워크·HTTP·JSON 오류에서 URL, 호스트명, 토큰, 원시 서버 응답을 완전히 제거합니다.

## 2. 저장소 시크릿 이중 차단 (`Fail-Closed`)

- **로컬·CI 이중 스캔**: Gitleaks(`.gitleaks.toml`) + 순수 Node 26 ESM 스캐너(`npm run secret:scan`, `.github/scripts/secret-scan.mjs`)가 스테이징·추적 파일을 검증합니다.
- **허용목록 계약**: `.agents/config/secret-scan-allowlist.json`은 `schema_version: "1.0.0"`, 기본 `entries: []`를 유지하며, 파일 누락·손상·만료(`expires_on < today`) 시 즉시 실패(exit code `2`)합니다.
- **경로·호스트 이식성**: 추적 문서와 테스트에는 개인 볼트 절대 경로, 사설 LAN IP, 실제 토큰을 기록하지 않고 합성 픽스처만 사용합니다.
