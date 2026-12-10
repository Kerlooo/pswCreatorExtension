// Documento nascosto usato da Chrome per leggere e scrivere gli appunti,
// perché il service worker non ha accesso al DOM.
import { domRead, domWrite } from "../lib/clipboard-dom.js";

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.target !== "offscreen") return false;
  if (msg.type === "write") sendResponse(domWrite(msg.text));
  else if (msg.type === "read") sendResponse(domRead());
  return false;
});
