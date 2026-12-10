// Funzione iniettata nella pagina con scripting.executeScript: deve essere
// autosufficiente (nessun riferimento a variabili esterne).
export function fillField(value) {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  if (!el) return false;

  // Usa il setter nativo così anche i framework (React, Vue) vedono la modifica.
  const setValue = (input) => {
    const proto = input instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };

  if (el.isContentEditable) {
    return document.execCommand("insertText", false, value);
  }
  if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return false;
  if (el.readOnly || el.disabled) return false;

  setValue(el);

  // Campo "conferma password": riempie anche gli altri campi password vuoti dello stesso form.
  if (el.type === "password" && el.form) {
    for (const other of el.form.querySelectorAll('input[type="password"]')) {
      if (other !== el && !other.value && !other.readOnly && !other.disabled) setValue(other);
    }
  }
  return true;
}
