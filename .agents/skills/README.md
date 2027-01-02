# Common Skill Catalog (`.agents/skills/`)

Repository-agnostic common skills live here. Obsidian-specific skills (4) live in [.agents/local/README.md](../local/README.md).

| Skill | Aliases | Runtime | Purpose |
| --- | --- | --- | --- |
| [docs-upkeep](./docs-upkeep/SKILL.md) | `doc-hygiene-auditor` | Node 26 ESM | Audit and fix all 7 documentation hygiene defect classes (`npm run docs:upkeep`) |
| [template-feedback](./template-feedback/SKILL.md) | — | Node 26 ESM (self-contained) | Weekly upstream template improvement tracking (`template-feedback.mjs`, 0 root script/test refs) |
| [request-codification-review](./request-codification-review/SKILL.md) | — | Node 26 ESM | Periodic (`weekly`) request-to-guard/skill/rule codification & 30-day stale rule pruning |
| [spec-driven-sdlc](./spec-driven-sdlc/SKILL.md) | — | Procedure | Spec -> Design -> Plan -> 8-field atomic `tasks.md` SDLC execution |
| [change-review](./change-review/SKILL.md) | — | Procedure | Severity-classified independent review (`VERDICT: PASS` / `FAIL`) |
| [git-flow-pr-policy](./git-flow-pr-policy/SKILL.md) | — | Procedure | Conventional Commits, worktree isolation, PR sizing, and Guarded Autonomous Merge |
