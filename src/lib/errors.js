// Errore con un codice stabile, usato dall'interfaccia per mostrare il messaggio tradotto.
export class GeneratorError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "GeneratorError";
    this.code = code;
  }
}
