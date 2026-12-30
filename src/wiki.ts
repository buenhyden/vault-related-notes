// Related notes and search from the Wiki's API. Pure logic: no Obsidian import.
import { core, type Edge, type Item, type Related, type Send } from "./core.ts";

const CONTRACT = "1"; // major version of the Wiki-Contract header this code reads
const MAX_RESULTS = 50; // most the API returns; always asked for, since the plugin leaves some out
const MAX_EXCLUDE = 200; // most exclusions the API accepts
const MAX_EXCLUDE_LENGTH = 200; // of one exclusion in a search
const MAX_QUERY = 200;
const TIMEOUT_MS = 30_000; // the first request after a pause can take about 15 s
const LINK_MIN = 0.6;
const MAX_LINKS = 10;
const RETRY = "Wiki가 지금 답하지 못합니다. 잠시 뒤 다시 시도하세요";
const UNKNOWN = "Wiki의 결과를 알 수 없습니다. 플러그인 업데이트가 필요할 수 있습니다";
const SEARCHED = ["FOUND", "WEAK_EVIDENCE", "NO_EVIDENCE"];

export interface WikiConfig {
  url: string;
  token: string;
}

/** How a note in an answer compares with the file in this vault. */
export type FileState = "current" | "changed" | "missing";

export interface WikiOptions {
  project: string;
  limit: number;
  exclude: string[];
  minScore: number;
  state: (path: string, sha: string) => Promise<FileState>;
}

export type WikiFilter = Pick<WikiOptions, "project" | "exclude" | "state">;

export interface FoundNote {
  path: string;
  title: string;
  heading: string;
  text: string;
  /** Closeness to the query, or that only its words matched. */
  score: string;
}

export type WikiCall = (route: string, body: unknown) => Promise<any>;

interface Row {
  path: string;
  /** null: a search found the note by its words only. */
  similarity: number | null;
  title?: string | null;
  heading?: string | null;
  text?: string | null;
  content_sha256: string;
}

const text = (value: unknown) => value === undefined || value === null || typeof value === "string";
const isRow = (value: any): value is Row =>
  typeof value?.path === "string" &&
  (value.similarity === null || Number.isFinite(value.similarity)) &&
  typeof value.content_sha256 === "string" &&
  text(value.title) &&
  text(value.heading) &&
  text(value.text);

function rowsOf(answer: any): Row[] {
  if (!Array.isArray(answer.results) || !answer.results.every(isRow))
    throw new Error("Wiki의 응답 형식을 읽지 못했습니다");
  return answer.results;
}

const remarks = (states: FileState[], complete: unknown) => {
  const missing = states.filter((value) => value === "missing").length;
  return [
    states.includes("changed")
      ? "마지막으로 수집된 내용을 기준으로 찾았습니다. 그 뒤에 바뀐 노트가 있습니다."
      : "",
    missing ? `이 볼트에 없는 노트 ${missing}개는 숨겼습니다.` : "",
    complete === false ? "Wiki에 아직 반영되지 않은 노트가 있습니다." : "",
  ];
};

