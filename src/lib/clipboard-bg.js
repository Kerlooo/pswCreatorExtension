// Appunti dal background: in Firefox la background page ha il DOM,
// in Chrome si passa da un documento offscreen.
import { domRead, domWrite } from "./clipboard-dom.js";

const OFFSCREEN_URL = "src/offscreen/offscreen.html";
let creating = null;

const hasDom = () => typeof document !== "undefined";

async function ensureOffscreen() {
  if (await chrome.offscreen.hasDocument()) return;
  creating ??= chrome.offscreen.createDocument({
    url: OFFSCREEN_URL,
    reasons: ["CLIPBOARD"],
    justification: "Copiare la password e svuotare gli appunti",
  });
  try {
    await creating;
  } finally {
    creating = null;
  }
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
