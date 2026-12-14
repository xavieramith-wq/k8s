const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";
const APP_VERSION = process.env.APP_VERSION || "1.0";
const PAGES = {
  "/": path.join(__dirname, "public", "home.html"),
  "/guide": path.join(__dirname, "public", "guide.html"),
};

const server = http.createServer((request, response) => {
  if (request.method !== "GET") {
    response.writeHead(405, {
      Allow: "GET",
      "Content-Type": "text/plain; charset=utf-8",
    });
    response.end("Method Not Allowed\n");
    return;
  }

  const pathname = new URL(request.url, "http://localhost").pathname;

  if (pathname === "/health" || pathname === "/ready") {
    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Type": "text/plain; charset=utf-8",
    });
    response.end("ok\n");
    return;
  }

  if (pathname === "/version") {
    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
    });
    response.end(JSON.stringify({ version: APP_VERSION }) + "\n");
    return;
  }

  const pagePath = PAGES[pathname];
  if (pagePath) {
    fs.readFile(pagePath, "utf8", (error, html) => {
      if (error) {
        console.error(`Failed to read page ${pathname}:`, error);
        response.writeHead(500, {
          "Content-Type": "text/plain; charset=utf-8",
        });
        response.end("Page unavailable\n");
        return;
      }

      response.writeHead(200, {
        "Cache-Control": "no-store",
        "Content-Type": "text/html; charset=utf-8",
      });
      response.end(html);
    });
    return;
  }

  response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  response.end("Not Found\n");
});

server.listen(PORT, HOST, () => {
  console.log(`Cats vs Dogs app running on port ${PORT}`);
  console.log(`Application version: ${APP_VERSION}`);
});
