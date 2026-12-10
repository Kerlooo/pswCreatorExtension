import { strengthLevel } from "../lib/password.js";
import { initI18n, applyI18n, t } from "../lib/i18n.js";
import { generate as generateValue } from "../lib/generate.js";
import { loadSettings, saveSettings } from "../lib/settings.js";
import { bindForm, writeForm } from "../ui/bind.js";
import { applyProfile, matchingProfile, upsertProfile } from "../lib/profiles.js";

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

function renderStrength(bits) {
  const level = strengthLevel(bits);
  el.strengthFill.style.width = `${((level + 1) / 5) * 100}%`;
  el.strengthFill.style.background = `var(${STRENGTH_COLORS[level]})`;
  el.strengthLabel.textContent = t("strengthBits", t(`strength${level}`), bits);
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
  generate();

  bindForm(document, settings, onSettingsChange);
  el.modes.addEventListener("click", (event) => {
    const mode = event.target.closest("[data-mode]")?.dataset.mode;
    if (!mode || mode === settings.mode) return;
    settings.mode = mode;
    renderMode();
    onSettingsChange();
  });
  el.regenerate.addEventListener("click", generate);
  $("open-options").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
    window.close();
  });
  el.copy.addEventListener("click", copy);
  el.password.addEventListener("focus", selectValue);
}

init();
