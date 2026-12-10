import { loadSettings } from "./lib/settings.js";
import { generate } from "./lib/generate.js";
import { fillField } from "./lib/fill.js";
import { t } from "./lib/i18n.js";

const MENU_FILL = "fill-password";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_FILL,
      title: t("menuFill"),
      contexts: ["editable"],
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_FILL || tab?.id === undefined) return;
  const settings = await loadSettings();
  const { value } = generate(settings);
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id, frameIds: [info.frameId ?? 0] },
      func: fillField,
      args: [value],
    });
  } catch (err) {
    // Pagine protette (store, pagine interne del browser) non accettano script.
    console.warn("inserimento non riuscito:", err);
  }
});
