// Pure logic of the plugin: no Obsidian import, so tests load this file directly.
export const VIEW_TYPE = "vault-related-notes";
export const LIMIT = 10;
export const MIN_LIMIT = 1;
export const MAX_LIMIT = 50;
export const MIN_SCORE = 0;
export const MAX_SCORE = 1;

export interface Settings {
  wikiProject: string;
  wikiMinScore: number;
  exclude: string;
  limit: number;
  showExcerpt: boolean;
}

export const DEFAULTS: Settings = {
  wikiProject: "",
  wikiMinScore: MIN_SCORE,
  exclude: "AGENTS.md\nCLAUDE.md",
  limit: LIMIT,
  showExcerpt: true,
};

export interface SendRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  contentType: string;
  body: string;
  throw: boolean;
}

export interface SendResponse {
  status: number;
  headers?: Record<string, string>;
  json?: unknown;
}

export type Send = (request: SendRequest) => Promise<SendResponse>;

export interface Item {
  path: string;
  title: string;
  heading: string;
  excerpt: string;
  score: number;
}

/** [i, j, cosine similarity] between two items' best chunks. */
export type Edge = [number, number, number];

export interface Related {
  items: Item[];
  edges: Edge[];
  /** What to tell the user beside the notes. */
  message?: string;
}

export interface XY {
  x: number;
  y: number;
}

export type SortOrder = "score" | "unlinked" | "title" | "path";
export type LinkState = "all" | "linked" | "unlinked";

export interface PanelFilter {
  query?: string;
  unlinkedOnly?: boolean;
  linkState?: LinkState;
  hiddenGroups?: Iterable<string>;
  sort?: SortOrder;
}

export interface FolderGroup {
  key: string;
  cls: string;
  label: string;
}

export interface ViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface EdgeStyle {
  width: number;
}

// A clear invalidates pending writes as well as already cached entries.
export class RevisionCache<T> {
  private revision = 0;
  private values = new Map<string, T>();

  clear() {
    this.revision++;
    this.values.clear();
  }

  has(path: string) {
    return this.values.has(path);
  }

  async get(path: string, load: () => Promise<T>): Promise<T> {
    if (this.values.has(path)) return this.values.get(path)!;
    const revision = this.revision;
    const value = await load();
    if (revision === this.revision) this.values.set(path, value);
    return value;
  }
}

