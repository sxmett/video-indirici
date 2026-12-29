const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/download") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const { url, quality } = JSON.parse(body || "{}");
        if (!url) {
          res.writeHead(400, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ error: "URL eksik." }));
        }
        // Buraya gerçek çözümleyici/extractor mantığı bağlanmalı;
        // harici paket kurmadan tek başına indirme garantisi yoktur.
        res.writeHead(501, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            error: `Extractor bağlı değil (${quality}). Sunucuya indirme motoru eklenmeli.`
          })
        );
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Geçersiz istek." }));
      }
    });
    return;
  }

  const reqPath = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  const filePath = path.join(__dirname, reqPath);
  const ext = path.extname(filePath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bulunamadı");
  }
});

server.listen(PORT, () => {
  console.log(`Çalışıyor: http://localhost:${PORT}`);
});