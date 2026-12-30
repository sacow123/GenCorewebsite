const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");

function loadLocalEnvironment() {
  const envPath = path.join(root, ".env.local");
  if (!fs.existsSync(envPath)) return;

  for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const separator = line.indexOf("=");
    if (separator < 1) continue;
    const name = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    if (!process.env[name]) process.env[name] = value;
  }
}

loadLocalEnvironment();

const {
  LOCAL_COOKIE_NAME,
  createSessionToken,
  getExpiredSessionCookies,
  getSessionCookie,
  parseCookies,
  sanitizeNext,
  verifyPassword,
  verifySessionToken
} = require("../lib/auth");

const host = process.env.HOST || "127.0.0.1";
// Internal development on loopback does not require deployment credentials.
const isLocalDevelopment = host === "127.0.0.1" || host === "::1" || host === "localhost";
const requestedPort = Number(process.env.PORT || process.argv[2] || 8080);
const attempts = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const { serveStatic } = require('./static-files.cjs');
const { isPublicPath } = require('../lib/access-policy.js');

function redirect(response, location, cookies) {
  response.writeHead(303, {
    "Location": location,
    "Cache-Control": "no-store",
    ...(cookies ? { "Set-Cookie": cookies } : {})
  });
  response.end();
}

function isRateLimited(address, now = Date.now()) {
  const record = attempts.get(address);
  if (!record || now - record.startedAt >= WINDOW_MS) {
    attempts.delete(address);
    return false;
  }
  return record.count >= MAX_ATTEMPTS;
}

function recordFailure(address, now = Date.now()) {
  const record = attempts.get(address);
  if (!record || now - record.startedAt >= WINDOW_MS) {
    attempts.set(address, { count: 1, startedAt: now });
  } else {
    record.count += 1;
  }
}

function handleLogin(request, response) {
  let body = "";
  request.on("data", chunk => {
    body += chunk;
    if (body.length > 4096) request.destroy();
  });
  request.on("end", () => {
    const form = new URLSearchParams(body);
    const next = sanitizeNext(form.get("next"));
    const address = request.socket.remoteAddress || "unknown";

    if (isRateLimited(address)) {
      redirect(response, `/dealer-access?error=rate&next=${encodeURIComponent(next)}`);
      return;
    }
    if (!verifyPassword(form.get("password") || "")) {
      recordFailure(address);
      redirect(response, `/dealer-access?error=invalid&next=${encodeURIComponent(next)}`);
      return;
    }

    attempts.delete(address);
    redirect(response, next, getSessionCookie(createSessionToken(), false));
  });
}

function createServer() {
  return http.createServer((request, response) => {
    let url;
    try { url = new URL(request.url || "/", "http://localhost"); } catch {
      response.writeHead(400); response.end("Bad request"); return;
    }

    if (request.method === "POST" && url.pathname === "/api/auth/login") {
      handleLogin(request, response);
      return;
    }
    if (request.method === "POST" && url.pathname === "/api/auth/logout") {
      redirect(response, "/", getExpiredSessionCookies(false));
      return;
    }
    if (url.pathname === "/dealer-access" || url.pathname === "/dealer-access.html") {
      serveStatic(request, response, root, "/dealer-access.html");
      return;
    }

    const cookies = parseCookies(request.headers.cookie || "");
    if (!isLocalDevelopment && !isPublicPath(url.pathname) && !verifySessionToken(cookies[LOCAL_COOKIE_NAME])) {
      const loginUrl = `/dealer-access?next=${encodeURIComponent(`${url.pathname}${url.search}`)}`;
      response.writeHead(307, { "Location": loginUrl, "Cache-Control": "no-store" });
      response.end();
      return;
    }

    serveStatic(request, response, root, url.pathname);
  });
}

function listen(port) {
  const server = createServer();
  server.on("error", error => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use. Keep the existing GenCore server or free this port; the configured entry URL is unchanged.`);
    }
    console.error(`Failed to start local server: ${error.message}`);
    process.exit(1);
  });
  server.listen(port, host, () => {
    console.log("");
    console.log("=========================================================");
    console.log(isLocalDevelopment
      ? "  GenCore local development server is running (no login required)."
      : "  GenCore authenticated local server is running.");
    console.log(`  Browser URL: http://${host}:${port}/`);
    console.log("  Press Ctrl+C in this terminal to stop the server.");
    console.log("=========================================================");
    console.log("");
  });
}

listen(requestedPort);
