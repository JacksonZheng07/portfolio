import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { createGzip } from "node:zlib";

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".pdf": "application/pdf", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };

// Serves the static export the way Vercel does: directories resolve to index.html, misses get 404.html, text is gzipped.
const root = "out";
createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  let file = join(root, path), code = 200;
  try {
    if (statSync(file).isDirectory()) file = join(file, "index.html");
    statSync(file);
  } catch {
    file = join(root, "404.html");
    code = 404;
  }
  const type = types[extname(file)] ?? "application/octet-stream";
  const zip = /text|json|svg|xml|javascript/.test(type);
  res.writeHead(code, { "content-type": type, ...(zip ? { "content-encoding": "gzip" } : {}) });
  const body = createReadStream(file);
  (zip ? body.pipe(createGzip()) : body).pipe(res);
}).listen(Number(process.argv[2] ?? 4173), "127.0.0.1");
