// Firefox riconosciuto dall'URL dell'estensione, non dalla presenza del global
// `browser` (che altri browser potrebbero esporre).
export function isFirefox() {
  try {
    return chrome.runtime.getURL("").startsWith("moz-extension:");
  } catch {
    return false;
  }
}
