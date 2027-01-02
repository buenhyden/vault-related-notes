---
title: "디자인 시스템 및 UI 접근성 정책"
version: "2.0.0"
type: "workspace/policy"
status: "active"
owner: "Frontend Engineer"
updated: "2027-01-02"
artifact_id: "POL-0013"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# 디자인 시스템 및 UI 접근성 정책

## 1. 호스트 테마 우선 및 폴백 토큰

- 시각 토큰과 컴포넌트 규격의 정본은 루트 [DESIGN.md](../../../DESIGN.md)와 `.agents/local/skills/obsidian-ui-and-theme/`입니다.
- `styles.css`는 Obsidian 호스트 CSS 변수(`--background-*`, `--text-*`, `--interactive-accent` 등)를 최우선 사용하고, 호스트 변수가 없는 환경에서만 `--vrn-*` 콘솔 폴백 토큰을 적용합니다.

## 2. 접근성 기준 (WCAG 2.2 AA)

- 텍스트 대비 `4.5:1` 이상, 비텍스트 UI 요소 대비 `3:1` 이상을 유지합니다.
- 버튼·셀렉트·범례 칩 등 인터랙티브 타깃은 최소 `24px` 높이를 보장하고(WCAG 2.5.8), 색상만으로 상태를 전달하지 않고 텍스트 배지·선 스타일(실선/점선)·ARIA 레이블을 병행합니다.
- 키보드 포커스 이동·Esc 닫기·명확한 포커스 링(`focus-visible`)을 유지합니다.
