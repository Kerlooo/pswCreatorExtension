import { strengthLevel, MIN_LENGTH, MAX_LENGTH } from "../lib/password.js";
import { initI18n, applyI18n, t } from "../lib/i18n.js";
import { generate as generateValue } from "../lib/generate.js";
import { loadSettings, saveSettings } from "../lib/settings.js";

const STRENGTH_COLORS = ["--s0", "--s1", "--s2", "--s3", "--s4"];
const CHECKBOXES = ["upper", "lower", "digits", "symbols", "excludeAmbiguous"];

const $ = (id) => document.getElementById(id);
const el = {
  password: $("password"),
  regenerate: $("regenerate"),
  copy: $("copy"),
  length: $("length"),
  lengthValue: $("length-value"),
  strengthFill: $("strength-fill"),
  strengthLabel: $("strength-label"),
  error: $("error"),
};

let settings;
let options;

function readForm() {
  options.length = Number(el.length.value);
  for (const id of CHECKBOXES) options[id] = $(id).checked;
}

function writeForm() {
  el.length.value = options.length;
  el.lengthValue.textContent = options.length;
  for (const id of CHECKBOXES) $(id).checked = options[id];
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
    el.password.value = result.value;
    bits = result.bits;
    el.error.hidden = true;
    el.copy.disabled = false;
  } catch (err) {
    el.password.value = "";
    el.error.textContent = err.code ? t(err.code, MIN_LENGTH, MAX_LENGTH) : err.message;
    el.error.hidden = false;
    el.copy.disabled = true;
  }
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
  if (!el.password.value) return;
  try {
    await navigator.clipboard.writeText(el.password.value);
    el.copy.textContent = t("copied");
    notifyCopied(el.password.value);
  } catch {
    el.password.select();
    el.copy.textContent = t("copyFailed");
  }
}

function onChange() {
  readForm();
  el.lengthValue.textContent = options.length;
  saveSettings(settings);
  generate();
}

async function init() {
  await initI18n();
  applyI18n();
  settings = await loadSettings();
  options = settings.password;
  writeForm();
  generate();

  el.length.addEventListener("input", onChange);
  for (const id of CHECKBOXES) $(id).addEventListener("change", onChange);
  el.regenerate.addEventListener("click", generate);
  el.copy.addEventListener("click", copy);
  el.password.addEventListener("focus", () => el.password.select());
}

init();
