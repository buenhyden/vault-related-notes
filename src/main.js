"use strict";
// Related notes from the shared Qdrant index that scripts/ops/vault-semantic-search.mjs
// builds. The panel is read-only: it finds the open note's stored chunks and asks Qdrant for
// their nearest neighbours, so no embedding call is made and only the read-only key is used.
// Index updates and semantic search run that same CLI as a child process; its write key
// stays in SecretStorage and reaches only the child's environment. Ollama is local, without auth.
const { Plugin, ItemView, Modal, Menu, Notice, PluginSettingTab, Setting, requestUrl } = require("obsidian");

const VIEW_TYPE = "vault-related-notes";
const LIMIT = 10;
const MAX_SOURCE_CHUNKS = 16;
// A peer link is drawn only when two neighbours are closer to each other than the open
// note is to its best match; embedding scores sit high (0.8–0.99), so a fixed cut-off fails.
const EDGE_MIN = 0.6; // floor for an empty or very weak neighbour set
const MAX_EDGES = 10;
const MODE_KEY = "vault-related-notes-mode";
const SVG_NS = "http://www.w3.org/2000/svg";
const CLI = "scripts/ops/vault-semantic-search.mjs";
const AUTO_INDEX_HOURS = 20;
// Secret ids in Obsidian's SecretStorage; the values never touch data.json.
const SECRET_BASIC = "vault-related-notes-basic";
const SECRET_KEY = "vault-related-notes-read-key";
const SECRET_WRITE_KEY = "vault-related-notes-write-key";
// Retired with the move to server B's local Ollama; onload deletes any stored value.
const LEGACY_SECRET_OLLAMA_BASIC = "vault-related-notes-ollama-basic";
const DEFAULTS = {
  url: "",
  collection: "",
  exclude: "AGENTS.md\nCLAUDE.md",
  showExcerpt: true,
  ollamaUrl: "",
  nodePath: "node",
  autoIndex: false,
  lastIndexAt: 0,
};

