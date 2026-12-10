import { strengthLevel } from "../lib/password.js";
import { initI18n, applyI18n, t } from "../lib/i18n.js";
import { generate as generateValue } from "../lib/generate.js";
import { loadSettings, saveSettings } from "../lib/settings.js";
import { bindForm, writeForm } from "../ui/bind.js";
import { applyProfile, matchingProfile, upsertProfile } from "../lib/profiles.js";
import { analyzePassword } from "../lib/strength.js";
import { hibpEnabled, pwnedCount } from "../lib/hibp.js";
import { clearHistory, loadHistory, recordHistory } from "../lib/history.js";

const STRENGTH_COLORS = ["--s0", "--s1", "--s2", "--s3", "--s4"];

const $ = (id) => document.getElementById(id);
const el = {
  modes: $("modes"),
  password: $("password"),
  regenerate: $("regenerate"),
  copy: $("copy"),
  strengthFill: $("strength-fill"),
  strengthLabel: $("strength-label"),
  error: $("error"),
};

let settings;
let current = "";

// Divide il testo in gruppi di caratteri dello stesso tipo, colorati via CSS.
function renderValue(text) {
  const kind = (c) => (/\d/.test(c) ? "ch-digit" : /\p{L}/u.test(c) ? "" : "ch-symbol");
  const nodes = [];
  let group = "";
  let groupKind = null;
  const flush = () => {
    if (!group) return;
    if (groupKind) {
      const span = document.createElement("span");
      span.className = groupKind;
      span.textContent = group;
      nodes.push(span);
    } else {
      nodes.push(document.createTextNode(group));
    }
  };
  for (const c of text) {
    const k = kind(c);
    if (k !== groupKind) {
      flush();
      group = "";
      groupKind = k;
    }
    group += c;
  }
  flush();
  el.password.replaceChildren(...nodes);
}

function selectValue() {
  const range = document.createRange();
  range.selectNodeContents(el.password);
  const selection = getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

function renderMode() {
  for (const tab of el.modes.querySelectorAll("[data-mode]")) {
    tab.setAttribute("aria-selected", String(tab.dataset.mode === settings.mode));
  }
  for (const section of document.querySelectorAll("[data-section]")) {
    section.hidden = section.dataset.section !== settings.mode;
  }
}

function renderBar(fill, label, bits, level = strengthLevel(bits)) {
  fill.style.width = `${((level + 1) / 5) * 100}%`;
  fill.style.background = `var(${STRENGTH_COLORS[level]})`;
  label.textContent = t("strengthBits", t(`strength${level}`), bits);
}

function renderStrength(bits) {
  renderBar(el.strengthFill, el.strengthLabel, bits);
}

function showView(name) {
  for (const panel of document.querySelectorAll("[data-panel]")) {
    panel.hidden = panel.dataset.panel !== name;
  }
  if (name === "check") $("check-input").focus();
  if (name === "history") renderHistory();
}

let historyRevealed = false;

async function renderHistory() {
  const entries = await loadHistory();
  const time = new Intl.DateTimeFormat(t("langCode"), { hour: "2-digit", minute: "2-digit" });
  $("history-list").replaceChildren(...entries.map((entry) => {
    const li = document.createElement("li");
    const value = document.createElement("span");
    value.className = "value";
    value.textContent = historyRevealed ? entry.value : "\u2022".repeat(Math.min(entry.value.length, 16));
    value.title = historyRevealed ? entry.value : "";
    const when = document.createElement("span");
    when.className = "time";
    when.textContent = time.format(entry.time);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = t("copy");
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(entry.value);
        button.textContent = t("copied");
        notifyCopied(entry.value);
      } catch {
        button.textContent = "!";
      }
    });
    li.append(value, when, button);
    return li;
  }));
  $("history-empty").hidden = entries.length > 0;
  $("history-clear").hidden = entries.length === 0;
}

function setupHistory() {
  $("open-history").hidden = !settings.historyEnabled;
  $("history-reveal").addEventListener("click", () => {
    historyRevealed = !historyRevealed;
    $("history-reveal").setAttribute("aria-pressed", String(historyRevealed));
    renderHistory();
  });
  $("history-clear").addEventListener("click", async () => {
    await clearHistory();
    renderHistory();
  });
}

function setBreachResult(text = "", kind = "") {
  const result = $("breach-result");
  result.textContent = text;
  result.className = `note ${kind}`;
}

async function runBreachCheck() {
  const value = $("check-input").value;
  if (!value) return;
  const button = $("breach-check");
  button.disabled = true;
  setBreachResult(t("breachChecking"), "muted");
  try {
    const count = await pwnedCount(value);
    // L'utente potrebbe aver cambiato il testo nel frattempo.
    if ($("check-input").value !== value) return;
    if (count > 0) setBreachResult(t("breachFound", count.toLocaleString()), "result-bad");
    else setBreachResult(t("breachNotFound"), "result-good");
  } catch {
    setBreachResult(t("breachError"), "error");
  } finally {
    button.disabled = !$("check-input").value;
  }
}

