// Finta API chrome.* per testare le pagine dell'estensione in un normale tab.
// Non definisce chrome.i18n, così le pagine usano le traduzioni da _locales.
export function createChromeMock(initial = {}, initialSession = {}) {
  const data = structuredClone(initial);
  const session = structuredClone(initialSession);
  const listeners = [];
  const area = (store, name) => ({
    async get(keys) {
      const list = keys == null ? Object.keys(store) : [keys].flat();
      return Object.fromEntries(list.filter((k) => k in store).map((k) => [k, structuredClone(store[k])]));
    },
    async set(items) {
      const changes = {};
      for (const [k, v] of Object.entries(items)) {
        changes[k] = { oldValue: store[k], newValue: structuredClone(v) };
        store[k] = structuredClone(v);
      }
      listeners.forEach((fn) => fn(changes, name));
    },
    async remove(keys) {
      for (const k of [keys].flat()) delete store[k];
    },
  });
  return {
    data,
    session,
    sent: [],
    clipboard: "",
    storage: {
      local: area(data, "local"),
      session: area(session, "session"),
      onChanged: { addListener: (fn) => listeners.push(fn) },
    },
    runtime: {
      getManifest: () => ({ version: "test" }),
      getURL: (path) => `chrome-extension://test/${path}`,
      sendMessage(msg) {
        this._mock.sent.push(msg);
        return Promise.resolve();
      },
      openOptionsPage() {},
    },
    commands: {
      getAll: async () => [
        { name: "_execute_action", shortcut: "Alt+Shift+P", description: "" },
        { name: "copy-password", shortcut: "", description: "Copia" },
      ],
    },
    tabs: { create() {} },
    permissions: {
      granted: new Set(),
      async contains({ origins = [] }) {
        return origins.every((o) => this.granted.has(o));
      },
      async request({ origins = [] }) {
        origins.forEach((o) => this.granted.add(o));
        return true;
      },
      async remove({ origins = [] }) {
        origins.forEach((o) => this.granted.delete(o));
        return true;
      },
    },
  };
}

// Carica una pagina dentro un iframe con il mock già installato.
export async function loadWithMock(iframe, url, mock, lang = "it") {
  mock.runtime._mock = mock;
  const html = await (await fetch(url)).text();
  iframe.src = "about:blank";
  await new Promise((r) => (iframe.onload = r));
  const win = iframe.contentWindow;
  win.chrome = mock;
  // L'iframe è about:blank, quindi ?lang= non arriva: si forza navigator.language.
  Object.defineProperty(win.navigator, "language", { get: () => lang });
  // Appunti finti: in headless quelli veri richiedono un gesto dell'utente.
  Object.defineProperty(win.navigator, "clipboard", {
    value: {
      writeText: async (text) => {
        mock.clipboard = text;
      },
    },
  });
  const base = new URL(url, location.href).href;
  win.document.open();
  win.document.write(html.replace("<head>", `<head><base href="${base}">`));
  win.document.close();
  return win;
}

// Attende finché cond() è vera (max ~2 s).
export function until(cond, timeout = 2000) {
  const start = performance.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      if (cond()) resolve();
      else if (performance.now() - start > timeout) reject(new Error("timeout"));
      else setTimeout(tick, 20);
    };
    tick();
  });
}