const core = {
  // Values saved in the settings tab win; user environment variables are the fallback.
  // `saved` holds url and collection from data.json and basic and key from SecretStorage.
  readConfig(env, saved = {}) {
    const basic = saved.basic || env.VAULT_SEARCH_QDRANT_BASIC_AUTH || "";
    const key = saved.key || env.VAULT_RELATED_QDRANT_API_KEY || "";
    return {
      url: (saved.url || env.VAULT_SEARCH_QDRANT_URL || "").replace(/\/+$/u, ""),
      collection: saved.collection || env.VAULT_SEARCH_COLLECTION || "vault-notes",
      headers: {
        ...(basic ? { authorization: `Basic ${Buffer.from(basic, "utf8").toString("base64")}` } : {}),
        ...(key ? { "api-key": key } : {}),
      },
    };
  },

  // Environment for the CLI child: saved values override inherited ones, empty ones are left out.
  // Only `index` gets the write key, saved or inherited; every other command reads with the
  // read-only key, so a write key in the parent environment never reaches a query.
  cliEnv(env, saved, command) {
    const index = command === "index";
    const set = {
      VAULT_SEARCH_OLLAMA_URL: saved.ollamaUrl,
      VAULT_SEARCH_QDRANT_URL: saved.url,
      VAULT_SEARCH_QDRANT_BASIC_AUTH: saved.basic,
      VAULT_SEARCH_QDRANT_API_KEY: index ? saved.writeKey : "",
      VAULT_SEARCH_QDRANT_READ_KEY: saved.key || env.VAULT_RELATED_QDRANT_API_KEY,
      VAULT_SEARCH_COLLECTION: saved.collection,
    };
    const out = { ...env, NODE_USE_SYSTEM_CA: "1" };
    if (!index) delete out.VAULT_SEARCH_QDRANT_API_KEY;
    for (const [k, v] of Object.entries(set)) if (v) out[k] = v;
    return out;
  },

  // The CLI prints one JSON document (summary or results) on stdout.
  parseCliJson(stdout) {
    const text = String(stdout).trim();
    try {
      return JSON.parse(text);
    } catch {
      const last = text.split(/\r?\n/u).filter(Boolean).at(-1) || "";
      return JSON.parse(last);
    }
  },

  patterns(value) {
    return String(value ?? "")
      .split(/[,\n]/u)
      .map((p) => p.trim())
      .filter(Boolean);
  },

  // Same meaning as isExcluded in scripts/lib/search/vault-semantic-search.mjs:
  // a folder or file path, a file name at any depth, or a glob (no "/" = file name).
  excluded(file, patterns) {
    const name = file.split("/").pop();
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
  linkList(items) {
    return items.map((i) => `- [[${i.path.replace(/\.md$/u, "")}|${i.title}]]`).join("\n");
  },

  excerpt(text, max = 160) {
    const flat = String(text || "")
      .replace(/^#{1,6}\s+.*$/gmu, "")
      .replace(/\s+/gu, " ")
      .trim();
    return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
  },

  // Returns async (route, body) => result, with errors that carry no secret.
  client(config, send) {
    return async (route, body) => {
      const response = await send({
        url: `${config.url}/collections/${encodeURIComponent(config.collection)}${route}`,
        method: "POST",
        headers: { ...config.headers, accept: "application/json" },
        contentType: "application/json",
        body: JSON.stringify(body),
        throw: false,
      });
      const type = response.headers?.["content-type"] || response.headers?.["Content-Type"] || "";
      if (type.includes("text/html")) throw new Error("로그인 페이지가 돌아왔습니다. 기계 접근 경로가 아닙니다");
      if (response.status === 404) return null;
      if (response.status < 200 || response.status >= 300) throw new Error(`Qdrant HTTP ${response.status}`);
      return response.json?.result;
    };
  },

  // null: the note is not indexed. Otherwise { items, edges }: up to `limit` other notes
  // (best chunk each, outside `exclude`) and the neighbour pairs whose best chunks are close.
  async related(call, notePath, limit = LIMIT, exclude = []) {
    const own = await call("/points/scroll", {
      filter: { must: [{ key: "path", match: { value: notePath } }] },
      limit: MAX_SOURCE_CHUNKS,
      with_payload: ["embed_contract"],
      with_vector: false,
    });
    // Neighbours come only from vectors made under one embedding contract (model digest,
    // chunker, input format, schema). A note indexed before contracts existed is shown as
    // not indexed; a note half re-indexed averages only its chunks of the first contract.
    // The contract most of the note's chunks carry; a half re-indexed note leans to the
    // side the index run has reached, not to whichever chunk the scroll returns first.
    const counts = new Map();
    for (const p of own?.points || []) {
      const c = p.payload?.embed_contract;
      if (c) counts.set(c, (counts.get(c) || 0) + 1);
    }
    const contract = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (!contract) return null;
    const ids = own.points.filter((p) => p.payload?.embed_contract === contract).map((p) => p.id);
    const must = [{ key: "embed_contract", match: { value: contract } }];
    // Several chunks of one note often rank together; 8 per wanted note keeps `limit`
    // distinct notes in practice. (query/groups would be exact but is not on the gateway route.)
    const found = await call("/points/query", {
      query: { recommend: { positive: ids, strategy: "average_vector" } },
      filter: { must, must_not: [{ key: "path", match: { value: notePath } }] },
      limit: limit * 8,
      with_payload: ["path", "title", "heading", "text"],
      with_vector: true,
    });
    const kept = (found?.points || []).filter((p) => !core.excluded(p.payload?.path || "", exclude));
    const grouped = core.groupByNote(kept, notePath, limit);
    const floor = Math.max(EDGE_MIN, grouped[0]?.score ?? EDGE_MIN);
    const edges = core.edges(grouped.map((g) => g.vector), floor);
    return { items: grouped.map(({ vector, ...item }) => item), edges };
  },

  groupByNote(points, notePath, limit) {
    const best = new Map();
    // Highest score first, so the first chunk seen per note is its best one.
    for (const p of [...points].sort((a, b) => b.score - a.score)) {
      const path = p.payload?.path;
      if (!path || path === notePath) continue;
      const excerpt = core.excerpt(p.payload.text);
      const seen = best.get(path);
      if (seen) {
        // A heading-only best chunk has no body; take the excerpt from the next chunk.
        if (!seen.excerpt) seen.excerpt = excerpt;
        continue;
      }
      best.set(path, {
        path,
        title: p.payload.title || path,
        heading: p.payload.heading || "",
        excerpt,
        score: p.score,
        vector: Array.isArray(p.vector) ? p.vector : null,
      });
    }
    return [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit);
  },

  // Obsidian-graph-like settling: each note keeps a radius set by its score, close
  // neighbours pull together, and every pair keeps a minimum gap. Deterministic.
  forceLayout(items, edges, iterations = 300) {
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

  cosine(a, b) {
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
  edges(vectors, min = EDGE_MIN, max = MAX_EDGES) {
    const pairs = [];
    for (let i = 0; i < vectors.length; i++) {
      for (let j = i + 1; j < vectors.length; j++) {
        if (!vectors[i] || !vectors[j]) continue;
        const s = core.cosine(vectors[i], vectors[j]);
        if (s >= min) pairs.push([i, j, s]);
      }
    }
    return pairs.sort((a, b) => b[2] - a[2]).slice(0, max);
  },

  // Radial layout in a 200x200 box: the open note in the centre, closer notes nearer it,
  // spread by the golden angle so notes of similar rank do not sit side by side.
  layout(items) {
    const scores = items.map((i) => i.score);
    const hi = Math.max(...scores);
    const span = hi - Math.min(...scores) || 1;
    return items.map((item, i) => {
      const angle = -Math.PI / 2 + i * 2.399963;
      const r = 45 + (45 * (hi - item.score)) / span;
      return { x: 100 + r * Math.cos(angle), y: 100 + r * Math.sin(angle), angle };
    });
  },

  rootClass(path) {
    const root = path.split("/")[0];
    return { "10_Inbox": "vrn-inbox", "20_ZK": "vrn-zk", "30_PARA": "vrn-para" }[root] || "vrn-other";
  },
};

// Hover preview and drag-to-link, the way Obsidian's own file lists behave.
function wireLink(view, el, path, source) {
  el.draggable = true;
  el.addEventListener("dragstart", (event) => {
    const link = view.app.fileManager.generateMarkdownLink(
      view.app.vault.getAbstractFileByPath(path) ?? { path, basename: path },
      source?.path || "",
    );
    event.dataTransfer?.setData("text/plain", link);
  });
  el.addEventListener("mouseover", (event) => {
    view.app.workspace.trigger("hover-link", {
      event,
      source: VIEW_TYPE,
      hoverParent: view,
      targetEl: el,
      linktext: path,
      sourcePath: source?.path || "",
    });
  });
}

class RelatedView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW_TYPE;
  }
  getDisplayText() {
    return "관련 노트";
  }
  getIcon() {
    return "network";
  }
  async onOpen() {
    this.render("열린 노트가 없습니다.");
    this.plugin.refresh();
  }

  render(message, file, result) {
    this.last = { message, file, result };
    const root = this.contentEl;
    root.empty();
    root.addClass("vrn-view");
    const head = root.createEl("div", { cls: "vrn-head" });
    head.createEl("div", { cls: "vrn-title", text: file ? file.basename : "관련 노트" });
    const actions = head.createEl("div", { cls: "vrn-actions" });
    if (result?.items.length) {
      const toggle = actions.createEl("button", {
        cls: "vrn-toggle",
        text: this.plugin.mode === "graph" ? "목록" : "그래프",
      });
      toggle.addEventListener("click", () => this.toggleMode());
    }
    const more = actions.createEl("button", { cls: "vrn-menu clickable-icon", attr: { "aria-label": "메뉴" } });
    more.setText("⋯");
    more.addEventListener("click", (event) => this.openMenu(event));
    if (this.plugin.indexing) root.createEl("div", { cls: "vrn-status", text: "색인 업데이트 중…" });
    if (message) root.createEl("div", { cls: "vrn-status", text: message });
    if (!result) return;
    if (this.plugin.mode === "graph") this.renderGraph(root, file, result);
    else this.renderList(root, file, result.items);
  }

  rerender() {
    if (this.last) this.render(this.last.message, this.last.file, this.last.result);
  }

  toggleMode() {
    this.plugin.setMode(this.plugin.mode === "graph" ? "list" : "graph");
    this.rerender();
  }

  openMenu(event) {
    const plugin = this.plugin;
    const items = this.last?.result?.items || [];
    const menu = new Menu();
    menu.addItem((i) =>
      i.setTitle("새로 고침").setIcon("refresh-cw").onClick(() => {
        plugin.cache.clear();
        plugin.refresh();
      }),
    );
    menu.addItem((i) =>
      i
        .setTitle(plugin.mode === "graph" ? "목록으로 보기" : "그래프로 보기")
        .setIcon(plugin.mode === "graph" ? "list" : "git-fork")
        .onClick(() => this.toggleMode()),
    );
    menu.addItem((i) =>
      i
        .setTitle("관련 노트 링크 복사")
        .setIcon("copy")
        .setDisabled(!items.length)
        .onClick(() => plugin.copyLinks(items)),
    );
    menu.addSeparator();
    menu.addItem((i) => i.setTitle("의미 검색…").setIcon("search").onClick(() => plugin.openSearch()));
    menu.addItem((i) =>
      i
        .setTitle(plugin.indexing ? "색인 업데이트 중…" : "색인 업데이트")
        .setIcon("database")
        .setDisabled(plugin.indexing)
        .onClick(() => plugin.runIndex()),
    );
    menu.addSeparator();
    menu.addItem((i) => i.setTitle("설정 열기").setIcon("settings").onClick(() => plugin.openSettings()));
    menu.showAtMouseEvent(event);
  }

  openNote(path, event) {
    this.app.workspace.openLinkText(path, "", event.ctrlKey || event.metaKey);
  }

  renderList(root, file, items) {
    const list = root.createEl("ul", { cls: "vrn-list" });
    for (const item of items) {
      const li = list.createEl("li");
      const link = li.createEl("a", { cls: "vrn-link", text: item.title, href: "#" });
      link.addEventListener("click", (event) => {
        event.preventDefault();
        this.openNote(item.path, event);
      });
      wireLink(this, link, item.path, file);
      li.createEl("span", { cls: "vrn-score", text: item.score.toFixed(3) });
      if (file && this.plugin.isLinked(file.path, item.path)) {
        li.createEl("span", { cls: "vrn-badge", text: "링크됨" });
      }
      li.createEl("div", { cls: "vrn-meta", text: item.heading ? `${item.path} › ${item.heading}` : item.path });
      if (this.plugin.settings.showExcerpt && item.excerpt) {
        li.createEl("div", { cls: "vrn-excerpt", text: item.excerpt });
      }
    }
  }

  // Modelled on Obsidian's graph view: settled layout, wheel zoom, background pan, node drag,
  // hover focus that dims everything not connected, and solid lines for existing wikilinks.
  renderGraph(root, file, { items, edges }) {
    const el = (tag, attrs, parent) => {
      const node = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
      parent.appendChild(node);
      return node;
    };
    const HOME = { x: -30, y: -5, w: 260, h: 215 };
    let box = { ...HOME };
    const svg = el("svg", { class: "vrn-graph", role: "img" }, root);
    const setBox = () => svg.setAttribute("viewBox", `${box.x} ${box.y} ${box.w} ${box.h}`);
    setBox();
    el("title", {}, svg).textContent = `${file.basename}와 관련 노트 ${items.length}개`;
    const world = el("g", {}, svg);
    const pos = core.forceLayout(items, edges);
    const linked = items.map((item) => this.plugin.isLinked(file.path, item.path));

    // Lines first so nodes sit on top.
    const spokes = pos.map((p, i) =>
      el("line", { x1: 100, y1: 100, x2: p.x, y2: p.y, class: `vrn-edge${linked[i] ? " vrn-edge-linked" : ""}` }, world),
    );
    const peers = edges.map(([i, j, s]) => {
      const opacity = (0.35 + 0.65 * Math.min(1, (s - edges.at(-1)[2]) / (edges[0][2] - edges.at(-1)[2] || 1))).toFixed(2);
      return el("line", { x1: pos[i].x, y1: pos[i].y, x2: pos[j].x, y2: pos[j].y, class: "vrn-edge-peer", "stroke-opacity": opacity }, world);
    });
    const centre = el("g", { class: "vrn-node-group vrn-centre-group" }, world);
    el("circle", { cx: 100, cy: 100, r: 7, class: "vrn-node vrn-center" }, centre);
    el("text", { x: 100, y: 114, "text-anchor": "middle", class: "vrn-label vrn-label-center" }, centre).textContent =
      file.basename.length > 16 ? `${file.basename.slice(0, 15)}…` : file.basename;

    const groups = items.map((item, i) => {
      const p = pos[i];
      const g = el("g", { class: `vrn-node-group ${core.rootClass(item.path)}`, tabindex: 0, role: "link" }, world);
      const where = item.heading ? `${item.path} › ${item.heading}` : item.path;
      el("title", {}, g).textContent = `${item.title}\n${where}\n${item.score.toFixed(3)}${linked[i] ? "\n이미 링크됨" : ""}`;
      const circle = el("circle", { cx: p.x, cy: p.y, r: (3 + 4 * item.score).toFixed(1), class: "vrn-node" }, g);
      const label = el("text", { x: p.x, y: p.y + 12, "text-anchor": "middle", class: "vrn-label" }, g);
      label.textContent = item.title.length > 10 ? `${item.title.slice(0, 9)}…` : item.title;
      return { g, circle, label };
    });

    // Hover focus: the node, the centre and its peers stay; the rest fades.
    const focus = (i) => {
      svg.classList.toggle("vrn-focusing", i !== null);
      for (const n of [...world.querySelectorAll(".vrn-hl")]) n.classList.remove("vrn-hl");
      if (i === null) return;
      groups[i].g.classList.add("vrn-hl");
      centre.classList.add("vrn-hl");
      spokes[i].classList.add("vrn-hl");
      edges.forEach(([a, b], k) => {
        if (a !== i && b !== i) return;
        peers[k].classList.add("vrn-hl");
        groups[a === i ? b : a].g.classList.add("vrn-hl");
      });
    };

    const toWorld = (event) => {
      const m = svg.getScreenCTM();
      if (!m) return { x: 0, y: 0 };
      const pt = new DOMPoint(event.clientX, event.clientY).matrixTransform(m.inverse());
      return { x: pt.x, y: pt.y };
    };
    const moveNode = (i, x, y) => {
      pos[i] = { x, y };
      const { circle, label } = groups[i];
      circle.setAttribute("cx", x);
      circle.setAttribute("cy", y);
      label.setAttribute("x", x);
      label.setAttribute("y", y + 12);
      spokes[i].setAttribute("x2", x);
      spokes[i].setAttribute("y2", y);
      edges.forEach(([a, b], k) => {
        if (a === i) peers[k].setAttribute("x1", x), peers[k].setAttribute("y1", y);
        if (b === i) peers[k].setAttribute("x2", x), peers[k].setAttribute("y2", y);
      });
    };

    let drag = null;
    groups.forEach(({ g }, i) => {
      const item = items[i];
      g.addEventListener("mouseenter", () => !drag && focus(i));
      g.addEventListener("mouseleave", () => !drag && focus(null));
      wireLink(this, g, item.path, file);
      g.draggable = false; // pointer drag moves the node; links are dragged from the list
      g.addEventListener("pointerdown", (event) => {
        event.stopPropagation();
        g.setPointerCapture(event.pointerId);
        drag = { kind: "node", i, start: toWorld(event), moved: false };
      });
      g.addEventListener("keydown", (event) => {
        if (event.key === "Enter") this.openNote(item.path, event);
      });
    });
    svg.addEventListener("pointerdown", (event) => {
      svg.setPointerCapture(event.pointerId);
      drag = { kind: "pan", sx: event.clientX, sy: event.clientY, box: { ...box }, moved: false };
    });
    svg.addEventListener("pointermove", (event) => {
      if (!drag) return;
      if (drag.kind === "node") {
        const p = toWorld(event);
        if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 2) drag.moved = true;
        if (drag.moved) moveNode(drag.i, p.x, p.y);
      } else {
        const rect = svg.getBoundingClientRect();
        const scale = box.w / (rect.width || 1);
        const dx = (event.clientX - drag.sx) * scale;
        const dy = (event.clientY - drag.sy) * scale;
        if (Math.abs(dx) + Math.abs(dy) > 1) drag.moved = true;
        box = { ...drag.box, x: drag.box.x - dx, y: drag.box.y - dy };
        setBox();
      }
    });
    const end = (event) => {
      if (!drag) return;
      const was = drag;
      drag = null;
      if (was.kind === "node") {
        focus(null);
        if (!was.moved) this.openNote(items[was.i].path, event);
      }
    };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
    for (const { g } of groups) g.addEventListener("pointerup", end);
    svg.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        const p = toWorld(event);
        const factor = Math.exp(event.deltaY * 0.0015);
        const w = Math.min(HOME.w * 3, Math.max(HOME.w / 4, box.w * factor));
        const k = w / box.w;
        box = { x: p.x - (p.x - box.x) * k, y: p.y - (p.y - box.y) * k, w, h: box.h * k };
        setBox();
      },
      { passive: false },
    );
    svg.addEventListener("dblclick", () => {
      box = { ...HOME };
      setBox();
    });

    const legend = root.createEl("div", { cls: "vrn-legend" });
    for (const [cls, name] of [["vrn-inbox", "Inbox"], ["vrn-zk", "ZK"], ["vrn-para", "PARA"], ["vrn-other", "기타"]]) {
      legend.createEl("span", { cls: `vrn-key ${cls}`, text: name });
    }
    legend.createEl("span", { cls: "vrn-key-line vrn-key-linked", text: "이미 링크됨" });
    legend.createEl("span", { cls: "vrn-key-line vrn-key-peer", text: "서로 가까움" });
    root.createEl("div", {
      cls: "vrn-hint",
      text: "휠: 확대·축소 · 빈 곳 끌기: 이동 · 노드 끌기: 옮기기 · 두 번 클릭: 처음 보기",
    });
  }
}

