---
version: "1.1.1"
name: "Vault Related Notes"
description: "Obsidian desktop plugin showing related notes from a read-only Qdrant index, semantic search via the vault search CLI, and confirmed index updates."
source_design_system: "buenhyden/hy.design-system@3.16.3 (console archetype, operate surface mode, compact density)"
colors:
  primary-base: "#0B6485"
  primary-base-dark: "#4CC3E6"
  primary-soft: "rgba(11, 100, 133, 0.11)"
  primary-soft-dark: "rgba(76, 195, 230, 0.16)"
  canvas-base: "#F3F5F8"
  canvas-base-dark: "#080C14"
  surface-base: "#FFFFFF"
  surface-base-dark: "#121A28"
  surface-subtle: "#E9EDF2"
  surface-subtle-dark: "#0D131E"
  surface-elevated: "#E1E7EE"
  surface-elevated-dark: "#1A2435"
  text-primary: "#101820"
  text-primary-dark: "#EAF0F6"
  text-secondary: "#35424F"
  text-secondary-dark: "#A6B4C4"
  text-muted: "#54616F"
  text-muted-dark: "#8797AA"
  text-on-accent: "#FFFFFF"
  text-on-accent-dark: "#080C14"
  border-subtle: "rgba(16, 24, 32, 0.10)"
  border-subtle-dark: "rgba(234, 240, 246, 0.13)"
  border-control: "#64717F"
  border-control-dark: "#74859B"
  state-info: "#1D4FA8"
  state-info-dark: "#8AB4FA"
  state-success: "#14693F"
  state-success-dark: "#5CD697"
  state-warning: "#8A4B06"
  state-warning-dark: "#F0B848"
  state-error: "#B4202A"
  state-error-dark: "#F87B80"
typography:
  body-md:
    fontFamily: "var(--font-interface, system-ui, -apple-system, 'Segoe UI', sans-serif)"
    fontSize: "14px"
    lineHeight: 1.5
    fontWeight: 400
  heading-md:
    fontFamily: "var(--font-interface, system-ui, -apple-system, 'Segoe UI', sans-serif)"
    fontSize: "15px"
    lineHeight: 1.35
    fontWeight: 600
  meta-sm:
    fontFamily: "var(--font-interface, system-ui, -apple-system, 'Segoe UI', sans-serif)"
    fontSize: "12px"
    lineHeight: 1.4
    fontWeight: 400
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    background: colors.primary-base
    foreground: colors.surface-base
    radius: rounded.sm
    paddingInline: spacing.md
  panel-shell:
    background: colors.surface-base
    foreground: colors.text-primary
    paddingBlock: spacing.sm
    paddingInline: spacing.md
  list-item:
    border: colors.border-subtle
    paddingBlock: spacing.sm
    typography: typography.body-md
  status-badge:
    background: colors.primary-base
    foreground: colors.surface-base
    radius: rounded.pill
    typography: typography.meta-sm
  graph-canvas:
    centerFill: colors.primary-base
    edgeStroke: colors.text-muted
    linkedEdgeStroke: colors.primary-base
    labelColor: colors.text-muted
  search-input:
    border: colors.border-control
    radius: rounded.sm
    paddingInline: spacing.sm
---

# Design System

Single source of truth for visual tokens, typography, layout density, and interaction accessibility in **Vault Related Notes**.

This file derives its semantic tokens and UX constraints from `buenhyden/hy.design-system` (`v3.16.3`, `console` archetype, `Operate` surface mode, `compact` density) while respecting **ADR-0029** (public Obsidian desktop plugin, zero external runtime npm dependencies) by keeping Obsidian host CSS custom properties first and supplying `--vrn-*` `console` tokens as deterministic fallbacks.

## Brand & Style

Vault Related Notes is a precision, compact desktop sidebar and modal utility inside Obsidian (`Operate` surface mode). It opens directly into live controls and note relationships without promotional chrome or decorative badges, prioritizes fast scanning of note titles, paths, similarity scores, and graph topology, and blends seamlessly with the operator's active Obsidian theme while guaranteeing WCAG 2.2 AA legibility and keyboard operability.

## Colors

Obsidian host CSS variables take primary precedence so community and user themes apply naturally; `hy.design-system` `console` Daylight (light) and Midnight (`.theme-dark`) tokens act as deterministic fallbacks via scoped `--vrn-*` variables on `.vrn-view`, `.vrn-search`, and `.vrn-search-modal`.

