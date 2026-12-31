---
title: "Project Initialization Intake"
version: "1.8.0"
type: "sdlc/requirement"
status: "approved"
owner: "Product Manager"
updated: "2026-12-31"
layer: "requirements"
artifact_id: "REQ-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Project Initialization Intake

## 내용 계약

### 본문과 규칙

#### Overview

This Requirement Package records the reviewed initialization inputs for Vault Related Notes. The project owner approved it on 2026-12-09 by directing the Requirement, Spec and implementation sequence for the plugin migration. On 2026-12-22 the project owner directed that the plugin source get an owning role; the path rows under Constraints and Exclusions record it. On 2026-12-28 the project owner changed the read-only principle: the plugin may update and prune the index through the search CLI, only when the user confirms it. On 2026-12-30 the project owner directed that the vault's search and related notes move to the owner's Wiki, starting with a source that the user can choose beside the current one. On the same day the project owner directed that Qdrant and Ollama be removed; the plugin then uses the Wiki alone and no longer updates an index.

Product purpose: Show notes related to the open Obsidian note, and run semantic search, from the owner's Wiki, read-only; the display and link behaviour equals blog-data vault-related-notes 0.4.0, now maintained in its own repository and installed through BRAT.

##### Problem and Outcome

Problem: the Obsidian plugin vault-related-notes 0.4.0 lives inside the blog-data repository and is installed by copying files into the vault. It has no release of its own, BRAT cannot install or update it, and the path of the search CLI it runs is fixed.

| Kind | Statement |
| --- | --- |
| Goal | Tests fix the 0.4.0 behaviour; a tag publishes a GitHub Release with main.js, manifest.json and styles.css; BRAT installs and updates the plugin; the plugin reads or passes on no write or admin key. |
| Intended capability | Related-notes panel (list and graph) and semantic search modal from the Wiki's API; copy related links; exclusion patterns; settings with SecretStorage for the Wiki address and read-only token. |

##### Stakeholders

| Stakeholder or persona | Need | Primary use case | Decision boundary |
| --- | --- | --- | --- |
| Target users | The vault operator using Obsidian desktop. | Use the scoped capabilities | Product Manager review |
| Project owner | Confirm scope, stack, security, and downstream transitions | Govern delivery from reviewed requirements | Human approval |

#### Scope

##### In Scope

| Kind | Statement |
| --- | --- |
| In scope | Related-notes panel (list and graph) and semantic search modal from the Wiki's API; copy related links; exclusion patterns; settings with SecretStorage for the Wiki address and read-only token. |

##### Constraints and Exclusions

| Area | Constraint or assumption | Review owner |
| --- | --- | --- |
| Stack | app=Obsidian desktop plugin, language=TypeScript, framework=Obsidian plugin API, runtime=Obsidian desktop (Electron); Node 26 for build and tests, package manager=npm, database=not selected; reads the Wiki's API | System Architect |
| Integration | external services=The Wiki API at the address the user sets, read-only; no child process and no other network access. | System Architect |
| Delivery | deployment=GitHub Releases installed by BRAT, CI=GitHub Actions (`ci-global.yml` for plugin/doc PRs, `ci-template-contracts.yml` for governance/script/workflow PRs), release=Tagged GitHub Releases (`environment: release`) with main.js, manifest.json and styles.css | Infra DevOps |
| Approval Boundaries (R9) | Derived `.claude/settings.json` allow-list confirmed and narrowed on 2026-12-31 under `0001-approval-boundaries.md` R9: retain work-branch Git/PR delivery (`git commit`, `git push`, `gh pr *`, `gh workflow`, `gh run`) in `allow`; remove template-only `scripts/setup/versioned-release.py` and `dev` branch rules; move release publication (`git tag`, `gh release`) to `ask`; keep forced merges (`gh pr merge --admin`) and direct pushes to `main` in `deny`. | Product Manager |
| Agent Autonomy & HITL | Risk-tiered autonomy following OWASP Agentic Top 10 least-agency and NIST AI RMF human oversight: agents may inspect, edit scoped plugin/test/doc files, run local format/lint/tests, and commit on topic branches autonomously. Prohibited autonomous actions: direct push to `main`, `gh pr merge --admin`, secret/credential access or commits, runtime dependency additions, unapproved `git tag`/`gh release`/external deployments. HITL escalation triggers: 2 consecutive identical-hash failures in verification/Stop loops, scope or trust-boundary expansion, ambiguous requirements, secret-scan or security-policy violation, or any protected action under `0001-approval-boundaries.md`. | Product Manager |
| Implementation paths | One writer, Frontend Engineer: `src/**`, `styles.css`, `manifest.json`, `package.json`, `package-lock.json`, `tsconfig.json`, `esbuild.config.mjs` | Product Manager |
| Implementation-test paths | One writer, Frontend Engineer: `tests/application/**` except `tests/application/README.md` and `tests/application/triage-pr-review.unit.test.mjs` | Product Manager |
| Independent verification paths | One writer, QA Inspector: `tests/application/README.md`, `tests/application/triage-pr-review.unit.test.mjs` and every path under `tests/` outside `tests/application/` | Product Manager |
| Assumption | All bootstrap inputs remain draft until the owning review approves them. | Product Manager |
| Non-goal | Treating bootstrap inputs as approved architecture, implementation, rollout, or operations decisions. | Product Manager |

