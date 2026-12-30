// Related notes from the shared Qdrant index that the vault's search CLI builds. The panel is
// read-only: it finds the open note's stored chunks and asks Qdrant for their nearest
// neighbours, so no embedding call is made and only the read-only key is used. Semantic search
// runs that CLI's query as a child process with the read-only key. The CLI's index runs only
// after the user confirms it in the settings; Node loads its write key from the vault's env
// file, so the plugin never reads, stores or passes on that key. Ollama is local.
// The Wiki source, off by default, asks one HTTPS API for both instead (src/wiki.ts).
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import {
  App,
  ButtonComponent,
  FileSystemAdapter,
  ItemView,
  MarkdownView,
  Menu,
  Modal,
  Notice,
  Plugin,
  PluginSettingTab,
  Setting,
  TFile,
  WorkspaceLeaf,
  requestUrl,
} from "obsidian";
import {
  core,
  DEFAULT_CLI,
  DEFAULT_ENV_FILE,
  DEFAULT_QUERY_TIMEOUT_MS,
  DEFAULTS,
  LIMIT,
  MAX_LIMIT,
  MAX_SCORE,
  MIN_LIMIT,
  MIN_SCORE,
  RevisionCache,
  VIEW_TYPE,
  type Env,
  type FolderGroup,
  type Item,
  type LinkState,
  type Related,
  type Saved,
  type Send,
  type Settings,
  type SortOrder,
} from "./core.ts";
import { wiki, type FileState } from "./wiki.ts";

const MODE_KEY = "vault-related-notes-mode";
const SVG_NS = "http://www.w3.org/2000/svg";
// Secret ids in Obsidian's SecretStorage; the values never touch data.json.
const SECRET_URL = "vault-related-notes-qdrant-url";
const SECRET_BASIC = "vault-related-notes-basic";
const SECRET_KEY = "vault-related-notes-read-key";
const SECRET_WIKI_URL = "vault-related-notes-wiki-url";
const SECRET_WIKI_TOKEN = "vault-related-notes-wiki-token";
// Saving a note does not ask the Wiki again, so its answers get old by time.
const NO_NOTE = "마크다운 노트를 열면 관련 노트를 표시합니다.";
const WIKI_CACHE_MS = 5 * 60_000;
// Retired secrets; onload requests removal where SecretStorage supports it.
const LEGACY_SECRETS = ["vault-related-notes-ollama-basic", "vault-related-notes-write-key"];

type Mode = "list" | "graph";

// Obsidian members this plugin uses that the public typings leave out or mark optional.
interface AppExtra {
  secretStorage?: {
    isEncryptionAvailable?(): boolean;
    getSecret(id: string): string | null;
    setSecret(id: string, value: string): void;
    deleteSecret?(id: string): void;
  };
  setting: { open(): void; openTabById(id: string): void };
  loadLocalStorage(key: string): unknown;
  saveLocalStorage(key: string, value: unknown): void;
}
const extra = (app: App) => app as unknown as AppExtra;

// requestUrl matches Send at run time; its declared types are wider.
const send: Send = (request) => requestUrl(request) as unknown as ReturnType<Send>;

// Hover preview and drag-to-link, the way Obsidian's own file lists behave.
function wireLink(app: App, hoverParent: unknown, el: HTMLElement | SVGElement, path: string, sourcePath: string) {
  (el as HTMLElement).draggable = true;
  el.addEventListener("dragstart", (event) => {
    const link = app.fileManager.generateMarkdownLink(
      (app.vault.getAbstractFileByPath(path) ?? { path, basename: path }) as TFile,
      sourcePath,
    );
    (event as DragEvent).dataTransfer?.setData("text/plain", link);
  });
  el.addEventListener("mouseover", (event) => {
    app.workspace.trigger("hover-link", {
      event,
      source: VIEW_TYPE,
      hoverParent,
      targetEl: el,
      linktext: path,
      sourcePath,
    });
  });
}

class RelatedView extends ItemView {
  plugin: RelatedNotesPlugin;
  last?: { message: string; file?: TFile; result?: Related; stale?: boolean };
  filterText = "";
  unlinkedOnly = false;
  sortOrder: SortOrder = "score";
  hiddenGroups = new Set<string>();
  linkState: LinkState = "all";
  showLabels = true;
  showPeers = true;
  inspectedPath: string | null = null;
  private bodyEl?: HTMLElement;
  private unlinkedBtn?: HTMLElement;

