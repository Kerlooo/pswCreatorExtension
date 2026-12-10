import { initI18n, applyI18n, t } from "../lib/i18n.js";
import { loadSettings, saveSettings, normalizeSettings, STORAGE_KEY } from "../lib/settings.js";
import { bindForm, writeForm } from "../ui/bind.js";
import { deleteProfile, renameProfile } from "../lib/profiles.js";
import { hibpEnabled, hibpPermissions } from "../lib/hibp.js";
import { clearHistory } from "../lib/history.js";
import { isFirefox } from "../lib/platform.js";

const $ = (id) => document.getElementById(id);

let settings;

function profileSummary(profile) {
  if (profile.mode === "passphrase") return t("summaryPassphrase", profile.passphrase.words);
  if (profile.mode === "pin") return t("summaryPin", profile.pin.length);
  return t("summaryPassword", profile.password.length);
}

function renderProfiles() {
  const items = settings.profiles.map((profile) => {
    const li = document.createElement("li");
    const name = document.createElement("input");
    name.type = "text";
    name.value = profile.name;
    name.maxLength = 40;
    name.setAttribute("aria-label", t("profileRename"));
    name.addEventListener("change", () => {
      if (renameProfile(settings, profile.id, name.value)) saveSettings(settings);
      else name.value = profile.name;
    });
    const summary = document.createElement("span");
    summary.className = "summary muted";
    summary.textContent = profileSummary(profile);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "danger";
    remove.textContent = t("delete");
    remove.addEventListener("click", () => {
      deleteProfile(settings, profile.id);
      saveSettings(settings);
      renderProfiles();
    });
    li.append(name, summary, remove);
    return li;
  });
  $("profile-list").replaceChildren(...items);
  $("profiles-empty").hidden = items.length > 0;
}

async function renderBreach() {
  const enabled = await hibpEnabled();
  $("breach-status").textContent = t(enabled ? "breachOn" : "breachOff");
  $("breach-toggle").textContent = t(enabled ? "disable" : "enable");
  $("breach-toggle").dataset.enabled = String(enabled);
}

function setupBreach() {
  $("breach-toggle").addEventListener("click", async () => {
    const enabled = $("breach-toggle").dataset.enabled === "true";
    try {
      // La richiesta deve partire direttamente dal click dell'utente.
      if (enabled) await chrome.permissions.remove(hibpPermissions());
      else await chrome.permissions.request(hibpPermissions());
    } catch (err) {
      console.warn("permesso non modificato:", err);
    }
    renderBreach();
  });
}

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
  const firefox = isFirefox();
  const canOpen = !firefox || typeof chrome.commands?.openShortcutSettings === "function";
  button.hidden = !canOpen;
  $("shortcuts-hint").hidden = canOpen;
  button.addEventListener("click", () => {
    if (firefox) chrome.commands.openShortcutSettings();
    else chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
  });
}

// Tiene la pagina allineata se le impostazioni cambiano dal popup.
function watchStorage() {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[STORAGE_KEY]) return;
    Object.assign(settings, normalizeSettings(changes[STORAGE_KEY].newValue));
    writeForm(document, settings);
    // Non ridisegna mentre si sta rinominando, per non perdere il focus.
    if (!$("profile-list").contains(document.activeElement)) renderProfiles();
  });
}

async function init() {
  await initI18n();
  applyI18n();
  settings = await loadSettings();
  writeForm(document, settings);
  bindForm(document, settings, (s) => {
    // Disattivando la cronologia si cancella subito quella esistente.
    if (!s.historyEnabled) clearHistory();
    saveSettings(s);
  });
  renderProfiles();

  try {
    $("version").textContent = chrome.runtime.getManifest().version;
    watchStorage();
    setupShortcutButton();
  } catch {
    // fuori dall'estensione
  }
  renderShortcuts();
  setupBreach();
  renderBreach();
}

init();
