// Modello delle impostazioni salvate in storage.local.
import { DEFAULT_OPTIONS as PASSWORD_DEFAULTS } from "./password.js";
import { DEFAULT_PASSPHRASE } from "./passphrase.js";
import { DEFAULT_PIN } from "./pin.js";

export const STORAGE_KEY = "settings";
const LEGACY_KEY = "options";

export const DEFAULT_SETTINGS = {
  mode: "password",
  password: { ...PASSWORD_DEFAULTS },
  passphrase: { ...DEFAULT_PASSPHRASE },
  pin: { ...DEFAULT_PIN },
  // Secondi dopo cui svuotare gli appunti (0 = mai).
  clipboardClearSeconds: 60,
  // Cronologia delle ultime password in storage.session (vedi history.js).
  historyEnabled: false,
  // [{ id, name, mode, password, passphrase, pin }]
  profiles: [],
};

const GENERATOR_DEFAULTS = {
  mode: DEFAULT_SETTINGS.mode,
  password: DEFAULT_SETTINGS.password,
  passphrase: DEFAULT_SETTINGS.passphrase,
  pin: DEFAULT_SETTINGS.pin,
};

function normalizeProfiles(list) {
  return list
    .filter((p) => isObject(p) && typeof p.id === "string" && typeof p.name === "string" && p.name)
    .map((p) => ({ id: p.id, name: p.name, ...normalizeSettings(p, GENERATOR_DEFAULTS) }));
}

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// Unisce i dati salvati con i default: le chiavi mancanti prendono il default,
// quelle sconosciute o di tipo sbagliato vengono scartate.
export function normalizeSettings(raw, defaults = DEFAULT_SETTINGS) {
  const out = {};
  const isRoot = defaults === DEFAULT_SETTINGS;
  for (const [key, def] of Object.entries(defaults)) {
    const value = isObject(raw) ? raw[key] : undefined;
    if (isObject(def)) {
      out[key] = normalizeSettings(value, def);
    } else if (Array.isArray(def)) {
      out[key] = Array.isArray(value) ? value : structuredClone(def);
    } else {
      out[key] = typeof value === typeof def ? value : def;
    }
  }
  if (isRoot) out.profiles = normalizeProfiles(out.profiles);
  return out;
}

export async function loadSettings() {
  try {
    const stored = await chrome.storage.local.get([STORAGE_KEY, LEGACY_KEY]);
    if (!stored[STORAGE_KEY] && stored[LEGACY_KEY]) {
      // Migrazione dalla v0.1, che salvava solo le opzioni della password.
      const migrated = normalizeSettings({ password: stored[LEGACY_KEY] });
      await chrome.storage.local.set({ [STORAGE_KEY]: migrated });
      await chrome.storage.local.remove(LEGACY_KEY);
      return migrated;
    }
    return normalizeSettings(stored[STORAGE_KEY]);
  } catch {
    return normalizeSettings(undefined);
  }
}

export async function saveSettings(settings) {
  try {
    await chrome.storage.local.set({ [STORAGE_KEY]: settings });
  } catch {
    // storage non disponibile (es. pagina aperta fuori dall'estensione)
  }
}
