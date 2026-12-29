// Pure logic of the plugin: no Obsidian import, so tests load this file directly.
import path from "node:path";

export const VIEW_TYPE = "vault-related-notes";
export const LIMIT = 10;
export const MIN_LIMIT = 1;
export const MAX_LIMIT = 50;
export const MIN_SCORE = 0;
export const MAX_SCORE = 1;
export const DEFAULT_QUERY_TIMEOUT_MS = 30_000;
const MAX_SOURCE_CHUNKS = 16;
// A peer link is drawn only when two neighbours are closer to each other than the open
// note is to its best match; embedding scores sit high (0.8–0.99), so a fixed cut-off fails.
const EDGE_MIN = 0.6; // floor for an empty or very weak neighbour set
const MAX_EDGES = 10;
export const DEFAULT_CLI = "scripts/ops/vault-semantic-search.mjs";
export const DEFAULT_ENV_FILE = ".env";

export interface Settings {
  collection: string;
  exclude: string;
  limit: number;
  minScore: number;
  showExcerpt: boolean;
  ollamaUrl: string;
  nodePath: string;
  cliPath: string;
  envFile: string;
}

export const DEFAULTS: Settings = {
  collection: "",
  exclude: "AGENTS.md\nCLAUDE.md",
  limit: LIMIT,
  minScore: MIN_SCORE,
  showExcerpt: true,
  ollamaUrl: "",
  nodePath: "node",
  cliPath: DEFAULT_CLI,
  envFile: DEFAULT_ENV_FILE,
};

/** Settings plus values from SecretStorage. */
export type Saved = Partial<Settings> & { url?: string; basic?: string; key?: string };
export type Env = Record<string, string | undefined>;

export interface Config {
  url: string;
  collection: string;
  headers: Record<string, string>;
}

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
  json?: { result?: unknown; status?: unknown };
}

export type Send = (request: SendRequest) => Promise<SendResponse>;
export type Call = (route: string, body: unknown) => Promise<any>;

export interface Point {
  id: string | number;
  score: number;
  vector?: number[] | null;
  payload?: {
    path?: string;
    title?: string;
    heading?: string;
    text?: string;
    embed_contract?: string;
    file_sha256?: string;
  };
}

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
  withheld?: number;
}

type SearchRow = { path: string; score: number; title?: string; heading?: string; text?: string | null } &
  ({ source: "current"; file_sha256: string } | { source: "changed" });

export interface XY {
  x: number;
  y: number;
}

type Grouped = Item & { id: Point["id"] };

// A clear invalidates pending writes as well as already cached entries.
export class RevisionCache<T> {
  private revision = 0;
  private values = new Map<string, T>();

