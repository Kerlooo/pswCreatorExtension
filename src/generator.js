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
};

export const MIN_LENGTH = 4;
export const MAX_LENGTH = 128;

// Intero uniforme in [0, max) senza bias da modulo.
export function randomInt(max) {
  if (!Number.isInteger(max) || max <= 0 || max > 2 ** 32) {
    throw new RangeError("max fuori range");
  }
  const limit = 2 ** 32 - (2 ** 32 % max);
  const buf = new Uint32Array(1);
  let value;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

export function activeSets(options) {
  const strip = (s) =>
    options.excludeAmbiguous ? [...s].filter((c) => !AMBIGUOUS.includes(c)).join("") : s;
  return Object.keys(CHARSETS)
    .filter((key) => options[key])
    .map((key) => strip(CHARSETS[key]))
    .filter((s) => s.length > 0);
}

export function generatePassword(opts = {}) {
  const options = { ...DEFAULT_OPTIONS, ...opts };
  const length = Math.trunc(options.length);
  if (!(length >= MIN_LENGTH && length <= MAX_LENGTH)) {
    throw new RangeError(`lunghezza deve essere tra ${MIN_LENGTH} e ${MAX_LENGTH}`);
  }
  const sets = activeSets(options);
  if (sets.length === 0) {
    throw new Error("seleziona almeno un set di caratteri");
  }
  const pool = sets.join("");

  // Almeno un carattere per ogni set selezionato, il resto dal pool completo.
  const chars = sets.map((s) => s[randomInt(s.length)]);
  while (chars.length < length) {
    chars.push(pool[randomInt(pool.length)]);
  }

  // Fisher-Yates per non lasciare i caratteri garantiti in testa.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export function entropyBits(options) {
  const poolSize = activeSets({ ...DEFAULT_OPTIONS, ...options }).join("").length;
  if (poolSize === 0) return 0;
  return Math.round(options.length * Math.log2(poolSize));
}

export function strengthLabel(bits) {
  if (bits < 40) return { level: 0, label: "Debole" };
  if (bits < 60) return { level: 1, label: "Discreta" };
  if (bits < 80) return { level: 2, label: "Buona" };
  if (bits < 110) return { level: 3, label: "Forte" };
  return { level: 4, label: "Fortissima" };
}