  constructor(leaf: WorkspaceLeaf, plugin: RelatedNotesPlugin) {
    super(leaf);
    this.plugin = plugin;
  }
  // Takes one note out of what is shown.
  drop(path: string) {
    const result = this.last?.result;
    const gone = result?.items.findIndex((item) => item.path === path) ?? -1;
    if (this.last && result && gone >= 0) {
      const place = (i: number) => (i > gone ? i - 1 : i);
      this.last.result = {
        ...result,
        items: result.items.filter((_, i) => i !== gone),
        edges: result.edges.filter(([a, b]) => a !== gone && b !== gone).map(([a, b, s]) => [place(a), place(b), s]),
      };
      if (result.items.length === 1) this.last.message = "관련 노트가 없습니다.";
    }
    // Also when nothing was removed: the open note itself can have a new name.
    this.rerender();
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

  render(message: string, file?: TFile, result?: Related, stale = false) {
    this.last = { message, file, result, stale };
    const root = this.contentEl;
    root.empty();
    root.addClass("vrn-view");
    const head = root.createEl("div", { cls: "vrn-head" });
    head.createEl("div", { cls: "vrn-title", text: file ? core.visible(file.basename) : "관련 노트" });
    const actions = head.createEl("div", { cls: "vrn-actions" });
    if (file) {
      const pinned = this.plugin.pinnedPath === file.path;
      const pin = actions.createEl("button", {
        cls: pinned ? "vrn-pin is-active" : "vrn-pin",
        text: pinned ? "고정됨" : "고정",
        attr: {
          "aria-pressed": String(pinned),
          "aria-label": pinned ? "패널 고정 해제" : "현재 노트에 패널 고정",
        },
      });
      pin.addEventListener("click", () => this.plugin.togglePin(file.path));
    }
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
    if (message) {
      const status = root.createEl("div", { cls: "vrn-status", text: core.visible(message) });
      if (stale) {
        const update = status.createEl("button", {
          cls: "vrn-inline-action",
          text: this.plugin.indexRun ? "중지" : "노트 색인 갱신",
        });
        update.addEventListener("click", () => void this.plugin.startOrStopIndex());
      }
    }
    if (!result || !file) {
      this.bodyEl = undefined;
      this.unlinkedBtn = undefined;
      return;
    }
    if (result.items.length) {
      const controls = root.createEl("div", { cls: "vrn-controls" });
      const filterInput = controls.createEl("input", {
        cls: "vrn-filter-input",
        value: this.filterText,
        attr: { type: "search", placeholder: "결과 필터…", "aria-label": "결과 필터" },
      });
      filterInput.addEventListener("input", () => {
        this.filterText = filterInput.value;
        this.renderBody();
      });
      const unlinked = controls.createEl("button", {
        cls: this.unlinkedOnly ? "vrn-filter-chip is-active" : "vrn-filter-chip",
        text: "미링크만",
        attr: { "aria-pressed": String(this.unlinkedOnly) },
      });
      this.unlinkedBtn = unlinked;
      unlinked.addEventListener("click", () => {
        this.unlinkedOnly = !this.unlinkedOnly;
        if (this.unlinkedOnly) this.linkState = "unlinked";
        else if (this.linkState === "unlinked") this.linkState = "all";
        this.syncUnlinkedButton();
        this.renderBody();
      });
      const sort = controls.createEl("select", {
        cls: "vrn-sort",
        value: this.sortOrder,
        attr: { "aria-label": "정렬 기준" },
      });
      for (const [value, label] of [
        ["score", "유사도순"],
        ["unlinked", "미링크 우선"],
        ["title", "제목순"],
        ["path", "경로순"],
      ] as [SortOrder, string][]) {
        const option = sort.createEl("option", { text: label, value });
        if (value === this.sortOrder) option.setAttribute("selected", "selected");
      }
      sort.addEventListener("change", () => {
        this.sortOrder = (sort.value as SortOrder) || "score";
        this.renderBody();
      });
    } else {
      this.unlinkedBtn = undefined;
    }
    this.bodyEl = root.createEl("div", { cls: "vrn-body" });
    this.renderBody();
  }

  private syncUnlinkedButton() {
    if (!this.unlinkedBtn) return;
    this.unlinkedBtn.classList.toggle("is-active", this.unlinkedOnly);
    this.unlinkedBtn.setAttribute("aria-pressed", String(this.unlinkedOnly));
  }

  renderBody() {
    if (!this.bodyEl || !this.last?.result || !this.last.file) return;
    const { file, result } = this.last;
    this.bodyEl.empty();
    const isLinked = (target: string) => this.plugin.isLinked(file.path, target);
    const inGraph = this.plugin.mode === "graph";
    const visible = core.filterGraph(result, isLinked, {
      query: this.filterText,
      unlinkedOnly: this.unlinkedOnly,
      linkState: inGraph ? this.linkState : "all",
      hiddenGroups: inGraph ? this.hiddenGroups : [],
      sort: this.sortOrder,
    });
    if (inGraph) {
      this.renderGraph(this.bodyEl, file, visible, result);
      return;
    }
    if (!visible.items.length) {
      if (result.items.length) {
        this.bodyEl.createEl("div", { cls: "vrn-empty", text: "필터 조건과 일치하는 관련 노트가 없습니다." });
      }
      return;
    }
    this.renderList(this.bodyEl, file, visible.items);
  }

  rerender() {
    if (this.last) this.render(this.last.message, this.last.file, this.last.result, this.last.stale);
  }

  toggleMode() {
    this.plugin.setMode(this.plugin.mode === "graph" ? "list" : "graph");
    this.rerender();
  }

  openMenu(event: MouseEvent) {
    const plugin = this.plugin;
    const items = this.last?.result?.items || [];
    const menu = new Menu();
    menu.addItem((i) =>
      i
        .setTitle("새로 고침")
        .setIcon("refresh-cw")
        .onClick(() => {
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
        .onClick(() => plugin.copyLinks(this.last?.result?.items || [])),
    );
    menu.addSeparator();
    menu.addItem((i) =>
      i
        .setTitle("의미 검색…")
        .setIcon("search")
        .onClick(() => plugin.openSearch()),
    );
    menu.addItem((i) =>
      i
        .setTitle(plugin.indexRun ? "노트 색인 갱신 중지" : "노트 색인 갱신…")
        .setIcon("database")
        .onClick(() => plugin.startOrStopIndex()),
    );
    menu.addSeparator();
    menu.addItem((i) =>
      i
        .setTitle("설정 열기")
        .setIcon("settings")
        .onClick(() => plugin.openSettings()),
    );
    menu.showAtMouseEvent(event);
  }

  openNote(path: string, event: MouseEvent | KeyboardEvent | PointerEvent) {
    this.app.workspace.openLinkText(path, "", core.isNewTabModifier(event));
  }

  renderList(root: HTMLElement, file: TFile, items: Item[]) {
    const list = root.createEl("ul", { cls: "vrn-list" });
    for (const item of items) {
      const li = list.createEl("li");
      const link = li.createEl("a", { cls: "vrn-link", text: core.visible(item.title), href: "#" });
      link.addEventListener("click", (event) => {
        event.preventDefault();
        this.openNote(item.path, event);
      });
      wireLink(this.app, this, link, item.path, file.path);
      li.createEl("span", { cls: "vrn-score", text: item.score.toFixed(3) });
      const linked = this.plugin.isLinked(file.path, item.path);
      if (linked) {
        li.createEl("span", { cls: "vrn-badge", text: "링크됨" });
      }
      li.createEl("div", { cls: "vrn-meta", text: core.place(item.path, item.heading) });
      if (this.plugin.settings.showExcerpt && item.excerpt) {
        li.createEl("div", { cls: "vrn-excerpt", text: core.visible(item.excerpt) });
      }
      const rowActions = li.createEl("div", { cls: "vrn-item-actions" });
      if (!linked) {
        const insert = rowActions.createEl("button", {
          cls: "vrn-item-btn vrn-item-insert",
          text: "링크 삽입",
          attr: { "aria-label": `${core.visible(item.title)} 링크 삽입` },
        });
        insert.addEventListener("click", () => void this.plugin.insertOrCopyLink(file, item));
      }
      const copy = rowActions.createEl("button", {
        cls: "vrn-item-btn vrn-item-copy",
        text: "복사",
        attr: { "aria-label": `${core.visible(item.title)} 위키링크 복사` },
      });
      copy.addEventListener("click", () => void this.plugin.copySingleLink(item));
    }
  }

  private openNodeMenu(event: MouseEvent, file: TFile, item: Item) {
    const menu = new Menu();
    menu.addItem((i) =>
      i
        .setTitle("노트 열기")
        .setIcon("file-text")
        .onClick(() => this.app.workspace.openLinkText(item.path, "", false)),
    );
    menu.addItem((i) =>
      i
        .setTitle("새 탭에서 열기")
        .setIcon("external-link")
        .onClick(() => this.app.workspace.openLinkText(item.path, "", true)),
    );
    menu.addSeparator();
    menu.addItem((i) =>
      i
        .setTitle("위키링크 복사")
        .setIcon("copy")
        .onClick(() => void this.plugin.copySingleLink(item)),
    );
    menu.addItem((i) =>
      i
        .setTitle("현재 노트에 링크 삽입")
        .setIcon("link")
        .onClick(() => void this.plugin.insertOrCopyLink(file, item)),
    );
    menu.showAtMouseEvent(event);
  }

  private collectLegendGroups(items: Item[]): FolderGroup[] {
    const seen = new Map<string, FolderGroup>();
    for (const item of items) {
      const group = core.folderGroup(item.path);
      if (!seen.has(group.key)) seen.set(group.key, group);
    }
    const order = (key: string) =>
      key === "10_Inbox" ? 0 : key === "20_ZK" ? 1 : key === "30_PARA" ? 2 : key === "__other__" ? 4 : 3;
    return [...seen.values()].sort((a, b) => order(a.key) - order(b.key) || a.key.localeCompare(b.key, "ko"));
  }

  // Modelled on Obsidian's graph view: settled layout, wheel zoom, background pan, node drag,
  // hover focus that dims everything not connected, and solid lines for existing wikilinks.
  renderGraph(root: HTMLElement, file: TFile, { items, edges }: Related, fullResult: Related = { items, edges }) {
    if (!fullResult.items.length) return;
    const el = (tag: string, attrs: Record<string, string | number>, parent: Element) => {
      const node = document.createElementNS(SVG_NS, tag) as SVGElement;
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
      parent.appendChild(node);
      return node;
    };
    if (items.length) {
      const pos = core.forceLayout(items, edges);
      const HOME = core.fitViewBox(pos);
      let box = { ...HOME };
      const toolbar = root.createEl("div", { cls: "vrn-graph-toolbar" });
      const zoomInBtn = toolbar.createEl("button", { cls: "vrn-tool-btn vrn-zoom-in", text: "+", attr: { "aria-label": "확대" } });
      const zoomOutBtn = toolbar.createEl("button", { cls: "vrn-tool-btn vrn-zoom-out", text: "−", attr: { "aria-label": "축소" } });
      const fitBtn = toolbar.createEl("button", { cls: "vrn-tool-btn vrn-zoom-fit", text: "맞춤", attr: { "aria-label": "화면에 맞추기" } });
      const labelsBtn = toolbar.createEl("button", {
        cls: this.showLabels ? "vrn-tool-btn vrn-toggle-labels is-active" : "vrn-tool-btn vrn-toggle-labels",
        text: "라벨",
        attr: { "aria-pressed": String(this.showLabels) },
      });
      const peersBtn = toolbar.createEl("button", {
        cls: this.showPeers ? "vrn-tool-btn vrn-toggle-peers is-active" : "vrn-tool-btn vrn-toggle-peers",
        text: "피어선",
        attr: { "aria-pressed": String(this.showPeers) },
      });

      const graphLabel = `${core.visible(file.basename)}와 관련 노트 ${items.length}개`;
      const svgClasses = ["vrn-graph", !this.showLabels ? "vrn-hide-labels" : "", !this.showPeers ? "vrn-hide-peers" : ""]
        .filter(Boolean)
        .join(" ");
      const svg = el("svg", { class: svgClasses, role: "group", tabindex: 0, "aria-label": graphLabel }, root) as SVGSVGElement;
      const setBox = () => svg.setAttribute("viewBox", `${box.x} ${box.y} ${box.w} ${box.h}`);
      setBox();
      el("title", {}, svg).textContent = graphLabel;
      const world = el("g", {}, svg);
      const linked = items.map((item) => this.plugin.isLinked(file.path, item.path));
      const scores = items.map((item) => item.score);
      const minScore = Math.min(...scores);
      const maxScore = Math.max(...scores);

      // Lines first so nodes sit on top.
      const spokes = pos.map((p, i) => {
        const style = core.edgeStyle(items[i].score, minScore, maxScore);
        const width = linked[i] ? Math.max(1.1, style.width) : style.width;
        return el(
          "line",
          {
            x1: 100,
            y1: 100,
            x2: p.x,
            y2: p.y,
            class: `vrn-edge${linked[i] ? " vrn-edge-linked" : ""}`,
            "stroke-width": width.toFixed(2),
          },
          world,
        );
      });
      const peers = edges.map(([i, j, s]) => {
        const weakest = edges[edges.length - 1][2];
        const width = (0.5 + 0.4 * Math.min(1, (s - weakest) / (edges[0][2] - weakest || 1))).toFixed(2);
        return el(
          "line",
          { x1: pos[i].x, y1: pos[i].y, x2: pos[j].x, y2: pos[j].y, class: "vrn-edge-peer", "stroke-width": width },
          world,
        );
      });
      const centre = el("g", { class: "vrn-node-group vrn-centre-group" }, world);
      el("circle", { cx: 100, cy: 100, r: 7, class: "vrn-node vrn-center" }, centre);
      const centreTitle = core.visible(file.basename);
      el("text", { x: 100, y: 114, "text-anchor": "middle", class: "vrn-label vrn-label-center" }, centre).textContent =
        centreTitle.length > 16 ? `${centreTitle.slice(0, 15)}…` : centreTitle;

      const shortLabels = items
        .map((item) => core.visible(item.title))
        .map((title) => (title.length > 10 ? `${title.slice(0, 9)}…` : title));
      const labelPos = core.labelOffsets(pos, shortLabels);

      const groups = items.map((item, i) => {
        const p = pos[i];
        const group = core.folderGroup(item.path);
        const g = el(
          "g",
          {
            class: `vrn-node-group ${group.cls}`,
            tabindex: 0,
            role: "link",
            "aria-label": `${core.visible(item.title)} (${item.score.toFixed(3)})`,
          },
          world,
        );
        el("title", {}, g).textContent = `${core.visible(item.title)}\n${core.place(item.path, item.heading)}\n${item.score.toFixed(3)}${linked[i] ? "\n이미 링크됨" : ""}`;
        const circle = el("circle", { cx: p.x, cy: p.y, r: (3 + 4 * item.score).toFixed(1), class: "vrn-node" }, g);
        const label = el("text", { x: labelPos[i].x, y: labelPos[i].y, "text-anchor": "middle", class: "vrn-label" }, g);
        label.textContent = shortLabels[i];
        return { g, circle, label };
      });

      const inspector = root.createEl("div", { cls: "vrn-inspector" });
      const renderInspector = (item?: Item) => {
        inspector.empty();
        if (!item) {
          inspector.createEl("div", { cls: "vrn-inspector-empty", text: "노드에 마우스를 올리거나 포커스하면 상세 정보를 표시합니다." });
          return;
        }
        const top = inspector.createEl("div", { cls: "vrn-inspector-head" });
        top.createEl("span", { cls: "vrn-inspector-title", text: core.visible(item.title) });
        top.createEl("span", { cls: "vrn-score", text: item.score.toFixed(3) });
        const itemLinked = this.plugin.isLinked(file.path, item.path);
        top.createEl("span", { cls: itemLinked ? "vrn-badge" : "vrn-badge vrn-badge-muted", text: itemLinked ? "링크됨" : "미링크" });
        inspector.createEl("div", { cls: "vrn-meta", text: core.place(item.path, item.heading) });
        if (this.plugin.settings.showExcerpt && item.excerpt) {
          inspector.createEl("div", { cls: "vrn-excerpt", text: core.visible(item.excerpt) });
        }
        const bar = inspector.createEl("div", { cls: "vrn-inspector-actions" });
        bar.createEl("button", { cls: "vrn-item-btn vrn-inspector-open", text: "열기" }).addEventListener("click", () => {
          this.app.workspace.openLinkText(item.path, "", false);
        });
        bar.createEl("button", { cls: "vrn-item-btn vrn-inspector-newtab", text: "새 탭" }).addEventListener("click", () => {
          this.app.workspace.openLinkText(item.path, "", true);
        });
        bar.createEl("button", { cls: "vrn-item-btn vrn-inspector-copy", text: "링크 복사" }).addEventListener("click", () => {
          void this.plugin.copySingleLink(item);
        });
        bar.createEl("button", { cls: "vrn-item-btn vrn-inspector-insert", text: "링크 삽입" }).addEventListener("click", () => {
          void this.plugin.insertOrCopyLink(file, item);
        });
      };
      renderInspector(items.find((it) => it.path === this.inspectedPath));

      // Hover focus: the node, the centre and its peers stay; the rest fades.
      const focus = (i: number | null) => {
        svg.classList.toggle("vrn-focusing", i !== null);
        for (const n of world.querySelectorAll(".vrn-hl")) n.classList.remove("vrn-hl");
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

      const toWorld = (event: MouseEvent) => {
        const m = svg.getScreenCTM();
        if (!m) return { x: 0, y: 0 };
        const pt = new DOMPoint(event.clientX, event.clientY).matrixTransform(m.inverse());
        return { x: pt.x, y: pt.y };
      };
      const moveNode = (i: number, x: number, y: number) => {
        pos[i] = { x, y };
        const { circle, label } = groups[i];
        circle.setAttribute("cx", String(x));
        circle.setAttribute("cy", String(y));
        label.setAttribute("x", String(x));
        label.setAttribute("y", String(y + 12));
        spokes[i].setAttribute("x2", String(x));
        spokes[i].setAttribute("y2", String(y));
        edges.forEach(([a, b], k) => {
          if (a === i) {
            peers[k].setAttribute("x1", String(x));
            peers[k].setAttribute("y1", String(y));
          }
          if (b === i) {
            peers[k].setAttribute("x2", String(x));
            peers[k].setAttribute("y2", String(y));
          }
        });
      };

      type Drag =
        | { kind: "node"; pointerId: number; i: number; start: { x: number; y: number }; moved: boolean }
        | { kind: "pan"; pointerId: number; sx: number; sy: number; box: typeof box; moved: boolean };
      let drag: Drag | null = null;
      groups.forEach(({ g }, i) => {
        const item = items[i];
        const inspect = () => {
          this.inspectedPath = item.path;
          renderInspector(item);
        };
        g.addEventListener("mouseenter", () => {
          if (drag) return;
          focus(i);
          inspect();
        });
        g.addEventListener("mouseleave", () => !drag && focus(null));
        g.addEventListener("focus", () => {
          if (drag) return;
          focus(i);
          inspect();
        });
        g.addEventListener("blur", () => !drag && focus(null));
        wireLink(this.app, this, g, item.path, file.path);
        (g as unknown as HTMLElement).draggable = false; // pointer drag moves the node; links are dragged from the list
        g.addEventListener("pointerdown", (event) => {
          event.stopPropagation();
          if (event.button !== 0 || drag) return;
          g.setPointerCapture(event.pointerId);
          drag = { kind: "node", pointerId: event.pointerId, i, start: toWorld(event), moved: false };
        });
        g.addEventListener("contextmenu", (event) => {
          event.preventDefault();
          event.stopPropagation();
          inspect();
          this.openNodeMenu(event as MouseEvent, file, item);
        });
        g.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            this.openNote(item.path, event);
          }
        });
      });
      svg.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || drag) return;
        svg.setPointerCapture(event.pointerId);
        drag = { kind: "pan", pointerId: event.pointerId, sx: event.clientX, sy: event.clientY, box: { ...box }, moved: false };
      });
      svg.addEventListener("pointermove", (event) => {
        if (!drag || event.pointerId !== drag.pointerId) return;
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
      const end = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.pointerId) return;
        const was: Drag = drag;
        drag = null;
        if (was.kind === "node") {
          focus(null);
          if (!was.moved && event.type === "pointerup" && event.button === 0) this.openNote(items[was.i].path, event);
        }
      };
      svg.addEventListener("pointerup", end);
      svg.addEventListener("pointercancel", end);
      for (const { g } of groups) g.addEventListener("pointerup", end);
      const zoomAt = (factor: number, cx: number, cy: number) => {
        const w = Math.min(HOME.w * 3, Math.max(HOME.w / 4, box.w * factor));
        const k = w / box.w;
        box = { x: cx - (cx - box.x) * k, y: cy - (cy - box.y) * k, w, h: box.h * k };
        setBox();
      };
      const fit = () => {
        box = core.fitViewBox(pos);
        setBox();
      };
      zoomInBtn.addEventListener("click", () => zoomAt(0.85, box.x + box.w / 2, box.y + box.h / 2));
      zoomOutBtn.addEventListener("click", () => zoomAt(1 / 0.85, box.x + box.w / 2, box.y + box.h / 2));
      fitBtn.addEventListener("click", fit);
      labelsBtn.addEventListener("click", () => {
        this.showLabels = !this.showLabels;
        svg.classList.toggle("vrn-hide-labels", !this.showLabels);
        labelsBtn.classList.toggle("is-active", this.showLabels);
        labelsBtn.setAttribute("aria-pressed", String(this.showLabels));
      });
      peersBtn.addEventListener("click", () => {
        this.showPeers = !this.showPeers;
        svg.classList.toggle("vrn-hide-peers", !this.showPeers);
        peersBtn.classList.toggle("is-active", this.showPeers);
        peersBtn.setAttribute("aria-pressed", String(this.showPeers));
        const peerChip = root.querySelectorAll(".vrn-key-peer")[0];
        if (peerChip) {
          peerChip.classList.toggle("is-active", this.showPeers);
          peerChip.classList.toggle("is-hidden", !this.showPeers);
          peerChip.setAttribute("aria-pressed", String(this.showPeers));
        }
      });
      svg.addEventListener(
        "wheel",
        (event) => {
          event.preventDefault();
          const p = toWorld(event);
          zoomAt(Math.exp(event.deltaY * 0.0015), p.x, p.y);
        },
        { passive: false },
      );
      svg.addEventListener("keydown", (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const cx = box.x + box.w / 2;
        const cy = box.y + box.h / 2;
        if (event.key === "+" || event.key === "=") {
          event.preventDefault();
          zoomAt(0.85, cx, cy);
        } else if (event.key === "-") {
          event.preventDefault();
          zoomAt(1 / 0.85, cx, cy);
        } else if (event.key === "0") {
          event.preventDefault();
          fit();
        }
      });
      svg.addEventListener("dblclick", fit);
    } else if (fullResult.items.length) {
      root.createEl("div", { cls: "vrn-empty", text: "필터 조건과 일치하는 관련 노트가 없습니다." });
    }

    const legend = root.createEl("div", { cls: "vrn-legend" });
    for (const group of this.collectLegendGroups(fullResult.items)) {
      const hidden = this.hiddenGroups.has(group.key);
      const chip = legend.createEl("button", {
        cls: `vrn-key ${group.cls}${hidden ? " is-hidden" : ""}`,
        text: group.label,
        attr: { "aria-pressed": String(!hidden) },
      });
      chip.addEventListener("click", () => {
        if (this.hiddenGroups.has(group.key)) this.hiddenGroups.delete(group.key);
        else this.hiddenGroups.add(group.key);
        this.renderBody();
      });
    }
    const linkedActive = this.linkState === "linked";
    const linkedChip = legend.createEl("button", {
      cls: `vrn-key-line vrn-key-linked${linkedActive ? " is-active" : ""}`,
      text: "이미 링크됨",
      attr: { "aria-pressed": String(linkedActive) },
    });
    linkedChip.addEventListener("click", () => {
      this.linkState = this.linkState === "linked" ? "all" : "linked";
      if (this.linkState === "linked") {
        this.unlinkedOnly = false;
        this.syncUnlinkedButton();
      }
      this.renderBody();
    });
    const peerChip = legend.createEl("button", {
      cls: `vrn-key-line vrn-key-peer${this.showPeers ? " is-active" : " is-hidden"}`,
      text: "서로 가까움",
      attr: { "aria-pressed": String(this.showPeers) },
    });
    peerChip.addEventListener("click", () => {
      this.showPeers = !this.showPeers;
      this.renderBody();
    });
    root.createEl("div", {
      cls: "vrn-hint",
      text: "휠·+/-: 확대·축소 · 끌기: 이동/노드 옮기기 · 우클릭: 메뉴 · 두 번 클릭·0: 맞춤",
    });
  }
}