async function setupBreach() {
  const enabled = await hibpEnabled();
  $("breach-check").hidden = !enabled;
  $("breach-setup").hidden = enabled;
  $("breach-check").addEventListener("click", runBreachCheck);
  $("breach-setup").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
    window.close();
  });
}

function renderCheck() {
  const value = $("check-input").value;
  setBreachResult();
  $("breach-check").disabled = !value;
  const fill = $("check-fill");
  const label = $("check-label");
  const warnings = $("check-warnings");
  if (!value) {
    fill.style.width = "0";
    label.textContent = "";
    warnings.replaceChildren();
    return;
  }
  const result = analyzePassword(value);
  renderBar(fill, label, result.bits, result.level);
  warnings.replaceChildren(...result.warnings.map((code) => {
    const li = document.createElement("li");
    li.textContent = t(code);
    return li;
  }));
}

function setupCheck() {
  const input = $("check-input");
  const toggle = $("check-toggle");
  input.addEventListener("input", renderCheck);
  toggle.addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    toggle.setAttribute("aria-pressed", String(show));
  });
}

function generate() {
  let bits = 0;
  try {
    const result = generateValue(settings);
    current = result.value;
    bits = result.bits;
    el.error.hidden = true;
    el.copy.disabled = false;
  } catch (err) {
    current = "";
    el.error.textContent = err.code ? t(err.code, ...(err.params ?? [])) : err.message;
    el.error.hidden = false;
    el.copy.disabled = true;
  }
  renderValue(current);
  el.copy.textContent = t("copy");
  renderStrength(bits);
}

// Avvisa il background, che programma lo svuotamento degli appunti.
function notifyCopied(text) {
  try {
    chrome.runtime.sendMessage({ type: "copied", text }).catch(() => {});
  } catch {
    // pagina aperta fuori dall'estensione
  }
}

async function copy() {
  if (!current) return;
  try {
    await navigator.clipboard.writeText(current);
    el.copy.textContent = t("copied");
    notifyCopied(current);
    recordHistory(settings, current, "copy");
  } catch {
    selectValue();
    el.copy.textContent = t("copyFailed");
  }
}

function renderDependent() {
  document.querySelector(".symbols-input").hidden = !settings.password.symbols;
}

function renderProfiles() {
  const select = $("profile-select");
  const options = settings.profiles.map((profile) => {
    const option = document.createElement("option");
    option.value = profile.id;
    option.textContent = profile.name;
    return option;
  });
  select.replaceChildren(select.options[0], ...options);
  select.value = matchingProfile(settings)?.id ?? "";
}

function setupProfiles() {
  const select = $("profile-select");
  const form = $("profile-form");
  const name = $("profile-name");
  const toggleForm = (show) => {
    form.hidden = !show;
    if (show) {
      name.value = matchingProfile(settings)?.name ?? "";
      name.focus();
    }
  };

  select.addEventListener("change", () => {
    const profile = settings.profiles.find((p) => p.id === select.value);
    if (!profile) return;
    applyProfile(settings, profile);
    writeForm(document, settings);
    renderMode();
    onSettingsChange();
  });
  $("profile-save").addEventListener("click", () => toggleForm(form.hidden));
  $("profile-cancel").addEventListener("click", () => toggleForm(false));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!upsertProfile(settings, name.value)) return;
    toggleForm(false);
    onSettingsChange();
  });
}

function onSettingsChange() {
  renderDependent();
  renderProfiles();
  saveSettings(settings);
  generate();
}

async function init() {
  await initI18n();
  applyI18n();
  settings = await loadSettings();
  const mode = new URLSearchParams(location.search).get("mode");
  if (mode) settings.mode = mode;

  writeForm(document, settings);
  renderMode();
  renderDependent();
  renderProfiles();
  setupProfiles();
  setupCheck();
  setupBreach();
  setupHistory();
  generate();
  const view = new URLSearchParams(location.search).get("view");
  if (view) showView(view);

  bindForm(document, settings, onSettingsChange);
  el.modes.addEventListener("click", (event) => {
    const mode = event.target.closest("[data-mode]")?.dataset.mode;
    if (!mode || mode === settings.mode) return;
    settings.mode = mode;
    renderMode();
    onSettingsChange();
  });
  el.regenerate.addEventListener("click", generate);
  document.addEventListener("click", (event) => {
    const view = event.target.closest("[data-view]")?.dataset.view;
    if (view) showView(view);
  });
  $("open-options").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
    window.close();
  });
  el.copy.addEventListener("click", copy);
  el.password.addEventListener("focus", selectValue);
}

init();
