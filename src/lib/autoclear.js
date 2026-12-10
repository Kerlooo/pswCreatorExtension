// Svuotamento automatico degli appunti: viene salvato solo l'hash della
// password copiata; allo scadere si svuota solo se gli appunti contengono
// ancora quella password, così non si cancella altro copiato nel frattempo.
import { sha256Hex } from "./hash.js";

export const ALARM_NAME = "clear-clipboard";
const SESSION_KEY = "clipboardHash";

export async function scheduleClear(text, seconds) {
  await chrome.alarms.clear(ALARM_NAME);
  if (!seconds) {
    await chrome.storage.session.remove(SESSION_KEY);
    return;
  }
  await chrome.storage.session.set({ [SESSION_KEY]: await sha256Hex(text) });
  chrome.alarms.create(ALARM_NAME, { delayInMinutes: Math.max(seconds, 30) / 60 });
}

export async function shouldClear(clipboardText, storedHash) {
  if (!storedHash || !clipboardText) return false;
  return (await sha256Hex(clipboardText)) === storedHash;
}

export async function runClear({ read, write }) {
  const { [SESSION_KEY]: storedHash } = await chrome.storage.session.get(SESSION_KEY);
  await chrome.storage.session.remove(SESSION_KEY);
  let current;
  try {
    current = await read();
  } catch {
    return false;
  }
  if (!(await shouldClear(current, storedHash))) return false;
  await write("");
  return true;
}
