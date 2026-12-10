import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeSettings } from "../src/lib/settings.js";
import {
  upsertProfile,
  applyProfile,
  deleteProfile,
  renameProfile,
  matchingProfile,
  cleanName,
} from "../src/lib/profiles.js";

const fresh = () => normalizeSettings(undefined);

test("salva e riconosce il profilo attivo", () => {
  const s = fresh();
  s.password.length = 16;
  s.password.symbols = false;
  const p = upsertProfile(s, "  Banca  ");
  assert.equal(p.name, "Banca");
  assert.equal(matchingProfile(s)?.id, p.id);
  s.password.length = 17;
  assert.equal(matchingProfile(s), null);
});

test("il profilo è una copia indipendente", () => {
  const s = fresh();
  const p = upsertProfile(s, "Test");
  s.password.length = 99;
  assert.notEqual(p.password.length, 99);
});

test("applica un profilo", () => {
  const s = fresh();
  s.mode = "pin";
  s.pin.length = 4;
  const p = upsertProfile(s, "Carta");
  s.mode = "password";
  s.pin.length = 8;
  applyProfile(s, p);
  assert.equal(s.mode, "pin");
  assert.equal(s.pin.length, 4);
  assert.equal(matchingProfile(s)?.name, "Carta");
});

test("stesso nome sovrascrive, ignorando maiuscole", () => {
  const s = fresh();
  const a = upsertProfile(s, "Wi-Fi");
  s.mode = "passphrase";
  const b = upsertProfile(s, "wi-fi");
  assert.equal(s.profiles.length, 1);
  assert.equal(a.id, b.id);
  assert.equal(s.profiles[0].mode, "passphrase");
});

test("nome vuoto non salva", () => {
  const s = fresh();
  assert.equal(upsertProfile(s, "   "), null);
  assert.equal(s.profiles.length, 0);
});

test("rinomina ed elimina", () => {
  const s = fresh();
  const p = upsertProfile(s, "A");
  assert.equal(renameProfile(s, p.id, "B"), true);
  assert.equal(s.profiles[0].name, "B");
  assert.equal(renameProfile(s, p.id, ""), false);
  deleteProfile(s, p.id);
  assert.equal(s.profiles.length, 0);
});

test("cleanName limita la lunghezza", () => {
  assert.equal(cleanName("x".repeat(100)).length, 40);
});

test("normalizeSettings ripulisce i profili salvati", () => {
  const s = normalizeSettings({
    profiles: [
      { id: "1", name: "Ok", mode: "pin", pin: { length: 4 } },
      { id: 2, name: "id non valido" },
      { id: "3", name: "" },
      "spazzatura",
    ],
  });
  assert.equal(s.profiles.length, 1);
  assert.equal(s.profiles[0].pin.length, 4);
  assert.equal(s.profiles[0].password.length, 20);
});
