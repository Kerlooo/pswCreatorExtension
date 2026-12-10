import { initI18n, applyI18n, t } from "../lib/i18n.js";
import { loadSettings, saveSettings, normalizeSettings, STORAGE_KEY } from "../lib/settings.js";
import { bindForm, writeForm } from "../ui/bind.js";

const $ = (id) => document.getElementById(id);
const isFirefox = typeof browser !== "undefined";

let settings;

async function renderShortcuts() {
  let commands = [];
  try {
    commands = await chrome.commands.getAll();
  } catch {
    // fuori dall'estensione
  }
  const items = commands.map((command) => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = command.name === "_execute_action" ? t("cmdOpen") : command.description;
    const key = document.createElement(command.shortcut ? "kbd" : "span");
    key.textContent = command.shortcut || t("shortcutNotSet");
    if (!command.shortcut) key.className = "muted";
    li.append(name, key);
    return li;
  });
  $("shortcut-list").replaceChildren(...items);
}

function setupShortcutButton() {
  const button = $("edit-shortcuts");
  const canOpen = !isFirefox || typeof chrome.commands?.openShortcutSettings === "function";
  button.hidden = !canOpen;
  $("shortcuts-hint").hidden = canOpen;
  button.addEventListener("click", () => {
    if (isFirefox) chrome.commands.openShortcutSettings();
    else chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
  });
}

// Tiene la pagina allineata se le impostazioni cambiano dal popup.
function watchStorage() {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[STORAGE_KEY]) return;
    Object.assign(settings, normalizeSettings(changes[STORAGE_KEY].newValue));
    writeForm(document, settings);
  });
}

async function init() {
  await initI18n();
  applyI18n();
  settings = await loadSettings();
  writeForm(document, settings);
  bindForm(document, settings, saveSettings);

  try {
    $("version").textContent = chrome.runtime.getManifest().version;
    watchStorage();
    setupShortcutButton();
  } catch {
    // fuori dall'estensione
  }
  renderShortcuts();
}

init();
