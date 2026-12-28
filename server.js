"use strict";
const http = require("node:http");
const handle = require("./router");
http
  .createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Frame-Options", "DENY");
    try {
      const url = new URL(req.url, "http://localhost");
      if (url.pathname === "/health") return res.end("ok");
      await handle(req, res, url);
    } catch {
      if (!res.headersSent) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end('{"error":"Unable to complete request."}');
      } else res.destroy();
    }
  })
  .listen(Number(process.env.PORT) || 3000, "0.0.0.0");
