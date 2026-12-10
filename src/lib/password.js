import { randomInt, pick, shuffle } from "./random.js";
import { GeneratorError } from "./errors.js";

export const CHARSETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?/~",
};

export const AMBIGUOUS = "Il1O0o|`'\"";

export const DEFAULT_OPTIONS = {
  length: 20,
  lower: true,
  upper: true,
  digits: true,
  symbols: true,
  excludeAmbiguous: false,
  // Se non vuoto sostituisce CHARSETS.symbols (alcuni siti accettano solo certi simboli).
  customSymbols: "",
};

export const MIN_LENGTH = 4;
export const MAX_LENGTH = 128;

// Tiene solo la punteggiatura ASCII stampabile (quella accettata dai siti),
// senza duplicati: niente emoji, accenti o caratteri combinanti.
export function cleanSymbols(text) {
  return [...new Set([...String(text ?? "")].filter((c) => /^[!-/:-@[-`{-~]$/.test(c)))].join("");
}

export function activeSets(options) {
  const strip = (s) =>
    options.excludeAmbiguous ? [...s].filter((c) => !AMBIGUOUS.includes(c)).join("") : s;
  const charsets = { ...CHARSETS };
  const custom = cleanSymbols(options.customSymbols);
  if (custom) charsets.symbols = custom;
  return Object.keys(charsets)
    .filter((key) => options[key])
    .map((key) => strip(charsets[key]))
    .filter((s) => s.length > 0);
}

export function generatePassword(opts = {}) {
  const options = { ...DEFAULT_OPTIONS, ...opts };
  const length = Math.trunc(options.length);
  if (!(length >= MIN_LENGTH && length <= MAX_LENGTH)) {
    throw new GeneratorError("errLength", `lunghezza deve essere tra ${MIN_LENGTH} e ${MAX_LENGTH}`, [
      MIN_LENGTH,
      MAX_LENGTH,
    ]);
  }
  const sets = activeSets(options);
  if (sets.length === 0) {
    throw new GeneratorError("errNoCharset", "seleziona almeno un set di caratteri");
  }
  const pool = sets.join("");

  // Almeno un carattere per ogni set selezionato, il resto dal pool completo.
  const chars = sets.map((s) => pick(s));
  while (chars.length < length) {
    chars.push(pool[randomInt(pool.length)]);
  }

  // Mescola per non lasciare i caratteri garantiti in testa.
  return shuffle(chars).join("");
}

function log2Big(n) {
  const bin = n.toString(2);
  const head = bin.slice(0, 53);
  return Math.log2(parseInt(head, 2)) + (bin.length - head.length);
}

// Entropia esatta: log2 del numero di password possibili con almeno un
// carattere per ogni set (inclusione-esclusione sui set, che sono disgiunti).
export function entropyBits(opts) {
  const options = { ...DEFAULT_OPTIONS, ...opts };
  const sizes = activeSets(options).map((s) => s.length);
  const length = Math.trunc(options.length);
  if (sizes.length === 0 || !(length >= MIN_LENGTH && length <= MAX_LENGTH)) return 0;
  const pool = sizes.reduce((a, b) => a + b, 0);
  let count = 0n;
  for (let mask = 0; mask < 1 << sizes.length; mask++) {
    let excluded = 0;
    let parity = 0;
    sizes.forEach((size, i) => {
      if (mask & (1 << i)) {
        excluded += size;
        parity ^= 1;
      }
    });
    const term = BigInt(pool - excluded) ** BigInt(length);
    count += parity ? -term : term;
  }
  return count > 0n ? Math.round(log2Big(count)) : 0;
}

// Livello 0-4 in base ai bit di entropia.
export function strengthLevel(bits) {
  if (bits < 40) return 0;
  if (bits < 60) return 1;
  if (bits < 80) return 2;
  if (bits < 110) return 3;
  return 4;
}
