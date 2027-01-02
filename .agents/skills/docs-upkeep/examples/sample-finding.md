# Sample Hygiene Finding

- **Defect Class**: `stale-or-drift`
- **Path**: `docs/05.operations/01.guides/0003-qa-cicd-workflow.md`
- **Finding**: Cited legacy `scripts/ws.sh` instead of `npm run check` and `npm run validate:workspace`.
- **Disposition**: Updated command table to native Node 26 ESM scripts and re-verified with `npm run docs:upkeep` (exit `0`).