#### Requirements

##### Functional Requirements

| Requirement ID | Statement | Rationale | Acceptance | Priority |
| --- | --- | --- | --- | --- |
| REQ-0001-FR-0001 | Preserve reviewed intake before downstream authoring. | Bootstrap inputs | AC-001 | must |
| REQ-0001-FR-0002 | Keep the display and link behaviour of blog-data vault-related-notes 0.4.0: the related-notes panel (list and graph), the semantic search modal, copying related links, exclusion patterns with the vault search CLI's meaning, and settings with SecretStorage for the credential. The notes come from the Wiki (REQ-0001-FR-0007). | Migration without behaviour change | AC-003 | must |
| REQ-0001-FR-0003 | Use registered profiles for every downstream governed record. | Document registry | AC-002 | must |
| REQ-0001-FR-0004 | Withdrawn on 2026-12-30 by the decision that is now WS-ADR-0001: the plugin starts no search CLI, so it offers no `검색 CLI 경로` setting. | The Wiki replaced the CLI | AC-004 | must |
| REQ-0001-FR-0005 | A pushed version tag publishes a GitHub Release carrying `main.js`, `manifest.json` and `styles.css`, and the README explains installation and updates through BRAT. | Install and update without copying files | AC-005 | must |
| REQ-0001-FR-0006 | Withdrawn on 2026-12-30 by the decision that is now WS-ADR-0001: the plugin offers no index update; the Wiki collects pushed notes itself. | The Wiki replaced the index | AC-006 | must |
| REQ-0001-FR-0007 | Take related notes and semantic search from the Wiki's API, and from nothing else. | Move the vault's search to the Wiki | AC-007 | must |

No concrete interface is declared in this intake. A functional or quality requirement owns each interface need and connects its contract through interface_refs; no separate IF requirement identity is issued. Concrete interface artifacts belong to the implementing Spec Package.

| ID | Given | When | Then | Requirement |
| --- | --- | --- | --- | --- |
| AC-001 | Reviewed initialization inputs | Bootstrap completes | This draft Requirement Package exists at the registered Stage 01 path | REQ-0001-FR-0001 |
| AC-002 | A downstream record is needed | Its governed transition is reached | The matching registered profile and trace links are used | REQ-0001-FR-0003 |
| AC-003 | The 0.4.0 test cases for display, links and exclusions, ported to the TypeScript source | The plugin tests run | Every such case passes against the new source | REQ-0001-FR-0002 |
| AC-004 | The settings and the source | The plugin tests run | No setting names a CLI, and no child process starts | REQ-0001-FR-0004 |
| AC-005 | A version tag equal to `manifest.json`'s version is pushed | The release workflow runs | A GitHub Release holds the three files, and BRAT can install from the repository | REQ-0001-FR-0005 |
| AC-006 | The commands and the settings | The plugin loads | No command and no button updates an index | REQ-0001-FR-0006 |
| AC-007 | A Wiki address and token are saved | The user opens a note or searches | The panel and the search show the Wiki's notes; without an address and a token nothing is sent | REQ-0001-FR-0007 |