// Free-text semantic search through the CLI (it embeds the query with Ollama).
class SearchModal extends Modal {
  plugin: RelatedNotesPlugin;
  status!: HTMLElement;
  results!: HTMLElement;
  ticket?: symbol;
  private queryRun?: AbortController;

  constructor(app: App, plugin: RelatedNotesPlugin) {
    super(app);
    this.plugin = plugin;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("vrn-search-modal");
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

  async search(text: string) {
    if (!text) return;
    this.queryRun?.abort();
    const run = (this.queryRun = new AbortController());
    const ticket = (this.ticket = Symbol("query"));
    this.status.empty?.();
    this.status.setText("찾는 중…");
    this.results.empty();
    try {
      if (this.plugin.usesWiki()) {
        const { notes, message } = await this.plugin.searchWiki(text);
        if (ticket !== this.ticket || run.signal.aborted) return;
        this.status.empty?.();
        this.status.setText(message);
        this.renderNotes(notes);
        return;
      }
      const rows = await this.plugin.searchRows(text, run.signal);
      if (ticket !== this.ticket || run.signal.aborted) return;
      const exclude = core.patterns(this.plugin.settings.exclude);
      const allowed = rows.filter((row) => !core.excluded(row.path, exclude));
      const candidates = allowed.filter((row) => row.source === "current");
      const freshness = new Map<string, Promise<boolean>>();
      const verified = await Promise.all(candidates.map(({ path, file_sha256 }) => {
        const key = JSON.stringify([path, file_sha256]);
        const prior = freshness.get(key);
        if (prior) return prior;
        const check = this.plugin.isCurrent(path, file_sha256);
        freshness.set(key, check);
        return check;
      }));
      if (ticket !== this.ticket || run.signal.aborted) return;
      const seen = new Set<string>();
      const notes = candidates.filter((row, i) => verified[i] && !seen.has(row.path) && seen.add(row.path));
      const withheld = allowed.length !== candidates.length || verified.includes(false);
      this.status.empty?.();
      this.status.setText(withheld ? "삭제됐거나 색인 뒤 수정된 검색 결과를 숨겼습니다. 설정에서 노트 색인을 갱신하세요." : notes.length ? "" : "결과가 없습니다.");
      if (withheld && typeof this.status.createEl === "function") {
        const update = this.status.createEl("button", {
          cls: "vrn-inline-action",
          text: this.plugin.indexRun ? "중지" : "노트 색인 갱신",
        });
        update.addEventListener("click", () => void this.plugin.startOrStopIndex());
      }
      this.renderNotes(notes.map((row) => ({ ...row, score: Number(row.score).toFixed(3) })));
    } catch (error) {
      if (ticket !== this.ticket || run.signal.aborted) return;
      this.status.empty?.();
      this.status.setText(core.visible(`검색하지 못했습니다: ${(error as Error).message}`));
    } finally {
      if (this.queryRun === run) this.queryRun = undefined;
    }
  }

  private renderNotes(notes: { path: string; title?: string; heading?: string; text?: string | null; score: string }[]) {
    const sourcePath = this.app.workspace.getActiveFile?.()?.path || "";
    for (const row of notes.slice(0, 15)) {
      const li = this.results.createEl("li");
      const link = li.createEl("a", { cls: "vrn-link", text: core.visible(row.title || row.path), href: "#" });
      link.addEventListener("click", (event) => {
        event.preventDefault();
        this.app.workspace.openLinkText(row.path, "", core.isNewTabModifier(event));
        this.close();
      });
      wireLink(this.app, this, link, row.path, sourcePath);
      li.createEl("span", { cls: "vrn-score", text: row.score });
      li.createEl("div", { cls: "vrn-meta", text: core.place(row.path, row.heading) });
      const excerpt = this.plugin.settings.showExcerpt ? core.excerpt(row.text) : "";
      if (excerpt) li.createEl("div", { cls: "vrn-excerpt", text: core.visible(excerpt) });
    }
  }

  invalidate() {
    this.queryRun?.abort();
    this.queryRun = undefined;
    if (!this.ticket) return;
    this.ticket = undefined;
    this.results.empty();
    this.status.empty?.();
    this.status.setText("노트나 설정이 변경됐습니다. 다시 검색하세요.");
  }

  onClose() {
    this.queryRun?.abort();
    this.queryRun = undefined;
    this.ticket = undefined;
    this.plugin.searchModals.delete(this);
    this.contentEl.empty();
  }
}

// Shows what an index update would do. `answer` gets whether to prune, or undefined to do nothing.
class IndexModal extends Modal {
  private choice?: boolean;
  private plan: ReturnType<typeof core.indexSummary>;
  private answer: (prune?: boolean) => void;

