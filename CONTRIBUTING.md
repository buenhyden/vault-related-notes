# Contributing to Vault Related Notes

## Prerequisites

- Node.js `>= 26.15.1` (pinned in `.node-version`) and `npm`
- Git (`npm run hooks:install` activates native Node 26 ESM `.githooks/`)

## Development Workflow

1. Create a feature branch or isolated `.worktrees/<task>` from `main`.
2. Install locked dev dependencies (`npm ci --ignore-scripts`) and enable hooks (`npm run hooks:install`).
3. Run the fast loop during development (`npm run verify:fast`, `< 5s`).
4. Before opening a PR, run the full local gate:
   - `npm run verify:fast -- --strict-clean`
   - `npm run test:contract`
   - `npm run check` (Oxfmt, Oxlint, TypeScript 7, LCOV floors, `secret:scan`, `validate:workspace`)
   - `npm run docs:upkeep`
   - `npm run test:coverage:diff`
5. Use Conventional Commits (`feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert(scope): summary`). Never bypass hooks with `--no-verify` or push directly to `main`.

## Policy & Security References

- [Approval Boundaries](./docs/00.workspace/04.quality/0001-approval-boundaries.md)
- [Git Workflow](./docs/00.workspace/03.process/0003-git-workflow.md)
- [QA & CI/CD Guide](./docs/05.operations/01.guides/0003-qa-cicd-workflow.md)
- [Security Policy](./.github/SECURITY.md)
