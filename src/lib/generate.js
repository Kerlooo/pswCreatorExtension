// Punto d'ingresso unico: genera in base alla modalità scelta nelle impostazioni.
import { generatePassword, entropyBits } from "./password.js";

const MODES = {
  password: {
    generate: (s) => generatePassword(s.password),
    bits: (s) => entropyBits(s.password),
  },
};

export function availableModes() {
  return Object.keys(MODES);
}

export function generate(settings) {
  const mode = MODES[settings.mode] ?? MODES.password;
  return { value: mode.generate(settings), bits: mode.bits(settings) };
}
