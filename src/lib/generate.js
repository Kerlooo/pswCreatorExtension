// Punto d'ingresso unico: genera in base alla modalità scelta nelle impostazioni.
import { generatePassword, entropyBits } from "./password.js";
import { generatePassphrase, passphraseBits } from "./passphrase.js";
import { generatePin, pinBits } from "./pin.js";

const MODES = {
  password: {
    generate: (s) => generatePassword(s.password),
    bits: (s) => entropyBits(s.password),
  },
  passphrase: {
    generate: (s) => generatePassphrase(s.passphrase),
    bits: (s) => passphraseBits(s.passphrase),
  },
  pin: {
    generate: (s) => generatePin(s.pin),
    bits: (s) => pinBits(s.pin),
  },
};

export function availableModes() {
  return Object.keys(MODES);
}

export function generate(settings) {
  const mode = MODES[settings.mode] ?? MODES.password;
  return { value: mode.generate(settings), bits: mode.bits(settings) };
}
