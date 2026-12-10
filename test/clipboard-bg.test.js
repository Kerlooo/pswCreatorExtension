import { test } from "node:test";
import assert from "node:assert/strict";

let docs = 0;
globalThis.chrome = {
  offscreen: {
    hasDocument: async () => docs > 0,
    createDocument: async () => {
      await new Promise((r) => setTimeout(r, 10));
      if (docs > 0) throw new Error("Only a single offscreen document may be created.");
      docs++;
    },
  },
  runtime: { sendMessage: async (msg) => (msg.type === "read" ? "x" : true) },
};

const { writeClipboard, readClipboard } = await import("../src/lib/clipboard-bg.js");

test("chiamate concorrenti creano un solo documento offscreen", async () => {
  const results = await Promise.all([writeClipboard("a"), readClipboard(), writeClipboard("b")]);
  assert.deepEqual(results, [true, "x", true]);
  assert.equal(docs, 1);
});

test("errore 'documento già esistente' ignorato", async () => {
  const original = globalThis.chrome.offscreen.hasDocument;
  globalThis.chrome.offscreen.hasDocument = async () => false;
  assert.equal(await writeClipboard("c"), true);
  globalThis.chrome.offscreen.hasDocument = original;
});
