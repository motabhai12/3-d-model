import http from "node:http";
import { spawn } from "node:child_process";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, normalize, resolve } from "node:path";

const DIST_DIR = resolve("dist");
const OUTPUT_VIDEO = resolve("public/videos/bedroom-walkthrough.webm");
const OUTPUT_POSTER = resolve("public/videos/bedroom-walkthrough-poster.jpg");
const WEBM_MUXER_PATH = resolve("node_modules/webm-muxer/build/webm-muxer.mjs");
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PROFILE_DIR = resolve(".tmp-chrome-render");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".hdr": "application/octet-stream",
  ".svg": "image/svg+xml",
  ".webm": "video/webm",
};

function safeResolve(baseDir, reqPath) {
  const clean = normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const full = resolve(baseDir, clean);
  return full.startsWith(baseDir) ? full : null;
}

async function main() {
  await mkdir(resolve(OUTPUT_VIDEO, ".."), { recursive: true });
  await mkdir(PROFILE_DIR, { recursive: true });

  let resolveUpload;
  let rejectUpload;
  const uploadDone = new Promise((res, rej) => {
    resolveUpload = res;
    rejectUpload = rej;
  });

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
      const pathname = decodeURIComponent(url.pathname);

      if (req.method === "POST" && pathname === "/__log") {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        console.log("[chrome]", Buffer.concat(chunks).toString("utf8"));
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("ok");
        return;
      }

      if (req.method === "POST" && pathname === "/__upload-poster") {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        await writeFile(OUTPUT_POSTER, Buffer.concat(chunks));
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("ok");
        return;
      }

      if (req.method === "POST" && pathname === "/__upload-video") {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const buf = Buffer.concat(chunks);
        await writeFile(OUTPUT_VIDEO, buf);
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("ok");
        resolveUpload(buf.byteLength);
        return;
      }

      if (pathname === "/vendor/webm-muxer/webm-muxer.mjs") {
        const data = await readFile(WEBM_MUXER_PATH);
        res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
        res.end(data);
        return;
      }

      const rel = pathname === "/" ? "index.html" : pathname.slice(1);
      const filePath = safeResolve(DIST_DIR, rel);
      if (!filePath) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      const info = await stat(filePath).catch(() => null);
      if (!info || !info.isFile()) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      const ext = extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      res.end(await readFile(filePath));
    } catch (err) {
      res.writeHead(500);
      res.end(String(err));
      rejectUpload(err);
    }
  });

  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const { port } = server.address();
  const targetUrl = `http://127.0.0.1:${port}/?autoshoot=walk-in-door`;
  console.log(`Rendering Walk-In-Door video from ${targetUrl}...`);

  const chrome = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      `--user-data-dir=${PROFILE_DIR}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--use-gl=angle",
      "--use-angle=d3d11",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--window-size=1280,720",
      targetUrl,
    ],
    { stdio: "ignore" }
  );

  const timeout = setTimeout(() => {
    rejectUpload(new Error("Timed out waiting for WebCodecs video render"));
  }, 600_000);

  try {
    const bytes = await uploadDone;
    console.log(`Saved walkthrough video -> ${OUTPUT_VIDEO} (${bytes} bytes)`);
  } finally {
    clearTimeout(timeout);
    chrome.kill("SIGKILL");
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
