// Profili: istantanee con nome della configurazione del generatore.
export const PROFILE_FIELDS = ["mode", "password", "passphrase", "pin"];
export const MAX_NAME = 40;

export function snapshot(settings) {
  return Object.fromEntries(PROFILE_FIELDS.map((k) => [k, structuredClone(settings[k])]));
}

// JSON con chiavi ordinate, per confronti indipendenti dall'ordine.
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export function cleanName(name) {
  return String(name ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_NAME);
}

export function createProfile(settings, name, id = crypto.randomUUID()) {
  return { id, name: cleanName(name), ...snapshot(settings) };
}

// Salva un profilo; se esiste già uno con lo stesso nome lo sovrascrive.
export function upsertProfile(settings, name) {
  const clean = cleanName(name);
  if (!clean) return null;
  const existing = settings.profiles.find((p) => p.name.toLowerCase() === clean.toLowerCase());
  const profile = createProfile(settings, clean, existing?.id);
  settings.profiles = existing
    ? settings.profiles.map((p) => (p.id === existing.id ? profile : p))
    : [...settings.profiles, profile];
  return profile;
}

export function applyProfile(settings, profile) {
  Object.assign(settings, snapshot(profile));
}

export function deleteProfile(settings, id) {
  settings.profiles = settings.profiles.filter((p) => p.id !== id);
}

export function renameProfile(settings, id, name) {
  const clean = cleanName(name);
  if (!clean) return false;
  const profile = settings.profiles.find((p) => p.id === id);
  if (!profile) return false;
  profile.name = clean;
  return true;
}

// Profilo che corrisponde esattamente alla configurazione attuale, se c'è.
export function matchingProfile(settings) {
  const current = canonical(snapshot(settings));
  return settings.profiles.find((p) => canonical(snapshot(p)) === current) ?? null;
}