// Free-text semantic search through the CLI (it embeds the query with Ollama).
class SearchModal extends Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
  }

  onOpen() {
    const { contentEl } = this;
    this.setTitle?.("의미 검색");
    const form = contentEl.createEl("form", { cls: "vrn-search" });
    const input = form.createEl("input", { type: "text", attr: { placeholder: "찾을 내용을 문장으로 (Enter)" } });
    this.status = contentEl.createEl("div", { cls: "vrn-status" });
    this.results = contentEl.createEl("ul", { cls: "vrn-list" });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.search(input.value.trim());
    });
    input.focus();
  }

  async search(text) {
    if (!text) return;
    this.status.setText("찾는 중…");
    this.results.empty();
    try {
      const rows = await this.plugin.runCli(["query", text, "--json", "--limit", "30"]);
      const exclude = core.patterns(this.plugin.settings.exclude);
      const seen = new Set();
      const notes = rows.filter((r) => r.path && !core.excluded(r.path, exclude) && !seen.has(r.path) && seen.add(r.path));
      this.status.setText(notes.length ? "" : "결과가 없습니다.");
      for (const row of notes.slice(0, 15)) {
        const li = this.results.createEl("li");
        const link = li.createEl("a", { cls: "vrn-link", text: row.title || row.path, href: "#" });
        link.addEventListener("click", (event) => {
          event.preventDefault();
          this.app.workspace.openLinkText(row.path, "", event.ctrlKey || event.metaKey);
          this.close();
        });
        li.createEl("span", { cls: "vrn-score", text: Number(row.score).toFixed(3) });
        li.createEl("div", { cls: "vrn-meta", text: row.heading ? `${row.path} › ${row.heading}` : row.path });
      }
    } catch (error) {
      this.status.setText(`검색하지 못했습니다: ${error.message}`);
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

class RelatedSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    const plugin = this.plugin;
    containerEl.empty();
    containerEl.createEl("p", {
      text: "서버 A 연결 값입니다. 비워 두면 같은 이름의 사용자 환경변수를 씁니다. 계정과 키는 Obsidian의 암호화된 비밀 저장소에 두며 data.json과 Git에는 들어가지 않습니다.",
    });

    const textSetting = (name, desc, key, placeholder) =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(desc)
        .addText((text) =>
          text
            .setPlaceholder(placeholder)
            .setValue(plugin.settings[key])
            .onChange(async (value) => {
              plugin.settings[key] = value.trim();
              await plugin.saveSettings();
            }),
        );
    const canEncrypt = plugin.secretsAvailable();
    const secretSetting = (name, desc, id) =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(canEncrypt ? desc : `${desc} 이 기기에서는 암호화 저장을 쓸 수 없어 환경변수만 씁니다.`)
        .addText((text) => {
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
          text.setPlaceholder(plugin.getSecret(id) ? "저장됨 (바꾸려면 새 값 입력)" : "비어 있음");
          text.setDisabled(!canEncrypt);
          // Saved on change (blur or Enter), not on every keystroke; the field never shows the value.
          text.inputEl.addEventListener("change", () => {
            const value = text.inputEl.value.trim();
            if (!value) return;
            plugin.setSecret(id, value);
            text.inputEl.value = "";
            text.setPlaceholder("저장됨 (바꾸려면 새 값 입력)");
            plugin.configChanged();
          });
        })
        .addExtraButton((button) =>
          button
            .setIcon("trash")
            .setTooltip("저장된 값 지우기")
            .setDisabled(!canEncrypt)
            .onClick(() => {
              plugin.setSecret(id, "");
              plugin.configChanged();
              this.display();
            }),
        );

    new Setting(containerEl).setName("관련 노트 패널 (읽기 전용)").setHeading();
    textSetting(
      "Qdrant 주소",
      "예: https://qdrant.example.com (환경변수 VAULT_SEARCH_QDRANT_URL)",
      "url",
      "https://qdrant.example.com",
    );
    textSetting("컬렉션", "색인 CLI와 같은 이름 (환경변수 VAULT_SEARCH_COLLECTION, 기본 vault-notes)", "collection", "vault-notes");
    secretSetting("Basic 계정", "서버 A qdrant-api 경로의 \"사용자:비밀번호\" (환경변수 VAULT_SEARCH_QDRANT_BASIC_AUTH).", SECRET_BASIC);
    secretSetting(
      "Qdrant 읽기 전용 키",
      "패널이 쓰는 vault-notes 읽기 전용 키(JWT) (환경변수 VAULT_RELATED_QDRANT_API_KEY).",
      SECRET_KEY,
    );
    new Setting(containerEl)
      .setName("제외할 폴더·파일")
      .setDesc(
        "관련 노트, 검색, 색인에서 뺍니다. 한 줄(또는 쉼표)에 하나씩: 폴더나 파일 경로(30_PARA/39_Archives), 어느 폴더에서나 같은 파일 이름(AGENTS.md), 패턴(**/README.md, *-Dashboard.md). 색인에서 빼면 다음 색인 업데이트 때 이미 들어간 것도 지웁니다.",
      )
      .addTextArea((text) =>
        // The placeholder must not look like a value: an empty field excludes nothing.
        text.setPlaceholder("비어 있으면 아무것도 빼지 않음 (예: AGENTS.md)").setValue(plugin.settings.exclude).onChange(async (value) => {
          plugin.settings.exclude = value;
          await plugin.saveSettings();
        }),
      );
    new Setting(containerEl)
      .setName("일치한 부분 보이기")
      .setDesc("목록에서 각 노트의 가장 가까운 부분을 한 줄로 보여 줍니다.")
      .addToggle((toggle) =>
        toggle.setValue(plugin.settings.showExcerpt).onChange(async (value) => {
          plugin.settings.showExcerpt = value;
          await plugin.saveSettings();
        }),
      );
    new Setting(containerEl)
      .setName("연결 확인")
      .setDesc("저장된 값으로 Qdrant에 읽기 요청을 한 번 보냅니다.")
      .addButton((button) =>
        button.setButtonText("확인").onClick(async () => {
          const config = plugin.config();
          if (!config.url || !config.headers["api-key"]) {
            new Notice("Qdrant 주소와 읽기 전용 키가 필요합니다");
            return;
          }
          try {
            const result = await core.client(config, requestUrl)("/points/scroll", { limit: 1, with_payload: false });
            new Notice(result ? "연결됨: 컬렉션을 읽었습니다" : "연결됨: 컬렉션이 아직 없습니다");
          } catch (error) {
            new Notice(`연결 실패: ${error.message}`);
          }
        }),
      );

    new Setting(containerEl).setName("색인 업데이트와 의미 검색").setHeading();
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: `저장소의 ${CLI}를 Node로 실행합니다. 아래 계정과 쓰기 키는 그 실행에만 환경변수로 넘기고 패널은 쓰지 않습니다.`,
    });
    textSetting("Ollama 주소", "서버 B 로컬 Ollama, 인증 없음. 예: http://127.0.0.1:11434 (환경변수 VAULT_SEARCH_OLLAMA_URL)", "ollamaUrl", "http://127.0.0.1:11434");
    secretSetting("Qdrant 쓰기 키", "색인에만 쓰는 vault-notes 읽기·쓰기 token. Qdrant 관리 key는 넣지 마세요 (환경변수 VAULT_SEARCH_QDRANT_API_KEY).", SECRET_WRITE_KEY);
    textSetting("Node 실행 파일", "기본 node (PATH에서 찾음). 다르면 전체 경로", "nodePath", "node");
    new Setting(containerEl)
      .setName("시작할 때 색인 업데이트")
      .setDesc(`Obsidian을 켤 때 마지막 색인 뒤 ${AUTO_INDEX_HOURS}시간이 지났으면 바뀐 노트만 다시 색인합니다.`)
      .addToggle((toggle) =>
        toggle.setValue(plugin.settings.autoIndex).onChange(async (value) => {
          plugin.settings.autoIndex = value;
          await plugin.saveData(plugin.settings);
        }),
      );
    const last = plugin.settings.lastIndexAt ? new Date(plugin.settings.lastIndexAt).toLocaleString() : "없음";
    new Setting(containerEl)
      .setName("지금 색인 업데이트")
      .setDesc(`마지막 색인: ${last}`)
      .addButton((button) => button.setButtonText("실행").onClick(() => plugin.runIndex()));
  }
}

