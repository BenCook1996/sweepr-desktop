// Zero-dependency static server for the audit report: node audit/serve-audit-report.mjs
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FILE_PATH = join(dirname(fileURLToPath(import.meta.url)), "sweepr-cleaner-audit-report.html");
const PORT = Number(process.env.PORT || 4188);

const server = createServer((req, res) => {
  const path = (req.url || "/").split("?")[0];
  if (path === "/" || path === "/sweepr-cleaner-audit-report.html") {
    try {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      res.end(readFileSync(FILE_PATH));
    } catch (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(`Failed to read audit report: ${err instanceof Error ? err.message : String(err)}`);
    }
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Serving ${FILE_PATH} at http://localhost:${PORT}/`);
});
