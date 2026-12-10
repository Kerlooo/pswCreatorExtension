import { loadSettings } from "./lib/settings.js";
import { generate } from "./lib/generate.js";
import { fillField } from "./lib/fill.js";
import { t } from "./lib/i18n.js";
import { readClipboard, writeClipboard } from "./lib/clipboard-bg.js";
import { ALARM_NAME, runClear, scheduleClear } from "./lib/autoclear.js";
import { recordHistory } from "./lib/history.js";

const MENU_FILL = "fill-password";

function createMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_FILL,
      title: t("menuFill"),
      contexts: ["editable"],
    });
  });
}

// Anche all'avvio del browser, per sicurezza su Firefox dove la persistenza
// dei menu delle event page non è garantita.
chrome.runtime.onInstalled.addListener(createMenus);
chrome.runtime.onStartup?.addListener(createMenus);

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_FILL || tab?.id === undefined) return;
  const settings = await loadSettings();
  try {
    const { value } = generate(settings);
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id, frameIds: [info.frameId ?? 0] },
      func: fillField,
      args: [value],
    });
    if (!injection?.result) throw new Error("nessun campo modificabile attivo");
    await recordHistory(settings, value, "fill");
  } catch (err) {
    // Impostazioni non valide, pagine protette (store, pagine interne) o iframe di altri siti.
    console.warn("inserimento non riuscito:", err);
    flashBadge("!", "#d64545");
  }
});

// Il popup avvisa quando ha copiato una password, per programmare lo svuotamento.
chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === "copied" && typeof msg.text === "string") {
    loadSettings().then((s) => scheduleClear(msg.text, s.clipboardClearSeconds));
  }
  return false;
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== ALARM_NAME) return undefined;
  return runClear({ read: readClipboard, write: writeClipboard });
});

function flashBadge(text, color) {
  chrome.action.setBadgeBackgroundColor({ color });
  chrome.action.setBadgeText({ text });
  setTimeout(() => chrome.action.setBadgeText({ text: "" }), 2000);
}

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "copy-password") return;
  const settings = await loadSettings();
  try {
    const { value } = generate(settings);
    if (!(await writeClipboard(value))) throw new Error("scrittura non riuscita");
    await scheduleClear(value, settings.clipboardClearSeconds);
    await recordHistory(settings, value, "shortcut");
    flashBadge("OK", "#2e8b57");
  } catch (err) {
    console.warn("copia da scorciatoia non riuscita:", err);
    flashBadge("!", "#d64545");
  }
});
