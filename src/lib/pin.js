import { randomInt } from "./random.js";
import { GeneratorError } from "./errors.js";

export const MIN_PIN = 4;
export const MAX_PIN = 12;
export const DEFAULT_PIN = { length: 6 };

export function generatePin(opts = {}) {
  const length = Math.trunc({ ...DEFAULT_PIN, ...opts }.length);
  if (!(length >= MIN_PIN && length <= MAX_PIN)) {
    throw new GeneratorError("errPinLength", `PIN tra ${MIN_PIN} e ${MAX_PIN} cifre`, [
      MIN_PIN,
      MAX_PIN,
    ]);
  }
  return Array.from({ length }, () => randomInt(10)).join("");
}

export function pinBits(opts = {}) {
  const length = Math.trunc({ ...DEFAULT_PIN, ...opts }.length);
  return Math.round(length * Math.log2(10));
}
