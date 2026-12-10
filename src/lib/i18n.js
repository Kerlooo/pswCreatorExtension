// Traduzioni tramite chrome.i18n. Se la pagina è aperta fuori dall'estensione
// (sviluppo, screenshot) carica direttamente _locales/<lingua>/messages.json.
let fallback = null;

const hasNativeI18n = () => typeof chrome !== "undefined" && chrome.i18n?.getMessage;

export async function initI18n() {
  if (hasNativeI18n()) return;
  const lang = new URLSearchParams(location.search).get("lang")
    ?? (navigator.language.startsWith("it") ? "it" : "en");
  try {
    // Richiesta sincrona di proposito: solo in sviluppo, così la pagina è già
    // tradotta all'evento load (utile per gli screenshot headless).
    const xhr = new XMLHttpRequest();
    xhr.open("GET", new URL(`../../_locales/${lang}/messages.json`, import.meta.url), false);
    xhr.send();
    fallback = JSON.parse(xhr.responseText);
  } catch {
    fallback = {};
  }
}

export function t(key, ...subs) {
  if (hasNativeI18n()) {
    return chrome.i18n.getMessage(key, subs.map(String)) || key;
  }
  const entry = fallback?.[key];
  if (!entry) return key;
  return entry.message.replace(/\$(\w+)\$/g, (match, name) => {
    const content = entry.placeholders?.[name.toLowerCase()]?.content;
    const index = content ? Number(content.slice(1)) - 1 : -1;
    return index >= 0 ? String(subs[index] ?? "") : match;
  });
}

// Applica le traduzioni agli elementi con data-i18n, data-i18n-title,
// data-i18n-aria-label e data-i18n-placeholder.
export function applyI18n(root = document) {
  for (const el of root.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll("[data-i18n-title]")) el.title = t(el.dataset.i18nTitle);
  for (const el of root.querySelectorAll("[data-i18n-aria-label]")) {
    el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel));
  }
  for (const el of root.querySelectorAll("[data-i18n-placeholder]")) {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  }
  document.documentElement.lang = t("langCode");
}
