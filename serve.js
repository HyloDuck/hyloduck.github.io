const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname);
const port = 4173;
const host = "127.0.0.1";
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};
const allowedExt = new Set(Object.keys(types));
const blockedNames = new Set(["serve.js"]);
const blockedSegments = new Set([".cursor", ".git", "node_modules"]);

function send(res, code, body, type) {
  res.writeHead(code, {
    "Content-Type": type || "text/plain; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate"
  });
  res.end(body);
}

function insideRoot(candidate) {
  const rel = path.relative(root, candidate);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

const server = http.createServer(function (req, res) {
  const raw = decodeURIComponent((req.url || "/").split("?")[0]);
  let rel = raw === "/" ? "index.html" : raw.replace(/^\/+/, "");
  const parts = rel.split(/[\\/]+/);
  if (parts.some(function (p) { return blockedSegments.has(p); })) {
    send(res, 404, "Not found");
    return;
  }
  const name = path.basename(rel);
  if (blockedNames.has(name)) {
    send(res, 404, "Not found");
    return;
  }
  const ext = path.extname(name).toLowerCase();
  if (!allowedExt.has(ext)) {
    send(res, 404, "Not found");
    return;
  }
  const file = path.resolve(root, rel);
  if (!insideRoot(file)) {
    send(res, 403, "Forbidden");
    return;
  }
  fs.readFile(file, function (err, data) {
    if (err) {
      send(res, 404, "Not found");
      return;
    }
    send(res, 200, data, types[ext]);
  });
});

server.listen(port, host, function () {
  console.log("http://" + host + ":" + port);
});