The Product Manager judges each condition against the bootstrap output and the registered profile validation; a passing check is not approval.

##### Quality Requirements

| Requirement ID | Attribute | Measure | Unit | Environment | Criterion |
| --- | --- | --- | --- | --- | --- |
| REQ-0001-NFR-0001 | Security | Security review | pass or fail | Local development on Windows (Git Bash) and WSL; release build on GitHub Actions; no hosted environment. | The plugin uses the Wiki's read-only token only and never reads, stores or passes on a write or admin key; it starts no child process and reads no environment variable; the Wiki address and the token live only in Obsidian SecretStorage; no secret in the repository; vulnerabilities are reported through GitHub private vulnerability reporting. |
| REQ-0001-NFR-0002 | Data | Data review | pass or fail | Local development on Windows (Git Bash) and WSL; release build on GitHub Actions; no hosted environment. | Reads note paths, titles, headings and text excerpts from the Wiki; sends it paths, search text and exclusions but no note text, and nothing about the personal bundle's notes; stores no note data; data.json holds no secret. |
| REQ-0001-NFR-0003 | Operations | Derived validation | pass or fail | Local development on Windows (Git Bash) and WSL; release build on GitHub Actions; no hosted environment. | observability=Obsidian notices and the developer console; no telemetry.; SLO needed=no |

#### Traceability

##### Sources

No separate intake file was supplied.

- [Requirements Guide](README.md)
- [WS-AD-0003](../00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md): the current structure of the plugin and the owners of these requirements
- [WS-ADR-0001](../00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md): the decision to use the Wiki alone, and the withdrawal of the index update
- [Project Initialization Intake Policy](../00.workspace/03.process/0005-project-initialization-intake.md)
- [Template Document Lifecycle](../00.workspace/03.process/0008-template-document-lifecycle.md)
- [Requirement Package Form](../99.templates/02.templates/01.requirements/requirement-package.template.md)

##### Verification Links

| Requirement | Architecture Owners | Success measure |
| --- | --- | --- |
| `REQ-0001-FR-0001` | WS-AD-0003 | Acceptance criterion `AC-001`: reviewed intake is preserved |
| `REQ-0001-FR-0002` | WS-AD-0003 | Acceptance criterion `AC-003`: related-notes panel (list and graph), semantic search, link copy/insert, exclusion patterns, and SecretStorage tests pass |
| `REQ-0001-FR-0003` | WS-AD-0003 | Acceptance criterion `AC-002`: derived validation passes with registered profiles |
| `REQ-0001-FR-0004` | WS-AD-0003, WS-ADR-0001 | Acceptance criterion `AC-004`: no setting names a CLI and no child process starts |
| `REQ-0001-FR-0005` | WS-AD-0003 | Acceptance criterion `AC-005`: a tagged release carries `main.js`, `manifest.json`, and `styles.css` for BRAT |
| `REQ-0001-FR-0006` | WS-AD-0003, WS-ADR-0001 | Acceptance criterion `AC-006`: no command or button updates an index |
| `REQ-0001-FR-0007` | WS-AD-0003, WS-ADR-0001 | Acceptance criterion `AC-007`: Wiki source tests pass |
| `REQ-0001-NFR-0001` | WS-AD-0003, WS-ADR-0001 | Security review and read-only token / no child process / zero background write checks pass |
| `REQ-0001-NFR-0002` | WS-AD-0003, WS-ADR-0001 | Data review confirms read-only Wiki consumption and zero secrets or note bodies in `data.json` |
| `REQ-0001-NFR-0003` | WS-AD-0003 | Derived validation confirms Obsidian notice/console observability, zero telemetry, and desktop-only runtime |
