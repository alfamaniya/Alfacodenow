import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const port = Number(process.env.PORT || 4173);
const standalonePath = resolve(root, "dist/Alfa-Code-standalone.html");
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff": "font/woff",
  ".woff2": "font/woff2"
};

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url || "/", "http://127.0.0.1").pathname;
  if (pathname === "/healthz") {
    response.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    response.end("ok");
    return;
  }

  let filePath;
  if (pathname === "/" || pathname === "/index.html") {
    filePath = resolve(root, "index.html");
  } else if (pathname === "/standalone.html") {
    filePath = standalonePath;
  } else if (pathname.startsWith("/assets/")) {
    filePath = resolve(root, pathname.slice(1));
    if (!filePath.startsWith(resolve(root, "assets") + sep)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }
  } else {
    response.writeHead(404);
    response.end("Not found");
    return;
  }

  try {
    const body = await readFile(filePath);
    response.writeHead(200, {
      "content-type": mimeTypes[extname(filePath)] || "application/octet-stream",
      "cache-control": "no-store"
    });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
});

server.listen(port, "127.0.0.1", () => {
  process.stdout.write("AlfaCode Playwright test server listening on http://127.0.0.1:" + port + "\n");
});

function shutdown() {
  server.close(() => process.exit(0));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
