// Only the published site and its runtime dependencies are public. Source
// fragments, old manual exports and internal working files stay behind login.
const publicPages = new Set([
  "/", "/index", "/사용자 매뉴얼", "/취급시 주의사항", "/자주 묻는 질문",
  "/interface-internal", "/interface-external", "/dealer-access"
]);

function isPublicPath(pathname) {
  let path;
  try {
    path = decodeURIComponent(pathname).normalize("NFC");
  } catch {
    return false;
  }
  if (/[\\\x00-\x1f]|%[a-f0-9]{2}/i.test(path) || path.split("/").some(part => part.startsWith("."))) return false;
  path = path.replace(/\/{2,}/g, "/").toLowerCase();
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  if (publicPages.has(path.replace(/\.html$/, ""))) return true;
  if (path === "/api/auth/login" || path === "/api/auth/logout") return true;
  if (path === "/htmls/measurement_tool.js" || path === "/htmls/drag_tool.js") return true;

  if (/^\/src\/scripts\/(?:pump-output-guide|tool-pocket-guide|tool-touch-sensor-guide)\.js$/.test(path)) return false;
  if (/^\/src\/(?:scripts|data)\/[^/]+\.(?:js|json)$/.test(path)) return true;
  if (/^\/assets\/videos\/(?:mai-parts|sec-mai-parts|millfix-parts)\//.test(path)) return false;
  if (/^\/assets\/images\/(?:repairs|millfix-tool-pocket|sec-mai-troubleshoot)\//.test(path)) return false;
  if (path.startsWith("/assets/images/sec-mai-parts/")) return path.startsWith("/assets/images/sec-mai-parts/overview/");
  if (path === "/assets/images/ctrl_prog_update_symptom.webp") return false;
  return /^\/assets\/(?:css|documents|downloads|images|videos)\//.test(path);
}

module.exports = { isPublicPath };
