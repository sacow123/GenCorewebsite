const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const zlib = require('node:zlib');
const { serveStatic } = require('./static-files.cjs');
let root, server, port;
const source = Buffer.from('Existing manual content. '.repeat(200));
before(async () => {
  root = await fs.mkdtemp(path.join(os.tmpdir(), 'gencore-transport-test-'));
  await fs.writeFile(path.join(root, 'index.html'), source);
  await fs.writeFile(path.join(root, 'clip.mp4'), source);
  await fs.writeFile(path.join(root, '.env.local'), 'synthetic-test-fixture');
  await fs.mkdir(path.join(root, 'assets', 'guide'), { recursive: true });
  await fs.writeFile(path.join(root, 'assets', 'guide', 'index.html'), source);
  server = http.createServer((req, res) => serveStatic(req, res, root, new URL(req.url, 'http://localhost').pathname));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  port = server.address().port;
});
after(async () => {
  await new Promise(resolve => server.close(resolve));
  const temporaryRoot = path.resolve(os.tmpdir()) + path.sep;
  assert(root.startsWith(temporaryRoot) && path.basename(root).startsWith('gencore-transport-test-'));
  await fs.rm(root, { recursive: true, force: true });
});
function request(url, headers = {}, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path: url, headers, method }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject); req.end();
  });
}
test('HTML content and nested directory documents remain identical', async () => {
  for (const url of ['/', '/assets/guide', '/assets/guide/index.html']) {
    const result = await request(url);
    assert.equal(result.status, 200); assert.deepEqual(result.body, source);
  }
});
test('malformed and null-containing URLs do not crash the server', async () => {
  for (const url of ['/%ZZ', '/%00']) assert.equal((await request(url)).status, 400);
  assert.equal((await request('/')).status, 200);
});
test('private paths and encoded private names are denied', async () => {
  for (const url of ['/.env.local', '/%2eenv.local', '/.git/config', '/tools/local-server.js', '/api/auth/login.js', '/src/../.env.local', '/assets/%2e%2e%2f.env.local']) {
    assert.equal((await request(url)).status, 403, url);
  }
});
test('video byte ranges return exactly the requested bytes', async () => {
  for (const [range, expected] of [['bytes=0-99', source.subarray(0, 100)], ['bytes=100-', source.subarray(100)], ['bytes=-50', source.subarray(-50)]]) {
    const result = await request('/clip.mp4', { Range: range });
    assert.equal(result.status, 206); assert.deepEqual(result.body, expected);
    assert.equal(Number(result.headers['content-length']), expected.length);
  }
});
test('unsatisfiable video range returns 416', async () => {
  const result = await request('/clip.mp4', { Range: 'bytes=999999-' });
  assert.equal(result.status, 416); assert.equal(result.headers['content-range'], `bytes */${source.length}`);
});
test('HEAD returns metadata without a response body', async () => {
  const result = await request('/clip.mp4', {}, 'HEAD');
  assert.equal(result.status, 200); assert.equal(result.body.length, 0);
  assert.equal(Number(result.headers['content-length']), source.length);
});
test('gzip reduces text transfer and preserves original content', async () => {
  const result = await request('/', { 'Accept-Encoding': 'gzip' });
  assert.equal(result.headers['content-encoding'], 'gzip');
  assert(result.body.length < source.length); assert.deepEqual(zlib.gunzipSync(result.body), source);
  assert.equal((await request('/', { 'Accept-Encoding': 'gzip;q=0' })).headers['content-encoding'], undefined);
});
test('validators recheck files and avoid resending unchanged data', async () => {
  const first = await request('/');
  const cached = await request('/', { 'If-None-Match': first.headers.etag });
  assert.equal(cached.status, 304); assert.equal(cached.body.length, 0);
  await fs.writeFile(path.join(root, 'index.html'), 'Updated content');
  const updated = await request('/', { 'If-None-Match': first.headers.etag });
  assert.equal(updated.status, 200); assert.equal(updated.body.toString(), 'Updated content');
});
test('stale If-Range falls back to a full response', async () => {
  const result = await request('/clip.mp4', { Range: 'bytes=0-99', 'If-Range': new Date(0).toUTCString() });
  assert.equal(result.status, 200); assert.deepEqual(result.body, source);
});
test('unsupported methods and missing files are handled', async () => {
  assert.equal((await request('/missing')).status, 404);
  assert.equal((await request('/', {}, 'POST')).status, 405);
});
