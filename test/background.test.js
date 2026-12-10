// Test del service worker con un'API chrome.* finta (percorso Chrome: offscreen).
import { test, before } from "node:test";
import assert from "node:assert/strict";

const listeners = {};
const on = (name) => ({ addListener: (fn) => (listeners[name] = fn) });
const store = (obj) => ({
  get: async (keys) => Object.fromEntries([keys].flat().filter((k) => k in obj).map((k) => [k, structuredClone(obj[k])])),
  set: async (items) => Object.assign(obj, structuredClone(items)),
  remove: async (keys) => [keys].flat().forEach((k) => delete obj[k]),
});

const state = {
  local: {},
  session: {},
  clipboard: "",
  menus: [],
  alarms: {},
  badge: [],
  injected: [],
  fillResult: true,
};

globalThis.chrome = {
  i18n: { getMessage: (key) => key },
  runtime: {
    onInstalled: on("installed"),
    onStartup: on("startup"),
    onMessage: on("message"),
    sendMessage: async (msg) => {
      if (msg.target !== "offscreen") return undefined;
      if (msg.type === "write") state.clipboard = msg.text;
      return msg.type === "read" ? state.clipboard : true;
    },
  },
  contextMenus: {
    removeAll: (cb) => {
      state.menus = [];
      cb();
    },
    create: (item) => state.menus.push(item),
    onClicked: on("menuClicked"),
  },
  scripting: {
    executeScript: async ({ args }) => {
      state.injected.push(args[0]);
      return [{ result: state.fillResult }];
    },
  },
  commands: { onCommand: on("command") },
  alarms: {
    create: (name, info) => (state.alarms[name] = info),
    clear: async (name) => delete state.alarms[name],
    onAlarm: on("alarm"),
  },
  action: {
    setBadgeText: ({ text }) => state.badge.push(text),
    setBadgeBackgroundColor: () => {},
  },
  offscreen: {
    hasDocument: async () => true,
    createDocument: async () => {},
  },
  storage: { local: store(state.local), session: store(state.session) },
};

before(async () => {
  await import("../src/background.js");
});

test("crea il menu contestuale all'installazione", () => {
  listeners.installed();
  assert.equal(state.menus.length, 1);
  assert.deepEqual(state.menus[0].contexts, ["editable"]);
  assert.equal(state.menus[0].title, "menuFill");
});

test("ricrea il menu all'avvio del browser", () => {
  listeners.startup();
  assert.equal(state.menus.length, 1);
});

test("il menu inserisce una password nel campo", async () => {
  await listeners.menuClicked({ menuItemId: "fill-password", frameId: 0 }, { id: 1 });
  assert.equal(state.injected.length, 1);
  assert.equal(state.injected[0].length, 20);
});

test("la scorciatoia copia, programma lo svuotamento e mostra OK", async () => {
  await listeners.command("copy-password");
  assert.equal(state.clipboard.length, 20);
  assert.ok(state.alarms["clear-clipboard"]);
  assert.equal(state.alarms["clear-clipboard"].delayInMinutes, 1);
  assert.ok(state.session.clipboardHash);
  assert.equal(state.badge.at(-1), "OK");
});

test("allo scadere svuota gli appunti se contengono ancora la password", async () => {
  await listeners.alarm({ name: "clear-clipboard" });
  assert.equal(state.clipboard, "");
  assert.equal(state.session.clipboardHash, undefined);
});

test("non svuota se nel frattempo è stato copiato altro", async () => {
  await listeners.command("copy-password");
  state.clipboard = "testo copiato dopo";
  await listeners.alarm({ name: "clear-clipboard" });
  assert.equal(state.clipboard, "testo copiato dopo");
});

test("svuotamento disattivato non programma allarmi", async () => {
  state.local.settings = { clipboardClearSeconds: 0 };
  delete state.alarms["clear-clipboard"];
  await listeners.command("copy-password");
  assert.equal(state.alarms["clear-clipboard"], undefined);
});

test("il messaggio 'copied' dal popup programma lo svuotamento", async () => {
  state.local.settings = { clipboardClearSeconds: 30 };
  listeners.message({ type: "copied", text: "abc" });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(state.alarms["clear-clipboard"].delayInMinutes, 0.5);
});

test("cronologia: registra solo se attiva", async () => {
  state.local.settings = { historyEnabled: false };
  await listeners.command("copy-password");
  assert.equal(state.session.history, undefined);

  state.local.settings = { historyEnabled: true };
  await listeners.command("copy-password");
  await listeners.menuClicked({ menuItemId: "fill-password" }, { id: 1 });
  assert.equal(state.session.history.length, 2);
  assert.deepEqual(state.session.history.map((e) => e.source), ["fill", "shortcut"]);
});

test("inserimento non riuscito non finisce in cronologia", async () => {
  state.session.history = [];
  state.fillResult = false;
  await listeners.menuClicked({ menuItemId: "fill-password" }, { id: 1 });
  assert.equal(state.session.history.length, 0);
  state.fillResult = true;
});

test("usa la modalità salvata", async () => {
  state.local.settings = { mode: "pin", pin: { length: 8 } };
  await listeners.command("copy-password");
  assert.match(state.clipboard, /^\d{8}$/);
});

test("menu con impostazioni non valide mostra un errore", async () => {
  state.local.settings = { password: { lower: false, upper: false, digits: false, symbols: false } };
  const before = state.injected.length;
  await listeners.menuClicked({ menuItemId: "fill-password" }, { id: 1 });
  assert.equal(state.injected.length, before);
  assert.equal(state.badge.at(-1), "!");
});

test("menu senza campo attivo mostra un errore", async () => {
  state.local.settings = {};
  state.fillResult = false;
  await listeners.menuClicked({ menuItemId: "fill-password" }, { id: 1 });
  assert.equal(state.badge.at(-1), "!");
  state.fillResult = true;
});
