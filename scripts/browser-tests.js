// Esegue le pagine di test/browser in Firefox headless e raccoglie gli esiti.
//   npm run test:browser
import { execFile } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startServer } from "./dev-server.js";

const PAGES = ["fill", "popup", "options"];
const PORT = 8766;
const firefox = process.env.FIREFOX ?? "firefox";

function runPage(page) {
  const profile = mkdtempSync(join(tmpdir(), "psw-ff-"));
  const shot = join(profile, "shot.png");
  const url = `http://127.0.0.1:${PORT}/test/browser/${page}.html`;
  return new Promise((resolve) => {
    execFile(
      firefox,
      ["--headless", "--no-remote", "--profile", profile, "--screenshot", shot, url],
      { timeout: 60000 },
      () => {
        rmSync(profile, { recursive: true, force: true });
        resolve();
      }
    );
  });
}

const { server, reports } = await startServer(PORT);
let failed = 0;
for (const page of PAGES) {
  await runPage(page);
  const results = reports.get(page);
  console.log(`\n${page}.html`);
  if (!results) {
    console.log("  FAIL nessun esito ricevuto");
    failed++;
    continue;
  }
  for (const line of results) {
    console.log(`  ${line}`);
    if (line.startsWith("FAIL")) failed++;
  }
}
server.close();
console.log(failed ? `\n${failed} controlli falliti` : "\nTutti i controlli passati");
process.exit(failed ? 1 : 0);
