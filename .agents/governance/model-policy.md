---
title: "Model Policy & 2027.01.01 4-Tier Routing"
version: "6.0.0"
type: "governance/rule"
status: "active"
owner: "Security Engineer"
updated: "2027-01-02"
---
# Model Policy & 2027.01.01 4-Tier Routing

Machine-readable SSOT: [harness-routing.json](../config/harness-routing.json).

## 4-Tier Model Lineup (Effective 2027-01-01)

| Tier | Intent | Antigravity | Claude | Codex |
| --- | --- | --- | --- | --- |
| `frontier_escalation` | 2-strike identical-failure escalation, architecture arbitration, red-teaming | `Carbon` (`high`) | `Fable 5.2` (`max`) | `GPT-6.3 Astra` (`xhigh`) |
| `reasoning` | System design, spec conflict resolution, independent code/security review | `Neon` (`high`) | `Opus 5.6` (`high`) | `GPT-6.2 Sol` (`high`) |
| `implementation` | Atomic task implementation, refactoring, native hooks, tests, CI workflows | `Helium` (`medium`) | `Sonnet 5.6` (`medium`) | `GPT-6.1 Terra` (`medium`) |
| `fast` | Read-only exploration, doc hygiene scanning, unit test drafts, lint fixes | `Hydrogen` (`low`) | `Haiku 5.5` (`low`) | `GPT-6 Luna` (`low`) |

## Rules

- **Pre-2027 Model Purge**: Older model identifiers are forbidden across active configs, adapters, and code (`npm run validate:workspace` enforces exit `2`).
- **2-Strike Escalation**: When two consecutive verification attempts produce the exact same failure SHA-256 hash, bounded Stop self-healing halts (`halt-escalate`) and recommends escalating to `frontier_escalation`.
- **Independent Evaluator**: Pre-merge verification (`code-reviewer`) runs read-only at the `reasoning` tier, separate from the authoring session, backed by `npm run evaluator:gate` (`anti_tamper`).
- **Zero-Token Checks First**: Deterministic linters, typecheckers, layout guards, and contract tests execute locally without LLM calls.
