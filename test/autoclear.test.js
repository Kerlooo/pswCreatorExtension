import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldClear } from "../src/lib/autoclear.js";
import { sha256Hex } from "../src/lib/hash.js";

test("sha256Hex", async () => {
  assert.equal(
    await sha256Hex("abc"),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
  );
});

test("svuota solo se gli appunti contengono ancora la password", async () => {
  const hash = await sha256Hex("Segreta1!");
  assert.equal(await shouldClear("Segreta1!", hash), true);
  assert.equal(await shouldClear("altro testo", hash), false);
  assert.equal(await shouldClear("", hash), false);
  assert.equal(await shouldClear("Segreta1!", undefined), false);
});