export const core = {
  httpsUrl(value?: string): string {
    try {
      const url = new URL(value || "");
      if (url.protocol === "https:" && !url.username && !url.password && !/[?#]/u.test(url.href)) {
        return url.href.replace(/\/+$/u, "");
      }
    } catch {
      // Empty or malformed settings must not produce a network request.
    }
    return "";
  },

  normalizeLimit(value: unknown, fallback = LIMIT): number {
    if (value === null || value === undefined || (typeof value === "string" && !value.trim()))
      return fallback;
    const parsed = typeof value === "number" ? value : Number(String(value).trim());
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(MAX_LIMIT, Math.max(MIN_LIMIT, Math.round(parsed)));
  },

  normalizeMinScore(value: unknown, fallback = MIN_SCORE): number {
    if (value === null || value === undefined || (typeof value === "string" && !value.trim()))
      return fallback;
    const parsed = typeof value === "number" ? value : Number(String(value).trim());
    if (!Number.isFinite(parsed)) return fallback;
    const clamped = Math.min(MAX_SCORE, Math.max(MIN_SCORE, parsed));
    return Math.round(clamped * 100) / 100;
  },

  isNewTabModifier(
    event: { ctrlKey?: boolean; metaKey?: boolean },
    platform: string = process.platform,
  ): boolean {
    return platform === "darwin" ? Boolean(event.metaKey) : Boolean(event.ctrlKey || event.metaKey);
  },

  isVaultMarkdownPath(value: unknown): value is string {
    return (
      typeof value === "string" &&
      value.endsWith(".md") &&
      !value.includes("\0") &&
      !/[:\\]/u.test(value) &&
      value.split("/").every((part) => part && part !== "." && part !== "..")
    );
  },

  patterns(value: unknown): string[] {
    return String(value ?? "")
      .split(/[,\n]/u)
      .map((p) => p.trim())
      .filter(Boolean);
  },

  // Same meaning as isExcluded in the vault's search CLI:
  // a folder or file path, a file name at any depth, or a glob (no "/" = file name).
  // The personal bundle is excluded whatever the patterns say (isPersonalBundlePath there).
  excluded(file: string, patterns: string[]): boolean {
    if (/(?:^|[\\/])R-Personal-Briefing(?:[\\/]|$)/iu.test(file)) return true;
    const name = file.split("/").pop() ?? "";
    return patterns.some((raw) => {
      const p = raw.trim().replace(/^\/+|\/+$/gu, "");
      if (!p) return false;
      if (/[*?]/u.test(p)) {
        const source = p
          .split(/(\*\*\/?|\*|\?)/u)
          .map((part) =>
            part === "**/"
              ? "(?:.*/)?"
              : part === "**"
                ? ".*"
                : part === "*"
                  ? "[^/]*"
                  : part === "?"
                    ? "[^/]"
                    : part.replace(/[.+^${}()|[\]\\]/gu, "\\$&"),
          )
          .join("");
        return new RegExp(`^${source}$`, "u").test(p.includes("/") ? file : name);
      }
      return file === p || file.startsWith(`${p}/`) || (!p.includes("/") && name === p);
    });
  },

  // For display only: a character that cannot be seen becomes its code, such as [U+200B].
  // Tab, line breaks, and the joiner and variation selectors inside an emoji stay.
  // ponytail: a flag made of tag characters shows their codes, since the same ones can hide text.
  visible(text: string): string {
    // String(): a stored title is not checked and can be a number.
    return String(text).replace(
      /(?![\t\n\r]|(?<=\p{Extended_Pictographic})[\uFE0E\uFE0F]|\uFE0F\u20E3|(?<=\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F)\u200D\p{Extended_Pictographic})[\p{Cc}\p{Default_Ignorable_Code_Point}\p{Zl}\p{Zp}\u2800\uFFF9-\uFFFB]/gu,
      (c) => `[U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}]`,
    );
  },

  // The line under a title: the path and the matched heading.
  place(path: string, heading?: string): string {
    return core.visible(heading ? `${path} › ${heading}` : path);
  },

  // Single wikilink for pasting or inserting into a note.
  wikilink(item: Pick<Item, "path" | "title">): string {
    return `[[${item.path.replace(/\.md$/u, "")}|${item.title}]]`;
  },

  // Markdown list of wikilinks, for pasting into a note.
  linkList(items: Pick<Item, "path" | "title">[]): string {
    return items.map((i) => `- ${core.wikilink(i)}`).join("\n");
  },

  excerpt(text: unknown, max = 160): string {
    const flat = String(text || "")
      .replace(/^#{1,6}\s+.*$/gmu, "")
      // U+FEFF counts as a space in JavaScript; keep it, so that it can be shown.
      .replace(/[^\S\uFEFF]+/gu, " ")
      .replace(/^ | $/gu, "");
    return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
  },

  // Obsidian-graph-like settling: each note keeps a radius set by its score, close
  // neighbours pull together, and every pair keeps a minimum gap. Deterministic.
  forceLayout(items: Pick<Item, "score">[], edges: Edge[], iterations = 300): XY[] {
    if (!items.length) return [];
    const start = core.layout(items);
    const pts = start.map((p) => ({ x: p.x, y: p.y }));
    const scores = items.map((i) => i.score);
    const hi = Math.max(...scores);
    const span = hi - Math.min(...scores) || 1;
    const target = items.map((item) => 42 + (46 * (hi - item.score)) / span);
    const GAP = 26;
    for (let step = 0; step < iterations; step++) {
      const cool = 1 - step / iterations;
      pts.forEach((p, i) => {
        const dx = p.x - 100;
        const dy = p.y - 100;
        const d = Math.hypot(dx, dy) || 1;
        const f = 0.12 * cool * (target[i] - d);
        p.x += (dx / d) * f;
        p.y += (dy / d) * f;
      });
      for (const [a, b] of edges) {
        const dx = pts[b].x - pts[a].x;
        const dy = pts[b].y - pts[a].y;
        const d = Math.hypot(dx, dy) || 1;
        const f = 0.03 * cool * (d - 34);
        pts[a].x += (dx / d) * f;
        pts[a].y += (dy / d) * f;
        pts[b].x -= (dx / d) * f;
        pts[b].y -= (dy / d) * f;
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[j].x - pts[i].x;
          const dy = pts[j].y - pts[i].y;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d >= GAP) continue;
          const push = (GAP - d) / 2;
          pts[i].x -= (dx / d) * push;
          pts[i].y -= (dy / d) * push;
          pts[j].x += (dx / d) * push;
          pts[j].y += (dy / d) * push;
        }
      }
      for (const p of pts) {
        p.x = Math.min(190, Math.max(10, p.x));
        p.y = Math.min(190, Math.max(10, p.y));
      }
    }
    return pts;
  },

  // Radial layout in a 200x200 box: the open note in the centre, closer notes nearer it,
  // spread by the golden angle so notes of similar rank do not sit side by side.
  layout(items: Pick<Item, "score">[]): (XY & { angle: number })[] {
    const scores = items.map((i) => i.score);
    const hi = Math.max(...scores);
    const span = hi - Math.min(...scores) || 1;
    return items.map((item, i) => {
      const angle = -Math.PI / 2 + i * 2.399963;
      const r = 45 + (45 * (hi - item.score)) / span;
      return { x: 100 + r * Math.cos(angle), y: 100 + r * Math.sin(angle), angle };
    });
  },

  rootClass(path: string): string {
    const root = path.split("/")[0];
    return (
      (
        { "10_Inbox": "vrn-inbox", "20_ZK": "vrn-zk", "30_PARA": "vrn-para" } as Record<
          string,
          string
        >
      )[root] || "vrn-other"
    );
  },

  folderGroup(notePath: string): FolderGroup {
    if (!notePath.includes("/")) return { key: "__other__", cls: "vrn-other", label: "기타" };
    const root = notePath.split("/")[0];
    if (root === "10_Inbox") return { key: root, cls: "vrn-inbox", label: "Inbox" };
    if (root === "20_ZK") return { key: root, cls: "vrn-zk", label: "ZK" };
    if (root === "30_PARA") return { key: root, cls: "vrn-para", label: "PARA" };
    let hash = 0;
    for (let i = 0; i < root.length; i++) hash = (hash * 31 + root.charCodeAt(i)) >>> 0;
    return { key: root, cls: `vrn-cat-${(hash % 4) + 1}`, label: core.visible(root) };
  },

  filterAndSort(
    items: Item[],
    isLinked: (path: string) => boolean,
    options: PanelFilter = {},
  ): Item[] {
    const hidden = new Set(options.hiddenGroups ?? []);
    const q = (options.query ?? "").trim().toLowerCase();
    const linkState: LinkState = options.unlinkedOnly ? "unlinked" : (options.linkState ?? "all");
    const sort: SortOrder = options.sort ?? "score";
    const kept = items.filter((item) => {
      const linked = isLinked(item.path);
      if (linkState === "linked" && !linked) return false;
      if (linkState === "unlinked" && linked) return false;
      if (hidden.size && hidden.has(core.folderGroup(item.path).key)) return false;
      if (
        q &&
        !`${item.title}\n${item.path}\n${item.heading}\n${item.excerpt}`.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
    return [...kept].sort((a, b) => {
      if (sort === "unlinked")
        return Number(isLinked(a.path)) - Number(isLinked(b.path)) || b.score - a.score;
      if (sort === "title") return a.title.localeCompare(b.title, "ko") || b.score - a.score;
      if (sort === "path") return a.path.localeCompare(b.path, "ko") || b.score - a.score;
      return b.score - a.score;
    });
  },

  filterGraph(
    result: Related,
    isLinked: (path: string) => boolean,
    options: PanelFilter = {},
  ): Related {
    const kept = core.filterAndSort(result.items, isLinked, options);
    const indexByPath = new Map(kept.map((item, idx) => [item.path, idx]));
    const edges: Edge[] = [];
    for (const [a, b, s] of result.edges) {
      const na = indexByPath.get(result.items[a]?.path ?? "");
      const nb = indexByPath.get(result.items[b]?.path ?? "");
      if (na !== undefined && nb !== undefined && na !== nb) edges.push([na, nb, s]);
    }
    return { ...result, items: kept, edges };
  },

  fitViewBox(points: XY[], pad = 34): ViewBox {
    let minX = 100;
    let maxX = 100;
    let minY = 100;
    let maxY = 100;
    for (const p of points) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
    let w = maxX - minX + pad * 2;
    let h = maxY - minY + pad * 2 + 10;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2 + 5;
    w = Math.max(120, w);
    h = Math.max(120, h);
    const round = (n: number) => Math.round(n * 100) / 100;
    return { x: round(cx - w / 2), y: round(cy - h / 2), w: round(w), h: round(h) };
  },

  labelOffsets(points: XY[], labels: string[]): XY[] {
    const pos = points.map((p) => ({ x: p.x, y: p.y + 12 }));
    const widths = labels.map((label) => Math.max(18, Math.min(64, label.length * 4.6)));
    const H = 9.5;
    for (let pass = 0; pass < 12; pass++) {
      for (let i = 0; i < pos.length; i++) {
        // Avoid overlapping the centre node & label around (100, 106).
        const dxC = pos[i].x - 100;
        const dyC = pos[i].y - 106;
        const halfWC = widths[i] / 2 + 27;
        const halfHC = H / 2 + 10;
        if (Math.abs(dxC) < halfWC && Math.abs(dyC) < halfHC) {
          const push = (halfHC - Math.abs(dyC)) * 0.6;
          pos[i].y += dyC >= 0 ? push : -push;
        }
      }
      for (let i = 0; i < pos.length; i++) {
        for (let j = i + 1; j < pos.length; j++) {
          const dx = pos[j].x - pos[i].x;
          const dy = pos[j].y - pos[i].y;
          const halfW = (widths[i] + widths[j]) / 2 + 2;
          if (Math.abs(dx) >= halfW || Math.abs(dy) >= H) continue;
          const overlapY = H - Math.abs(dy);
          const dir = dy === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(dy);
          const shift = overlapY * 0.55;
          pos[i].y -= dir * shift;
          pos[j].y += dir * shift;
        }
      }
      for (let i = 0; i < pos.length; i++) {
        pos[i].x = Math.min(points[i].x + 18, Math.max(points[i].x - 18, pos[i].x));
        pos[i].y = Math.min(points[i].y + 24, Math.max(points[i].y - 16, pos[i].y));
      }
    }
    const round = (n: number) => Math.round(n * 100) / 100;
    return pos.map((p) => ({ x: round(p.x), y: round(p.y) }));
  },

  edgeStyle(score: number, minScore: number, maxScore: number): EdgeStyle {
    const t =
      maxScore > minScore
        ? Math.min(1, Math.max(0, (score - minScore) / (maxScore - minScore)))
        : 1;
    return {
      width: Number((0.55 + 1.3 * t).toFixed(2)),
    };
  },
};
