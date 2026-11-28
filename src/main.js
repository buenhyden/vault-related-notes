"use strict";
// Related notes from the shared Qdrant index that scripts/ops/vault-semantic-search.mjs
// builds. Read-only: it finds the open note's stored chunks and asks Qdrant for their
// nearest neighbours, so no embedding call is made and only the read-only key is used.
const { Plugin, ItemView, Notice, requestUrl } = require("obsidian");

const VIEW_TYPE = "vault-related-notes";
const LIMIT = 10;
const MAX_SOURCE_CHUNKS = 16;

const core = {
  // Credentials come only from user environment variables, never from data.json.
  readConfig(env) {
    const basic = env.VAULT_SEARCH_QDRANT_BASIC_AUTH || "";
    return {
      url: (env.VAULT_SEARCH_QDRANT_URL || "").replace(/\/+$/u, ""),
      collection: env.VAULT_SEARCH_COLLECTION || "vault-notes",
      headers: {
        ...(basic ? { authorization: `Basic ${Buffer.from(basic, "utf8").toString("base64")}` } : {}),
        ...(env.VAULT_RELATED_QDRANT_API_KEY ? { "api-key": env.VAULT_RELATED_QDRANT_API_KEY } : {}),
      },
    };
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

  // null: the note is not indexed. Otherwise up to `limit` other notes, best chunk each.
  async related(call, notePath, limit = LIMIT) {
    const own = await call("/points/scroll", {
      filter: { must: [{ key: "path", match: { value: notePath } }] },
      limit: MAX_SOURCE_CHUNKS,
      with_payload: false,
      with_vector: false,
    });
    const ids = (own?.points || []).map((p) => p.id);
    if (ids.length === 0) return null;
    const found = await call("/points/query", {
      query: { recommend: { positive: ids, strategy: "average_vector" } },
      filter: { must_not: [{ key: "path", match: { value: notePath } }] },
      limit: limit * 4,
      with_payload: ["path", "title", "heading"],
    });
    return core.groupByNote(found?.points || [], notePath, limit);
  },

  groupByNote(points, notePath, limit) {
    const best = new Map();
    for (const p of points) {
      const path = p.payload?.path;
      if (!path || path === notePath) continue;
      if (!best.has(path) || best.get(path).score < p.score) {
        best.set(path, { path, title: p.payload.title || path, heading: p.payload.heading || "", score: p.score });
      }
    }
    return [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit);
  },
};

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

  render(message, file, items) {
    const root = this.contentEl;
    root.empty();
    root.addClass("vrn-view");
    if (file) root.createEl("div", { cls: "vrn-title", text: file.basename });
    if (message) root.createEl("div", { cls: "vrn-status", text: message });
    if (!items) return;
    const list = root.createEl("ul", { cls: "vrn-list" });
    for (const item of items) {
      const li = list.createEl("li");
      const link = li.createEl("a", { cls: "vrn-link", text: item.title, href: "#" });
      link.addEventListener("click", (event) => {
        event.preventDefault();
        this.app.workspace.openLinkText(item.path, "", event.ctrlKey || event.metaKey);
      });
      li.createEl("span", { cls: "vrn-score", text: item.score.toFixed(3) });
      li.createEl("div", { cls: "vrn-meta", text: item.heading ? `${item.path} › ${item.heading}` : item.path });
    }
  }
}

class RelatedNotesPlugin extends Plugin {
  async onload() {
    this.cache = new Map();
    this.registerView(VIEW_TYPE, (leaf) => new RelatedView(leaf, this));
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
    this.registerEvent(this.app.workspace.on("file-open", () => this.refresh()));
  }

  async openView() {
    let leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) {
      leaf = this.app.workspace.getRightLeaf(false);
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    this.app.workspace.revealLeaf(leaf);
  }

  async refresh() {
    const view = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0]?.view;
    const file = this.app.workspace.getActiveFile();
    if (!view || !file || file.extension !== "md") return;
    const config = core.readConfig(process.env);
    if (!config.url || !config.headers["api-key"]) {
      view.render("VAULT_SEARCH_QDRANT_URL과 VAULT_RELATED_QDRANT_API_KEY를 사용자 환경변수로 설정한 뒤 Obsidian을 다시 시작하세요.", file);
      return;
    }
    const ticket = (this.ticket = Symbol("refresh"));
    view.render("찾는 중…", file);
    try {
      if (!this.cache.has(file.path)) {
        this.cache.set(file.path, await core.related(core.client(config, requestUrl), file.path));
      }
      if (ticket !== this.ticket) return;
      const items = this.cache.get(file.path);
      if (items === null) view.render("아직 색인되지 않은 노트입니다.", file);
      else view.render(items.length ? "" : "관련 노트가 없습니다.", file, items);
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
