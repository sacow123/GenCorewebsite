const http = require('node:http');
const path = require('node:path');
const { serveStatic } = require('./static-files.cjs');
const root = path.resolve(__dirname, '..');
const port = Number(process.argv[2] || 8766);
http.createServer((request, response) => {
  let url;
  try { url = new URL(request.url || '/', 'http://127.0.0.1'); }
  catch { response.writeHead(400); response.end('Bad request'); return; }
  serveStatic(request, response, root, url.pathname);
}).listen(port, '127.0.0.1', () => {
  console.log(`Static preview available at http://127.0.0.1:${port}/`);
});
