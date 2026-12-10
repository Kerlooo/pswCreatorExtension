// Appunti dal background: in Firefox la background page ha il DOM,
// in Chrome si passa da un documento offscreen.
import { domRead, domWrite } from "./clipboard-dom.js";

const OFFSCREEN_URL = "src/offscreen/offscreen.html";
let creating = null;

const hasDom = () => typeof document !== "undefined";

// Due chiamate ravvicinate (allarme e scorciatoia) non devono creare due
// documenti: la creazione in corso viene condivisa, e l'errore "documento già
// esistente" è ignorato.
async function ensureOffscreen() {
  if (await chrome.offscreen.hasDocument()) return;
  creating ??= chrome.offscreen
    .createDocument({
      url: OFFSCREEN_URL,
      reasons: ["CLIPBOARD"],
      justification: "Copiare la password e svuotare gli appunti",
    })
    .catch((err) => {
      if (!/single offscreen/i.test(String(err?.message))) throw err;
    })
    .finally(() => {
      creating = null;
    });
  await creating;
}

async function viaOffscreen(message) {
  await ensureOffscreen();
  return chrome.runtime.sendMessage({ target: "offscreen", ...message });
}

export async function writeClipboard(text) {
  if (hasDom()) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return domWrite(text);
    }
  }
  return viaOffscreen({ type: "write", text });
}

export async function readClipboard() {
  if (hasDom()) {
    try {
      return await navigator.clipboard.readText();
    } catch {
      return domRead();
    }
  }
  return viaOffscreen({ type: "read" });
}
