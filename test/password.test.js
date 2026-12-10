import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CHARSETS,
  AMBIGUOUS,
  generatePassword,
  cleanSymbols,
  entropyBits,
  strengthLevel,
} from "../src/lib/password.js";
import { randomInt, shuffle } from "../src/lib/random.js";

test("randomInt resta nel range", () => {
  for (let i = 0; i < 2000; i++) {
    const n = randomInt(7);
    assert.ok(n >= 0 && n < 7);
  }
});

test("randomInt rifiuta input non validi", () => {
  assert.throws(() => randomInt(0), RangeError);
  assert.throws(() => randomInt(1.5), RangeError);
});

test("shuffle mantiene gli elementi", () => {
  const a = [1, 2, 3, 4, 5, 6];
  assert.deepEqual([...shuffle([...a])].sort(), a);
});

test("lunghezza rispettata", () => {
  for (const length of [4, 16, 64, 128]) {
    assert.equal(generatePassword({ length }).length, length);
  }
});

test("lunghezza fuori range genera errore", () => {
  assert.throws(() => generatePassword({ length: 3 }), { code: "errLength" });
  assert.throws(() => generatePassword({ length: 129 }), { code: "errLength" });
});

test("nessun set selezionato genera errore", () => {
  assert.throws(() =>
    generatePassword({ lower: false, upper: false, digits: false, symbols: false }),
    { code: "errNoCharset" }
  );
});

test("contiene almeno un carattere per ogni set attivo", () => {
  for (let i = 0; i < 500; i++) {
    const pw = generatePassword({ length: 4 });
    for (const set of Object.values(CHARSETS)) {
      assert.ok([...pw].some((c) => set.includes(c)), `${pw} manca ${set}`);
    }
  }
});

test("usa solo i set selezionati", () => {
  const pw = generatePassword({ length: 100, upper: false, symbols: false });
  assert.match(pw, /^[a-z0-9]+$/);
});

test("excludeAmbiguous rimuove i caratteri ambigui", () => {
  for (let i = 0; i < 200; i++) {
    const pw = generatePassword({ length: 64, excludeAmbiguous: true });
    assert.ok(![...pw].some((c) => AMBIGUOUS.includes(c)), pw);
  }
});

test("distribuzione approssimativamente uniforme", () => {
  const counts = new Map();
  const n = 20000;
  const pw = generatePassword({
    length: 128, upper: false, digits: false, symbols: false,
  });
  let all = pw;
  while (all.length < n) {
    all += generatePassword({ length: 128, upper: false, digits: false, symbols: false });
  }
  for (const c of all) counts.set(c, (counts.get(c) ?? 0) + 1);
  const expected = all.length / 26;
  for (const [, count] of counts) {
    assert.ok(Math.abs(count - expected) < expected * 0.2);
  }
});

test("entropia e livello", () => {
  assert.equal(entropyBits({ length: 10, upper: false, digits: false, symbols: false }), 47);
  assert.equal(strengthLevel(30), 0);
  assert.equal(strengthLevel(128), 4);
});

test("cleanSymbols scarta lettere, cifre, spazi e duplicati", () => {
  assert.equal(cleanSymbols("!a 1!@#\t#è"), "!@#");
  assert.equal(cleanSymbols("😀€!\u0301"), "!");
  assert.equal(cleanSymbols(""), "");
  assert.equal(cleanSymbols(undefined), "");
});

test("simboli personalizzati sostituiscono quelli predefiniti", () => {
  for (let i = 0; i < 100; i++) {
    const pw = generatePassword({ length: 40, customSymbols: "!#" });
    assert.match(pw, /^[A-Za-z0-9!#]+$/);
    assert.match(pw, /[!#]/);
  }
});

test("simboli personalizzati vuoti o non validi usano i predefiniti", () => {
  const pw = generatePassword({ length: 60, lower: false, upper: false, digits: false, customSymbols: "abc" });
  assert.ok([...pw].every((c) => CHARSETS.symbols.includes(c)));
});

test("entropia esatta con il vincolo di un carattere per set", () => {
  // lunghezza 4, quattro set: 95^4 = 26.3 bit senza vincolo, circa 22 con il vincolo
  assert.equal(entropyBits({ length: 4 }), 22);
  // un solo set: nessun vincolo, 26^10
  assert.equal(entropyBits({ length: 10, upper: false, digits: false, symbols: false }), 47);
  // per lunghezze grandi il vincolo pesa pochissimo
  assert.equal(entropyBits({ length: 20 }), 129);
  assert.equal(entropyBits({ length: 3 }), 0);
});
