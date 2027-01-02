# Vault Related Notes Local Overlay (`.agents/local/`)

> Repository-specific Obsidian plugin skills, path-scoped rules, and Golden Evals (`plugin-extension` + `ts-node`).

## Local Skills (4)

| Skill | Purpose |
| --- | --- |
| [obsidian-plugin-build-and-release](./skills/obsidian-plugin-build-and-release/SKILL.md) | Bundle `main.js`, check version sync, and prepare tagged GitHub releases for BRAT |
| [obsidian-plugin-testing](./skills/obsidian-plugin-testing/SKILL.md) | Node 26 unit, contract, integration, and LCOV coverage floor verification |
| [obsidian-ui-and-theme](./skills/obsidian-ui-and-theme/SKILL.md) | Obsidian sidebar, graph, modal, and settings UI under WCAG 2.2 AA and DESIGN.md tokens |
| [wiki-api-client-contract](./skills/wiki-api-client-contract/SKILL.md) | Read-only Wiki HTTPS API v1 contract, `Wiki-Contract` header check, exclusions, and error sanitization |

## Local Rules & Golden Evals

- Path-scoped rule: [obsidian-plugin.md](./rules/obsidian-plugin.md) (mirrored for Claude in `.claude/rules/obsidian-plugin.md`).
- Frozen Golden Evals (20 cases, SHA-256 linked):
  - [vrn-obsidian-golden-rubric-1.0.0.json](./evaluations/vrn-obsidian-golden-rubric-1.0.0.json)
  - [vrn-obsidian-golden-dataset-1.0.0.json](./evaluations/vrn-obsidian-golden-dataset-1.0.0.json)
