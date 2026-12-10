import { test } from "node:test";
import assert from "node:assert/strict";
import {
  generatePassphrase,
  passphraseBits,
  resolveLanguage,
  WORDLISTS,
} from "../src/lib/passphrase.js";
import { generatePin, pinBits } from "../src/lib/pin.js";
import { generate } from "../src/lib/generate.js";
import { normalizeSettings } from "../src/lib/settings.js";

test("liste di 2048 parole uniche e minuscole", () => {
  for (const list of Object.values(WORDLISTS)) {
    assert.equal(list.length, 2048);
    assert.equal(new Set(list).size, 2048);
    assert.ok(list.every((w) => /^[a-z]+$/.test(w)));
  }
});

test("numero di parole e separatore", () => {
  const p = generatePassphrase({ words: 5, separator: ".", addNumber: false, language: "it" });
  const words = p.split(".");
  assert.equal(words.length, 5);
  for (const w of words) assert.ok(WORDLISTS.it.includes(w.toLowerCase()), w);
});

test("maiuscole iniziali e numero aggiunto", () => {
  const p = generatePassphrase({ words: 4, separator: "-", language: "en" });
  const words = p.split("-");
  assert.ok(words.every((w) => /^[A-Z][a-z]+\d?$/.test(w)), p);
  assert.equal(words.filter((w) => /\d$/.test(w)).length, 1);
});

test("senza maiuscole", () => {
  const p = generatePassphrase({ capitalize: false, addNumber: false });
  assert.equal(p, p.toLowerCase());
});

test("separatore vuoto", () => {
  const p = generatePassphrase({ words: 3, separator: "", addNumber: false, capitalize: false });
  assert.match(p, /^[a-z]+$/);
});

test("numero di parole fuori range", () => {
  assert.throws(() => generatePassphrase({ words: 2 }), { code: "errWords", params: [3, 12] });
  assert.throws(() => generatePassphrase({ words: 13 }), { code: "errWords" });
});

test("entropia passphrase", () => {
  assert.equal(passphraseBits({ words: 6, addNumber: false }), 66);
  assert.ok(passphraseBits({ words: 6, addNumber: true }) > 66);
});

test("resolveLanguage", () => {
  assert.equal(resolveLanguage("it"), "it");
  assert.equal(resolveLanguage("en"), "en");
  assert.ok(["it", "en"].includes(resolveLanguage("auto")));
});

test("PIN", () => {
  assert.match(generatePin({ length: 8 }), /^\d{8}$/);
  assert.throws(() => generatePin({ length: 3 }), { code: "errPinLength" });
  assert.throws(() => generatePin({ length: 13 }), { code: "errPinLength" });
  assert.equal(pinBits({ length: 6 }), 20);
});

test("generate per ogni modalità", () => {
  const s = normalizeSettings(undefined);
  assert.match(generate({ ...s, mode: "pin" }).value, /^\d{6}$/);
  assert.equal(generate({ ...s, mode: "passphrase" }).value.split("-").length, 6);
});
