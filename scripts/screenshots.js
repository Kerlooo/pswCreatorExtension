// Genera gli screenshot per gli store in store/screenshots/ (1280x800).
//   npm run screenshots
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { startServer } from "./dev-server.js";

const PORT = 8767;
const SCENES = ["password", "passphrase", "check", "options"];
const LANGS = ["it", "en"];
const firefox = process.env.FIREFOX ?? "firefox";
const outDir = resolve("store/screenshots");
mkdirSync(outDir, { recursive: true });

function shoot(scene, lang) {
  const profile = mkdtempSync(join(tmpdir(), "psw-ff-"));
  const out = join(outDir, `${lang}-${scene}.png`);
  const url = `http://127.0.0.1:${PORT}/store/showcase.html?scene=${scene}&lang=${lang}`;
  return new Promise((done) => {
    execFile(
      firefox,
      ["--headless", "--no-remote", "--profile", profile, "--window-size=1280,800", "--screenshot", out, url],
      { timeout: 60000 },
      () => {
        rmSync(profile, { recursive: true, force: true });
        console.log(out);
        done();
      }
    );
  });
}

const { server, reports } = await startServer(PORT);
for (const lang of LANGS) {
  for (const scene of SCENES) {
    reports.delete("showcase");
    await shoot(scene, lang);
  }
}
server.close();
