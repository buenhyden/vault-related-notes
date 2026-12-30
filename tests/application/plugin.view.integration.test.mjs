/**
 * What the panel, the graph, the search window and the commands of the built main.js do, on a fake DOM.
 * Run via `npm run test:integration` (which builds main.js first) or `npm test`.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { core } from "../../src/core.ts";
import { DEFAULT_ENV as env, fakeSend, point } from "./helpers.mjs";
import { FakeElement, loadBuiltPlugin, withoutQdrantEnv } from "./plugin-harness.mjs";

const NEAR = "20_ZK/b.md";
const FAR = "10_Inbox/c.md";
const RESULT = {
  items: [
    { path: NEAR, title: "a title over ten", heading: "Part", score: 0.9, excerpt: "matched text" },
    { path: FAR, title: "c", heading: "", score: 0.5, excerpt: "" },
  ],
  edges: [[0, 1, 0.7]],
};

// A loaded plugin whose panel is open in the sidebar beside the active note.
async function openPanel(mode = "list") {
  const h = loadBuiltPlugin();
  const stored = { "vault-related-notes-mode": mode };
  const opened = [];
  const hovered = [];
  Object.assign(h.app, {
    metadataCache: { resolvedLinks: { [h.file.path]: { [NEAR]: 1 } } },
    fileManager: { generateMarkdownLink: (file, source) => `[[${file.path}]] from ${source}` },
    loadLocalStorage: (key) => stored[key],
    saveLocalStorage: (key, value) => {
      stored[key] = value;
    },
  });
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  const view = h.getViewFactory()({ app: h.app });
  let leaves = [{ view }];
  Object.assign(h.app.workspace, {
    getLeavesOfType: () => leaves,
    getActiveFile: () => h.file,
    openLinkText: (target, _source, newTab) => opened.push([target, Boolean(newTab)]),
    trigger: (name, details) => hovered.push([name, details.linktext, details.sourcePath]),
    revealLeaf: async () => {},
  });
  const find = (cls) => view.contentEl.querySelectorAll(`.${cls}`);
  const setLeaves = (next) => {
    leaves = next;
  };
  return { h, plugin, view, stored, opened, hovered, find, setLeaves };
}

async function openGraph() {
  const panel = await openPanel("graph");
  panel.view.render("", panel.h.file, RESULT);
  const [svg] = panel.find("vrn-graph");
  const nodes = panel.find("vrn-node-group").filter((group) => group.attributes.role === "link");
  const part = (group, tag) => group.children.find((child) => child.tag === tag);
  const box = () => svg.attributes.viewBox.split(" ").map(Number);
  return { ...panel, svg, nodes, part, box };
}

test("the list shows each note with its score, link badge, place and optional excerpt", async () => {
  const { h, plugin, view, find } = await openPanel();
  const texts = (cls) => find(cls).map((element) => element.textContent);
  view.render("", h.file, RESULT);
  assert.deepEqual(texts("vrn-title"), ["a"]);
  assert.deepEqual(texts("vrn-link"), ["a title over ten", "c"]);
  assert.deepEqual(texts("vrn-score"), ["0.900", "0.500"]);
  assert.deepEqual(texts("vrn-badge"), ["링크됨"], "only the note that the open note links to");
  assert.deepEqual(texts("vrn-meta"), [`${NEAR} › Part`, FAR]);

  plugin.settings.showExcerpt = false;
  view.rerender();
  assert.deepEqual(texts("vrn-excerpt"), []);
  plugin.settings.showExcerpt = true;
  view.rerender();
  assert.deepEqual(texts("vrn-excerpt"), ["matched text"], "a note without an excerpt gets no empty line");

  view.render("잠시만", undefined);
  assert.deepEqual([texts("vrn-status"), texts("vrn-link"), texts("vrn-toggle")], [["잠시만"], [], []]);
});

test("a list link opens, previews and drags its note", async () => {
  const { h, view, opened, hovered, find } = await openPanel();
  view.render("", h.file, RESULT);
  const [link] = find("vrn-link");
  assert.ok(link.fire("click").defaultPrevented);
  link.fire("click", { [process.platform === "darwin" ? "metaKey" : "ctrlKey"]: true });
  assert.deepEqual(opened, [
    [NEAR, false],
    [NEAR, true],
  ]);
  link.fire("mouseover");
  assert.deepEqual(hovered, [["hover-link", NEAR, h.file.path]]);
  let dragged;
  link.fire("dragstart", { dataTransfer: { setData: (type, data) => (dragged = [type, data]) } });
  assert.deepEqual(dragged, ["text/plain", `[[${NEAR}]] from ${h.file.path}`]);
});

test("the toggle switches between list and graph and the choice is remembered", async () => {
  const { h, plugin, view, stored, find } = await openPanel();
  view.render("", h.file, RESULT);
  assert.equal(find("vrn-graph").length, 0);
  find("vrn-toggle")[0].fire("click");
  assert.equal(stored["vault-related-notes-mode"], "graph");
  assert.deepEqual([find("vrn-graph").length, find("vrn-list").length], [1, 0]);
  view.openMenu({});
  h.menuItem("목록으로 보기")();
  assert.deepEqual([find("vrn-graph").length, find("vrn-list").length], [0, 1]);

  h.app.saveLocalStorage = () => {
    throw new Error("storage full");
  };
  find("vrn-toggle")[0].fire("click");
  assert.equal(plugin.mode, "graph", "a storage failure keeps the choice for this session");
  assert.equal((await openPanel("graph")).plugin.mode, "graph");
});

test("the graph draws linked and peer lines, and hover keeps only connected parts", async () => {
  const { svg, nodes, part, find } = await openGraph();
  assert.equal(nodes.length, 2);
  assert.equal(part(nodes[0], "text").textContent, "a title o…", "a long title is cut");
  assert.match(part(nodes[0], "title").textContent, /이미 링크됨$/u);
  assert.doesNotMatch(part(nodes[1], "title").textContent, /링크됨/u);
  const spokes = find("vrn-edge");
  assert.deepEqual(spokes.map((line) => line.classes.has("vrn-edge-linked")), [true, false]);

  nodes[0].fire("mouseenter");
  assert.ok(svg.classes.has("vrn-focusing"));
  const lit = find("vrn-hl");
  for (const element of [nodes[0], nodes[1], spokes[0], find("vrn-edge-peer")[0], find("vrn-centre-group")[0]]) {
    assert.ok(lit.includes(element));
  }
  assert.ok(!lit.includes(spokes[1]), "the other note's own line fades");
  nodes[0].fire("mouseleave");
  assert.ok(!svg.classes.has("vrn-focusing"));
  assert.equal(find("vrn-hl").length, 0);
});

test("dragging a graph node moves it with its lines and does not open it", async () => {
  const { svg, nodes, part, opened, find } = await openGraph();
  const [peer] = find("vrn-edge-peer");
  for (const [index, ends] of [
    [0, ["x1", "y1"]],
    [1, ["x2", "y2"]],
  ]) {
    nodes[index].fire("mouseenter");
    nodes[index].fire("pointerdown", { clientX: 5, clientY: 5, pointerId: 7 });
    assert.equal(nodes[index].capturedPointer, 7, "the drag goes on outside the node");
    svg.fire("pointermove", { clientX: 6, clientY: 5, pointerId: 7 });
    assert.notEqual(part(nodes[index], "circle").attributes.cx, "6", "a slip under 2 units is still a click");
    svg.fire("pointermove", { clientX: 30, clientY: 40, pointerId: 7 });
    nodes[index].fire("pointerup", { clientX: 30, clientY: 40, pointerId: 7 });
    assert.ok(!svg.classes.has("vrn-focusing"), "nothing stays dimmed after the drag");
    const { cx, cy } = part(nodes[index], "circle").attributes;
    const label = part(nodes[index], "text").attributes;
    const spoke = find("vrn-edge")[index].attributes;
    assert.deepEqual([cx, cy, label.x, label.y, spoke.x2, spoke.y2], ["30", "40", "30", "52", "30", "40"]);
    assert.deepEqual(ends.map((end) => peer.attributes[end]), ["30", "40"]);
  }
  svg.fire("pointermove", { clientX: 90, clientY: 90 });
  assert.equal(part(nodes[1], "circle").attributes.cx, "30", "a released node stays");
  assert.deepEqual(opened, []);
});

test("a graph node opens on a primary click or Enter only", async () => {
  const { nodes, opened } = await openGraph();
  const click = (fields) => {
    nodes[1].fire("pointerdown", fields);
    nodes[1].fire("pointerup", fields);
  };
  click();
  assert.deepEqual(opened.map(([target]) => target), [FAR]);
  nodes[1].fire("keydown", { key: "Enter" });
  nodes[1].fire("keydown", { key: "a" });
  assert.equal(opened.length, 2);

  click({ button: 2 });
  click({ button: 1 });
  assert.equal(opened.length, 2, "a right or middle click does not open the note");
  click();
  assert.equal(opened.length, 3, "the next click still works");
});

test("a cancelled press on a graph node ends the press without opening the note", async () => {
  const { svg, nodes, part, opened } = await openGraph();
  const { cx } = part(nodes[1], "circle").attributes;
  nodes[1].fire("pointerdown");
  nodes[1].fire("pointercancel");
  svg.fire("pointermove", { clientX: 50, clientY: 50 });
  assert.deepEqual(opened, []);
  assert.equal(part(nodes[1], "circle").attributes.cx, cx, "the node no longer follows the pointer");
  nodes[1].fire("pointerdown");
  nodes[1].fire("pointerup");
  assert.equal(opened.length, 1, "the next click still works");
});

test("the graph background pans, zooms within limits and resets", async () => {
  const { svg, opened, box } = await openGraph();
  const home = box();
  svg.fire("pointermove", { clientX: 50 });
  assert.deepEqual(box(), home, "moving without a press does nothing");
  const pan = () => {
    svg.fire("pointerdown", { clientX: 10, clientY: 10, pointerId: 7 });
    svg.fire("pointermove", { clientX: 30, clientY: 15, pointerId: 7 });
    svg.fire("pointerup", { pointerId: 7 });
  };
  pan();
  assert.equal(svg.capturedPointer, 7);
  assert.deepEqual(box(), [home[0] - 20, home[1] - 5, home[2], home[3]]);
  svg.fire("dblclick");
  assert.deepEqual(box(), home);

  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);
  // Where the pointer sits in the visible box, as a share of its width and height.
  const share = ([x, y, w, h]) => [(40 - x) / w, (60 - y) / h];
  assert.ok(svg.fire("wheel", { deltaY: 100, clientX: 40, clientY: 60 }).defaultPrevented);
  const zoomed = box();
  assert.ok(zoomed[2] > home[2]);
  near(zoomed[2] / zoomed[3], home[2] / home[3]);
  share(zoomed).forEach((value, axis) => near(value, share(home)[axis]));
  pan();
  near(box()[0], zoomed[0] - 20 * (zoomed[2] / home[2]));
  near(box()[1], zoomed[1] - 5 * (zoomed[2] / home[2]));
  svg.fire("wheel", { deltaY: 1e4 });
  assert.equal(box()[2], home[2] * 3);
  svg.fire("wheel", { deltaY: -1e4 });
  assert.equal(box()[2], home[2] / 4);
  assert.deepEqual(opened, []);
});

test("copying related links reports success, an empty list and a refused clipboard", async (t) => {
  const { h, view } = await openPanel();
  const before = Object.getOwnPropertyDescriptor(globalThis.navigator, "clipboard");
  t.after(() => {
    if (before) Object.defineProperty(globalThis.navigator, "clipboard", before);
    else delete globalThis.navigator.clipboard;
  });
  let copied;
  const clipboard = {
    writeText: async (text) => {
      copied = text;
    },
  };
  Object.defineProperty(globalThis.navigator, "clipboard", { configurable: true, value: clipboard });

  await h.commands["copy-links"]();
  assert.equal(copied, undefined);
  assert.match(h.notices.at(-1), /복사할 관련 노트가 없습니다/u);

  view.render("", h.file, RESULT);
  await h.commands["copy-links"]();
  assert.equal(copied, core.linkList(RESULT.items));
  assert.match(h.notices.at(-1), /2개를 복사했습니다/u);

  clipboard.writeText = async () => {
    throw new Error("Document is not focused.");
  };
  await h.commands["copy-links"]();
  assert.match(h.notices.at(-1), /복사하지 못했습니다: Document is not focused/u);
});

test("the search window runs a trimmed query, opens a result and closes", async () => {
  const { h, plugin, opened } = await openPanel();
  const sha = createHash("sha256").update(h.getBytes()).digest("hex");
  const row = { path: h.file.path, title: "found", heading: "Part", score: 0.5, source: "current", file_sha256: sha };
  const queries = [];
  plugin.runCli = async (command, text) => {
    queries.push([command, text]);
    return [row];
  };
  h.commands.search();
  const modal = h.getModal();
  assert.ok(modal.contentEl.classes.has("vrn-search-modal"), "search modal content carries the design-token scope class");
  const [form] = modal.contentEl.querySelectorAll(".vrn-search");
  form.children[0].value = "   ";
  assert.ok(form.fire("submit").defaultPrevented);
  form.children[0].value = " 찾을 문장 ";
  form.fire("submit");
  const links = () => modal.contentEl.querySelectorAll(".vrn-link");
  for (let turn = 0; !links().length && turn < 50; turn++) await new Promise(setImmediate);
  assert.deepEqual(queries, [["query", "찾을 문장"]], "blank text starts no search");

  const [link] = links();
  assert.equal(link.textContent, "found");
  assert.ok(link.fire("click", { metaKey: true }).defaultPrevented);
  assert.deepEqual(opened, [[h.file.path, true]]);
  assert.equal(plugin.searchModals.size, 0);
  assert.equal(modal.contentEl.children.length, 0);
});

test("commands open the panel, refresh it and open the plugin settings", async () => {
  const { h, plugin, view, setLeaves } = await openPanel();
  assert.deepEqual([view.getViewType(), view.getDisplayText(), view.getIcon()], ["vault-related-notes", "관련 노트", "network"]);
  const own = point("own", h.file.path, 1);
  const calls = [];
  plugin.config = () => core.readConfig(env);
  h.setSendPanel(fakeSend([], calls));
  await view.onOpen();
  await plugin.refresh();
  assert.match(view.last.message, /일치하는 색인이 없습니다/u);
  const asked = calls.length;
  await plugin.refresh();
  assert.equal(calls.length, asked, "a repeated refresh uses the cache");
  h.setSendPanel(fakeSend([own], calls));
  for (const [name, run] of [
    ["command", h.commands.refresh],
    ["menu", () => (view.openMenu({}), h.menuItem("새로 고침")())],
  ]) {
    const count = calls.length;
    run();
    assert.ok(calls.length > count, `the refresh ${name} asks Qdrant again`);
    await plugin.refresh();
  }

  let state;
  let revealed = 0;
  h.app.workspace.revealLeaf = async () => revealed++;
  h.app.workspace.getRightLeaf = () => ({ setViewState: async (next) => (state = next) });
  await h.commands.open();
  assert.deepEqual([state, revealed], [undefined, 1], "an open panel is only shown");
  setLeaves([]);
  await h.commands.ribbon();
  assert.deepEqual([state, revealed], [{ type: "vault-related-notes", active: true }, 2]);

  const settings = [];
  h.app.setting = { open: () => settings.push("open"), openTabById: (id) => settings.push(id) };
  view.openMenu({});
  h.menuItem("설정 열기")();
  assert.deepEqual(settings, ["open", "vault-related-notes"]);
});

test("the panel takes its connection from the saved values", async () => {
  const { h, plugin } = await openPanel();
  await withoutQdrantEnv(async () => {
    assert.equal(plugin.config().url, "");
    h.app.secretStorage.getSecret = (id) => (id.endsWith("qdrant-url") ? "https://qdrant.example" : "saved-key");
    assert.equal(plugin.config().headers["api-key"], "saved-key");
    assert.equal(plugin.config().url, "https://qdrant.example");
  });
});

test("settings edits are stored and applied", async () => {
  const { h, plugin } = await openPanel();
  let saved;
  plugin.saveData = async (settings) => {
    saved = { ...settings };
  };
  h.getSettingTab().display();
  await h.field("검색 CLI 경로").type("  tools/search.mjs ");
  assert.equal(saved.cliPath, "tools/search.mjs");
  await h.field("제외할 폴더·파일").type("AGENTS.md\n");
  assert.equal(saved.exclude, "AGENTS.md\n");
  await h.field("일치한 부분 보이기").change(false);
  assert.equal(saved.showExcerpt, false);
});

test("typing in a setting saves once, on leaving the field or closing the tab", async () => {
  const { h, plugin } = await openPanel();
  let saves = 0;
  plugin.saveData = async () => {
    saves++;
  };
  let refreshes = 0;
  plugin.refresh = async () => {
    refreshes++;
  };
  const tab = h.getSettingTab();
  tab.display();
  const field = h.field("컬렉션");
  for (const text of ["v", "va", "vault"]) await field.change(text);
  assert.deepEqual([saves, refreshes], [0, 0], "a keystroke neither saves nor refreshes the panel");
  await field.type("vault-notes");
  assert.equal(saves, 1);
  tab.hide();
  assert.equal(saves, 1, "nothing is left to save");
  await h.field("제외할 폴더·파일").change("private");
  tab.hide();
  await new Promise(setImmediate);
  assert.equal(saves, 2, "closing the tab keeps the typed text");
  assert.equal(plugin.settings.exclude, "private");
});

test("unloading closes the search window and ignores a late layout", async () => {
  const { h, plugin } = await openPanel();
  h.commands.search();
  assert.equal(plugin.searchModals.size, 1);
  h.unload();
  plugin.onunload();
  assert.equal(plugin.searchModals.size, 0);
  h.getLayoutReady()();
  assert.equal(h.handlers.create, undefined);
});

test("an unreadable note is not current", async () => {
  const { h, plugin } = await openPanel();
  h.app.vault.readBinary = async () => {
    throw new Error("EBUSY");
  };
  assert.equal(await plugin.isCurrent(h.file.path, "0".repeat(64)), false);
});

test("the fake DOM bubbles until a listener stops it", () => {
  const parent = new FakeElement("div");
  const child = parent.createEl("span");
  const seen = [];
  parent.addEventListener("x", () => seen.push("parent"));
  child.addEventListener("x", () => seen.push("child"));
  child.fire("x");
  child.addEventListener("x", (event) => event.stopPropagation());
  child.fire("x");
  assert.deepEqual(seen, ["child", "parent", "child"]);
});

test("graph drag ignores secondary pointers and secondary buttons so unrelated nodes never open", async () => {
  const { svg, nodes, part, opened, box } = await openGraph();
  const before = {
    cx: part(nodes[0], "circle").attributes.cx,
    cy: part(nodes[0], "circle").attributes.cy,
  };
  nodes[0].fire("pointerdown", { clientX: 5, clientY: 5, pointerId: 1, button: 0 });
  nodes[1].fire("pointerdown", { clientX: 50, clientY: 50, pointerId: 2, button: 0 });
  svg.fire("pointermove", { clientX: 60, clientY: 60, pointerId: 2 });
  nodes[1].fire("pointerup", { clientX: 50, clientY: 50, pointerId: 2, button: 0 });
  assert.deepEqual(opened, [], "a second finger on another node must not hijack or open that node");
  nodes[0].fire("pointerup", { clientX: 5, clientY: 5, pointerId: 1, button: 2 });
  assert.deepEqual(opened, [], "a non-primary pointerup button must not open the node");
  assert.equal(part(nodes[0], "circle").attributes.cx, before.cx);
  assert.equal(part(nodes[0], "circle").attributes.cy, before.cy);

  const home = box();
  svg.fire("pointerdown", { clientX: 10, clientY: 10, pointerId: 3, button: 2 });
  svg.fire("pointermove", { clientX: 30, clientY: 30, pointerId: 3 });
  svg.fire("pointerup", { pointerId: 3, button: 2 });
  assert.deepEqual(box(), home, "a secondary-button drag on the background does not pan");
});

test("graph nodes support keyboard focus/blur highlighting, aria-label, and Space key activation", async () => {
  const { svg, nodes, opened, find } = await openGraph();
  assert.match(nodes[0].attributes["aria-label"] || "", /a title over ten/u);
  nodes[0].fire("focus");
  assert.ok(svg.classes.has("vrn-focusing"));
  assert.ok(find("vrn-hl").includes(nodes[0]));
  nodes[0].fire("blur");
  assert.ok(!svg.classes.has("vrn-focusing"));
  assert.equal(find("vrn-hl").length, 0);

  const space = nodes[1].fire("keydown", { key: " " });
  assert.ok(space.defaultPrevented);
  assert.deepEqual(opened, [[FAR, false]]);
});

test("graph exposes role=group ARIA semantics and supports keyboard +, -, and 0 zoom/reset", async () => {
  const { svg, box } = await openGraph();
  const home = box();
  assert.equal(svg.attributes.role, "group");
  assert.equal(svg.attributes.tabindex, "0");
  assert.match(svg.attributes["aria-label"] || "", /관련 노트 2개/u);

  const zoomIn = svg.fire("keydown", { key: "+" });
  assert.ok(zoomIn.defaultPrevented);
  const tighter = box();
  assert.ok(tighter[2] < home[2], "+ zooms in");

  const zoomOut = svg.fire("keydown", { key: "-" });
  assert.ok(zoomOut.defaultPrevented);
  assert.ok(box()[2] > tighter[2], "- zooms out");

  const reset = svg.fire("keydown", { key: "0" });
  assert.ok(reset.defaultPrevented);
  assert.deepEqual(box(), home, "0 resets to home viewBox");
  const appShortcut = svg.fire("keydown", { key: "+", ctrlKey: true });
  assert.equal(appShortcut.defaultPrevented, false, "Ctrl/Cmd zoom shortcuts pass through to Obsidian");
});

test("the panel, the graph and the search show hidden characters and still open the original path", async () => {
  const path = "20_ZK/b\u200B.md";
  const item = { path, title: "제\u202E목", heading: "소\u200B", score: 0.9, excerpt: "본\u200B문" };
  const hidden = /[\u200B\u202E]/u;
  const shown = (root) =>
    root.descendants().flatMap((el) => [el.textContent, el.attributes?.["aria-label"]]).filter((text) => typeof text === "string");
  for (const mode of ["list", "graph"]) {
    const { h, plugin, view, find, opened } = await openPanel(mode);
    plugin.settings.showExcerpt = true;
    h.file.basename = "연\u200B노트";
    const other = { path: "폴\u200B더/c.md", title: "c", heading: "", score: 0.5, excerpt: "" };
    view.render("상\u200B태", h.file, { items: [item, other], edges: [] });
    if (mode === "graph") find("vrn-node-group").find((g) => g.attributes.role === "link").fire("focus");
    const texts = shown(view.contentEl);
    assert.deepEqual(texts.filter((text) => hidden.test(text)), [], mode);
    for (const part of ["연[U+200B]노트", "상[U+200B]태", "폴[U+200B]더", "제[U+202E]목", "20_ZK/b[U+200B].md › 소[U+200B]", "본[U+200B]문"]) {
      assert.ok(texts.some((text) => text.includes(part)), `${mode}: ${part}`);
    }
    if (mode === "list") {
      find("vrn-link")[0].fire("click", {});
      assert.equal(opened[0][0], path);
    }
  }

  const { h, plugin } = await openPanel();
  plugin.settings.showExcerpt = true;
  const file_sha256 = createHash("sha256").update(h.getBytes()).digest("hex");
  plugin.runCli = async () => [
    { path: h.file.path, title: item.title, heading: item.heading, score: 0.9, source: "current", file_sha256, text: item.excerpt },
  ];
  h.commands.search();
  const modal = h.getModal();
  await modal.search("test");
  const texts = shown(modal.contentEl);
  assert.deepEqual(texts.filter((text) => hidden.test(text)), []);
  assert.ok(texts.includes("제[U+202E]목") && texts.includes("본[U+200B]문"));

  plugin.runCli = async () => {
    throw new Error("20_ZK/b\u200B.md");
  };
  await modal.search("test");
  assert.equal(modal.status.textContent, "검색하지 못했습니다: 20_ZK/b[U+200B].md");
});

test("SearchModal renders optional excerpts, wires hover preview and drag-to-link, and shows inline index action when withheld", async () => {
  const { h, plugin, hovered } = await openPanel();
  const sha = createHash("sha256").update(h.getBytes()).digest("hex");
  const rows = [
    {
      path: h.file.path,
      title: "found",
      heading: "Part",
      score: 0.9,
      source: "current",
      file_sha256: sha,
      text: "## Heading\nMatched excerpt line",
    },
    { path: "20_ZK/stale.md", title: "stale", heading: "", score: 0.8, source: "changed", text: null },
  ];
  plugin.runCli = async () => rows;
  let indexTriggered = 0;
  plugin.startOrStopIndex = async () => {
    indexTriggered++;
  };

  h.commands.search();
  const modal = h.getModal();
  await modal.search("test");
  const excerpts = modal.contentEl.querySelectorAll(".vrn-excerpt");
  assert.deepEqual(excerpts.map((el) => el.textContent), ["Matched excerpt line"]);

  const [link] = modal.contentEl.querySelectorAll(".vrn-link");
  link.fire("mouseover");
  assert.deepEqual(hovered, [["hover-link", h.file.path, h.file.path]]);
  let dragged;
  link.fire("dragstart", { dataTransfer: { setData: (type, data) => (dragged = [type, data]) } });
  assert.deepEqual(dragged, ["text/plain", `[[${h.file.path}]] from ${h.file.path}`]);

  const [inlineBtn] = modal.contentEl.querySelectorAll(".vrn-inline-action");
  assert.ok(inlineBtn, "stale withheld notice renders inline index update button");
  inlineBtn.fire("click");
  assert.equal(indexTriggered, 1);

  plugin.settings.showExcerpt = false;
  await modal.search("test");
  assert.equal(modal.contentEl.querySelectorAll(".vrn-excerpt").length, 0);
});

test("panel pin locks displayed note across file-open, follows rename, clears on delete, and refreshes on unpin", async () => {
  const { h, plugin, find } = await openPanel();
  const second = new h.File("30_PARA/other.md");
  const hash = createHash("sha256").update(h.getBytes()).digest("hex");
  const ownA = point("a", h.file.path, 1);
  const ownB = point("b", second.path, 1);
  ownA.payload.file_sha256 = ownB.payload.file_sha256 = hash;
  let active = h.file;
  const files = new Map([[h.file.path, h.file], [second.path, second]]);
  h.app.vault.getAbstractFileByPath = (p) => files.get(p) ?? null;
  h.app.workspace.getActiveFile = () => active;
  plugin.config = () => core.readConfig(env);
  h.setSendPanel(fakeSend([ownA, ownB], []));

  await plugin.refresh();
  assert.equal(find("vrn-title")[0].textContent, "a");
  const [pinBtn] = find("vrn-pin");
  assert.ok(pinBtn, "pin button renders in header");
  assert.equal(pinBtn.attributes["aria-pressed"], "false");
  pinBtn.fire("click");
  assert.equal(plugin.pinnedPath, h.file.path);
  assert.equal(find("vrn-pin")[0].attributes["aria-pressed"], "true");

  active = second;
  await plugin.refresh();
  assert.equal(find("vrn-title")[0].textContent, "a", "pinned note stays displayed when active file changes");

  const oldPath = h.file.path;
  h.file.path = "20_ZK/renamed.md";
  h.file.basename = "renamed";
  files.delete(oldPath);
  files.set(h.file.path, h.file);
  h.handlers.rename(h.file, oldPath);
  assert.equal(plugin.pinnedPath, "20_ZK/renamed.md", "pin follows renamed file");

  files.delete(h.file.path);
  h.handlers.delete(h.file);
  assert.equal(plugin.pinnedPath, null, "pin clears when pinned file is deleted");

  plugin.pinnedPath = second.path;
  active = second;
  await plugin.refresh();
  find("vrn-pin")[0].fire("click");
  assert.equal(plugin.pinnedPath, null, "clicking pin again unpins");
});

test("panel inline filter, unlinked-only toggle, sort selector, and empty filter state work client-side without losing input", async () => {
  const { h, view, find } = await openPanel();
  const extended = {
    items: [
      { path: NEAR, title: "Zulu", heading: "Part", score: 0.9, excerpt: "alpha match" },
      { path: FAR, title: "Bravo", heading: "", score: 0.5, excerpt: "beta text" },
      { path: "40_Journal/daily.md", title: "Alpha", heading: "Log", score: 0.7, excerpt: "journal entry" },
    ],
    edges: [[0, 1, 0.8], [1, 2, 0.75]],
  };
  view.render("", h.file, extended);
  const [filterInput] = find("vrn-filter-input");
  const [unlinkedChip] = find("vrn-filter-chip");
  const [sortSelect] = find("vrn-sort");
  assert.ok(filterInput && unlinkedChip && sortSelect, "controls bar renders filter input, unlinked chip, and sort select");

  sortSelect.value = "title";
  sortSelect.fire("change");
  assert.deepEqual(find("vrn-link").map((el) => el.textContent), ["Alpha", "Bravo", "Zulu"]);

  sortSelect.value = "unlinked";
  sortSelect.fire("change");
  assert.deepEqual(find("vrn-link").map((el) => el.textContent), ["Alpha", "Bravo", "Zulu"]);

  unlinkedChip.fire("click");
  assert.equal(unlinkedChip.attributes["aria-pressed"], "true");
  assert.deepEqual(find("vrn-link").map((el) => el.textContent), ["Alpha", "Bravo"]);

  // Mode toggle preserves unlinked-only filter across list -> graph.
  find("vrn-toggle")[0].fire("click");
  const graphNodes = find("vrn-node-group").filter((g) => g.attributes.role === "link");
  assert.equal(graphNodes.length, 2, "unlinked-only filter carries over into graph view");
  find("vrn-toggle")[0].fire("click");

  const inputBefore = find("vrn-filter-input")[0];
  inputBefore.value = "journal";
  inputBefore.fire("input");
  assert.equal(find("vrn-filter-input")[0], inputBefore, "typing keeps the same input element mounted so focus is preserved");
  assert.deepEqual(find("vrn-link").map((el) => el.textContent), ["Alpha"]);

  inputBefore.value = "no-such-match";
  inputBefore.fire("input");
  assert.equal(find("vrn-link").length, 0);
  assert.match(find("vrn-empty")[0]?.textContent || "", /필터 조건과 일치하는 관련 노트가 없습니다/u);
});

test("per-item copy and safe wikilink insertion edit active source MarkdownView or fall back to clipboard without disk writes", async (t) => {
  const { h, plugin, view, find } = await openPanel();
  const before = Object.getOwnPropertyDescriptor(globalThis.navigator, "clipboard");
  t.after(() => {
    if (before) Object.defineProperty(globalThis.navigator, "clipboard", before);
    else delete globalThis.navigator.clipboard;
  });
  let copied;
  const clipboard = { writeText: async (text) => { copied = text; } };
  Object.defineProperty(globalThis.navigator, "clipboard", { configurable: true, value: clipboard });

  let diskWrites = 0;
  h.app.vault.modify = () => { diskWrites++; };
  h.app.vault.process = () => { diskWrites++; };

  view.render("", h.file, RESULT);
  const copyBtns = find("vrn-item-copy");
  const insertBtns = find("vrn-item-insert");
  assert.equal(copyBtns.length, 2, "every list item has a copy button");
  assert.equal(insertBtns.length, 1, "only unlinked items show insert button in list");

  await copyBtns[0].fire("click");
  await new Promise(setImmediate);
  assert.equal(copied, "[[20_ZK/b|a title over ten]]");

  // Case 1: Active editable MarkdownView matching sourceFile.path inserts at cursor.
  const inserted = [];
  const sourceMd = new h.MarkdownView(h.file, {
    mode: "source",
    editor: { replaceSelection: (text) => inserted.push(text) },
  });
  h.app.workspace.getActiveViewOfType = () => sourceMd;
  await plugin.insertOrCopyLink(h.file, RESULT.items[1]);
  assert.deepEqual(inserted, ["[[10_Inbox/c|c]]"]);
  assert.match(h.notices.at(-1), /삽입했습니다/u);

  // Case 1b: Sidebar focus (active view null) falls back to open markdown leaves in source mode only.
  h.app.workspace.getActiveViewOfType = () => null;
  const sidebarInserted = [];
  const previewLeaf = { view: new h.MarkdownView(h.file, { mode: "preview", editor: { replaceSelection: () => assert.fail("preview leaf must not edit") } }) };
  const otherLeaf = { view: new h.MarkdownView(new h.File("30_PARA/other.md"), { mode: "source", editor: { replaceSelection: () => assert.fail("other file leaf must not edit") } }) };
  const sourceLeaf = { view: new h.MarkdownView(h.file, { mode: "source", editor: { replaceSelection: (text) => sidebarInserted.push(text) } }) };
  const origGetLeaves = h.app.workspace.getLeavesOfType;
  h.app.workspace.getLeavesOfType = (type) => (type === "markdown" ? [previewLeaf, otherLeaf, sourceLeaf] : origGetLeaves(type));
  await plugin.insertOrCopyLink(h.file, RESULT.items[1]);
  assert.deepEqual(sidebarInserted, ["[[10_Inbox/c|c]]"]);
  h.app.workspace.getLeavesOfType = origGetLeaves;

  // Case 2: Reading mode (preview) never writes to disk and falls back to clipboard.
  copied = undefined;
  const previewMd = new h.MarkdownView(h.file, {
    mode: "preview",
    editor: { replaceSelection: () => assert.fail("preview must not edit") },
  });
  h.app.workspace.getActiveViewOfType = () => previewMd;
  await plugin.insertOrCopyLink(h.file, RESULT.items[1]);
  assert.equal(copied, "[[10_Inbox/c|c]]");
  assert.match(h.notices.at(-1), /클립보드에 복사했습니다/u);

  // Case 3: Different note open (e.g. panel pinned) never inserts into wrong note and falls back to clipboard.
  copied = undefined;
  const otherMd = new h.MarkdownView(new h.File("30_PARA/other.md"), {
    mode: "source",
    editor: { replaceSelection: () => assert.fail("wrong file must not be edited") },
  });
  h.app.workspace.getActiveViewOfType = () => otherMd;
  await plugin.insertOrCopyLink(h.file, RESULT.items[1]);
  assert.equal(copied, "[[10_Inbox/c|c]]");
  assert.equal(diskWrites, 0, "no background vault file write ever occurs");

  // Case 4: Clipboard failure reports error cleanly.
  clipboard.writeText = async () => { throw new Error("clipboard denied"); };
  await plugin.copySingleLink(RESULT.items[0]);
  assert.match(h.notices.at(-1), /복사하지 못했습니다: clipboard denied/u);
});

test("graph toolbar, dynamic legend filter chips, right-click context menu, and persistent node inspector work end-to-end", async (t) => {
  const { h, view, opened, find } = await openPanel("graph");
  const before = Object.getOwnPropertyDescriptor(globalThis.navigator, "clipboard");
  t.after(() => {
    if (before) Object.defineProperty(globalThis.navigator, "clipboard", before);
    else delete globalThis.navigator.clipboard;
  });
  let copied;
  Object.defineProperty(globalThis.navigator, "clipboard", {
    configurable: true,
    value: { writeText: async (text) => { copied = text; } },
  });

  const graphData = {
    items: [
      { path: NEAR, title: "Linked ZK", heading: "Part", score: 0.92, excerpt: "zk excerpt" },
      { path: FAR, title: "Inbox Item", heading: "", score: 0.65, excerpt: "inbox excerpt" },
      { path: "40_Journal/log.md", title: "Journal Log", heading: "Today", score: 0.52, excerpt: "" },
    ],
    edges: [[0, 1, 0.85], [1, 2, 0.72]],
  };
  view.render("", h.file, graphData);

  const [svg] = find("vrn-graph");
  const box = () => svg.attributes.viewBox.split(" ").map(Number);
  const initialBox = box();

  // Score-proportional spoke stroke widths.
  const spokes = find("vrn-edge");
  assert.ok(Number(spokes[0].attributes["stroke-width"]) > Number(spokes[2].attributes["stroke-width"]));

  // Toolbar zoom in/out/fit and label/peer toggles.
  find("vrn-zoom-in")[0].fire("click");
  assert.ok(box()[2] < initialBox[2], "toolbar + zooms in");
  find("vrn-zoom-out")[0].fire("click");
  find("vrn-zoom-fit")[0].fire("click");
  assert.deepEqual(box(), initialBox, "toolbar 맞춤 fits viewBox");

  const [labelToggle] = find("vrn-toggle-labels");
  labelToggle.fire("click");
  assert.ok(svg.classes.has("vrn-hide-labels"));
  assert.equal(labelToggle.attributes["aria-pressed"], "false");
  labelToggle.fire("click");
  assert.ok(!svg.classes.has("vrn-hide-labels"));

  const [peerToggle] = find("vrn-toggle-peers");
  peerToggle.fire("click");
  assert.ok(svg.classes.has("vrn-hide-peers"));
  peerToggle.fire("click");
  assert.ok(!svg.classes.has("vrn-hide-peers"));

  // Inspector persists after mouseleave and quick actions work.
  const nodes = () => find("vrn-node-group").filter((g) => g.attributes.role === "link");
  nodes()[0].fire("mouseenter");
  nodes()[0].fire("mouseleave");
  assert.equal(find("vrn-inspector-title")[0]?.textContent, "Linked ZK");
  find("vrn-inspector-open")[0].fire("click");
  find("vrn-inspector-newtab")[0].fire("click");
  assert.deepEqual(opened, [[NEAR, false], [NEAR, true]]);
  find("vrn-inspector-copy")[0].fire("click");
  await new Promise(setImmediate);
  assert.equal(copied, "[[20_ZK/b|Linked ZK]]");

  // Right-click context menu on node exposes all 4 actions.
  const ctxEvent = nodes()[1].fire("contextmenu");
  assert.ok(ctxEvent.defaultPrevented);
  h.menuItem("노트 열기")();
  h.menuItem("새 탭에서 열기")();
  assert.deepEqual(opened.slice(-2), [[FAR, false], [FAR, true]]);
  await h.menuItem("위키링크 복사")();
  assert.equal(copied, "[[10_Inbox/c|Inbox Item]]");
  assert.equal(typeof h.menuItem("현재 노트에 링크 삽입"), "function");

  // Dynamic folder legend chips filter nodes and can re-enable them.
  const folderChips = find("vrn-key");
  assert.ok(folderChips.some((chip) => chip.textContent === "40_Journal"), "custom top-level folder chip appears in legend");
  const journalChip = folderChips.find((chip) => chip.textContent === "40_Journal");
  journalChip.fire("click");
  assert.equal(nodes().length, 2, "clicking folder legend chip hides that folder's nodes");
  find("vrn-key").find((chip) => chip.textContent === "40_Journal").fire("click");
  assert.equal(nodes().length, 3, "clicking again restores hidden folder");

  // Linked-only legend chip filters to linked notes, and graph-only legend filters do not strand list mode.
  find("vrn-key-linked")[0].fire("click");
  assert.equal(nodes().length, 1, "linked chip shows only linked notes");
  find("vrn-key").find((chip) => chip.textContent === "ZK").fire("click");
  assert.equal(nodes().length, 0, "hiding the only linked folder leaves 0 graph nodes");
  find("vrn-toggle")[0].fire("click");
  assert.equal(find("vrn-link").length, 3, "switching to list mode does not leak graph-only legend filters");
  find("vrn-toggle")[0].fire("click");
  find("vrn-key").find((chip) => chip.textContent === "ZK").fire("click");
  find("vrn-key-linked")[0].fire("click");
  assert.equal(nodes().length, 3);

  // Empty result in graph mode renders no orphan legend or hint.
  view.render("관련 노트가 없습니다.", h.file, { items: [], edges: [] });
  assert.equal(find("vrn-legend").length, 0);
  assert.equal(find("vrn-hint").length, 0);
});