class RelatedNotesPlugin extends Plugin {
  async onload() {
    this.cache = new Map();
    this.indexing = false;
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    if (this.getSecret(LEGACY_SECRET_OLLAMA_BASIC)) this.setSecret(LEGACY_SECRET_OLLAMA_BASIC, "");
    this.addSettingTab(new RelatedSettingTab(this.app, this));
    try {
      this.mode = this.app.loadLocalStorage(MODE_KEY) === "graph" ? "graph" : "list";
    } catch {
      this.mode = "list";
    }
    this.registerView(VIEW_TYPE, (leaf) => new RelatedView(leaf, this));
    this.registerHoverLinkSource?.(VIEW_TYPE, { display: "관련 노트", defaultMod: false });
    this.addRibbonIcon("network", "관련 노트", () => this.openView());
    this.addCommand({ id: "open", name: "관련 노트 열기", callback: () => this.openView() });
    this.addCommand({
      id: "refresh",
      name: "관련 노트 새로 고침",
      callback: () => {
        this.cache.clear();
        this.refresh();
      },
    });
    this.addCommand({ id: "search", name: "의미 검색", callback: () => this.openSearch() });
    this.addCommand({ id: "index", name: "색인 업데이트", callback: () => this.runIndex() });
    this.addCommand({
      id: "copy-links",
      name: "관련 노트 링크 복사",
      callback: () => this.copyLinks(this.view()?.last?.result?.items || []),
    });
    this.registerEvent(this.app.workspace.on("file-open", () => this.refresh()));
    this.app.workspace.onLayoutReady(() => this.maybeAutoIndex());
  }