  constructor(app: App, plan: ReturnType<typeof core.indexSummary>, answer: (prune?: boolean) => void) {
    super(app);
    this.plan = plan;
    this.answer = answer;
  }

  onOpen() {
    const { changed, deleted } = this.plan;
    this.setTitle?.("노트 색인 갱신");
    this.contentEl.createEl("p", { text: `바뀐 노트 ${changed}개, 색인에만 있고 없어진 노트 ${deleted}개` });
    if (deleted) {
      this.contentEl.createEl("p", {
        text: "정리하면 없어졌거나 제외한 노트를 색인에서 지웁니다. 노트 파일은 바뀌지 않습니다. 볼트 동기화가 끝났는지 먼저 확인하세요.",
      });
    }
    const buttons = this.contentEl.createEl("div", { cls: "modal-button-container" });
    const add = (text: string, cls: string, prune?: boolean) =>
      buttons.createEl("button", { text, cls }).addEventListener("click", () => {
        this.choice = prune;
        this.close();
      });
    if (changed) add("갱신만", "mod-cta", false);
    if (deleted) add("갱신하고 정리", "mod-warning", true);
    add("취소", "");
  }

  onClose() {
    this.contentEl.empty();
    this.answer(this.choice);
  }
}

const ENV_IN_USE = "환경변수 사용 중";

class RelatedSettingTab extends PluginSettingTab {
  plugin: RelatedNotesPlugin;
  private pending = new Map<string, () => unknown>();
  private activeChecks = new Set<AbortController>();
  private showIndexing = () => {};

