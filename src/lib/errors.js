// Errore con un codice stabile, usato dall'interfaccia per mostrare il messaggio tradotto.
export class GeneratorError extends Error {
  constructor(code, message, params = []) {
    super(message);
    this.name = "GeneratorError";
    this.code = code;
    // Valori da inserire nel messaggio tradotto (es. minimo e massimo).
    this.params = params;
  }
}
