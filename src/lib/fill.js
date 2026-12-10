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

  // Campo "conferma password": riempie il primo campo password vuoto che segue
  // nello stesso form. Mai quelli precedenti (es. "password attuale" nei form di
  // cambio password) né quelli marcati come password attuale.
  const isCurrent = (input) => input.autocomplete === "current-password";
  if (el.type === "password" && el.form && !isCurrent(el)) {
    const fields = [...el.form.querySelectorAll('input[type="password"]')];
    const confirm = fields
      .slice(fields.indexOf(el) + 1)
      .find((f) => !f.value && !f.readOnly && !f.disabled && !isCurrent(f));
    if (confirm) setValue(confirm);
  }
  return true;
}
