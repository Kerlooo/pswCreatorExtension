// Crea i pacchetti per gli store in dist/:
//   psw-creator-<versione>-chrome.zip  (Chrome Web Store)
//   psw-creator-<versione>-firefox.xpi (addons.mozilla.org)
// Il contenuto è identico: il manifest è già compatibile con entrambi.
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, renameSync, rmSync, mkdirSync } from "node:fs";

const { version } = JSON.parse(readFileSync("manifest.json", "utf8"));
const base = `dist/psw-creator-${version}`;

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
execFileSync("npx", ["web-ext", "build", "--filename", "psw-creator.zip"], { stdio: "inherit" });

renameSync("dist/psw-creator.zip", `${base}-chrome.zip`);
copyFileSync(`${base}-chrome.zip`, `${base}-firefox.xpi`);
console.log(`\nPacchetti pronti:\n  ${base}-chrome.zip\n  ${base}-firefox.xpi`);