  clear() {
    this.revision++;
    this.values.clear();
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
  qdrantUrl(value?: string): string {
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

  // Values saved in the settings tab win; user environment variables are the fallback.
  // URL, Basic credentials and key come from SecretStorage, not data.json.
  readConfig(env: Env, saved: Saved = {}): Config {
    const basic = saved.basic || env.VAULT_SEARCH_QDRANT_BASIC_AUTH || "";
    const key = saved.key || env.VAULT_RELATED_QDRANT_API_KEY || "";
    return {
      url: core.qdrantUrl(saved.url || env.VAULT_SEARCH_QDRANT_URL),
      collection: saved.collection || env.VAULT_SEARCH_COLLECTION || "vault-notes",
      headers: {
        ...(basic ? { authorization: `Basic ${Buffer.from(basic, "utf8").toString("base64")}` } : {}),
        ...(key ? { "api-key": key } : {}),
      },
    };
  },

  // Pass only the runtime essentials and the supported CLI's read-side inputs.
  cliEnv(env: Env, saved: Saved): Env {
    const names = new Map(Object.keys(env).map((key) => [key.toUpperCase(), key]));
    const inherited = (key: string) => env[names.get(key) ?? key];
    const set: Env = {
      VAULT_SEARCH_OLLAMA_URL: saved.ollamaUrl || inherited("VAULT_SEARCH_OLLAMA_URL"),
      VAULT_SEARCH_QDRANT_URL: core.qdrantUrl(saved.url || inherited("VAULT_SEARCH_QDRANT_URL")),
      VAULT_SEARCH_QDRANT_BASIC_AUTH: saved.basic || inherited("VAULT_SEARCH_QDRANT_BASIC_AUTH"),
      VAULT_SEARCH_QDRANT_READ_KEY: saved.key || inherited("VAULT_RELATED_QDRANT_API_KEY") || inherited("VAULT_SEARCH_QDRANT_READ_KEY"),
      VAULT_SEARCH_COLLECTION: saved.collection || inherited("VAULT_SEARCH_COLLECTION"),
      VAULT_SEARCH_MODEL: inherited("VAULT_SEARCH_MODEL"),
      VAULT_SEARCH_EXCLUDE: inherited("VAULT_SEARCH_EXCLUDE"),
    };
    const out = core.indexEnv(env);
    for (const [k, v] of Object.entries(set)) if (v) out[k] = v;
    if (set.VAULT_SEARCH_EXCLUDE === "") out.VAULT_SEARCH_EXCLUDE = "";
    return out;
  },

  // What Node itself needs. The index child gets only this: Node loads the addresses and keys
  // from the env file, whose values an inherited variable would override.
  indexEnv(env: Env): Env {
    const names = new Map(Object.keys(env).map((key) => [key.toUpperCase(), key]));
    const out: Env = { NODE_USE_SYSTEM_CA: "1" };
    for (const key of ["PATH", "PATHEXT", "SYSTEMROOT", "WINDIR", "TMP", "TEMP", "TMPDIR", "NODE_EXTRA_CA_CERTS"]) {
      const value = env[names.get(key) ?? key];
      if (value) out[key] = value;
    }
    return out;
  },

  // The search CLI: an absolute path as given, a relative one from the vault root,
  // the default when the setting is empty.
  cliScript(vault: string, setting: string | undefined): string {
    return core.vaultPath(vault, setting, DEFAULT_CLI);
  },

  vaultPath(vault: string, setting: string | undefined, fallback: string): string {
    const value = (setting || "").trim() || fallback;
    return path.isAbsolute(value) ? value : path.join(vault, value);
  },

  normalizeLimit(value: unknown, fallback = LIMIT): number {
    if (value === null || value === undefined || (typeof value === "string" && !value.trim())) return fallback;
    const parsed = typeof value === "number" ? value : Number(String(value).trim());
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(MAX_LIMIT, Math.max(MIN_LIMIT, Math.round(parsed)));
  },

  normalizeMinScore(value: unknown, fallback = MIN_SCORE): number {
    if (value === null || value === undefined || (typeof value === "string" && !value.trim())) return fallback;
    const parsed = typeof value === "number" ? value : Number(String(value).trim());
    if (!Number.isFinite(parsed)) return fallback;
    const clamped = Math.min(MAX_SCORE, Math.max(MIN_SCORE, parsed));
    return Math.round(clamped * 100) / 100;
  },

  isNewTabModifier(event: { ctrlKey?: boolean; metaKey?: boolean }, platform: string = process.platform): boolean {
    return platform === "darwin" ? Boolean(event.metaKey) : Boolean(event.ctrlKey || event.metaKey);
  },

  // The CLI prints one JSON document (summary or results) on stdout.
  parseCliJson(stdout: unknown): any {
    const text = String(stdout).trim();
    try {
      return JSON.parse(text);
    } catch {
      const last = text.split(/\r?\n/u).filter(Boolean).at(-1) || "";
      return JSON.parse(last);
    }
  },

  // The summary line of the CLI's index command.
  indexSummary(value: unknown): { files: number; changed: number; deleted: number } {
    const { files, skipped, deleted_paths: deleted } = (value ?? {}) as Record<string, unknown>;
    const count = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;
    if (!count(files) || !count(skipped) || !count(deleted) || skipped > files) {
      throw new Error("색인 CLI 응답 계약이 호환되지 않습니다. CLI와 플러그인 버전을 확인하세요.");
    }
    return { files, changed: files - skipped, deleted };
  },

  isVaultMarkdownPath(value: unknown): value is string {
    return typeof value === "string" && value.endsWith(".md") && !value.includes("\0") && !/[:\\]/u.test(value) &&
      value.split("/").every((part) => part && part !== "." && part !== "..");
  },

  isSearchRow(value: unknown): value is SearchRow {
    if (!value || typeof value !== "object") return false;
    const row = value as Partial<SearchRow>;
    if (!core.isVaultMarkdownPath(row.path) || !Number.isFinite(row.score) ||
        (row.title !== undefined && typeof row.title !== "string") ||
        (row.heading !== undefined && typeof row.heading !== "string") ||
        (row.text !== undefined && row.text !== null && typeof row.text !== "string")) return false;
    return row.source === "changed" || (row.source === "current" &&
      typeof row.file_sha256 === "string" && /^[a-f0-9]{64}$/u.test(row.file_sha256));
  },

  patterns(value: unknown): string[] {
    return String(value ?? "")
      .split(/[,\n]/u)
      .map((p) => p.trim())
      .filter(Boolean);
  },

  // Same meaning as isExcluded in the vault's search CLI:
  // a folder or file path, a file name at any depth, or a glob (no "/" = file name).
  excluded(file: string, patterns: string[]): boolean {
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

  // Markdown list of wikilinks, for pasting into a note.
  linkList(items: Pick<Item, "path" | "title">[]): string {
    return items.map((i) => `- [[${i.path.replace(/\.md$/u, "")}|${i.title}]]`).join("\n");
  },

  excerpt(text: unknown, max = 160): string {
    const flat = String(text || "")
      .replace(/^#{1,6}\s+.*$/gmu, "")
      .replace(/\s+/gu, " ")
      .trim();
    return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
  },

  // Returns async (route, body) => result, with errors that carry no secret.
  client(config: Config, send: Send): Call {
    return async (route, body) => {
      const url = core.qdrantUrl(config.url);
      if (!url) throw new Error("Qdrant HTTPS 주소가 필요합니다.");
      const response = await send({
        url: `${url}/collections/${encodeURIComponent(config.collection)}${route}`,
        method: "POST",
        headers: { ...config.headers, accept: "application/json" },
        contentType: "application/json",
        body: JSON.stringify(body),
        throw: false,
      });
      const type = response.headers?.["content-type"] || response.headers?.["Content-Type"] || "";
      if (type.includes("text/html") && response.status < 500) throw new Error("로그인 페이지가 돌아왔습니다. 기계 접근 경로가 아닙니다");
      if (response.status === 404) return null;
      if (response.status < 200 || response.status >= 300) throw new Error(`Qdrant HTTP ${response.status}${core.failureReason(response, config)}`);
      return response.json?.result;
    };
  },

  // The server's own reason for a failed request, short and without the credentials we sent.
  failureReason(response: SendResponse, config: Config): string {
    let text: unknown;
    try {
      // Obsidian parses the body in this getter, so a page that is not JSON throws here.
      text = (response.json?.status as { error?: unknown } | undefined)?.error;
    } catch {
      return "";
    }
    if (typeof text !== "string" || !text.trim()) return "";
    if (/timed? ?out/iu.test(text)) return ": 서버가 제한 시간 안에 요청을 끝내지 못했습니다. 서버의 디스크와 부하를 확인하세요";
    const basic = config.headers.authorization?.slice("Basic ".length) ?? "";
    const pair = Buffer.from(basic, "base64").toString("utf8");
    for (const secret of [config.headers["api-key"], basic, pair, pair.slice(pair.indexOf(":") + 1)]) {
      if (secret) text = (text as string).replaceAll(secret, "***");
    }
    return `: ${(text as string).replace(/\s+/gu, " ").trim().slice(0, 200)}`;
  },

  // Sends the panel's own requests for any stored note: a read alone can work while the
  // vector search fails.
  async checkSearch(call: Call): Promise<"missing" | "empty" | "unusable" | "ok"> {
    const page = await call("/points/scroll", { limit: 1, with_payload: ["path"], with_vector: false });
    if (!page) return "missing";
    const notePath: string | undefined = page.points?.[0]?.payload?.path;
    if (!notePath) return "empty";
    const result = await core.related(async (route, body) => {
      const answer = await call(route, body);
      if (!answer) throw new Error("검색 경로가 없습니다 (HTTP 404)");
      return answer;
    }, notePath, LIMIT, [], async () => true);
    return result ? "ok" : "unusable";
  },

  // null: the note is not indexed. Otherwise { items, edges }: up to `limit` other notes
  // (best chunk each, outside `exclude`, at or above `minScore`) and the neighbour pairs whose best chunks are close.
  async related(call: Call, notePath: string, limit = LIMIT, exclude: string[] = [],
    isCurrent?: (path: string, sha: string) => Promise<boolean>, minScore = MIN_SCORE): Promise<Related | null> {
    if (core.excluded(notePath, exclude)) return null;
    const own = await call("/points/scroll", {
      filter: { must: [{ key: "path", match: { value: notePath } }] },
      limit: MAX_SOURCE_CHUNKS,
      with_payload: ["embed_contract", "file_sha256"],
      with_vector: false,
    });
    // Neighbours come only from vectors made under one embedding contract (model digest,
    // chunker, input format, schema). A note indexed before contracts existed is shown as
    // not indexed; a note half re-indexed averages only its chunks of the first contract.
    // The contract most of the note's chunks carry; a half re-indexed note leans to the
    // side the index run has reached, not to whichever chunk the scroll returns first.
    const ownPoints: Point[] = own?.points || [];
    if (isCurrent) {
      const hashes = new Set(ownPoints.map((p) => p.payload?.file_sha256));
      if (hashes.size !== 1 || ![...hashes][0] || !(await isCurrent(notePath, [...hashes][0]!))) return null;
    }
    const counts = new Map<string, number>();
    for (const p of ownPoints) {
      const c = p.payload?.embed_contract;
      if (c) counts.set(c, (counts.get(c) || 0) + 1);
    }
    const contract = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (!contract) return null;
    const ids = ownPoints.filter((p) => p.payload?.embed_contract === contract).map((p) => p.id);
    const must = [{ key: "embed_contract", match: { value: contract } }];
    // Several chunks of one note often rank together; 8 per wanted note keeps `limit`
    // distinct notes in practice. (query/groups would be exact but is not on the gateway route.)
    const found = await call("/points/query", {
      query: { recommend: { positive: ids, strategy: "average_vector" } },
      filter: { must, must_not: [{ key: "path", match: { value: notePath } }] },
      limit: limit * 8,
      with_payload: ["path", "title", "heading", "text", "file_sha256"],
      with_vector: false,
    });
    const candidates = ((found?.points || []) as Point[]).filter((p) => !core.excluded(p.payload?.path || "", exclude));
    const validity = new Map<string, Promise<boolean>>();
    const kept = isCurrent ? (await Promise.all(candidates.map(async (p) => {
      const file = p.payload?.path;
      const sha = p.payload?.file_sha256;
      if (!file || !sha) return null;
      const key = JSON.stringify([file, sha]);
      if (!validity.has(key)) validity.set(key, isCurrent(file, sha));
      return await validity.get(key) ? p : null;
    }))).filter((p): p is Point => p !== null) : candidates;
    const threshold = core.normalizeMinScore(minScore);
    const grouped = core.groupByNote(kept, notePath, limit).filter((item) => item.score >= threshold);
    const floor = Math.max(EDGE_MIN, grouped[0]?.score ?? EDGE_MIN);
    // Vectors are most of the response, so they are read only for the notes that are shown.
    const shown: Point[] = grouped.length < 2 ? [] : (await call("/points", {
      ids: grouped.map((g) => g.id),
      with_payload: false,
      with_vector: true,
    })) || [];
    const vectors = new Map(shown.map((p) => [p.id, p.vector]));
    const edges = core.edges(
      grouped.map((g) => vectors.get(g.id) ?? null),
      floor,
    );
    return { items: grouped.map(({ id: _id, ...item }) => item), edges, withheld: candidates.length - kept.length };
  },

  groupByNote(points: Point[], notePath: string, limit: number): Grouped[] {
    const best = new Map<string, Grouped>();
    // Highest score first, so the first chunk seen per note is its best one.
    for (const p of [...points].sort((a, b) => b.score - a.score)) {
      const path = p.payload?.path;
      if (!path || path === notePath) continue;
      const excerpt = core.excerpt(p.payload?.text);
      const seen = best.get(path);
      if (seen) {
        // A heading-only best chunk has no body; take the excerpt from the next chunk.
        if (!seen.excerpt) seen.excerpt = excerpt;
        continue;
      }
      best.set(path, {
        path,
        title: p.payload?.title || path,
        heading: p.payload?.heading || "",
        excerpt,
        score: p.score,
        id: p.id,
      });
    }
    return [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit);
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

  cosine(a: number[], b: number[]): number {
    let dot = 0;
    let na = 0;
    let nb = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      na += a[i] * a[i];
      nb += b[i] * b[i];
    }
    return na && nb ? dot / Math.sqrt(na * nb) : 0;
  },

  // Pairs [i, j, similarity] of neighbours, strongest first.
  edges(vectors: (number[] | null)[], min = EDGE_MIN, max = MAX_EDGES): Edge[] {
    const pairs: Edge[] = [];
    for (let i = 0; i < vectors.length; i++) {
      for (let j = i + 1; j < vectors.length; j++) {
        const a = vectors[i];
        const b = vectors[j];
        if (!a || !b) continue;
        const s = core.cosine(a, b);
        if (s >= min) pairs.push([i, j, s]);
      }
    }
    return pairs.sort((a, b) => b[2] - a[2]).slice(0, max);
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
    return ({ "10_Inbox": "vrn-inbox", "20_ZK": "vrn-zk", "30_PARA": "vrn-para" } as Record<string, string>)[root] || "vrn-other";
  },
};
