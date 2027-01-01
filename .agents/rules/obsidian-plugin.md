---
name: obsidian-plugin
trigger: glob
globs:
  - "src/**"
  - "styles.css"
  - "manifest.json"
  - "esbuild.config.mjs"
  - "tests/application/**"
description: Architecture, security, theme, and verification invariants for Vault Related Notes Obsidian desktop plugin files.
---

# Obsidian Plugin Invariants

- Preserve strict one-way layering: `src/main.ts -> src/wiki.ts -> src/core.ts`. Never import `obsidian` inside `src/core.ts` or `src/wiki.ts`.
- Keep zero external runtime npm dependencies (`WS-AD-0003`), `isDesktopOnly: true`, no child processes, and no `process.env` reads in `src/` (enforced by `.oxlintrc.json` `node/no-process-env` and `no-restricted-imports`).
- Store Wiki URL and read-only token only in Obsidian `SecretStorage`; keep `data.json` free of credentials and never accept or forward write/admin keys.
- Never transmit note body text to the Wiki API; always enforce the mandatory `**/R-Personal-Briefing` exclusion and sanitize error messages against leaking URLs, tokens, or raw server bodies.
- Keep Obsidian host CSS variables primary in `styles.css` with `--vrn-*` `DESIGN.md` console fallbacks, WCAG 2.2 AA contrast, keyboard `:focus-visible`, `aria-label` on icon/SVG controls, and `@media (prefers-reduced-motion: reduce)`.
- Run `npm run format`, `npm run verify:fast`, `npm run test:contract`, `npm run check`, and `npm run test:coverage:diff` after edits, maintaining `src/core.ts >= 90%`, `src/wiki.ts >= 90%`, `main.js >= 95%`, and PR diff coverage `>= 90%`.
