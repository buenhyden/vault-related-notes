---
title: "Spec Packages"
version: "8.0.46"
type: "common/readme"
status: "active"
owner: "Governance Architect"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Spec Packages

## 내용 계약

### 본문과 규칙

#### Responsibility

##### Purpose

Stage 03은 현재 governed된 구현 단위인 Spec Package를 담습니다. 각 package는
관찰 가능한 contract, 구현 계획, 실행 가능한 Task, 집중된 검증 증거, 그리고
선택적인 native interface contract를 함께 유지합니다.

###### Audience
소유자, 아키텍트, 구현자, 리뷰어, 운영자가 이 stage를 사용해 하나의 경계가 정해진
변경을 승인하고 검증합니다.

###### Inputs and Outputs

Stage 03은 현재 Spec Package를 담습니다. 각 package는 `spec.md`, `plan.md`, `01.tasks/`와 선택적 native contract를 포함합니다. Plan은 직접 Spec을, Task는 직접 Plan을 `parent_ids`로 명명합니다. 현재 상태와 완료 증거는 [SDLC](../00.workspace/03.process/0007-sdlc.md)가 정의합니다.

##### Excluded Responsibilities

현재 상태와 완료 증거의 정의는 이 README가 아니라 [SDLC](../00.workspace/03.process/0007-sdlc.md)가 소유합니다.

#### Current Contents

##### Paths

이 단계는 아래 Documents에 나열된 직접 하위 경로로 구성됩니다.

###### Documents

| Path | Purpose |
| --- | --- |
| [0042-vault-related-notes-plugin](./0042-vault-related-notes-plugin/) | Vault Related Notes Plugin Migration |
| [0045-derived-contract-suite](./0045-derived-contract-suite/) | Derived Contract Suite Cleanup |
| [0046-agent-surface-refresh](./0046-agent-surface-refresh/) | Agent Surface Refresh |
| [0047-contract-suite-in-ci](./0047-contract-suite-in-ci/) | Contract Suite in CI and Open Policy Conflicts |
| [0048-hook-portability-and-model-parity](./0048-hook-portability-and-model-parity/) | Hook Portability and Model Parity |
| [0049-document-form-deduplication](./0049-document-form-deduplication/) | Document Form Deduplication |
| [0050-one-form-and-one-heading](./0050-one-form-and-one-heading/) | One Form and One Heading |
| [0051-guard-cmd-quoting](./0051-guard-cmd-quoting/) | Guard Reading of cmd Scripts |
| [0052-prompt-contract-fit](./0052-prompt-contract-fit/) | Prompt Contracts That Fit Their Use |
| [0053-question-budget-hook](./0053-question-budget-hook/) | Question Budget Enforced by Hooks |
| [0054-qa-cicd-optimization](./0054-qa-cicd-optimization/) | QA and CI/CD Without Gaps or Repeats |
| [0055-commit-stage-and-bundle-coverage](./0055-commit-stage-and-bundle-coverage/) | Faster Commit Checks and Bundle Coverage |
| [0056-dead-foreign-leases](./0056-dead-foreign-leases/) | Dead Leases of Lost Workspaces |
| [0057-plugin-view-coverage](./0057-plugin-view-coverage/) | Tested Plugin Views |
| [0058-settings-diagnostics](./0058-settings-diagnostics/) | Settings That Show Real Failures |
| [0059-panel-response-size](./0059-panel-response-size/) | Smaller Panel Responses |
| [0060-python-314-toolchain](./0060-python-314-toolchain/) | Python 3.14 and Current Tools |
| [0061-index-from-settings](./0061-index-from-settings/) | Index Update from the Settings |
| [0062-design-system-and-ux-hardening](./0062-design-system-and-ux-hardening/) | Design System Alignment and Plugin UX Hardening |
| [0063-search-ux-a11y-and-guide-activation](./0063-search-ux-a11y-and-guide-activation/) | Search Modal UX, Graph Accessibility, Similarity Threshold, and QA Guide Activation |
| [0064-graph-and-panel-enhancements](./0064-graph-and-panel-enhancements/) | Graph View Upgrade and Panel Discovery Workflow Enhancements |
| [0065-workspace-and-architecture-refresh](./0065-workspace-and-architecture-refresh/) | Workspace Governance Refresh and Dual-Layer Architecture Documentation |
| [0066-exclusion-sync-and-diagrams](./0066-exclusion-sync-and-diagrams/) | Search CLI Exclusion Sync and Governed Diagrams |
| [0067-theme-contrast](./0067-theme-contrast/) | Theme Contrast and 0.9.0 |
| [0068-active-button-text](./0068-active-button-text/) | Active Button Text and 0.9.1 |
| [0069-personal-bundle-separators](./0069-personal-bundle-separators/) | Personal Bundle Separators and 0.9.2 |
| [0070-visible-hidden-characters](./0070-visible-hidden-characters/) | Visible Hidden Characters |
| [0071-wiki-search-source](./0071-wiki-search-source/) | Wiki Search Source |
| [0072-wiki-only-search](./0072-wiki-only-search/) | Wiki Only Search |
| [0073-remove-unused-tools](./0073-remove-unused-tools/) | Remove Unused Tools |
| [0074-oxfmt-and-edit-check](./0074-oxfmt-and-edit-check/) | Oxfmt and Edit Check |
| [0075-python-checks](./0075-python-checks/) | Python Checks |
| [0076-architecture-placement](./0076-architecture-placement/) | Architecture Placement |
| [0077-template-feedback](./0077-template-feedback/) | Template Feedback |
| [AGENTS.md](./AGENTS.md) | AI 에이전트용 폴더 라우트 |
| [CLAUDE.md](./CLAUDE.md) | Claude가 같은 폴더의 `AGENTS.md`를 읽게 하는 import |

###### Classification

각 package는 Spec, Plan, Task로 구성되며 실행과 완료는 Task의 증거로 판단합니다.

##### Owners

이 색인의 소유자는 front matter `owner`에 기록된 Governance Architect입니다.

#### Usage

##### Entry Points

###### Upstream and Downstream

- [Requirements](../01.requirements/README.md)
- [Architecture](../02.architecture/README.md)
- [Operations](../05.operations/README.md)

###### Policy and Templates

- [SDLC](../00.workspace/03.process/0007-sdlc.md)
- [Documentation Protocol](../00.workspace/03.process/0002-documentation-protocol.md)
- [Stage 99 Registry](../99.templates/registry.json)

##### Checks

###### Create and Review

AI 에이전트의 작성 절차는 [AGENTS.md](./AGENTS.md)가, 규칙은 [Documentation Protocol](../00.workspace/03.process/0002-documentation-protocol.md)이 안내합니다.

###### Transition and Exit

승인된 Requirements와 적용 가능한 Architecture에서 시작합니다. 하나의 Spec Package를
`sdlc:spec` profile이 선언한 lifecycle을 따라 이동시킵니다. Completion에는 승인된
Task, 지속 문서로의 promotion, current-link 복구, 검증 통과가 필요합니다.

완료된 package는 promotion 뒤에도 Task가 기록한 유지 사유(현행 소비자, 보존 보류, 제거 승인 대기)가 있는 동안만 트리에 둡니다. 별도 제거 승인을 받고 처분 시점 검증을 마친 경우에만 제거하며, Git 이력이 복구를 맡습니다(`git-history-only`).
