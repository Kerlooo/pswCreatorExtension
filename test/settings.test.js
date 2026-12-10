import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeSettings, DEFAULT_SETTINGS } from "../src/lib/settings.js";

test("senza dati restituisce i default", () => {
  assert.deepEqual(normalizeSettings(undefined), DEFAULT_SETTINGS);
});

test("mantiene i valori validi e scarta quelli sbagliati", () => {
  const s = normalizeSettings({
    mode: "password",
    password: { length: 32, symbols: "si", extra: 1 },
    sconosciuto: true,
  });
  assert.equal(s.password.length, 32);
  assert.equal(s.password.symbols, DEFAULT_SETTINGS.password.symbols);
  assert.equal("extra" in s.password, false);
  assert.equal("sconosciuto" in s, false);
});

test("non condivide oggetti con i default", () => {
  const s = normalizeSettings(undefined);
  s.password.length = 99;
  assert.notEqual(DEFAULT_SETTINGS.password.length, 99);
});
