const http = require("http");
const fs = require("fs");
const path = require("path");
const ytDlp = require("yt-dlp-exec");

const PORT = process.env.PORT || 3000;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

const formatMap = {
  "1080p": "bestvideo[height<=1080]+bestaudio/best[height<=1080]",
  "720p": "bestvideo[height<=720]+bestaudio/best[height<=720]",
  "480p": "bestvideo[height<=480]+bestaudio/best[height<=480]",
  "mp3": "bestaudio/best"
};

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/download") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      try {
        const { url, quality } = JSON.parse(body || "{}");
        if (!url) {
          res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
          return res.end(JSON.stringify({ error: "URL eksik." }));
        }

        const info = await ytDlp(url, {
          dumpSingleJson: true,
          noCheckCertificates: true,
          noWarnings: true,
          format: formatMap[quality] || formatMap["720p"]
        });

        const downloadUrl = info.url || (Array.isArray(info.formats) ? info.formats.slice(-1)[0]?.url : "");
        if (!downloadUrl) {
          res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
          return res.end(JSON.stringify({ error: "İndirme bağlantısı bulunamadı." }));
        }

        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        return res.end(JSON.stringify({ downloadUrl }));
      } catch {
        res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
        return res.end(
          JSON.stringify({
            error: "Video çözülemedi. Sunucuda yt-dlp/ffmpeg eksik veya platform engelledi."
          })
        );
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
