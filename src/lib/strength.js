// Stima della forza di una password scritta dall'utente.
// Divide la password in segmenti riconoscibili (parole comuni, sequenze,
// ripetizioni, anni, righe della tastiera) che valgono pochi bit, e conta
// il resto come caratteri casuali dall'alfabeto usato.
import COMMON from "./common.js";
import { strengthLevel } from "./password.js";

const COMMON_RANK = new Map(COMMON.map((w, i) => [w, i + 1]));
const COMMON_WORDS = [...new Set(COMMON.filter((w) => w.length >= 4 && /^[a-z]+$/.test(w)))]
  .sort((a, b) => b.length - a.length);

const LEET = { 4: "a", "@": "a", 3: "e", 1: "i", "!": "i", 0: "o", $: "s", 5: "s", 7: "t", "+": "t" };
const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890", "qwertzuiop", "azertyuiop"];

const unleet = (s) => [...s.toLowerCase()].map((c) => LEET[c] ?? c).join("");

export function poolSize(password) {
  let size = 0;
  if (/[a-z]/.test(password)) size += 26;
  if (/[A-Z]/.test(password)) size += 26;
  if (/\d/.test(password)) size += 10;
  if (/[^a-zA-Z0-9\s\P{ASCII}]/u.test(password)) size += 33;
  if (/\s/.test(password)) size += 1;
  if (/\P{ASCII}/u.test(password)) size += 100;
  return size;
}

// Cerca la prima corrispondenza di un pattern a partire da i: { len, bits, kind }.
function matchAt(chars, i, pool) {
  const rest = chars.slice(i).join("");
  const lower = rest.toLowerCase();
  const plain = unleet(rest);
  const candidates = [];

  for (const word of COMMON_WORDS) {
    if (plain.startsWith(word)) {
      // log2 del rango + 1 bit se maiuscole/leet usati (variazione prevedibile).
      const variant = rest.slice(0, word.length) !== word ? 1 : 0;
      candidates.push({ len: word.length, bits: Math.log2(COMMON_RANK.get(word)) + 1 + variant, kind: "commonWord" });
      break;
    }
  }

  let run = 1;
  while (run < rest.length && rest[run] === rest[0]) run++;
  if (run >= 3) candidates.push({ len: run, bits: Math.log2(pool) + Math.log2(run), kind: "repeat" });

  for (const dir of [1, -1]) {
    let seq = 1;
    while (seq < lower.length && lower.charCodeAt(seq) - lower.charCodeAt(seq - 1) === dir && /[a-z0-9]/.test(lower[seq])) seq++;
    if (seq >= 3 && /[a-z0-9]/.test(lower[0])) {
      candidates.push({ len: seq, bits: Math.log2(36) + Math.log2(seq) + 1, kind: "sequence" });
    }
  }

  for (const row of KEYBOARD_ROWS) {
    for (const line of [row, [...row].reverse().join("")]) {
      let k = 0;
      const start = line.indexOf(lower[0]);
      if (start < 0) continue;
      while (k < lower.length && line[start + k] === lower[k]) k++;
      if (k >= 4) candidates.push({ len: k, bits: Math.log2(6 * 10) + Math.log2(k), kind: "keyboard" });
    }
  }

  const year = /^(19\d\d|20\d\d)/.exec(rest);
  if (year) candidates.push({ len: 4, bits: Math.log2(150), kind: "year" });

  // Preferisce il pattern che copre più caratteri con meno bit per carattere.
  candidates.sort((a, b) => b.len - a.len || a.bits - b.bits);
  return candidates[0] ?? null;
}

export function analyzePassword(password) {
  const chars = [...password];
  const pool = Math.max(poolSize(password), 1);
  const warnings = new Set();

  if (chars.length === 0) return { bits: 0, level: 0, warnings: [] };

  const whole = COMMON_RANK.get(unleet(password).replace(/\d+$/, "")) ?? COMMON_RANK.get(password.toLowerCase());
  if (whole) {
    const suffix = /\d+$/.exec(password)?.[0].length ?? 0;
    const bits = Math.round(Math.log2(whole) + 1 + suffix * Math.log2(10) * 0.5);
    return { bits, level: strengthLevel(bits), warnings: ["warnCommon"] };
  }

  let bits = 0;
  let i = 0;
  while (i < chars.length) {
    const match = matchAt(chars, i, pool);
    const randomBits = match ? match.len * Math.log2(pool) : 0;
    if (match && match.bits < randomBits) {
      bits += match.bits;
      warnings.add(`warn${match.kind[0].toUpperCase()}${match.kind.slice(1)}`);
      i += match.len;
    } else {
      bits += Math.log2(pool);
      i++;
    }
  }

  if (chars.length < 8) warnings.add("warnShort");
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9]/].filter((r) => r.test(password)).length;
  if (classes === 1 && chars.length < 16) warnings.add("warnOneClass");

  bits = Math.round(bits);
  return { bits, level: strengthLevel(bits), warnings: [...warnings] };
}
