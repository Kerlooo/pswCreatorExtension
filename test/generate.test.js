import { test } from "node:test";
import assert from "node:assert/strict";
import { generate } from "../src/lib/generate.js";
import { normalizeSettings } from "../src/lib/settings.js";

test("modalità password restituisce valore ed entropia", () => {
  const s = normalizeSettings(undefined);
  const { value, bits } = generate(s);
  assert.equal(value.length, s.password.length);
  assert.ok(bits > 0);
});

test("modalità sconosciuta ricade su password", () => {
  const s = { ...normalizeSettings(undefined), mode: "boh" };
  assert.equal(generate(s).value.length, s.password.length);
});
