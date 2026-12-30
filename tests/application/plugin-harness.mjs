/**
 * Loads the built main.js with a stubbed Obsidian and a small fake DOM, for the integration tests.
 * The fake keeps only what the plugin calls; it does not show how Obsidian lays anything out.
 */
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";

export class FakeElement {
  constructor(tag) {
    this.tag = tag;
    this.value = "";
    this.empty();
    this.attributes = {};
    this.listeners = {};
    this.classes = new Set();
    this.classList = {
      add: (name) => this.classes.add(name),
      remove: (name) => this.classes.delete(name),
      contains: (name) => this.classes.has(name),
      toggle: (name, on) => (on === undefined ? (this.classes.has(name) ? (this.classes.delete(name), false) : (this.classes.add(name), true)) : on ? (this.classes.add(name), true) : (this.classes.delete(name), false)),
    };
  }
  empty() {
    this.children = [];
    this.textContent = "";
  }
  createEl(tag, { cls = "", text = "", attr = {}, value } = {}) {
    const child = new FakeElement(tag);
    child.setAttribute("class", cls);
    child.setText(text);
    if (value !== undefined) child.value = String(value);
    Object.assign(child.attributes, attr);
    return this.appendChild(child);
  }
  appendChild(child) {
    child.parent = this;
    this.children.push(child);
    return child;
  }
  addClass(name) {
    this.classes.add(name);
  }
  setText(text) {
    this.textContent = text;
  }
  setAttribute(name, value) {
    this.attributes[name] = value;
    if (name === "class") for (const part of value.split(" ").filter(Boolean)) this.classes.add(part);
    if (name === "viewBox" && this.initialViewBoxWidth === undefined) {
      const width = Number(String(value).split(" ")[2]);
      if (Number.isFinite(width) && width > 0) this.initialViewBoxWidth = width;
    }
  }
  addEventListener(name, listener) {
    (this.listeners[name] ??= []).push(listener);
  }
  descendants() {
    return this.children.flatMap((child) => [child, ...child.descendants()]);
  }
  // Only `.class` selectors, the one form the plugin uses.
  querySelectorAll(selector) {
    return this.descendants().filter((element) => element.classes.has(selector.slice(1)));
  }
  // Runs the listeners of this element, then of its ancestors, as a bubbling event does.
  fire(type, fields = {}) {
    let stopped = false;
    const event = {
      type,
      button: 0,
      clientX: 0,
      clientY: 0,
      pointerId: 1,
      defaultPrevented: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
      stopPropagation() {
        stopped = true;
      },
      ...fields,
    };
    for (let target = this; target && !stopped; target = target.parent) {
      for (const listener of target.listeners[type] ?? []) listener(event);
    }
    return event;
  }
  focus() {}
  setPointerCapture(pointerId) {
    this.capturedPointer = pointerId;
  }
  // One screen pixel is one unit of the initial graph viewBox.
  getBoundingClientRect() {
    return { width: this.initialViewBoxWidth ?? 260 };
  }
  getScreenCTM() {
    return { inverse: () => "identity" };
  }
}

globalThis.document = { createElementNS: (_namespace, tag) => new FakeElement(tag) };
globalThis.DOMPoint = class {
  constructor(x, y) {
    Object.assign(this, { x, y });
  }
  matrixTransform() {
    return this;
  }
};

export const repoRoot = path.resolve(import.meta.dirname, "../..");
export const bundlePath = path.join(repoRoot, "main.js");

// The file URL lets V8 coverage attribute the evaluated bundle to main.js.
export function runBundle(bundle, ...args) {
  const filename = pathToFileURL(bundlePath).href;
  return vm.compileFunction(bundle, ["require", "module", "exports"], { filename })(...args);
}

export function loadBuiltPlugin() {
  assert.ok(existsSync(bundlePath), "main.js is missing — run `npm run build:bundle` first");
  const bundle = readFileSync(bundlePath, "utf8");
  const mod = { exports: {} };
  const handlers = {};
  const workspaceHandlers = {};
  let viewFactory;
  let layoutReady;
  let modal;
  let menu = {};
  const commands = {};
  const unloads = [];
  let sendPanel = async () => {
    throw new Error("sendPanel not configured");
  };
  const spawns = [];
  const notices = [];
  const fields = [];
  let settingTab;
  // What the next CLI process does; a test replaces it to fail in one way.
  // A function gets the arguments; `hang` keeps the process running until it is killed.
  let cli = {};

  class File {
    constructor(filePath) {
      this.path = filePath;
      this.basename = path.basename(filePath, ".md");
      this.extension = "md";
    }
  }
  class Plugin {
    constructor(app) {
      this.app = app;
      this.manifest = { id: "vault-related-notes" };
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
    addRibbonIcon(_icon, _title, callback) {
      commands.ribbon = callback;
    }
    addCommand({ id, callback }) {
      commands[id] = callback;
    }
    registerEvent() {}
    register(callback) {
      unloads.push(callback);
    }
  }
  class Adapter {
    getBasePath() {
      return repoRoot;
    }
  }
  class Modal {
    constructor(app) {
      this.app = app;
      this.contentEl = new FakeElement("div");
    }
    open() {
      modal = this;
      this.onOpen();
    }
    close() {
      this.onClose();
    }
  }
  class ItemView {
    constructor(leaf) {
      this.app = leaf.app;
      this.contentEl = new FakeElement("div");
    }
  }
  class MarkdownView {
    constructor(file, { mode = "source", editor } = {}) {
      this.file = file;
      this.mode = mode;
      this.editor = editor;
    }
    getMode() {
      return this.mode;
    }
  }
  class Menu {
    constructor() {
      menu = {};
    }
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
          menu[this.title] = fn;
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
    hide() {}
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
            await field.change?.(value);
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
        addOption() {
          return this;
        },
      });
      return this;
    }
  }
  for (const add of ["addText", "addTextArea", "addToggle", "addDropdown", "addButton", "addExtraButton"]) {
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
      MarkdownView,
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
              kill: () => child.emit("close", null),
            });
            const result = { stdout: "[]", stderr: "", code: 0, ...(typeof cli === "function" ? cli(argv) : cli) };
            queueMicrotask(() => {
              if (result.hang) return;
              if (result.error) return child.emit("error", result.error);
              child.stdout.emit("data", result.stdout);
              if (result.stderr) child.stderr.emit("data", result.stderr);
              child.emit("close", result.code);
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
      on: (name, fn) => {
        workspaceHandlers[name] = fn;
      },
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
    MarkdownView,
    Adapter,
    app,
    file,
    handlers,
    workspaceHandlers,
    deleted,
    readSecrets,
    spawns,
    notices,
    getSettingTab: () => settingTab,
    field: (name) => fields.find((item) => item.name === name),
    setCli: (next) => {
      cli = next;
    },
    getBytes: () => bytes,
    setBytes: (next) => {
      bytes = next;
    },
    getLayoutReady: () => layoutReady,
    getViewFactory: () => viewFactory,
    getModal: () => modal,
    commands,
    unload: () => unloads.forEach((callback) => callback()),
    menuItem: (title) => menu[title],
    setSendPanel: (fn) => {
      sendPanel = fn;
    },
  };
}

// A developer's own Qdrant variables must not satisfy a missing-setting test.
export async function withoutQdrantEnv(run) {
  const names = Object.keys(process.env).filter((name) => /^VAULT_(?:SEARCH|RELATED)_/iu.test(name));
  const saved = names.map((name) => [name, process.env[name]]);
  for (const name of names) delete process.env[name];
  try {
    await run();
  } finally {
    for (const [name, value] of saved) process.env[name] = value;
  }
}
