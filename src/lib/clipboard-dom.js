// Accesso agli appunti tramite execCommand, usabile in pagine senza focus
// (documento offscreen di Chrome, background page di Firefox).

export function domWrite(text) {
  const onCopy = (event) => {
    event.clipboardData.setData("text/plain", text);
    event.preventDefault();
  };
  document.addEventListener("copy", onCopy);
  try {
    return document.execCommand("copy");
  } finally {
    document.removeEventListener("copy", onCopy);
  }
}

export function domRead() {
  const area = document.createElement("textarea");
  document.body.append(area);
  area.focus();
  try {
    document.execCommand("paste");
    return area.value;
  } finally {
    area.remove();
  }
}
