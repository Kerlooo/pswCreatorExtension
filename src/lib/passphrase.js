// Passphrase in stile diceware: parole casuali da una lista di 2048 (11 bit ciascuna).
import { pick, randomInt } from "./random.js";
import { GeneratorError } from "./errors.js";
import it from "../wordlists/it.js";
import en from "../wordlists/en.js";

export const WORDLISTS = { it, en };
export const MIN_WORDS = 3;
export const MAX_WORDS = 12;
export const SEPARATORS = ["-", " ", ".", "_", ""];

export const DEFAULT_PASSPHRASE = {
  words: 6,
  separator: "-",
  capitalize: true,
  addNumber: true,
  language: "auto",
};

// "auto" segue la lingua del browser: italiano se è italiano, altrimenti inglese.
export function resolveLanguage(language) {
  if (language in WORDLISTS) return language;
  const ui = globalThis.chrome?.i18n?.getUILanguage?.() ?? globalThis.navigator?.language ?? "en";
  return ui.toLowerCase().startsWith("it") ? "it" : "en";
}

function validate(options) {
  const words = Math.trunc(options.words);
  if (!(words >= MIN_WORDS && words <= MAX_WORDS)) {
    throw new GeneratorError("errWords", `parole tra ${MIN_WORDS} e ${MAX_WORDS}`, [
      MIN_WORDS,
      MAX_WORDS,
    ]);
  }
  return words;
}

export function generatePassphrase(opts = {}) {
  const options = { ...DEFAULT_PASSPHRASE, ...opts };
  const count = validate(options);
  const list = WORDLISTS[resolveLanguage(options.language)];
  const words = Array.from({ length: count }, () => {
    const word = pick(list);
    return options.capitalize ? word[0].toUpperCase() + word.slice(1) : word;
  });
  if (options.addNumber) {
    const i = randomInt(count);
    words[i] += String(randomInt(10));
  }
  return words.join(options.separator);
}

export function passphraseBits(opts = {}) {
  const options = { ...DEFAULT_PASSPHRASE, ...opts };
  const count = Math.trunc(options.words);
  if (!(count >= MIN_WORDS && count <= MAX_WORDS)) return 0;
  // Si assume che l'attaccante conosca lista e formato: contano solo le scelte casuali.
  let bits = count * Math.log2(2048);
  if (options.addNumber) bits += Math.log2(10) + Math.log2(count);
  return Math.round(bits);
}
