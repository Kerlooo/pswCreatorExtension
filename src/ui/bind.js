// Collegamento generico tra controlli del form e oggetto impostazioni.
// data-bind="sezione.chiave" su input/select, data-show per mostrare il valore,
// data-presets per gruppi di pulsanti che impostano un valore numerico.

export function getPath(obj, path) {
  return path.split(".").reduce((o, k) => o?.[k], obj);
}

export function setPath(obj, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  keys.reduce((o, k) => o[k], obj)[last] = value;
}

function readControl(control) {
  if (control.type === "checkbox") return control.checked;
  if (control.type === "range" || control.type === "number" || control.dataset.type === "number") {
    return Number(control.value);
  }
  return control.value;
}

export function writeForm(root, settings) {
  for (const control of root.querySelectorAll("[data-bind]")) {
    const value = getPath(settings, control.dataset.bind);
    if (control.type === "checkbox") control.checked = Boolean(value);
    else control.value = String(value);
  }
  for (const out of root.querySelectorAll("[data-show]")) {
    out.textContent = getPath(settings, out.dataset.show);
  }
  for (const group of root.querySelectorAll("[data-presets]")) {
    const value = getPath(settings, group.dataset.presets);
    for (const b of group.querySelectorAll("button")) {
      b.setAttribute("aria-pressed", String(Number(b.dataset.value) === value));
    }
  }
}

// Chiama onChange(settings) a ogni modifica dell'utente.
export function bindForm(root, settings, onChange) {
  const update = (path, value) => {
    setPath(settings, path, value);
    writeForm(root, settings);
    onChange(settings);
  };
  root.addEventListener("input", (event) => {
    const path = event.target.dataset?.bind;
    if (path) update(path, readControl(event.target));
  });
  root.addEventListener("change", (event) => {
    const path = event.target.dataset?.bind;
    if (path) update(path, readControl(event.target));
  });
  root.addEventListener("click", (event) => {
    const button = event.target.closest("[data-presets] button");
    if (!button) return;
    update(button.closest("[data-presets]").dataset.presets, Number(button.dataset.value));
  });
}
