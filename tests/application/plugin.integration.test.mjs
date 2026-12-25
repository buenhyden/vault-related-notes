/**
 * Bundle smoke and Obsidian-stubbed integration tests against the built main.js.
 * Run via `npm run test:integration` (which builds main.js first) or `npm test`.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { EventEmitter } from "node:events";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import vm from "node:vm";
import { core } from "../../src/core.ts";
import { DEFAULT_ENV as env, fakeSend, KEY, point } from "./helpers.mjs";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const bundlePath = path.join(repoRoot, "main.js");

// The file URL lets V8 coverage attribute the evaluated bundle to main.js.
function runBundle(bundle, ...args) {
  const filename = pathToFileURL(bundlePath).href;
  return vm.compileFunction(bundle, ["require", "module", "exports"], { filename })(...args);
}

function loadBuiltPlugin() {
  assert.ok(existsSync(bundlePath), "main.js is missing — run `npm run build:bundle` first");
  const bundle = readFileSync(bundlePath, "utf8");
  const mod = { exports: {} };
  const handlers = {};
  let viewFactory;
  let layoutReady;
  let modal;
  let copyAction;
  let sendPanel = async () => {
    throw new Error("sendPanel not configured");
  };
  const spawns = [];
  const notices = [];
  const fields = [];
  let settingTab;
  // What the next CLI process does; a test replaces it to fail in one way.
  let cli = { stdout: "[]", stderr: "", code: 0 };

  class File {
    constructor(filePath) {
      this.path = filePath;
      this.extension = "md";
    }
  }
  class Plugin {
    constructor(app) {
      this.app = app;
    }
    async loadData() {
      return {};
    }
    addSettingTab(tab) {
      settingTab = tab;
    }
    registerView(_type, factory) {
      viewFactory = factory;
    }
    registerHoverLinkSource() {}
    addRibbonIcon() {}
    addCommand() {}
    registerEvent() {}
    register() {}
  }
  class Adapter {
    getBasePath() {
      return repoRoot;
    }
  }
  class Modal {
    constructor(app) {
      this.app = app;
    }
    open() {
      modal = this;
    }
  }
  class ItemView {
    constructor(leaf) {
      this.app = leaf.app;
    }
  }
  class Menu {
    addItem(define) {
      define({
        setTitle(title) {
          this.title = title;
          return this;
        },
        setIcon() {
          return this;
        },
        setDisabled() {
          return this;
        },
        onClick(fn) {
          if (this.title === "관련 노트 링크 복사") copyAction = fn;
          return this;
        },
      });
    }
    addSeparator() {}
    showAtMouseEvent() {}
  }

  class Notice {
    constructor(message) {
      notices.push(message);
    }
  }
  class PluginSettingTab {
    constructor() {
      this.containerEl = { empty: () => fields.splice(0), createEl() {} };
    }
  }
  // Records each control so a test can type into it or click it.
  class Setting {
    constructor() {
      this.field = {};
      fields.push(this.field);
    }
    setName(name) {
      this.field.name = name;
      return this;
    }
    setDesc(desc) {
      this.field.desc = desc;
      return this;
    }
    setHeading() {
      return this;
    }
    control(define) {
      const { field } = this;
      const keep = (key) =>
        function (value) {
          field[key] = value;
          return this;
        };
      // One row can hold a text field and a button; both share its input.
      field.inputEl ??= {
        value: "",
        addEventListener: (_name, fn) => {
          field.type = async (value) => {
            field.inputEl.value = value;
            await fn();
          };
        },
      };
      define({
        inputEl: field.inputEl,
        setPlaceholder: keep("placeholder"),
        setValue: keep("value"),
        setDisabled: keep("disabled"),
        setButtonText: keep("label"),
        setIcon: keep("icon"),
        setTooltip: keep("tooltip"),
        onChange: keep("change"),
        onClick: keep("click"),
      });
      return this;
    }
  }
  for (const add of ["addText", "addTextArea", "addToggle", "addButton", "addExtraButton"]) {
    Setting.prototype[add] = Setting.prototype.control;
  }

  const stub = new Proxy(
    {
      Plugin,
      Notice,
      PluginSettingTab,
      Setting,
      Modal,
      Menu,
      ItemView,
      FileSystemAdapter: Adapter,
      TFile: File,
      requestUrl: (request) => sendPanel(request),
    },
    { get: (target, name) => target[name] || class {} },
  );

  runBundle(
    bundle,
    (id) => {
      if (id === "obsidian") return stub;
      if (id === "node:child_process") {
        return {
          spawn(command, argv, options) {
            spawns.push({ command, argv, options });
            const child = Object.assign(new EventEmitter(), {
              stdout: new EventEmitter(),
              stderr: new EventEmitter(),
            });
            queueMicrotask(() => {
              if (cli.error) return child.emit("error", cli.error);
              child.stdout.emit("data", cli.stdout);
              if (cli.stderr) child.stderr.emit("data", cli.stderr);
              child.emit("close", cli.code);
            });
            return child;
          },
        };
      }
      return createRequire(import.meta.url)(id);
    },
    mod,
    mod.exports,
  );

  const file = new File("20_ZK/a.md");
  const deleted = [];
  const readSecrets = [];
  let bytes = Buffer.from("current");
  const app = {
    vault: {
      on: (name, fn) => {
        handlers[name] = fn;
      },
      getAbstractFileByPath: (name) => (name === file.path ? file : null),
      readBinary: async () => bytes,
    },
    workspace: {
      on: () => ({}),
      getLeavesOfType: () => [],
      onLayoutReady: (fn) => {
        layoutReady = fn;
      },
    },
    secretStorage: {
      isEncryptionAvailable: () => true,
      getSecret: (id) => {
        readSecrets.push(id);
        return null;
      },
      deleteSecret: (id) => deleted.push(id),
    },
  };

  return {
    PluginClass: mod.exports.default,
    File,
    Adapter,
    app,
    file,
    handlers,
    deleted,
    readSecrets,
    spawns,
    notices,
    getSettingTab: () => settingTab,
    field: (name) => fields.find((item) => item.name === name),
    setCli: (next) => {
      cli = { stdout: "[]", stderr: "", code: 0, ...next };
    },
    getBytes: () => bytes,
    setBytes: (next) => {
      bytes = next;
    },
    getLayoutReady: () => layoutReady,
    getViewFactory: () => viewFactory,
    getModal: () => modal,
    getCopyAction: () => copyAction,
    setSendPanel: (fn) => {
      sendPanel = fn;
    },
  };
}

// A developer's own Qdrant variables must not satisfy a missing-setting test.
async function withoutQdrantEnv(run) {
  const names = Object.keys(process.env).filter((name) => /^VAULT_(?:SEARCH|RELATED)_/iu.test(name));
  const saved = names.map((name) => [name, process.env[name]]);
  for (const name of names) delete process.env[name];
  try {
    await run();
  } finally {
    for (const [name, value] of saved) process.env[name] = value;
  }
}

// The bundle Obsidian loads: CommonJS that needs only `obsidian` and Node built-ins.
test("the built main.js loads with a stub obsidian module", () => {
  assert.ok(existsSync(bundlePath), "main.js is missing — run `npm run build:bundle` first");
  const bundle = readFileSync(bundlePath, "utf8");
  const mod = { exports: {} };
  const stub = new Proxy(
    {},
    { get: (_, name) => (name === "requestUrl" ? () => {} : class {}) },
  );
  const required = [];
  runBundle(
    bundle,
    (id) => {
      required.push(id);
      return id === "obsidian" ? stub : createRequire(import.meta.url)(id);
    },
    mod,
    mod.exports,
  );
  assert.equal(typeof mod.exports.default, "function");
  assert.ok(
    required.every((id) => id === "obsidian" || id.startsWith("node:")),
    required.join(", "),
  );
});

test("onload defers startup create events and deletes retired secrets without reading them", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  assert.equal(
    h.handlers.create,
    undefined,
    "do not process startup create events before the layout is ready",
  );
  h.getLayoutReady()();
  assert.equal(typeof h.handlers.create, "function");
  assert.ok(h.deleted.includes("vault-related-notes-write-key"));
  assert.deepEqual(h.readSecrets, [], "retired secrets are deleted without fetching their values");
});

test("runCli enforces query-only execution, HTTPS URLs, and read-only CLI arguments", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  await assert.rejects(plugin.runCli("index", ""), /query만/u);
  h.app.vault.adapter = new h.Adapter();
  plugin.settings.cliPath = path.join(repoRoot, "package.json");
  plugin.saved = () => ({ url: "http://qdrant.example", key: KEY });
  await assert.rejects(plugin.runCli("query", "-term"), /HTTPS/u);
  assert.equal(h.spawns.length, 0);
  plugin.saved = () => ({ url: "https://qdrant.example", key: KEY });
  assert.deepEqual(await plugin.runCli("query", "-term"), []);
  assert.deepEqual(h.spawns[0].argv, [
    plugin.settings.cliPath,
    "query",
    "--json",
    "--limit",
    "30",
    "--vault",
    repoRoot,
    "--",
    "-term",
  ]);
  assert.equal(h.spawns[0].options.env.VAULT_SEARCH_QDRANT_READ_KEY, KEY);
});

test("runCli reports a missing vault, CLI, key or address before it starts a process", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  await assert.rejects(plugin.runCli("query", "x"), /데스크톱 볼트/u);
  h.app.vault.adapter = new h.Adapter();
  plugin.settings.cliPath = "no/such/cli.mjs";
  await assert.rejects(plugin.runCli("query", "x"), /no\/such\/cli\.mjs가 없습니다/u);
  plugin.settings.cliPath = path.join(repoRoot, "package.json");
  await withoutQdrantEnv(async () => {
    plugin.saved = () => ({ url: "https://qdrant.example", key: "" });
    await assert.rejects(plugin.runCli("query", "x"), /읽기 전용 키가 필요/u);
    plugin.saved = () => ({ url: "", key: KEY });
    await assert.rejects(plugin.runCli("query", "x"), /HTTPS 주소가 필요/u);
  });
  assert.equal(h.spawns.length, 0);
});

test("runCli turns each CLI failure into one short message", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  h.app.vault.adapter = new h.Adapter();
  plugin.settings.cliPath = path.join(repoRoot, "package.json");
  plugin.saved = () => ({ url: "https://qdrant.example", key: KEY });
  const failure = async (outcome) => {
    h.setCli(outcome);
    return plugin.runCli("query", "x").then(
      () => assert.fail("the CLI failure was not reported"),
      (error) => error.message,
    );
  };
  assert.equal(
    await failure({ error: Object.assign(new Error("spawn node"), { code: "ENOENT" }) }),
    "Node를 실행하지 못했습니다: ENOENT",
  );
  assert.equal(await failure({ code: 2, stderr: "\nfirst line\nsecond line\n" }), "first line");
  assert.equal(await failure({ code: 3 }), "종료 코드 3");
  assert.equal(await failure({ stdout: "not json" }), "CLI 출력을 읽지 못했습니다");
  assert.deepEqual(h.notices, []);

  h.setCli({ stdout: '[{"path":"a.md"}]', stderr: "partial index" });
  assert.deepEqual(await plugin.runCli("query", "x"), [{ path: "a.md" }]);
  assert.equal(h.notices.length, 1);
  assert.match(h.notices[0], /경고/u);
});

test("secrets are neither read nor written without encryption, and a throwing store reads as empty", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  const store = h.app.secretStorage;
  const written = [];
  store.setSecret = (id, value) => written.push([id, value]);
  store.getSecret = () => KEY;
  assert.equal(plugin.saved().key, KEY);

  store.isEncryptionAvailable = () => false;
  h.deleted.length = 0;
  assert.equal(plugin.saved().key, "");
  plugin.setSecret("id", "value");
  plugin.setSecret("id", "");
  assert.deepEqual([written, h.deleted], [[], []]);

  store.isEncryptionAvailable = () => {
    throw new Error("keyring locked");
  };
  assert.equal(plugin.saved().key, "");
  store.isEncryptionAvailable = () => true;
  store.getSecret = () => {
    throw new Error("keyring locked");
  };
  assert.equal(plugin.saved().key, "");
});

test("the settings tab stores secrets only in SecretStorage and never shows them", async () => {
  const h = loadBuiltPlugin();
  const secrets = new Map();
  Object.assign(h.app.secretStorage, {
    getSecret: (id) => secrets.get(id) ?? null,
    setSecret: (id, value) => secrets.set(id, value),
    deleteSecret: (id) => secrets.delete(id),
  });
  const plugin = new h.PluginClass(h.app);
  let persisted;
  plugin.saveData = async (settings) => {
    persisted = JSON.stringify(settings);
  };
  await plugin.onload();
  const tab = h.getSettingTab();
  tab.display();

  const url = h.field("Qdrant HTTPS 주소");
  await url.type("http://qdrant.example");
  assert.equal(secrets.size, 0, "an address without HTTPS is refused");
  assert.match(h.notices.at(-1), /HTTPS/u);
  await url.type("https://qdrant.example");
  const key = h.field("Qdrant 읽기 전용 키");
  assert.equal(key.inputEl.type, "password");
  await key.type(` ${KEY} `);
  assert.equal(key.inputEl.value, "", "the field does not keep the typed secret");
  await key.type("   ");
  assert.equal(plugin.saved().key, KEY, "blank input keeps the saved key");
  assert.ok(!persisted.includes(KEY) && !persisted.includes("qdrant.example"));

  tab.display();
  const shown = h.field("Qdrant 읽기 전용 키");
  assert.match(shown.placeholder, /저장됨/u);
  assert.equal(shown.value, undefined);
  shown.click();
  assert.equal(plugin.saved().key, "", "the trash button deletes the secret");

  h.app.secretStorage.isEncryptionAvailable = () => false;
  tab.display();
  assert.equal(h.field("Qdrant 읽기 전용 키").disabled, true);
  assert.match(h.field("Qdrant 읽기 전용 키").desc, /환경변수만/u);
});

test("the connection check needs credentials and reports each outcome", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  h.getSettingTab().display();
  const check = h.field("연결 확인").click;
  plugin.config = () => core.readConfig({});
  await check();
  assert.match(h.notices.at(-1), /필요합니다/u);

  plugin.config = () => core.readConfig(env);
  const reply = (status, json) => async () => ({
    status,
    headers: { "content-type": "application/json" },
    json,
  });
  h.setSendPanel(reply(200, { result: { points: [] } }));
  await check();
  assert.match(h.notices.at(-1), /읽었습니다/u);
  h.setSendPanel(reply(404, {}));
  await check();
  assert.match(h.notices.at(-1), /아직 없습니다/u);
  h.setSendPanel(reply(403, {}));
  await check();
  assert.match(h.notices.at(-1), /연결 실패/u);
  assert.ok(!h.notices.join().includes(KEY));
});

test("refresh explains missing settings and a failed request, and drops a superseded failure", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  const view = h.getViewFactory()({ app: h.app });
  let message;
  view.render = (text) => {
    message = text;
  };
  h.app.workspace.getLeavesOfType = () => [{ view }];
  h.app.workspace.getActiveFile = () => h.file;
  plugin.config = () => core.readConfig({});
  await plugin.refresh();
  assert.match(message, /읽기 전용 키를 넣으세요/u);

  plugin.config = () => core.readConfig(env);
  h.setSendPanel(async () => {
    throw new Error("net::ERR_CONNECTION_REFUSED");
  });
  await plugin.refresh();
  assert.match(message, /^불러오지 못했습니다/u);
  assert.ok(!message.includes(KEY));
  assert.equal(h.notices.length, 1);

  let fail;
  h.setSendPanel(
    () =>
      new Promise((_, reject) => {
        fail = reject;
      }),
  );
  plugin.cache.clear();
  const slow = plugin.refresh();
  for (let turn = 0; !fail && turn < 50; turn++) await new Promise(setImmediate);
  assert.ok(fail, "refresh sent no request");
  h.app.workspace.getActiveFile = () => null;
  await plugin.refresh();
  const latest = message;
  fail(new Error("too late"));
  await slow;
  assert.equal(message, latest, "a superseded failure does not replace the current message");
  assert.equal(h.notices.length, 1);
});

test("legacy data.json Qdrant URL migrates safely to SecretStorage or env without data loss", async () => {
  const h = loadBuiltPlugin();
  const secrets = new Map();
  const migrationApp = {
    vault: { on: () => ({}) },
    workspace: { on: () => ({}), onLayoutReady() {}, getLeavesOfType: () => [] },
    secretStorage: {
      isEncryptionAvailable: () => true,
      getSecret: (id) => secrets.get(id),
      setSecret: (id, value) => secrets.set(id, value),
    },
  };

  const migrating = new h.PluginClass(migrationApp);
  migrating.loadData = async () => ({ url: "https://legacy.example/", exclude: "private" });
  let persisted;
  migrating.saveData = async (settings) => {
    persisted = { ...settings };
  };
  await migrating.onload();
  assert.equal(migrating.saved().url, "https://legacy.example");
  assert.equal(persisted.url, undefined);
  assert.equal(persisted.exclude, "private");

  const unavailable = new h.PluginClass(migrationApp);
  unavailable.loadData = migrating.loadData;
  let writes = 0;
  unavailable.saveData = async () => {
    writes++;
  };
  migrationApp.secretStorage.isEncryptionAvailable = () => false;
  await unavailable.onload();
  assert.equal(unavailable.saved().url, "");
  assert.equal(writes, 0, "do not overwrite the settings when the address could not be moved");
  unavailable.settings.exclude = "changed after a failed migration";
  await unavailable.saveSettings();
  assert.equal(writes, 0, "later settings edits must not erase the only persisted address");
  migrationApp.secretStorage.isEncryptionAvailable = () => true;
  await unavailable.saveSettings();
  assert.equal(writes, 1, "once the address is secure, persist the pending settings once");

  const priorUrl = process.env.VAULT_SEARCH_QDRANT_URL;
  try {
    process.env.VAULT_SEARCH_QDRANT_URL = "https://legacy.example";
    let writesWithEnv = 0;
    migrationApp.secretStorage.getSecret = () => null;
    migrationApp.secretStorage.setSecret = () => {
      throw new Error("SecretStorage unavailable");
    };
    const withEnv = new h.PluginClass(migrationApp);
    withEnv.loadData = migrating.loadData;
    withEnv.saveData = async (settings) => {
      assert.equal(settings.url, undefined);
      writesWithEnv++;
    };
    await withEnv.onload();
    assert.equal(
      writesWithEnv,
      1,
      "a matching environment address permits cleanup even if SecretStorage cannot write",
    );
  } finally {
    if (priorUrl === undefined) delete process.env.VAULT_SEARCH_QDRANT_URL;
    else process.env.VAULT_SEARCH_QDRANT_URL = priorUrl;
  }
});

test("isCurrent verifies file SHA-256 and file/settings events invalidate path cache", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  h.getLayoutReady()();

  const hash = createHash("sha256").update(h.getBytes()).digest("hex");
  assert.equal(await plugin.isCurrent(h.file.path, hash), true);
  h.setBytes(Buffer.from("changed"));
  assert.equal(await plugin.isCurrent(h.file.path, hash), false);

  for (const event of ["create", "modify", "rename", "delete"]) {
    await plugin.cache.get("a", async () => "old");
    h.handlers[event](h.file);
    assert.equal(await plugin.cache.get("a", async () => "new"), "new", event);
    plugin.cache.clear();
  }
  await plugin.cache.get("a", async () => "old");
  plugin.configChanged();
  assert.equal(await plugin.cache.get("a", async () => "new"), "new");
});

test("SearchModal filters excluded/stale rows, rejects incompatible payloads, and drops out-of-order responses", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  h.getLayoutReady()();

  const hash = createHash("sha256").update(h.getBytes()).digest("hex");
  h.setBytes(Buffer.from("changed"));

  plugin.openSearch();
  const modal = h.getModal();
  let message = "";
  const rendered = [];
  modal.status = {
    setText: (value) => {
      message = value;
    },
  };
  modal.results = {
    empty() {
      rendered.length = 0;
    },
    createEl() {
      return {
        createEl(kind, { text }) {
          if (kind === "a") rendered.push(text);
          return { addEventListener() {} };
        },
      };
    },
  };

  plugin.settings.exclude = "hidden";
  const current = { path: h.file.path, score: 0.7, source: "current", file_sha256: hash };
  plugin.runCli = async () => [
    { ...current, path: "hidden/a.md", score: 0.9 },
    { path: "20_ZK/edited.md", score: 0.8, source: "changed" },
    current,
    { ...current, path: "20_ZK/deleted.md" },
  ];
  await modal.search("test");
  assert.match(message, /색인/u);
  assert.deepEqual(rendered, [], "excluded, modified and deleted rows are not rendered");

  h.setBytes(Buffer.from("current"));
  await modal.search("test");
  assert.deepEqual(rendered, [h.file.path], "a genuinely current result is rendered");

  h.handlers.rename(h.file);
  assert.deepEqual(rendered, [], "a file event invalidates displayed search rows");

  let oldRequest;
  plugin.runCli = (command, text) => {
    assert.equal(command, "query");
    return text === "old"
      ? new Promise((resolve) => {
          oldRequest = resolve;
        })
      : Promise.resolve([current]);
  };
  const old = modal.search("old");
  await modal.search("new");
  oldRequest([{ ...current, title: "old result" }]);
  await old;
  assert.deepEqual(rendered, [h.file.path], "a slow response cannot supersede a newer query");

  const stale = modal.search("old");
  plugin.configChanged();
  oldRequest([current]);
  await stale;
  assert.deepEqual(
    rendered,
    [],
    "an in-flight response cannot restore results after a settings change",
  );

  plugin.runCli = async () => [{ path: "20_ZK/a.md", score: 0.9 }];
  await modal.search("test");
  assert.match(message, /호환되지/u);
});

test("RelatedView caches current results, blocks stale menu copy, and reacts to neighbour and active-file events", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  h.getLayoutReady()();

  const hash = createHash("sha256").update(h.getBytes()).digest("hex");
  const view = h.getViewFactory()({ app: h.app });
  view.render = (msg, active, result) => {
    view.last = { message: msg, file: active, result };
  };
  h.app.workspace.getLeavesOfType = () => [{ view }];
  h.app.workspace.getActiveFile = () => h.file;
  plugin.config = () => core.readConfig(env);

  const neighbour = new h.File("20_ZK/b.md");
  const originalPath = neighbour.path;
  const own = point("own", h.file.path, 1);
  const candidate = point("candidate", originalPath, 0.9);
  own.payload.file_sha256 = candidate.payload.file_sha256 = hash;
  let neighbourBytes = Buffer.from("current");
  let present = true;
  h.app.vault.getAbstractFileByPath = (name) =>
    name === h.file.path ? h.file : present && name === neighbour.path ? neighbour : null;
  h.app.vault.readBinary = async (note) => (note === h.file ? h.getBytes() : neighbourBytes);

  const calls = [];
  h.setSendPanel(fakeSend([own, candidate], calls));
  const shown = () => view.last.result?.items.map((item) => item.path);

  await plugin.refresh();
  assert.deepEqual(shown(), [originalPath]);
  await plugin.refresh();
  assert.equal(calls.length, 2, "a repeated refresh uses the same-path cache");

  let copied;
  plugin.copyLinks = (items) => {
    copied = items;
  };
  view.openMenu({});
  neighbourBytes = Buffer.from("modified");
  h.handlers.modify(neighbour);
  assert.equal(view.last.result, undefined, "the rendered result clears before the lookup resolves");
  h.getCopyAction()();
  assert.deepEqual(copied, [], "a menu opened before invalidation cannot copy stale results");

  await plugin.refresh();
  assert.deepEqual(shown(), [], "an edited neighbour is not current");

  neighbourBytes = h.getBytes();
  neighbour.path = "20_ZK/moved.md";
  h.handlers.rename(neighbour, originalPath);
  await plugin.refresh();
  assert.deepEqual(shown(), [], "the old path of a moved neighbour is not displayed");

  neighbour.path = originalPath;
  present = false;
  h.handlers.delete(neighbour);
  await plugin.refresh();
  assert.deepEqual(shown(), [], "a deleted neighbour is not displayed");

  present = true;
  h.handlers.create(neighbour);
  await plugin.refresh();
  assert.deepEqual(shown(), [originalPath], "restoring current bytes at the path invalidates a cached miss");

  plugin.settings.exclude = "b.md";
  plugin.configChanged();
  await plugin.refresh();
  assert.deepEqual(shown(), [], "a settings change invalidates the existing recommendation");

  assert.ok(
    calls.every(
      ({ url, method, headers }) =>
        /\/points\/(scroll|query)$/u.test(url) && method === "POST" && headers["api-key"] === KEY,
    ),
  );

  h.app.workspace.getActiveFile = () => null;
  await plugin.refresh();
  assert.equal(view.last.result, undefined, "a deleted or closed active file clears old results");
});
