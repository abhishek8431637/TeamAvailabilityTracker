const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_FILE = path.join(ROOT, "data", "users.json");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

async function readUsers() {
  const raw = await fs.readFile(DATA_FILE, "utf8");
  return JSON.parse(raw);
}

async function writeUsers(users) {
  await fs.writeFile(DATA_FILE, `${JSON.stringify(users, null, 2)}\n`);
}

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy();
        reject(new Error("Request body is too large."));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

async function serveStaticFile(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname;
  const safePath = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { message: "Forbidden" });
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    const contentType = mimeTypes[path.extname(filePath)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": contentType });
    res.end(file);
  } catch {
    sendJson(res, 404, { message: "File not found" });
  }
}

async function handleApi(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && requestUrl.pathname === "/api/users") {
    const users = await readUsers();
    sendJson(res, 200, users);
    return;
  }

  const match = requestUrl.pathname.match(/^\/api\/users\/(\d+)$/);
  if (req.method === "PATCH" && match) {
    const userId = Number(match[1]);
    const body = await readRequestBody(req);
    const payload = body ? JSON.parse(body) : {};

    if (typeof payload.available !== "boolean") {
      sendJson(res, 400, { message: "The 'available' field must be true or false." });
      return;
    }

    const users = await readUsers();
    const user = users.find(item => item.id === userId);

    if (!user) {
      sendJson(res, 404, { message: "User not found" });
      return;
    }

    user.available = payload.available;
    await writeUsers(users);
    sendJson(res, 200, user);
    return;
  }

  sendJson(res, 404, { message: "API route not found" });
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.url.startsWith("/api/")) {
      await handleApi(req, res);
      return;
    }

    await serveStaticFile(req, res);
  } catch (error) {
    sendJson(res, 500, { message: "Server error", details: error.message });
  }
});

server.on("error", error => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use.`);
    console.error(`Try another port with: $env:PORT=3001; node server.js`);
    process.exit(1);
  }

  throw error;
});

server.listen(PORT, () => {
  console.log(`Team Availability Tracker running at http://localhost:${PORT}`);
});