  constructor(app: App, plugin: RelatedNotesPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  abortChecks() {
    for (const run of this.activeChecks) run.abort();
    this.activeChecks.clear();
  }

  // Each save refreshes the panel, so typed text is saved on leaving the field, not per keystroke.
  async saveTyped() {
    const typed = [...this.pending];
    this.pending.clear();
    for (const [key, save] of typed) {
      try {
        await save();
      } catch (error) {
        this.pending.set(key, save);
        new Notice(`설정을 저장하지 못했습니다: ${(error as Error).message}`);
      }
    }
  }

  // Closing the settings or the app can remove a focused field without its change event.
  hide() {
    this.abortChecks();
    void this.saveTyped();
    super.hide();
  }

  private clickIndex() {
    return this.plugin.startOrStopIndex();
  }

  display() {
    const { containerEl } = this;
    const plugin = this.plugin;
    containerEl.empty();
    containerEl.createEl("p", {
      text: "값을 저장하지 않으면 사용자 환경변수를 씁니다. Qdrant 주소, 계정과 키는 Obsidian의 암호화된 비밀 저장소에 둡니다. 입력한 값은 칸을 벗어나거나 설정을 닫을 때 저장합니다.",
    });

    type TextKey = Exclude<{ [K in keyof Settings]: Settings[K] extends string ? K : never }[keyof Settings], "source">;
    const textSetting = (name: string, desc: string, key: TextKey, placeholder: string, env = "") =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(desc)
        .addText((text) => {
          text
            .setPlaceholder(process.env[env] ? ENV_IN_USE : placeholder)
            .setValue(plugin.settings[key])
            .onChange((value) => {
              plugin.settings[key] = value.trim();
              this.pending.set("settings", () => plugin.saveSettings());
            });
          text.inputEl.addEventListener("change", () => this.saveTyped());
        });
    const checkSetting = (name: string, desc: string, failed: string, run: (signal: AbortSignal) => Promise<string>) =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(desc)
        .addButton((button) =>
          button.setButtonText("확인").onClick(async () => {
            const controller = new AbortController();
            this.activeChecks.add(controller);
            button.setDisabled(true).setButtonText("확인 중…");
            try {
              const message = await run(controller.signal);
              if (!controller.signal.aborted) new Notice(message);
            } catch (error) {
              if (!controller.signal.aborted) new Notice(`${failed}: ${(error as Error).message}`);
            } finally {
              this.activeChecks.delete(controller);
              button.setDisabled(false).setButtonText("확인");
            }
          }),
        );
    const canEncrypt = plugin.secretsAvailable();
    const secretSetting = (name: string, desc: string, id: string, env: string) =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(canEncrypt ? desc : `${desc} 이 기기에서는 암호화 저장을 쓸 수 없어 ${env ? "환경변수만 씁니다" : "이 값을 저장할 수 없습니다"}.`)
        .addText((text) => {
          text.inputEl.type = "password";
          text.inputEl.autocomplete = "off";
          const fromEnv = id === SECRET_URL ? core.qdrantUrl(process.env[env]) : process.env[env];
          text.setPlaceholder(plugin.getSecret(id) ? "저장됨 (바꾸려면 새 값 입력)" : fromEnv ? ENV_IN_USE : "비어 있음");
          text.setDisabled(!canEncrypt);
          // The field never shows a saved value.
          const save = async () => {
            const value = text.inputEl.value.trim();
            if (!value) return;
            if ((id === SECRET_URL || id === SECRET_WIKI_URL) && !core.qdrantUrl(value)) {
              text.inputEl.value = "";
              new Notice(`자격 증명, 쿼리, 프래그먼트가 없는 ${id === SECRET_URL ? "Qdrant" : "Wiki"} HTTPS 주소를 넣으세요.`);
              return;
            }
            plugin.setSecret(id, value);
            text.inputEl.value = "";
            text.setPlaceholder("저장됨 (바꾸려면 새 값 입력)");
            if (id === SECRET_URL) await plugin.saveSettings();
            else plugin.configChanged();
          };
          text.onChange(() => this.pending.set(id, save));
          text.inputEl.addEventListener("change", () => this.saveTyped());
        })
        .addExtraButton((button) =>
          button
            .setIcon("trash")
            .setTooltip("저장된 값 지우기")
            .setDisabled(!canEncrypt)
            .onClick(() => {
              this.pending.delete(id);
              plugin.setSecret(id, "");
              plugin.configChanged();
              this.display();
            }),
        );

    const scoreSetting = (name: string, desc: string, key: "minScore" | "wikiMinScore") =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(`${desc} (${MIN_SCORE}–${MAX_SCORE}, 기본 ${MIN_SCORE}은 제한 없음, 예: 0.75)`)
        .addText((text) => {
          text
            .setPlaceholder(String(MIN_SCORE))
            .setValue(String(core.normalizeMinScore(plugin.settings[key])))
            .onChange((value) => {
              plugin.settings[key] = core.normalizeMinScore(value);
              this.pending.set("settings", () => plugin.saveSettings());
            });
          text.inputEl.addEventListener("change", () => {
            text.setValue(String(core.normalizeMinScore(plugin.settings[key])));
            void this.saveTyped();
          });
        });

    new Setting(containerEl)
      .setName("검색 방식")
      .setDesc("관련 노트와 의미 검색의 결과를 가져올 곳. Wiki는 시험 중인 기능이며, 아래 Wiki 주소와 토큰이 있어야 합니다.")
      .addDropdown((dropdown) =>
        dropdown
          .addOption("qdrant", "기존 방식 (Qdrant)")
          .addOption("wiki", "Wiki (시험 중)")
          .setValue(plugin.settings.source)
          .onChange(async (value) => {
            plugin.settings.source = value === "wiki" ? "wiki" : "qdrant";
            this.pending.set("settings", () => plugin.saveSettings());
            await this.saveTyped();
          }),
      );

    new Setting(containerEl).setName("Wiki (시험 중)").setHeading();
    secretSetting("Wiki HTTPS 주소", "예: https://wiki.example.com", SECRET_WIKI_URL, "");
    secretSetting("Wiki 토큰", "읽기 권한만 있는 플러그인 전용 토큰.", SECRET_WIKI_TOKEN, "");
    textSetting("Wiki 프로젝트", "노트를 모아 둔 프로젝트의 이름. 토큰으로 읽을 수 있는 프로젝트가 하나뿐이면 비워도 됩니다.", "wikiProject", "비어 있음");
    scoreSetting("Wiki 최소 유사도", "Wiki에서 찾은 관련 노트 중 이 점수보다 낮은 것을 숨깁니다. 기존 방식과 모델이 달라 값을 따로 둡니다", "wikiMinScore");
    checkSetting("Wiki 연결 확인", "저장된 값으로 관련 노트와 검색 요청을 한 번씩 보냅니다.", "Wiki 연결 실패", async () => {
      if (!plugin.usesWiki()) throw new Error("검색 방식을 Wiki로 바꾼 뒤 확인하세요");
      await wiki.check(plugin.wikiCall(), plugin.settings.wikiProject);
      return "Wiki에 연결됨: 관련 노트와 검색 요청이 정상입니다";
    });

    new Setting(containerEl).setName("관련 노트 패널 (읽기 전용)").setHeading();
    secretSetting("Qdrant HTTPS 주소", "예: https://qdrant.example.com (환경변수 VAULT_SEARCH_QDRANT_URL).", SECRET_URL, "VAULT_SEARCH_QDRANT_URL");
    textSetting("컬렉션", "색인 CLI와 같은 이름 (환경변수 VAULT_SEARCH_COLLECTION, 기본 vault-notes)", "collection", "vault-notes", "VAULT_SEARCH_COLLECTION");
    secretSetting("Basic 계정", "Qdrant 서버 앞의 프록시가 요구할 때만 넣는 \"사용자:비밀번호\" (환경변수 VAULT_SEARCH_QDRANT_BASIC_AUTH).", SECRET_BASIC, "VAULT_SEARCH_QDRANT_BASIC_AUTH");
    secretSetting(
      "Qdrant 읽기 전용 키",
      "패널이 쓰는 vault-notes 읽기 전용 키(JWT) (환경변수 VAULT_RELATED_QDRANT_API_KEY).",
      SECRET_KEY,
      "VAULT_RELATED_QDRANT_API_KEY",
    );
    new Setting(containerEl)
      .setName("제외할 폴더·파일")
      .setDesc(
        "패널과 의미 검색에서 뺍니다. 한 줄(또는 쉼표)에 하나씩: 폴더나 파일 경로(30_PARA/39_Archives), 어느 폴더에서나 같은 파일 이름(AGENTS.md), 패턴(**/README.md, *-Dashboard.md). 색인에서 뺄 노트는 색인용 환경 파일의 VAULT_SEARCH_EXCLUDE로 정합니다.",
      )
      .addTextArea((text) => {
        // The placeholder must not look like a value: an empty field excludes only the personal bundle.
        text
          .setPlaceholder("비어 있으면 개인 회고 묶음만 뺌 (예: AGENTS.md)")
          .setValue(plugin.settings.exclude)
          .onChange((value) => {
            plugin.settings.exclude = value;
            this.pending.set("settings", () => plugin.saveSettings());
          });
        text.inputEl.addEventListener("change", () => this.saveTyped());
      });
    new Setting(containerEl)
      .setName("표시할 관련 노트 수")
      .setDesc(`패널에 보여 줄 최대 관련 노트 수 (${MIN_LIMIT}–${MAX_LIMIT}, 기본 ${LIMIT})`)
      .addText((text) => {
        text
          .setPlaceholder(String(LIMIT))
          .setValue(String(core.normalizeLimit(plugin.settings.limit)))
          .onChange((value) => {
            plugin.settings.limit = core.normalizeLimit(value);
            this.pending.set("settings", () => plugin.saveSettings());
          });
        text.inputEl.addEventListener("change", () => {
          text.setValue(String(core.normalizeLimit(plugin.settings.limit)));
          void this.saveTyped();
        });
      });
    scoreSetting("최소 유사도", "이 점수보다 낮은 관련 노트를 숨깁니다", "minScore");
    new Setting(containerEl)
      .setName("일치한 부분 보이기")
      .setDesc("목록에서 각 노트의 가장 가까운 부분을 한 줄로 보여 줍니다.")
      .addToggle((toggle) =>
        toggle.setValue(plugin.settings.showExcerpt).onChange(async (value) => {
          plugin.settings.showExcerpt = value;
          this.pending.set("settings", () => plugin.saveSettings());
          await this.saveTyped();
        }),
      );
    checkSetting("연결 확인", "저장된 값으로 Qdrant에 관련 노트 패널과 같은 읽기와 벡터 검색을 시험합니다.", "연결 실패", async () => {
      const config = plugin.config();
      if (!config.url || !config.headers["api-key"]) throw new Error("Qdrant 주소와 읽기 전용 키가 필요합니다");
      const found = await core.checkSearch(core.client(config, send));
      if (found === "missing") throw new Error("컬렉션이 아직 없습니다. 이름을 확인하세요");
      return {
        ok: "연결됨: 읽기와 벡터 검색이 정상입니다",
        empty: "연결됨: 컬렉션을 읽었습니다. 색인된 노트가 없어 검색은 시험하지 못했습니다",
        unusable: "연결됨: 컬렉션을 읽었습니다. 색인이 옛 형식이라 다시 색인해야 합니다",
      }[found];
    });

    new Setting(containerEl).setName("의미 검색").setHeading();
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "아래 검색 CLI의 query를 Node로 실행하고 위 계정과 읽기 전용 키만 넘깁니다.",
    });
    textSetting(
      "검색 CLI 경로",
      `볼트 기준 상대 경로나 절대 경로. 비우면 ${DEFAULT_CLI}`,
      "cliPath",
      DEFAULT_CLI,
    );
    textSetting(
      "Ollama 주소",
      "검색어를 임베딩하는 이 PC의 Ollama, 인증 없음. 예: http://127.0.0.1:11434 (환경변수 VAULT_SEARCH_OLLAMA_URL)",
      "ollamaUrl",
      "http://127.0.0.1:11434",
      "VAULT_SEARCH_OLLAMA_URL",
    );
    textSetting("Node 실행 파일", "기본 node (PATH에서 찾음). 다르면 전체 경로", "nodePath", "node");
    checkSetting(
      "의미 검색 확인",
      "검색 CLI로 짧은 검색을 한 번 실행해 Node, CLI, Ollama와 Qdrant를 함께 시험합니다.",
      "의미 검색 실패",
      async (signal) => `의미 검색 정상: 결과 ${(await plugin.searchRows("연결 확인", signal)).length}개`,
    );