| Role | Token | Obsidian Host Variable (Primary) | Daylight Fallback (`console`) | Midnight Fallback (`console`) |
| --- | --- | --- | --- | --- |
| Primary accent | `primary-base` | `--interactive-accent` | `#0B6485` | `#4CC3E6` |
| Soft accent tint | `primary-soft` | `color-mix` / fallback | `rgba(11, 100, 133, 0.11)` | `rgba(76, 195, 230, 0.16)` |
| Surface | `surface-base` | `--background-primary` | `#FFFFFF` | `#121A28` |
| Subtle surface | `surface-subtle` | `--background-secondary` | `#E9EDF2` | `#0D131E` |
| Primary text | `text-primary` | `--text-normal` | `#101820` | `#EAF0F6` |
| Muted text | `text-muted` | `--text-muted`, mixed with `--text-normal` | `#54616F` | `#8797AA` |
| Hairline divider | `border-subtle` | `--background-modifier-border` | `rgba(16, 24, 32, 0.10)` | `rgba(234, 240, 246, 0.13)` |
| Control border and graph edges (>= 3:1) | `border-control` | `--text-muted` | `#64717F` | `#74859B` |
| Vault Inbox node | `state-warning` | `--color-orange` | `#8A4B06` | `#F0B848` |
| Vault ZK node | `state-info` | `--color-blue` | `#1D4FA8` | `#8AB4FA` |
| Vault PARA node | `state-success` | `--color-green` | `#14693F` | `#5CD697` |
| Custom folder cat-1..4 | `vrn-cat-1..4` | `--color-purple` / `--color-cyan` / `--color-red` / `--color-yellow` | `#7A4E6D` / `#4A5D82` / `#BF5E44` / `#B27A2E` | `#C292B4` / `#8CA3CE` / `#E2856B` / `#DFA95B` |
| Error / danger | `state-error` | `--text-error` | `#B4202A` | `#F87B80` |

- Contrast floor: normal text `>= 4.5:1`, UI controls and focus rings `>= 3.0:1` (WCAG 2.2 AA).
- Non-hue-only signaling: graph node groups pair color with legend labels; linked edges pair accent color with thicker solid stroke versus dashed peer edges; list items pair the `링크됨` badge text with accent fill.
- Readable host colours: `--vrn-text-2`, `--vrn-strong`, `--vrn-link-ink` and `--vrn-node-*` mix `--text-normal` into the host colour with `color-mix`, so the floor holds in the default and Minimal themes in both modes; a unit test checks the ratios. Text on an accent fill uses the opaque `--vrn-surface`, not a host background, which wallpaper snippets make translucent.
- High-contrast reinforcement: `@media (prefers-contrast: more)` raises the share of `--text-normal` in those mixes and draws dividers in `--text-muted`, so it also works when a theme sets every host variable.
- Target size: buttons, selects and legend chips are at least 24px high (WCAG 2.5.8).

## Typography

- **Interface family**: inherits Obsidian's `--font-interface` with system sans-serif fallback.
- **Metadata floor**: UI metadata (`.vrn-meta`, `.vrn-score`, `.vrn-excerpt`, `.vrn-legend`, `.vrn-hint`, `.vrn-badge`) enforces `>= 12px` via `max(var(--font-ui-smaller, 12px), 12px)` per `hy.design-system` readability standards.
- **Numeric alignment**: similarity scores (`.vrn-score`) use `font-variant-numeric: tabular-nums`.
- **Korean copy wrapping**: `.vrn-view`, `.vrn-search`, and `.vrn-search-modal` apply `word-break: keep-all` with `overflow-wrap: anywhere` on file paths and excerpts so Korean labels stay clean while long vault paths never overflow the sidebar.

## Layout & Spacing

Compact desktop sidebar density (`Operate` mode):

- `xs: 4px`: tight action gaps, legend dot spacing, excerpt top offset.
- `sm: 8px`: panel vertical padding, header action gap, status spacing, list row vertical rhythm.
- `md: 12px`: panel horizontal padding, legend item gap.
- `lg: 16px` / `xl: 24px`: modal content spacing and section separation (inherited from Obsidian modals/settings).

## Elevation & Depth

Flat hairline-inset hierarchy inside Obsidian panes:

