import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzePassword, poolSize } from "../src/lib/strength.js";
import { generatePassword } from "../src/lib/password.js";

test("poolSize", () => {
  assert.equal(poolSize("abc"), 26);
  assert.equal(poolSize("aB3"), 62);
  assert.equal(poolSize("aB3!"), 95);
});

test("vuota", () => {
  assert.deepEqual(analyzePassword(""), { bits: 0, level: 0, warnings: [] });
});

test("password comuni sono deboli", () => {
  for (const pw of ["password", "123456", "Password1", "juventus", "P@ssw0rd", "qwerty", "iloveyou"]) {
    const r = analyzePassword(pw);
    assert.equal(r.level, 0, `${pw}: ${r.bits}`);
    assert.ok(r.warnings.includes("warnCommon"), pw);
  }
});

test("parola comune dentro la password", () => {
  const r = analyzePassword("xK9juventus");
  assert.ok(r.warnings.includes("warnCommonWord"));
  assert.ok(r.bits < analyzePassword("xK9qhzbvrwa").bits);
});

test("sequenze, ripetizioni, tastiera e anni", () => {
  assert.ok(analyzePassword("Zx!abcdefgh").warnings.includes("warnSequence"));
  assert.ok(analyzePassword("Zx!aaaaaaaa").warnings.includes("warnRepeat"));
  assert.ok(analyzePassword("Zx!asdfghj").warnings.includes("warnKeyboard"));
  assert.ok(analyzePassword("Kq!Tz1987").warnings.includes("warnYear"));
});

test("corta e con un solo tipo di carattere", () => {
  const r = analyzePassword("kqzt");
  assert.ok(r.warnings.includes("warnShort"));
  assert.ok(r.warnings.includes("warnOneClass"));
});

test("password generate casuali sono forti", () => {
  for (let i = 0; i < 50; i++) {
    const pw = generatePassword({ length: 16 });
    assert.ok(analyzePassword(pw).level >= 3, pw);
  }
});

test("passphrase lunga di parole non comuni è forte", () => {
  assert.ok(analyzePassword("Ombrello-Castagna-Velivolo-Teiera-Bussola").level >= 3);
});