    new Setting(containerEl).setName("색인").setHeading();
    textSetting(
      "색인용 환경 파일",
      `검색 CLI가 색인할 때 읽는 파일. Qdrant와 Ollama 주소, 쓰기 키가 있어야 합니다. 플러그인은 경로만 넘기고 내용을 읽지 않습니다. 볼트 기준 상대 경로나 절대 경로. 비우면 ${DEFAULT_ENV_FILE}`,
      "envFile",
      DEFAULT_ENV_FILE,
    );
    const update = new Setting(containerEl).setName("노트 색인 갱신");
    let button: ButtonComponent;
    update.addButton((added) => (button = added.onClick(() => this.clickIndex())));
    this.showIndexing = () => {
      const running = Boolean(plugin.indexRun);
      button.setButtonText(running ? "중지" : "갱신");
      update.setDesc(
        running
          ? "색인을 확인하거나 갱신하는 중입니다. 설정을 닫아도 계속합니다."
          : "바뀐 노트 수를 먼저 확인하고, 갱신할지 물은 뒤 실행합니다. 중지해도 다음에 남은 노트부터 이어집니다.",
      );
    };
    plugin.onIndexStateChange = this.showIndexing;
    this.showIndexing();
  }
}

export default class RelatedNotesPlugin extends Plugin {
  cache = new RevisionCache<Related | null>();
  searchModals = new Set<SearchModal>();
  settings: Settings = { ...DEFAULTS };
  mode: Mode = "list";
  pinnedPath: string | null = null;
  ticket?: symbol;
  indexRun?: AbortController;
  queryTimeoutMs = DEFAULT_QUERY_TIMEOUT_MS;
  onIndexStateChange = () => {};
  private settingTab?: RelatedSettingTab;
  private pendingLegacyUrl?: string;
  private wikiSince = 0;
  private wikiBusy?: Promise<unknown>;

