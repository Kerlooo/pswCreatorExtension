// Server statico per sviluppo e test nel browser.
//   node scripts/dev-server.js [porta]
// Endpoint extra:
//   GET  /__wait?page=<nome>  resta in attesa finché quella pagina non ha inviato l'esito
//   POST /__report            riceve { page, results } dalle pagine di test
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(".");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};
const GIF = Buffer.from("R0lGODlhAQABAAAAACw=", "base64");

export function startServer(port = 8765) {
  const reports = new Map();
  const waiters = new Map();

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");

    if (url.pathname === "/__report" && req.method === "POST") {
      let body = "";
      for await (const chunk of req) body += chunk;
      const report = JSON.parse(body);
      reports.set(report.page, report.results);
      (waiters.get(report.page) ?? []).forEach((fn) => fn());
      waiters.delete(report.page);
      res.end("ok");
      return;
    }

    if (url.pathname === "/__wait") {
      const page = url.searchParams.get("page");
      const reply = () => {
        res.writeHead(200, { "Content-Type": "image/gif" });
        res.end(GIF);
      };
      if (reports.has(page)) return reply();
      const timer = setTimeout(reply, 10000);
      waiters.set(page, [...(waiters.get(page) ?? []), () => (clearTimeout(timer), reply())]);
      return;
    }

    const path = normalize(join(ROOT, decodeURIComponent(url.pathname)));
    if (!path.startsWith(ROOT)) {
      res.writeHead(403).end();
      return;
    }
    try {
      const data = await readFile(path);
      res.writeHead(200, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream" });
      res.end(data);
    } catch {
      res.writeHead(404).end("not found");
    }
  });

  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok({ server, reports })));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[2] ?? 8765);
  await startServer(port);
  console.log(`http://127.0.0.1:${port}/  (test: /test/browser/)`);
}