export const wiki = {
  // Errors carry no address, token or server text.
  client(config: WikiConfig, send: Send, timeoutMs = TIMEOUT_MS): WikiCall {
    return async (route, body) => {
      const url = core.httpsUrl(config.url);
      if (!url || !config.token) throw new Error("Wiki HTTPS 주소와 토큰이 필요합니다");
      let timer: ReturnType<typeof setTimeout> | undefined;
      const response = await Promise.race([
        send({
          url: `${url}${route}`,
          method: "POST",
          headers: { authorization: `Bearer ${config.token}`, accept: "application/json" },
          contentType: "application/json",
          body: JSON.stringify(body),
          throw: false,
        }).catch(() => {
          throw new Error("Wiki에 연결하지 못했습니다. 네트워크와 주소를 확인하세요");
        }),
        // Obsidian's requestUrl cannot be aborted; the late answer is dropped.
        new Promise<never>((_resolve, reject) => {
          timer = setTimeout(
            () => reject(new Error("Wiki가 제한 시간 안에 답하지 않았습니다")),
            timeoutMs,
          );
        }),
      ]).finally(() => clearTimeout(timer));
      const headers = new Map(
        Object.entries(response.headers ?? {}).map(([name, value]) => [name.toLowerCase(), value]),
      );
      const contract = headers.get("wiki-contract");
      if (contract && contract.split(".")[0] !== CONTRACT)
        throw new Error("Wiki의 규약 버전이 다릅니다. 플러그인을 업데이트하세요");
      // Without the header, something in front of the Wiki answered.
      if (!contract && response.status === 403)
        throw new Error(
          "이 컴퓨터에서는 Wiki에 연결할 수 없습니다. 게이트웨이의 허용 목록을 확인하세요",
        );
      if (!contract && response.status === 404)
        throw new Error(
          "Wiki의 이 기능이 아직 열리지 않았습니다. 주소와 게이트웨이 설정을 확인하세요",
        );
      if (headers.get("content-type")?.includes("text/html") && response.status < 500) {
        throw new Error("로그인 페이지가 돌아왔습니다. Wiki 주소를 확인하세요");
      }
      if (response.status === 401)
        throw new Error("Wiki 토큰이 맞지 않습니다. 설정에서 다시 넣으세요");
      if (response.status === 403)
        throw new Error("Wiki 토큰에 이 프로젝트를 읽을 권한이 없습니다");
      if (response.status === 429)
        throw new Error("Wiki에 보낸 요청이 많습니다. 잠시 뒤 다시 시도하세요");
      if (response.status >= 500) throw new Error(`${RETRY} (HTTP ${response.status})`);
      if (response.status < 200 || response.status >= 300)
        throw new Error(`Wiki HTTP ${response.status}`);
      if (!contract) throw new Error(RETRY);
      try {
        // Obsidian parses the body in this getter.
        return response.json;
      } catch {
        throw new Error("Wiki의 응답 형식을 읽지 못했습니다");
      }
    };
  },

  // The exclusions the API can apply before it fills the limit, none wider than the plugin's own
  // rule. The plugin applies every pattern to the answer anyway.
  // ponytail: the API ignores the case of a file name, so README.md also leaves out readme.md.
  exclude(patterns: string[]): string[] {
    const sent = ["**/R-Personal-Briefing"];
    for (const raw of patterns) {
      const p = raw.trim().replace(/^\/+|\/+$/gu, "");
      const name = p.replace(/^\*\*\//u, "");
      if (!p || /[*?]/u.test(name) || p.length > MAX_EXCLUDE_LENGTH || sent.length === MAX_EXCLUDE)
        continue;
      // A bare file name matches at any depth; a bare folder name only at the top.
      if (!name.includes("/") && name.endsWith(".md")) sent.push(`**/${name}`);
      else if (p === name) sent.push(p);
    }
    return sent;
  },

  async related(call: WikiCall, notePath: string, options: WikiOptions): Promise<Related> {
    const { project, limit, exclude, minScore, state } = options;
    if (core.excluded(notePath, exclude))
      return { items: [], edges: [], message: "제외한 노트라서 관련 노트를 찾지 않았습니다." };
    const answer = await call("/v1/related", {
      path: notePath,
      ...(project ? { project } : {}),
      limit: MAX_RESULTS,
      exclude: wiki.exclude(exclude),
      links: { min_similarity: LINK_MIN, limit: MAX_RESULTS },
    });
    const none = (message: string): Related => ({ items: [], edges: [], message });
    switch (answer?.status) {
      case "FOUND":
        break;
      case "NO_NEIGHBOR":
        return none(
          ["관련 노트가 없습니다.", ...remarks([], answer.complete)].filter(Boolean).join(" "),
        );
      case "NOT_COLLECTED":
        return none(
          "Wiki에 아직 수집되지 않은 노트입니다. main에 푸시한 뒤 다음 수집에 반영됩니다.",
        );
      case "NOT_EMBEDDED":
        return none("Wiki가 이 노트를 준비 중입니다. 잠시 뒤 새로 고치세요.");
      case "UNAVAILABLE":
        throw new Error(RETRY);
      default:
        throw new Error(UNKNOWN);
    }
    const wanted = rowsOf(answer)
      .map((row, index) => ({ row, index }))
      .filter(
        ({ row }) =>
          core.isVaultMarkdownPath(row.path) &&
          row.path !== notePath &&
          row.similarity !== null &&
          row.similarity >= minScore &&
          !core.excluded(row.path, exclude),
      );
    const states = await Promise.all(wanted.map(({ row }) => state(row.path, row.content_sha256)));
    const shown = wanted.filter((_, i) => states[i] !== "missing").slice(0, limit);
    const items = shown.map(({ row }): Item => ({
      path: row.path,
      title: row.title || row.path,
      heading: row.heading || "",
      excerpt: core.excerpt(row.text),
      score: row.similarity!,
    }));

    // Two notes are linked when they are closer to each other than the open note is to its best
    // match; scores sit high, so a fixed cut-off fails.
    const place = new Map(shown.map(({ index }, i) => [index, i]));
    const floor = Math.max(LINK_MIN, items[0]?.score ?? LINK_MIN);
    const edges: Edge[] = [];
    for (const link of Array.isArray(answer.links) ? answer.links : []) {
      const a = place.get(link?.first);
      const b = place.get(link?.second);
      if (a !== undefined && b !== undefined && link.similarity >= floor)
        edges.push([a, b, link.similarity]);
    }

    const sha = answer.document?.content_sha256;
    if (typeof sha === "string" && (await state(notePath, sha)) === "changed")
      states.push("changed");
    const message = [
      items.length ? "" : "관련 노트가 없습니다.",
      ...remarks(states, answer.complete),
    ]
      .filter(Boolean)
      .join(" ");
    return { items, edges: edges.sort((a, b) => b[2] - a[2]).slice(0, MAX_LINKS), message };
  },

  async search(
    call: WikiCall,
    query: string,
    { project, exclude, state }: WikiFilter,
  ): Promise<{ notes: FoundNote[]; message: string }> {
    if (query.length > MAX_QUERY) throw new Error(`검색어는 ${MAX_QUERY}자까지 쓸 수 있습니다`);
    const answer = await call("/v1/search", {
      query,
      ...(project ? { project } : {}),
      limit: MAX_RESULTS,
      exclude: wiki.exclude(exclude),
    });
    if (!SEARCHED.includes(answer?.status)) {
      throw new Error(UNKNOWN);
    }
    const wanted = rowsOf(answer).filter(
      (row) => core.isVaultMarkdownPath(row.path) && !core.excluded(row.path, exclude),
    );
    const states = await Promise.all(wanted.map((row) => state(row.path, row.content_sha256)));
    const seen = new Set<string>();
    const notes = wanted
      .filter((row, i) => states[i] !== "missing" && !seen.has(row.path) && seen.add(row.path))
      .map((row) => ({
        path: row.path,
        title: row.title || row.path,
        heading: row.heading || "",
        text: row.text || "",
        score: row.similarity === null ? "단어 일치" : row.similarity.toFixed(3),
      }));
    const message = [
      notes.length ? "" : "결과가 없습니다.",
      notes.length && answer.status === "WEAK_EVIDENCE"
        ? "뜻이 가까운 노트를 찾지 못해 덜 맞는 결과를 보여 줍니다."
        : "",
      answer.meaning === "UNAVAILABLE" || answer.meaning === "OFF"
        ? "지금은 단어로만 찾았습니다."
        : "",
      ...remarks(states, answer.complete),
    ]
      .filter(Boolean)
      .join(" ");
    return { notes, message };
  },

  // Tries both requests without waking the embedding model: a search by words, and the
  // neighbours of a note that does not exist.
  async check(call: WikiCall, project: string): Promise<void> {
    const scope = { ...(project ? { project } : {}), limit: 1, exclude: wiki.exclude([]) };
    const found = await call("/v1/search", { query: "연결 확인", ...scope, meaning: false });
    const near = await call("/v1/related", { path: "vault-related-notes-check.md", ...scope });
    if (near?.status === "UNAVAILABLE") throw new Error(RETRY);
    if (
      !SEARCHED.includes(found?.status) ||
      !["FOUND", "NO_NEIGHBOR", "NOT_COLLECTED", "NOT_EMBEDDED"].includes(near?.status)
    ) {
      throw new Error(UNKNOWN);
    }
  },
};
