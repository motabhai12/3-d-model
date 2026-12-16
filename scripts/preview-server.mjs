import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, normalize, resolve } from "node:path";

const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = resolve("dist");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".usdz": "model/vnd.usdz+zip",
  ".pdf": "application/pdf",
  ".obj": "model/obj",
  ".stl": "model/stl",
  ".3mf": "model/3mf",
  ".step": "application/step",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".hdr": "application/octet-stream",
  ".svg": "image/svg+xml",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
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
    const rel = pathname === "/" ? "index.html" : pathname.slice(1);
    const filePath = safeResolve(DIST_DIR, rel);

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

function startServer(port) {
  server.once("error", (err) => {
    if (err.code === "EADDRINUSE" && !process.env.PORT && port < 3020) {
      startServer(port + 1);
      return;
    }
    console.error(`Failed to start preview server on 127.0.0.1:${port}:`, err.message);
    process.exit(1);
  });

  server.listen(port, "127.0.0.1", () => {
    console.log(`3D Portfolio site (serving dist/) running at http://127.0.0.1:${port}`);
  });
}

startServer(PORT);
