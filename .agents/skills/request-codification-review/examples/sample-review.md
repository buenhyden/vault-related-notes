# Sample Periodic Codification Review

- **Input**: 2 recurring briefs requesting prohibition of `process.env` reads in `src/`.
- **Decision**: Promoted to `zero-token-guard` (`node/no-process-env` in `.oxlintrc.json`) with seeded negative-control probe in `tests/application/plugin-contract.test.mjs`.