  async saveSettings() {
    await this.saveData(this.settings);
    this.configChanged();
  }

  configChanged() {
    this.cache.clear();
    this.refresh();
  }

  secretsAvailable() {
    try {
      return Boolean(this.app.secretStorage?.isEncryptionAvailable?.());
    } catch {
      return false;
    }
  }

  getSecret(id) {
    try {
      return this.secretsAvailable() ? this.app.secretStorage.getSecret(id) || "" : "";
    } catch {
      return "";
    }
  }

  setSecret(id, value) {
    if (!this.secretsAvailable()) return;
    if (value) this.app.secretStorage.setSecret(id, value);
    else this.app.secretStorage.deleteSecret?.(id);
  }

  config() {
    return core.readConfig(process.env, {
      ...this.settings,
      basic: this.getSecret(SECRET_BASIC),
      key: this.getSecret(SECRET_KEY),
    });
  }

  setMode(mode) {
    this.mode = mode;
    try {
      this.app.saveLocalStorage(MODE_KEY, mode);
    } catch {
      // The choice then lasts only for this session.
    }
  }

  view() {
    const leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    return leaf && !leaf.isDeferred && leaf.view instanceof RelatedView ? leaf.view : null;
  }

  // A wikilink in either direction, from Obsidian's own link index.
  isLinked(a, b) {
    const links = this.app.metadataCache.resolvedLinks || {};
    return Boolean(links[a]?.[b] || links[b]?.[a]);
  }

