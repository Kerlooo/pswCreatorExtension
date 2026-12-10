import { test } from "node:test";
import assert from "node:assert/strict";
import { sha1Hex, parseRange, pwnedCount } from "../src/lib/hibp.js";

test("sha1Hex", async () => {
  assert.equal(await sha1Hex("password"), "5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8");
});

test("parseRange", () => {
  const body = "0018A45C4D1DEF81644B54AB7F969B88D65:1\r\n1E4C9B93F3F0682250B6CF8331B7EE68FD8:9545824\r\nAAAA:0";
  assert.equal(parseRange(body, "1E4C9B93F3F0682250B6CF8331B7EE68FD8"), 9545824);
  assert.equal(parseRange(body, "FFFF"), 0);
});

test("pwnedCount invia solo il prefisso", async () => {
  let requested;
  const fakeFetch = async (url, init) => {
    requested = { url, init };
    return { ok: true, text: async () => "1E4C9B93F3F0682250B6CF8331B7EE68FD8:42\nABC:0" };
  };
  assert.equal(await pwnedCount("password", fakeFetch), 42);
  assert.equal(requested.url, "https://api.pwnedpasswords.com/range/5BAA6");
  assert.equal(requested.url.split("/range/")[1], "5BAA6");
  assert.equal(requested.init.headers["Add-Padding"], "true");
});

test("pwnedCount: password non trovata", async () => {
  const fakeFetch = async () => ({ ok: true, text: async () => "ABC:3" });
  assert.equal(await pwnedCount("unaPasswordQualsiasi", fakeFetch), 0);
});

test("pwnedCount: errore HTTP", async () => {
  const fakeFetch = async () => ({ ok: false, status: 503 });
  await assert.rejects(pwnedCount("x", fakeFetch), /503/);
});