- List rows use `1px` bottom hairline borders (`--background-modifier-border` / `--vrn-rim`).
- Modals (`SearchModal`, `IndexModal`) and context menus (`Menu`) inherit Obsidian's native top-layer elevation and scrim rather than declaring custom arbitrary `z-index` values.

## Shapes

- `sm: 8px`: buttons, search input, compact controls.
- `md: 12px`: cards or elevated surfaces when needed.
- `lg: 16px`: modal containers (Obsidian native).
- `pill: 9999px`: inline status badges (`.vrn-badge`) and legend dots (`.vrn-key::before`).

## Components

- **Panel Shell (`.vrn-view`, `.vrn-head`, `.vrn-title`, `.vrn-actions`, `.vrn-pin`)**: compact header with active note title, pin toggle button (`.vrn-pin`, `aria-pressed`), mode toggle button (`.vrn-toggle`), and `⋯` overflow menu icon button (`.vrn-menu`, explicit `aria-label="메뉴"`).
- **Filter & Sort Bar (`.vrn-controls`, `.vrn-filter-input`, `.vrn-filter-chip`, `.vrn-sort`)**: client-side keyword search input, `미링크만` toggle chip synced across list and graph modes, and inline sort selector (`유사도순`, `미링크 우선`, `제목순`, `경로순`) that update `.vrn-body` without tearing down the focused filter input.
- **Related List (`.vrn-list`, `.vrn-link`, `.vrn-score`, `.vrn-badge`, `.vrn-meta`, `.vrn-excerpt`, `.vrn-item-actions`)**: scannable vertical rows showing clickable note link, right-aligned tabular score, `링크됨` pill badge for existing wikilinks, path/heading metadata, optional one-line excerpt, and compact per-item quick actions (`링크 삽입` for unlinked notes, `복사`).
- **Force Graph & Inspector (`.vrn-graph-toolbar`, `.vrn-graph`, `.vrn-node-group`, `.vrn-edge`, `.vrn-edge-linked`, `.vrn-edge-peer`, `.vrn-inspector`, `.vrn-legend`, `.vrn-hint`)**: canvas toolbar (`+`, `−`, `맞춤`, `라벨`, `피어선`), auto-fit viewBox, collision-adjusted labels, score-proportional spoke width, dynamic top-level folder color palette (`vrn-inbox`/`vrn-zk`/`vrn-para`/`vrn-cat-1..4`/`vrn-other`), interactive `<button>` legend filter chips, right-click node context menu, persistent compact `.vrn-inspector` strip with quick actions (`열기`, `새 탭`, `링크 복사`, `링크 삽입`), pointer-tracked node drag and pan, wheel and keyboard (`+`/`-`/`0`) zoom/reset, hover/focus neighborhood dimming, and reduced-motion suppression.
- **Inline Status Action (`.vrn-inline-action`)**: compact accent button rendered inside stale-index `.vrn-status` notices in both panel and search modal to launch the confirmed index update flow, with visible `:focus-visible` outline.
- **Search Modal (`.vrn-search`, `.vrn-search-modal`)**: full-width text input with visible focus ring, status region with optional inline index action, and clickable result list reusing `.vrn-list` (with optional `.vrn-excerpt`, hover preview, and drag-to-link).
- **Index Confirmation Modal & Settings Tab**: uses native Obsidian `Modal`, `Setting`, `mod-cta`, and `mod-warning` affordances for preview counts, explicit confirmation, and live `갱신`/`중지` status.

## Do's and Don'ts

- **Do** keep Obsidian host CSS variables first and use `--vrn-*` `hy.design-system` `console` tokens as fallbacks. The one exception is text on accent fills (see Colors).
- **Do** preserve keyboard focus rings (`:focus-visible`), `aria-label` on icon-only buttons and SVG nodes, and `@media (prefers-reduced-motion: reduce)`.
- **Don't** add `@buenhyden/design-tokens` or `@buenhyden/design-system` as runtime dependencies in this public Obsidian plugin (`ADR-0029`).
- **Don't** hardcode raw color literals inside CSS rules outside the scoped `--vrn-*` fallback token declarations, and don't convey state by hue alone.

## Related Documents

- **Frontend Role**: `.agents/roles/frontend-engineer.md`
- **Design System Policy**: `docs/00.workspace/04.quality/0003-design-system.md`
- **Architecture Hub**: `docs/02.architecture/README.md`
- **Spec Packages Hub**: `docs/03.specs/README.md`
