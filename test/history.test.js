import { test } from "node:test";
import assert from "node:assert/strict";
import { addEntry } from "../src/lib/history.js";
import { normalizeSettings } from "../src/lib/settings.js";

const e = (value) => ({ value, time: 0 });

test("aggiunge in testa", () => {
  assert.deepEqual(addEntry([e("a")], e("b")).map((x) => x.value), ["b", "a"]);
});

test("niente duplicati", () => {
  assert.deepEqual(addEntry([e("a"), e("b")], e("b")).map((x) => x.value), ["b", "a"]);
});

test("limite massimo", () => {
  let list = [];
  for (let i = 0; i < 15; i++) list = addEntry(list, e(String(i)), 10);
  assert.equal(list.length, 10);
  assert.equal(list[0].value, "14");
});

test("cronologia disattivata di default", () => {
  assert.equal(normalizeSettings(undefined).historyEnabled, false);
});