  openSettings() {
    this.app.setting.open();
    this.app.setting.openTabById(this.manifest.id);
  }

  openSearch() {
    new SearchModal(this.app, this).open();
  }

  async copyLinks(items) {
    if (!items.length) {
      new Notice("복사할 관련 노트가 없습니다");
      return;
    }
    await navigator.clipboard.writeText(core.linkList(items));
    new Notice(`관련 노트 링크 ${items.length}개를 복사했습니다`);
  }

  // Runs the CLI with the saved values in its environment and returns its parsed JSON output.
  runCli(args) {
    const { spawn } = require("child_process");
    const path = require("path");
    const fs = require("fs");
    const vault = this.app.vault.adapter.getBasePath();
    const script = path.join(vault, CLI);
    if (!fs.existsSync(script)) return Promise.reject(new Error(`${CLI}가 없습니다`));
    const env = core.cliEnv(
      process.env,
      {
        ...this.settings,
        basic: this.getSecret(SECRET_BASIC),
        key: this.getSecret(SECRET_KEY),
        // The write key is looked up only for index.
        writeKey: args[0] === "index" ? this.getSecret(SECRET_WRITE_KEY) : "",
      },
      args[0],
    );
    return new Promise((resolve, reject) => {
      const child = spawn(this.settings.nodePath || "node", [script, ...args, "--vault", vault], {
        cwd: vault,
        env,
        windowsHide: true,
      });
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (d) => (stdout += d));
      child.stderr.on("data", (d) => (stderr += d));
      child.on("error", (error) => reject(new Error(`Node를 실행하지 못했습니다: ${error.code || error.message}`)));
      child.on("close", (code) => {
        if (code !== 0) {
          // The CLI redacts its own secrets; keep only its first message line.
          reject(new Error(stderr.split(/\r?\n/u).find(Boolean) || `종료 코드 ${code}`));
          return;
        }
        try {
          resolve(core.parseCliJson(stdout));
        } catch {
          reject(new Error("CLI 출력을 읽지 못했습니다"));
        }
      });
    });
  }

  async runIndex() {
    if (this.indexing) return;
    this.indexing = true;
    this.view()?.rerender();
    new Notice("색인 업데이트를 시작합니다");
    try {
      const exclude = core.patterns(this.settings.exclude).join(",");
      const summary = await this.runCli(["index", "--prune", "--exclude", exclude]);
      this.settings.lastIndexAt = Date.now();
      await this.saveData(this.settings);
      new Notice(
        `색인 완료: 노트 ${summary.files}개, 다시 넣음 ${summary.files - summary.skipped}개(청크 ${summary.embedded_chunks}), 지움 ${summary.deleted_paths}개`,
      );
      this.cache.clear();
    } catch (error) {
      new Notice(`색인 실패: ${error.message}`, 10000);
    } finally {
      this.indexing = false;
      this.refresh();
      this.view()?.rerender();
    }
  }

  maybeAutoIndex() {
    const due = Date.now() - (this.settings.lastIndexAt || 0) > AUTO_INDEX_HOURS * 3600 * 1000;
    if (this.settings.autoIndex && due && this.getSecret(SECRET_WRITE_KEY)) this.runIndex();
  }

  async openView() {
    let leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) {
      leaf = this.app.workspace.getRightLeaf(false);
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    await this.app.workspace.revealLeaf(leaf);
    this.refresh();
  }

  async refresh() {
    // A hidden sidebar leaf stays deferred (no real view) until it is shown.
    const leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf || leaf.isDeferred) return;
    const view = leaf.view;
    const file = this.app.workspace.getActiveFile();
    if (!(view instanceof RelatedView) || !file || file.extension !== "md") return;
    const config = this.config();
    if (!config.url || !config.headers["api-key"]) {
      view.render("설정 › Vault Related Notes에서 Qdrant 주소와 읽기 전용 키를 넣으세요. 사용자 환경변수(VAULT_SEARCH_QDRANT_URL, VAULT_RELATED_QDRANT_API_KEY)도 됩니다.", file);
      return;
    }
    const ticket = (this.ticket = Symbol("refresh"));
    view.render("찾는 중…", file);
    try {
      if (!this.cache.has(file.path)) {
        const exclude = core.patterns(this.settings.exclude);
        this.cache.set(file.path, await core.related(core.client(config, requestUrl), file.path, LIMIT, exclude));
      }
      if (ticket !== this.ticket) return;
      const result = this.cache.get(file.path);
      if (result === null) {
        view.render(
          "색인에 없는 노트입니다. 새로 만들었거나 고친 노트는 메뉴의 \"색인 업데이트\"로 넣습니다. 색인 범위(10_Inbox, 20_ZK, 30_PARA) 밖이거나 제외한 파일이면 관련 노트를 보이지 않습니다.",
          file,
        );
      }
      else view.render(result.items.length ? "" : "관련 노트가 없습니다.", file, result);
    } catch (error) {
      this.cache.delete(file.path);
      if (ticket !== this.ticket) return;
      view.render(`불러오지 못했습니다: ${error.message}`, file);
      new Notice("관련 노트: 서버 A Qdrant에 닿지 못했습니다");
    }
  }

  onunload() {
    this.cache?.clear();
  }
}

module.exports = RelatedNotesPlugin;
module.exports.core = core;
