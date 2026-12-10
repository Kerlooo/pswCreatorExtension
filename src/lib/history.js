// Cronologia delle ultime password: disattivata di default, tenuta solo in
// storage.session (memoria, cancellata alla chiusura del browser).
export const HISTORY_KEY = "history";
export const HISTORY_MAX = 10;

// Aggiunge in testa, senza duplicati, tenendo al massimo `max` voci.
export function addEntry(list, entry, max = HISTORY_MAX) {
  return [entry, ...list.filter((e) => e.value !== entry.value)].slice(0, max);
}

export async function loadHistory() {
  try {
    const stored = await chrome.storage.session.get(HISTORY_KEY);
    return Array.isArray(stored[HISTORY_KEY]) ? stored[HISTORY_KEY] : [];
  } catch {
    return [];
  }
}

export async function recordHistory(settings, value, source) {
  if (!settings.historyEnabled || !value) return;
  try {
    const list = await loadHistory();
    const entry = { value, mode: settings.mode, source, time: Date.now() };
    await chrome.storage.session.set({ [HISTORY_KEY]: addEntry(list, entry) });
  } catch {
    // storage.session non disponibile
  }
}

export async function clearHistory() {
  try {
    await chrome.storage.session.remove(HISTORY_KEY);
  } catch {
    // storage.session non disponibile
  }
}
