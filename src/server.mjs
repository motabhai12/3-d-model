import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, normalize, resolve } from "node:path";

const PORT = Number(process.env.PORT) || 3000;
const ROOT = resolve(".");
const PUBLIC_DIR = resolve(ROOT, "public");
const OUTPUT_DIR = resolve(ROOT, "output");
const THREE_DIR = resolve(ROOT, "node_modules/three");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

function safeResolve(baseDir, reqPath) {
  const clean = normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const full = resolve(baseDir, clean);
  if (!full.startsWith(baseDir)) {
    return null;
  }
  return full;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(url.pathname);

    let filePath = null;
    if (pathname === "/" || pathname === "/index.html") {
      filePath = resolve(PUBLIC_DIR, "index.html");
    } else if (pathname.startsWith("/output/")) {
      filePath = safeResolve(OUTPUT_DIR, pathname.slice("/output/".length));
    } else if (pathname.startsWith("/vendor/three/")) {
      filePath = safeResolve(THREE_DIR, pathname.slice("/vendor/three/".length));
    } else {
      filePath = safeResolve(PUBLIC_DIR, pathname.slice(1));
    }

    if (!filePath) {
      res.writeHead(403, { "Content-Type": "text/plain" });
      res.end("Forbidden");
      return;
    }

    const info = await stat(filePath).catch(() => null);
    if (!info || !info.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
      return;
    }

    const ext = extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const data = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-cache",
    });
    res.end(data);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end(String(err));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`3D Bedroom Visualization running at http://127.0.0.1:${PORT}`);
});
