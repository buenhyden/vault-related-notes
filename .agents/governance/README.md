# Agent Governance Index (`.agents/governance/`)

| Document | Responsibility |
| --- | --- |
| [bootstrap.md](./bootstrap.md) | Session initialization, authority precedence, 3-folder runtime, and 2B-R1 layout check |
| [model-policy.md](./model-policy.md) | 2027.01.01 4-tier model routing, effort tiers, and 2-strike escalation |
| [provider-support.md](./provider-support.md) | Antigravity, Claude, and Codex native hooks, adapters, and limits |
| [memory-and-context.md](./memory-and-context.md) | 3-folder runtime (`.workspace-tmp/`, `.workspace-memory/`, `.workspace-sessions/`), 9 memory targets, 6 session pillars |
| [budget-and-context.md](./budget-and-context.md) | 4-axis budgets, JIT context injection, concurrency limit (`max_parallel_agents: 4`), and OTel JSONL tracing |
| [formatting-and-linting.md](./formatting-and-linting.md) | Native Oxfmt, Oxlint (`--deny-warnings`), incremental `tsc`, and bounded Stop self-healing |
| [harness-library.md](./harness-library.md) | Inventory of Node 26 ESM harness scripts in `.github/scripts/` and `.githooks/` |
| [preflight.md](./preflight.md) | Pre-mutation request-brief, Tier 0-3 risk check, and worktree/layout gates |
| [role-activation.md](./role-activation.md) | Lean 6-role selection and independent evaluator separation |
| [role-routing.md](./role-routing.md) | Path-to-role ownership and escalation routing |
