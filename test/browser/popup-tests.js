// Test di interazione del popup, eseguiti dentro un iframe da popup.html.
import { until } from "./chrome-mock.js";

export async function runPopupTests(win, mock) {
  const doc = win.document;
  const $ = (id) => doc.getElementById(id);
  const results = [];
  const check = (name, ok) => results.push(`${ok ? "OK  " : "FAIL"} ${name}`);
  const click = (node) => node.dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
  const value = () => $("password").textContent;
  const mode = (m) => click(doc.querySelector(`[data-mode="${m}"]`));
  const setInput = (node, v) => {
    node.value = v;
    node.dispatchEvent(new win.Event("input", { bubbles: true }));
  };

  check("genera una password all'apertura", value().length === 20);

  const before = value();
  click($("regenerate"));
  check("rigenera cambia il valore", value() !== before);

  click(doc.querySelector('[data-presets="password.length"] [data-value="32"]'));
  check("preset 32", value().length === 32);

  setInput($("pw-length"), "8");
  check("slider lunghezza", value().length === 8 && doc.querySelector('[data-show="password.length"]').textContent === "8");

  mode("pin");
  check("modalità PIN", /^\d{6}$/.test(value()));
  check("sezione PIN visibile", !doc.querySelector('[data-section="pin"]').hidden
    && doc.querySelector('[data-section="password"]').hidden);

  mode("passphrase");
  check("modalità passphrase", value().split("-").length === 6);

  mode("password");
  const symbols = doc.querySelector('[data-bind="password.symbols"]');
  symbols.checked = false;
  symbols.dispatchEvent(new win.Event("change", { bubbles: true }));
  check("campo simboli nascosto senza simboli", doc.querySelector(".symbols-input").hidden);
  symbols.checked = true;
  symbols.dispatchEvent(new win.Event("change", { bubbles: true }));
  setInput(doc.querySelector(".symbols-input"), "#");
  setInput($("pw-length"), "60");
  check("simboli personalizzati", /^[A-Za-z0-9#]+$/.test(value()) && value().includes("#"));

  // Profili
  check("profilo personalizzato all'inizio", $("profile-select").value === "");
  click($("profile-save"));
  check("form profilo aperto", !$("profile-form").hidden);
  $("profile-name").value = "Banca";
  $("profile-form").requestSubmit();
  check("profilo salvato e selezionato",
    $("profile-select").options.length === 2 && $("profile-select").selectedOptions[0].textContent === "Banca");
  check("form profilo chiuso", $("profile-form").hidden);

  mode("pin");
  check("cambiando opzioni torna a personalizzato", $("profile-select").value === "");

  $("profile-select").value = $("profile-select").options[1].value;
  $("profile-select").dispatchEvent(new win.Event("change", { bubbles: true }));
  check("applica il profilo", value().length === 60 && !doc.querySelector('[data-section="password"]').hidden);

  setInput($("pw-length"), "200");
  check("nessun errore con valori dello slider", $("error").hidden);

  // Verifica
  click(doc.querySelector('[data-view="check"]'));
  check("apre la vista verifica", !doc.querySelector('[data-panel="check"]').hidden
    && doc.querySelector('[data-panel="generate"]').hidden);
  setInput($("check-input"), "Juventus2024!");
  check("password debole riconosciuta", $("check-label").textContent.startsWith("Debole"));
  check("mostra gli avvisi", $("check-warnings").children.length >= 2);
  setInput($("check-input"), "vT9#qL2!mZ7xR4@w");
  check("password forte riconosciuta", /^(Forte|Fortissima)/.test($("check-label").textContent)
    && $("check-warnings").children.length === 0);
  check("senza permesso propone di attivare il controllo data breach",
    !$("breach-setup").hidden && $("breach-check").hidden);
  click($("check-toggle"));
  check("mostra la password", $("check-input").type === "text");
  click(doc.querySelector('[data-panel="check"] [data-view="generate"]'));
  check("torna al generatore", !doc.querySelector('[data-panel="generate"]').hidden);

  // Copia e cronologia
  click($("copy"));
  await until(() => mock.clipboard !== "");
  check("copia negli appunti", mock.clipboard === value());
  await until(() => mock.sent.length > 0).catch(() => {});
  check("avvisa il background per lo svuotamento", mock.sent.some((m) => m.type === "copied"));
  await until(() => mock.session.history?.length === 1);
  check("registra nella cronologia", mock.session.history[0].value === value());

  check("icona cronologia visibile se attiva", !$("open-history").hidden);
  click($("open-history"));
  await until(() => $("history-list").children.length === 1);
  const item = $("history-list").children[0];
  check("voce mascherata", !item.textContent.includes(mock.session.history[0].value.slice(0, 8)));
  click($("history-reveal"));
  await until(() => $("history-list").children[0]?.textContent.includes(mock.session.history[0].value));
  check("mostra le password", true);
  click($("history-clear"));
  await until(() => $("history-list").children.length === 0);
  check("cancella la cronologia", !mock.session.history && !$("history-empty").hidden);

  return results;
}
