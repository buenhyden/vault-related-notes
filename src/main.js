"use strict";
// Related notes from the shared Qdrant index that scripts/ops/vault-semantic-search.mjs
// builds. Read-only: it finds the open note's stored chunks and asks Qdrant for their
// nearest neighbours, so no embedding call is made and only the read-only key is used.
const { Plugin, ItemView, Notice, PluginSettingTab, Setting, requestUrl } = require("obsidian");

const VIEW_TYPE = "vault-related-notes";
const LIMIT = 10;
const MAX_SOURCE_CHUNKS = 16;
// A peer link is drawn only when two neighbours are closer to each other than the open
// note is to its best match; embedding scores sit high (0.8–0.99), so a fixed cut-off fails.
const EDGE_MIN = 0.6; // floor for an empty or very weak neighbour set
const MAX_EDGES = 10;
const MODE_KEY = "vault-related-notes-mode";
const SVG_NS = "http://www.w3.org/2000/svg";
// Secret ids in Obsidian's SecretStorage; the values never touch data.json.
const SECRET_BASIC = "vault-related-notes-basic";
const SECRET_KEY = "vault-related-notes-read-key";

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
  // (best chunk each) and the neighbour pairs whose best chunks are close to each other.
  async related(call, notePath, limit = LIMIT) {
    const own = await call("/points/scroll", {
      filter: { must: [{ key: "path", match: { value: notePath } }] },
      limit: MAX_SOURCE_CHUNKS,
      with_payload: false,
      with_vector: false,
    });
    const ids = (own?.points || []).map((p) => p.id);
    if (ids.length === 0) return null;
    // Several chunks of one note often rank together; 8 per wanted note keeps `limit`
    // distinct notes in practice. (query/groups would be exact but is not on the gateway route.)
    const found = await call("/points/query", {
      query: { recommend: { positive: ids, strategy: "average_vector" } },
      filter: { must_not: [{ key: "path", match: { value: notePath } }] },
      limit: limit * 8,
      with_payload: ["path", "title", "heading"],
      with_vector: true,
    });
    const grouped = core.groupByNote(found?.points || [], notePath, limit);
    const floor = Math.max(EDGE_MIN, grouped[0]?.score ?? EDGE_MIN);
    const edges = core.edges(grouped.map((g) => g.vector), floor);
    return { items: grouped.map(({ vector, ...item }) => item), edges };
  },

  groupByNote(points, notePath, limit) {
    const best = new Map();
    for (const p of points) {
      const path = p.payload?.path;
      if (!path || path === notePath) continue;
      if (!best.has(path) || best.get(path).score < p.score) {
        best.set(path, {
          path,
          title: p.payload.title || path,
          heading: p.payload.heading || "",
          score: p.score,
          vector: Array.isArray(p.vector) ? p.vector : null,
        });
      }
    }
    return [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit);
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
    const root = this.contentEl;
    root.empty();
    root.addClass("vrn-view");
    const head = root.createEl("div", { cls: "vrn-head" });
    if (file) head.createEl("div", { cls: "vrn-title", text: file.basename });
    if (result?.items.length) {
      const toggle = head.createEl("button", {
        cls: "vrn-toggle",
        text: this.plugin.mode === "graph" ? "목록" : "그래프",
      });
      toggle.addEventListener("click", () => {
        this.plugin.setMode(this.plugin.mode === "graph" ? "list" : "graph");
        this.render(message, file, result);
      });
    }
    if (message) root.createEl("div", { cls: "vrn-status", text: message });
    if (!result) return;
    if (this.plugin.mode === "graph") this.renderGraph(root, file, result);
    else this.renderList(root, result.items);
  }

  openNote(path, event) {
    this.app.workspace.openLinkText(path, "", event.ctrlKey || event.metaKey);
  }

  renderList(root, items) {
    const list = root.createEl("ul", { cls: "vrn-list" });
    for (const item of items) {
      const li = list.createEl("li");
      const link = li.createEl("a", { cls: "vrn-link", text: item.title, href: "#" });
      link.addEventListener("click", (event) => {
        event.preventDefault();
        this.openNote(item.path, event);
      });
      li.createEl("span", { cls: "vrn-score", text: item.score.toFixed(3) });
      li.createEl("div", { cls: "vrn-meta", text: item.heading ? `${item.path} › ${item.heading}` : item.path });
    }
  }

  renderGraph(root, file, { items, edges }) {
    const el = (tag, attrs, parent) => {
      const node = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
      parent.appendChild(node);
      return node;
    };
    const svg = el("svg", { viewBox: "-30 -5 260 215", class: "vrn-graph", role: "img" }, root);
    el("title", {}, svg).textContent = `${file.basename}와 관련 노트 ${items.length}개`;
    const pos = core.layout(items);
    for (const [i, j, s] of edges) {
      const opacity = (0.35 + 0.65 * Math.min(1, (s - edges.at(-1)[2]) / (edges[0][2] - edges.at(-1)[2] || 1))).toFixed(2);
      el("line", { x1: pos[i].x, y1: pos[i].y, x2: pos[j].x, y2: pos[j].y, class: "vrn-edge-peer", "stroke-opacity": opacity }, svg);
    }
    pos.forEach((p) => el("line", { x1: 100, y1: 100, x2: p.x, y2: p.y, class: "vrn-edge" }, svg));
    el("circle", { cx: 100, cy: 100, r: 7, class: "vrn-node vrn-center" }, svg);
    items.forEach((item, i) => {
      const p = pos[i];
      const g = el("g", { class: `vrn-node-group ${core.rootClass(item.path)}`, tabindex: 0, role: "link" }, svg);
      const where = item.heading ? `${item.path} › ${item.heading}` : item.path;
      el("title", {}, g).textContent = `${item.title}\n${where}\n${item.score.toFixed(3)}`;
      el("circle", { cx: p.x, cy: p.y, r: (3 + 4 * item.score).toFixed(1), class: "vrn-node" }, g);
      // Labels sit centred under the node; the box has 30 units of margin for them.
      const label = el("text", { x: p.x, y: p.y + 12, "text-anchor": "middle", class: "vrn-label" }, g);
      label.textContent = item.title.length > 10 ? `${item.title.slice(0, 9)}…` : item.title;
      g.addEventListener("click", (event) => this.openNote(item.path, event));
      g.addEventListener("keydown", (event) => {
        if (event.key === "Enter") this.openNote(item.path, event);
      });
    });
    const legend = root.createEl("div", { cls: "vrn-legend" });
    for (const [cls, name] of [["vrn-inbox", "Inbox"], ["vrn-zk", "ZK"], ["vrn-para", "PARA"], ["vrn-other", "기타"]]) {
      legend.createEl("span", { cls: `vrn-key ${cls}`, text: name });
    }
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
      text: "서버 A Qdrant 연결 값입니다. 비워 두면 같은 이름의 사용자 환경변수를 씁니다. 계정과 키는 Obsidian의 암호화된 비밀 저장소에 두며 data.json과 Git에는 들어가지 않습니다.",
    });

    new Setting(containerEl)
      .setName("Qdrant 주소")
      .setDesc("예: https://qdrant.example.com (환경변수 VAULT_SEARCH_QDRANT_URL)")
      .addText((text) =>
        text
          .setPlaceholder("https://qdrant.example.com")
          .setValue(plugin.settings.url)
          .onChange(async (value) => {
            plugin.settings.url = value.trim();
            await plugin.saveSettings();
          }),
      );
    new Setting(containerEl)
      .setName("컬렉션")
      .setDesc("색인 CLI와 같은 이름 (환경변수 VAULT_SEARCH_COLLECTION, 기본 vault-notes)")
      .addText((text) =>
        text
          .setPlaceholder("vault-notes")
          .setValue(plugin.settings.collection)
          .onChange(async (value) => {
            plugin.settings.collection = value.trim();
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
    secretSetting(
      "Basic 계정",
      "서버 A qdrant-api 경로의 \"사용자:비밀번호\" (환경변수 VAULT_SEARCH_QDRANT_BASIC_AUTH).",
      SECRET_BASIC,
    );
    secretSetting(
      "Qdrant 읽기 전용 키",
      "qdrant_read_only_api_key. 쓰기 키는 넣지 마세요 (환경변수 VAULT_RELATED_QDRANT_API_KEY).",
      SECRET_KEY,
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
  }
}

class RelatedNotesPlugin extends Plugin {
  async onload() {
    this.cache = new Map();
    this.settings = Object.assign({ url: "", collection: "" }, await this.loadData());
    this.addSettingTab(new RelatedSettingTab(this.app, this));
    try {
      this.mode = this.app.loadLocalStorage(MODE_KEY) === "graph" ? "graph" : "list";
    } catch {
      this.mode = "list";
    }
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
        this.cache.set(file.path, await core.related(core.client(config, requestUrl), file.path));
      }
      if (ticket !== this.ticket) return;
      const result = this.cache.get(file.path);
      if (result === null) view.render("아직 색인되지 않은 노트입니다.", file);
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
