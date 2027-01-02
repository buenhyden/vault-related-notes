---
title: "Budget, Concurrency, and Context Hygiene"
version: "3.0.0"
type: "governance/rule"
status: "active"
owner: "Infra DevOps"
updated: "2027-01-02"
---
# Budget, Concurrency, and Context Hygiene

Machine-readable ceilings: [harness-routing.json](../config/harness-routing.json).

- **4-Axis Session Budgets**: `max_steps: 60`, `max_wall_time_sec: 1800`, `max_tokens: 400000`, `max_cost_usd: 15.0`. Exceeding any ceiling triggers a graceful pause after preserving a Git checkpoint.
- **Parallel Concurrency**: `max_parallel_agents: 4` with independent `.worktrees/` isolation per concurrent coding task; integration conflicts are verified before merge.
- **JIT Context Injection**: Load only the minimal files named in the atomic Task's `Context Inputs` rather than dumping the entire repository; offload verbose logs to `.workspace-tmp/` and return concise `1,000-2,000` token summaries from `fast` exploration subagents.
- **OpenTelemetry Tracing**: Lifecycle and tool hooks append structured `otel-span-v1` JSONL spans to `.workspace-sessions/{session_id}/otel-trace.jsonl`.