  async onload() {
    this.cache = new RevisionCache();
    const stored = await this.loadData() as (Partial<Settings> & { url?: string; autoIndex?: unknown; lastIndexAt?: unknown }) | null;
    const { url: legacyUrl, autoIndex: _autoIndex, lastIndexAt: _lastIndexAt, ...settings } = stored ?? {};
    this.settings = {
      ...DEFAULTS,
      ...settings,
      limit: core.normalizeLimit(settings.limit),
      minScore: core.normalizeMinScore(settings.minScore),
      wikiMinScore: core.normalizeMinScore(settings.wikiMinScore),
    };
    this.pendingLegacyUrl = legacyUrl || undefined;
    if (this.pendingLegacyUrl) await this.migrateQdrantUrl();
    for (const id of LEGACY_SECRETS) this.setSecret(id, "");
    const settingTab = (this.settingTab = new RelatedSettingTab(this.app, this));
    this.addSettingTab(settingTab);
    this.registerEvent(this.app.workspace.on("quit", (tasks) => {
      settingTab.abortChecks();
      this.indexRun?.abort();
      tasks.addPromise(settingTab.saveTyped());
    }));
    try {
      this.mode = extra(this.app).loadLocalStorage(MODE_KEY) === "graph" ? "graph" : "list";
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
    this.addCommand({ id: "index-update", name: "노트 색인 갱신", callback: () => this.startOrStopIndex() });
    this.addCommand({
      id: "copy-links",
      name: "관련 노트 링크 복사",
      callback: () => this.copyLinks(this.view()?.last?.result?.items || []),
    });
    this.registerEvent(this.app.workspace.on("file-open", () => this.refresh()));
    // Obsidian emits create for existing files during vault startup.
    let loaded = true;
    this.register(() => {
      loaded = false;
      this.indexRun?.abort();
    });
    this.app.workspace.onLayoutReady(() => {
      if (loaded) this.registerEvent(this.app.vault.on("create", () => this.noteSaved()));
    });
    this.registerEvent(this.app.vault.on("modify", () => this.noteSaved()));
    this.registerEvent(this.app.vault.on("delete", (file) => {
      if (this.pinnedPath && file?.path === this.pinnedPath) this.pinnedPath = null;
      this.noteGone(file?.path);
    }));
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      if (this.pinnedPath && oldPath === this.pinnedPath && file?.path) this.pinnedPath = file.path;
      this.noteGone(oldPath);
    }));
  }

  async saveSettings() {
    this.configChanged();
    if (this.pendingLegacyUrl) await this.migrateQdrantUrl();
    else await this.saveData(this.settings);
  }

  private async migrateQdrantUrl() {
    try {
      const url = core.qdrantUrl(this.pendingLegacyUrl);
      const fromEnv = core.qdrantUrl(process.env.VAULT_SEARCH_QDRANT_URL);
      let secured = Boolean(url && url === fromEnv);
      if (!secured) {
        if (!core.qdrantUrl(this.getSecret(SECRET_URL)) && url) this.setSecret(SECRET_URL, url);
        secured = Boolean(core.qdrantUrl(this.getSecret(SECRET_URL)));
      }
      if (secured) {
        await this.saveData(this.settings);
        this.pendingLegacyUrl = undefined;
        return;
      }
    } catch {
      // If persistence fails, leave the legacy data in place for operator recovery.
    }
    new Notice("기존 Qdrant 주소를 옮기지 못해 설정 파일을 변경하지 않았습니다. HTTPS 주소를 SecretStorage에 저장하거나 기존 주소를 환경변수에 설정하세요.");
  }

  configChanged() {
    this.ticket = Symbol("invalidate");
    this.cache.clear();
    for (const modal of this.searchModals) modal.invalidate();
    this.refresh();
  }

  // The Wiki knows a note only after it is pushed, so a save cannot change its answer.
  private noteSaved() {
    if (!this.usesWiki()) this.configChanged();
  }

  // Nothing is asked for here either: the note leaves the panel, and the next opening asks again.
  private noteGone(path: string) {
    if (!this.usesWiki()) return this.configChanged();
    this.cache.clear();
    for (const modal of this.searchModals) modal.invalidate();
    const view = this.view();
    if (view?.last?.file?.path === path) {
      this.ticket = Symbol("gone");
      view.render(NO_NOTE);
    } else view?.drop(path);
  }

  async isCurrent(path: string, sha: string): Promise<boolean> {
    return (await this.fileState(path, sha)) === "current";
  }

  async fileState(path: string, sha: string): Promise<FileState> {
    if (!core.isVaultMarkdownPath(path)) return "missing";
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile) || file.extension !== "md") return "missing";
    try {
      const bytes = await this.app.vault.readBinary(file);
      return createHash("sha256").update(Buffer.from(bytes)).digest("hex") === sha ? "current" : "changed";
    } catch {
      return "missing";
    }
  }

  usesWiki() {
    return this.settings.source === "wiki";
  }

  wikiCall() {
    return wiki.client({ url: this.getSecret(SECRET_WIKI_URL), token: this.getSecret(SECRET_WIKI_TOKEN) }, send);
  }

  private wikiFilter() {
    return {
      project: this.settings.wikiProject,
      exclude: core.patterns(this.settings.exclude),
      state: (path: string, sha: string) => this.fileState(path, sha),
    };
  }

  searchWiki(text: string) {
    return wiki.search(this.wikiCall(), text, this.wikiFilter());
  }

  private async refreshFromWiki(view: RelatedView, file: TFile, ticket: symbol) {
    view.render("찾는 중…", file);
    // One request at a time: of the notes opened meanwhile, only the last one is asked for.
    while (this.wikiBusy) {
      await this.wikiBusy;
      if (ticket !== this.ticket) return;
    }
    if (Date.now() - this.wikiSince > WIKI_CACHE_MS) {
      this.cache.clear();
      this.wikiSince = Date.now();
    }
    let release: (() => void) | undefined;
    if (!this.cache.has(file.path)) this.wikiBusy = new Promise<void>((resolve) => (release = resolve));
    try {
      const result = (await this.cache.get(file.path, () =>
        wiki.related(this.wikiCall(), file.path, {
          ...this.wikiFilter(),
          limit: core.normalizeLimit(this.settings.limit),
          minScore: this.settings.wikiMinScore,
        })))!;
      if (ticket === this.ticket) view.render(result.message ?? "", file, result);
    } catch (error) {
      if (ticket === this.ticket) view.render(`Wiki에서 불러오지 못했습니다: ${(error as Error).message}`, file);
    } finally {
      if (release) {
        this.wikiBusy = undefined;
        release();
      }
    }
  }

  secretsAvailable() {
    try {
      return Boolean(extra(this.app).secretStorage?.isEncryptionAvailable?.());
    } catch {
      return false;
    }
  }

  getSecret(id: string) {
    try {
      return this.secretsAvailable() ? extra(this.app).secretStorage!.getSecret(id) || "" : "";
    } catch {
      return "";
    }
  }

  setSecret(id: string, value: string) {
    if (!this.secretsAvailable()) return;
    const storage = extra(this.app).secretStorage!;
    if (value) storage.setSecret(id, value);
    else storage.deleteSecret?.(id);
  }

  saved(): Saved {
    return { ...this.settings, url: this.getSecret(SECRET_URL), basic: this.getSecret(SECRET_BASIC), key: this.getSecret(SECRET_KEY) };
  }

  config() {
    return core.readConfig(process.env, this.saved());
  }

  setMode(mode: Mode) {
    this.mode = mode;
    try {
      extra(this.app).saveLocalStorage(MODE_KEY, mode);
    } catch {
      // The choice then lasts only for this session.
    }
  }

  togglePin(notePath?: string) {
    if (this.pinnedPath) {
      this.pinnedPath = null;
      void this.refresh();
      return;
    }
    if (!notePath) return;
    this.pinnedPath = notePath;
    this.view()?.rerender();
  }

  view() {
    const leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    return leaf && !leaf.isDeferred && leaf.view instanceof RelatedView ? leaf.view : null;
  }

  // A wikilink in either direction, from Obsidian's own link index.
  isLinked(a: string, b: string) {
    const links = this.app.metadataCache.resolvedLinks || {};
    return Boolean(links[a]?.[b] || links[b]?.[a]);
  }

  openSettings() {
    const setting = extra(this.app).setting;
    setting.open();
    setting.openTabById(this.manifest.id);
  }

  openSearch() {
    const modal = new SearchModal(this.app, this);
    this.searchModals.add(modal);
    modal.open();
  }

  async copyLinks(items: Item[]) {
    if (!items.length) {
      new Notice("복사할 관련 노트가 없습니다");
      return;
    }
    try {
      await navigator.clipboard.writeText(core.linkList(items));
      new Notice(`관련 노트 링크 ${items.length}개를 복사했습니다`);
    } catch (error) {
      new Notice(`관련 노트 링크를 복사하지 못했습니다: ${(error as Error).message}`);
    }
  }

  async copySingleLink(item: Pick<Item, "path" | "title">) {
    const link = core.wikilink(item);
    try {
      await navigator.clipboard.writeText(link);
      new Notice(`링크를 복사했습니다: ${link}`);
    } catch (error) {
      new Notice(`링크를 복사하지 못했습니다: ${(error as Error).message}`);
    }
  }

  private findEditableMarkdownView(notePath: string): MarkdownView | null {
    const active = this.app.workspace.getActiveViewOfType?.(MarkdownView);
    if (active instanceof MarkdownView && active.file?.path === notePath && active.getMode?.() === "source" && active.editor) {
      return active;
    }
    for (const leaf of this.app.workspace.getLeavesOfType?.("markdown") ?? []) {
      if (leaf.view instanceof MarkdownView && leaf.view.file?.path === notePath && leaf.view.getMode?.() === "source" && leaf.view.editor) {
        return leaf.view;
      }
    }
    return null;
  }

  async insertOrCopyLink(sourceFile: TFile | undefined, item: Pick<Item, "path" | "title">): Promise<boolean> {
    const link = core.wikilink(item);
    const mdView = sourceFile ? this.findEditableMarkdownView(sourceFile.path) : null;
    if (mdView) {
      mdView.editor.replaceSelection(link);
      new Notice(`현재 노트에 링크를 삽입했습니다: ${link}`);
      return true;
    }
    try {
      await navigator.clipboard.writeText(link);
      new Notice(`편집 중인 에디터가 없어 클립보드에 복사했습니다: ${link}`);
    } catch (error) {
      new Notice(`링크를 복사하지 못했습니다: ${(error as Error).message}`);
    }
    return false;
  }

  async searchRows(text: string, signal?: AbortSignal) {
    const rows = await this.runCli("query", text, signal);
    if (!Array.isArray(rows) || !rows.every(core.isSearchRow)) {
      throw new Error("검색 CLI 응답 계약이 호환되지 않습니다. CLI와 플러그인 버전을 확인하세요.");
    }
    return rows;
  }

  // Semantic search with the saved values in the child's environment.
  runCli(command: "query", text: string, signal?: AbortSignal): Promise<unknown> {
    if (command !== "query") return Promise.reject(new Error("플러그인은 검색 CLI의 query만 실행합니다."));
    const env = core.cliEnv(process.env, this.saved());
    return this.spawnCli(
      env,
      (script, vault) => {
        if (!env.VAULT_SEARCH_QDRANT_READ_KEY) throw new Error("검색에 Qdrant 읽기 전용 키가 필요합니다.");
        if (!env.VAULT_SEARCH_QDRANT_URL) throw new Error("검색에 Qdrant HTTPS 주소가 필요합니다.");
        return [script, "query", "--json", "--limit", "30", "--vault", vault, "--", text];
      },
      { signal, timeoutMs: this.queryTimeoutMs },
    );
  }

  private runIndex(options: string[], signal: AbortSignal) {
    return this.spawnCli(
      core.indexEnv(process.env),
      (script, vault) => {
        const envFile = core.vaultPath(vault, this.settings.envFile, DEFAULT_ENV_FILE);
        if (!fs.existsSync(envFile)) throw new Error(`${(this.settings.envFile || "").trim() || DEFAULT_ENV_FILE}가 없습니다`);
        return [`--env-file=${envFile}`, script, "index", `--vault=${vault}`, ...options];
      },
      { signal, isIndex: true },
    );
  }

  private notifyIndexState() {
    this.onIndexStateChange();
    const label = this.indexRun ? "중지" : "노트 색인 갱신";
    for (const el of this.view()?.contentEl.querySelectorAll(".vrn-inline-action") ?? []) (el as HTMLElement).setText(label);
    for (const modal of this.searchModals) {
      for (const el of modal.contentEl.querySelectorAll(".vrn-inline-action")) (el as HTMLElement).setText(label);
    }
  }

  async startOrStopIndex(): Promise<void> {
    if (this.indexRun) {
      this.indexRun.abort();
      return;
    }
    const run = this.updateIndex();
    this.notifyIndexState();
    try {
      const done = await run;
      if (done) new Notice(done, 0);
    } catch (error) {
      new Notice(`색인 갱신 실패: ${(error as Error).message}`, 0);
    } finally {
      this.notifyIndexState();
    }
  }

  // Previews, asks, then updates. Returns what to tell the user; "" when they chose nothing.
  async updateIndex(): Promise<string> {
    const { signal } = (this.indexRun = new AbortController());
    let started = false;
    try {
      const plan = core.indexSummary(await this.runIndex(["--prune", "--dry-run"], signal));
      signal.throwIfAborted();
      // An empty or unsynced vault would offer to remove the whole index.
      if (!plan.files) throw new Error("볼트에서 색인할 노트를 찾지 못했습니다");
      if (!plan.changed && !plan.deleted) return `색인이 최신입니다: 노트 ${plan.files}개`;
      const prune = await new Promise<boolean | undefined>((resolve) => {
        const modal = new IndexModal(this.app, plan, resolve);
        signal.addEventListener("abort", () => modal.close(), { once: true });
        modal.open();
      });
      if (prune === undefined || signal.aborted) return "";
      started = true;
      const done = core.indexSummary(await this.runIndex(prune ? ["--prune"] : [], signal));
      return `색인을 갱신했습니다: 갱신 ${done.changed}개${prune ? `, 정리 ${done.deleted}개` : ""}`;
    } catch (error) {
      if (signal.aborted) return `색인 갱신을 중지했습니다.${started ? " 다시 누르면 남은 노트부터 이어집니다." : ""}`;
      throw error;
    } finally {
      this.indexRun = undefined;
      // A stopped or failed run can have changed part of the index.
      if (started) this.noteSaved();
    }
  }

  // Runs the CLI with Node and returns its parsed JSON output.
  private async spawnCli(
    env: Env,
    args: (script: string, vault: string) => string[],
    options: { signal?: AbortSignal; timeoutMs?: number; isIndex?: boolean } = {},
  ): Promise<unknown> {
    const { signal, timeoutMs, isIndex } = options;
    if (signal?.aborted) throw new Error("CLI 실행을 중단했습니다.");
    const adapter = this.app.vault.adapter;
    if (!(adapter instanceof FileSystemAdapter)) throw new Error("데스크톱 볼트가 아닙니다");
    const vault = adapter.getBasePath();
    const script = core.cliScript(vault, this.settings.cliPath);
    const shown = (this.settings.cliPath || "").trim() || DEFAULT_CLI;
    if (!fs.existsSync(script)) throw new Error(`${shown}가 없습니다`);
    const argv = args(script, vault);
    return new Promise((resolve, reject) => {
      const child = spawn(this.settings.nodePath || "node", argv, { cwd: vault, env, windowsHide: true });
      let settled = false;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const finish = (fn: () => void) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        signal?.removeEventListener("abort", onAbort);
        fn();
      };
      const onAbort = () => {
        finish(() => reject(new Error("CLI 실행을 중단했습니다.")));
        child.kill();
      };
      signal?.addEventListener("abort", onAbort, { once: true });
      if (timeoutMs && timeoutMs > 0) {
        timer = setTimeout(() => {
          finish(() => reject(new Error("검색 CLI가 제한 시간 안에 끝나지 않았습니다. Ollama와 Qdrant 상태를 확인하세요.")));
          child.kill();
        }, timeoutMs);
        timer.unref?.();
      }
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (d) => (stdout += d));
      child.stderr.on("data", (d) => (stderr += d));
      child.on("error", (error: NodeJS.ErrnoException) =>
        finish(() => reject(new Error(`Node를 실행하지 못했습니다: ${error.code || error.message}`))),
      );
      child.on("close", (code) => {
        if (settled) return;
        if (code !== 0) {
          // The CLI redacts its own secrets; keep only its first message line.
          finish(() => reject(new Error(stderr.split(/\r?\n/u).find(Boolean) || `종료 코드 ${code}`)));
          return;
        }
        try {
          const parsed = core.parseCliJson(stdout);
          if (stderr.trim()) new Notice(`검색 CLI가 경고를 반환했습니다.${isIndex ? "" : " 결과가 일부 빠졌을 수 있습니다."}`);
          finish(() => resolve(parsed));
        } catch {
          finish(() => reject(new Error("CLI 출력을 읽지 못했습니다")));
        }
      });
    });
  }

  async openView() {
    let leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) {
      leaf = this.app.workspace.getRightLeaf(false)!;
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    await this.app.workspace.revealLeaf(leaf);
    this.refresh();
  }

  async refresh() {
    const ticket = (this.ticket = Symbol("refresh"));
    // A hidden sidebar leaf stays deferred (no real view) until it is shown.
    const leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf || leaf.isDeferred) return;
    const view = leaf.view;
    if (!(view instanceof RelatedView)) return;
    let file: TFile | null = null;
    if (this.pinnedPath) {
      const pinned = this.app.vault.getAbstractFileByPath(this.pinnedPath);
      if (pinned instanceof TFile && pinned.extension === "md") file = pinned;
      else this.pinnedPath = null;
    }
    if (!file) file = this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") {
      view.render(NO_NOTE);
      return;
    }
    if (this.usesWiki()) return this.refreshFromWiki(view, file, ticket);
    const config = this.config();
    if (!config.url || !config.headers["api-key"]) {
      view.render(
        "설정 › Vault Related Notes에서 Qdrant 주소와 읽기 전용 키를 넣으세요. 사용자 환경변수(VAULT_SEARCH_QDRANT_URL, VAULT_RELATED_QDRANT_API_KEY)도 됩니다.",
        file,
      );
      return;
    }
    view.render("찾는 중…", file);
    try {
      const result = await this.cache.get(file.path, async () => {
        const exclude = core.patterns(this.settings.exclude);
        const limit = core.normalizeLimit(this.settings.limit);
        const minScore = core.normalizeMinScore(this.settings.minScore);
        return core.related(core.client(config, send), file.path, limit, exclude, (path, sha) => this.isCurrent(path, sha), minScore);
      });
      if (ticket !== this.ticket) return;
      if (!result) {
        view.render(
          "현재 노트와 일치하는 색인이 없습니다. 수정된 노트라면 설정에서 노트 색인을 갱신하세요. 색인 범위 밖이거나 제외한 파일이면 관련 노트를 표시하지 않습니다.",
          file,
          undefined,
          true,
        );
      } else {
        const stale = Boolean(result.withheld);
        const message = stale
          ? "삭제됐거나 색인 뒤 수정된 자료를 숨겼습니다. 설정에서 노트 색인을 갱신하세요."
          : result.items.length ? "" : "관련 노트가 없습니다.";
        view.render(message, file, result, stale);
      }
    } catch (error) {
      if (ticket !== this.ticket) return;
      view.render(`불러오지 못했습니다: ${(error as Error).message}`, file);
      new Notice("관련 노트를 Qdrant에서 불러오지 못했습니다");
    }
  }

  onunload() {
    this.ticket = Symbol("unload");
    this.settingTab?.abortChecks();
    this.cache?.clear();
    for (const modal of this.searchModals) modal.close();
  }
}
