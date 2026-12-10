// Mostra l'esito a schermo e lo invia al server di test (scripts/dev-server.js).
export function report(page, results) {
  document.getElementById("out").textContent = results.join("\n");
  document.title = results.some((r) => r.startsWith("FAIL")) ? "FAIL" : "PASS";
  fetch("/__report", {
    method: "POST",
    body: JSON.stringify({ page, results }),
  }).catch(() => {});
}
