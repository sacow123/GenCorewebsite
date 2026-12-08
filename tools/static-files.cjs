// Shared local file transport. Deployment authentication is handled separately.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const privateRoots = new Set(['api', 'lib', 'tools', 'node_modules', 'tmp', 'output', 'outputs', 'reports', 'artifacts', 'original_assets']);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.pdf': 'application/pdf'
};
const inside = (root, file) => file === root || file.startsWith(root + path.sep);
function isPrivate(relative) {
  const parts = relative.replace(/\\/g, '/').toLowerCase().split('/');
  return parts.some(part => part.startsWith('.')) || privateRoots.has(parts[0])
    || (parts.length === 1 && /^(?:agents\.md|package(?:-lock)?\.json|vercel\.json)$|\.(?:ps1|cmd|cjs|ts)$/i.test(parts[0]));
}
function finish(request, response, status, text, headers = {}) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  response.end(request.method === 'HEAD' ? undefined : text);
}
function selectRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2]) || size === 0) return null;
  let start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  let end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size) return null;
  return { start, end };
}
async function serveStatic(request, response, root, pathname) {
  if (!['GET', 'HEAD'].includes(request.method)) return finish(request, response, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch { return finish(request, response, 400, 'Bad request'); }
  if (decoded.includes('\0')) return finish(request, response, 400, 'Bad request');
  const relative = decoded.replace(/^[/\\]+/, '') || 'index.html';
  let file = path.resolve(root, relative);
  if (!inside(root, file) || isPrivate(relative) || isPrivate(path.relative(root, file))) return finish(request, response, 403, 'Forbidden');
  try {
    let stat = await fs.promises.stat(file);
    if (stat.isDirectory()) { file = path.join(file, 'index.html'); stat = await fs.promises.stat(file); }
    const real = await fs.promises.realpath(file);
    if (!inside(root, real) || isPrivate(path.relative(root, real))) return finish(request, response, 403, 'Forbidden');
    if (!stat.isFile()) return finish(request, response, 404, 'Not found');
    const ext = path.extname(file).toLowerCase();
    const etag = `W/"${stat.size.toString(16)}-${stat.mtimeMs.toString(16)}"`;
    const headers = {
      'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': 'private, no-cache',
      'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN',
      'Accept-Ranges': 'bytes', ETag: etag, 'Last-Modified': stat.mtime.toUTCString(), 'Vary': 'Accept-Encoding'
    };
    const noneMatch = request.headers['if-none-match'];
    if (noneMatch && (noneMatch === '*' || noneMatch.split(',').some(value => value.trim() === etag))) {
      response.writeHead(304, headers); response.end(); return;
    }
    let range;
    const rangeHeader = request.headers.range;
    const ifRange = request.headers['if-range'];
    // Weak entity tags cannot satisfy If-Range. Date validators remain supported.
    const rangeAllowed = !ifRange || (!ifRange.includes('"') && Date.parse(ifRange) >= Math.floor(stat.mtimeMs / 1000) * 1000);
    if (request.method === 'GET' && rangeHeader && !rangeHeader.includes(',') && rangeAllowed) {
      range = selectRange(rangeHeader, stat.size);
      if (!range) return finish(request, response, 416, 'Range not satisfiable', { 'Content-Range': `bytes */${stat.size}` });
    }
    const compressible = /\.(?:html|css|js|json|svg)$/.test(ext);
    const acceptsGzip = String(request.headers['accept-encoding'] || '').split(',').some(value => /^gzip(?:\s*;\s*q=(?!0(?:\.0*)?(?:\s|$))\d*(?:\.\d+)?)?\s*$/i.test(value.trim()));
    const gzip = !range && stat.size > 1024 && compressible && acceptsGzip;
    if (range) headers['Content-Range'] = `bytes ${range.start}-${range.end}/${stat.size}`;
    if (gzip) headers['Content-Encoding'] = 'gzip';
    else headers['Content-Length'] = range ? range.end - range.start + 1 : stat.size;
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === 'HEAD') { response.end(); return; }
    const stream = fs.createReadStream(file, range || undefined);
    const zipper = gzip ? zlib.createGzip() : null;
    const cleanup = () => { stream.destroy(); zipper?.destroy(); };
    response.on('close', cleanup);
    stream.on('error', () => response.destroy());
    if (zipper) { zipper.on('error', () => response.destroy()); stream.pipe(zipper).pipe(response); }
    else stream.pipe(response);
  } catch (error) {
    if (response.headersSent) response.destroy();
    else finish(request, response, error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : 500, 'Could not read file');
  }
}
module.exports = { serveStatic };
