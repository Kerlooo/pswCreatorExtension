// Controllo su Have I Been Pwned con k-anonymity: al servizio arrivano solo
// i primi 5 caratteri dell'hash SHA-1, mai la password né l'hash completo.
// https://haveibeenpwned.com/API/v3#PwnedPasswords
import { isFirefox } from "./platform.js";

export const HIBP_ORIGIN = "https://api.pwnedpasswords.com/*";
const RANGE_URL = "https://api.pwnedpasswords.com/range/";

export async function sha1Hex(text) {
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

// Risposta: righe "SUFFISSO:CONTEGGIO". Con Add-Padding ci sono righe fittizie con conteggio 0.
export function parseRange(body, suffix) {
  for (const line of body.split(/\r?\n/)) {
    const [s, count] = line.trim().split(":");
    if (s?.toUpperCase() === suffix) return Number(count) || 0;
  }
  return 0;
}

export async function pwnedCount(password, fetchImpl = fetch) {
  const hash = await sha1Hex(password);
  const prefix = hash.slice(0, 5);
  const response = await fetchImpl(RANGE_URL + prefix, {
    headers: { "Add-Padding": "true" },
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return parseRange(await response.text(), hash.slice(5));
}

// Permessi opzionali: l'host e, su Firefox, il consenso alla trasmissione di dati.
export function hibpPermissions() {
  return isFirefox()
    ? { origins: [HIBP_ORIGIN], data_collection: ["authenticationInfo"] }
    : { origins: [HIBP_ORIGIN] };
}

// Attivo solo se ci sono tutti i permessi: su Firefox l'host può essere
// concesso da solo (about:addons) senza il consenso alla trasmissione dei dati.
export async function hibpEnabled() {
  try {
    return await chrome.permissions.contains(hibpPermissions());
  } catch {
    return false;
  }
}
