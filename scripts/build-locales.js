import { mkdirSync, writeFileSync } from "node:fs";
import { MESSAGES } from "./messages.js";

const LOCALES = ["it", "en"];

LOCALES.forEach((locale, index) => {
  const out = {};
  for (const [key, texts] of Object.entries(MESSAGES)) {
    const text = texts[index];
    const entry = { message: text.replace(/\$(\d)/g, "$$P$1$$") };
    const nums = [...text.matchAll(/\$(\d)/g)].map((m) => m[1]);
    if (nums.length) {
      entry.placeholders = Object.fromEntries(nums.map((n) => [`p${n}`, { content: `$${n}` }]));
    }
    out[key] = entry;
  }
  mkdirSync(`_locales/${locale}`, { recursive: true });
  writeFileSync(`_locales/${locale}/messages.json`, JSON.stringify(out, null, 2) + "\n");
});
console.log(`locales generati: ${LOCALES.join(", ")}`);
