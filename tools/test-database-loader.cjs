const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync(require('node:path').join(__dirname, '../src/scripts/database-loader.js'), 'utf8');
function browser(hash = '', failOnce = '') {
  const requested = [], listeners = {}, observers = [];
  function element() {
    return {
      dataset: {}, children: [], attributes: {}, active: false,
      classList: { contains: () => false },
      setAttribute(name, value) { this.attributes[name] = value; },
      removeAttribute(name) { delete this.attributes[name]; },
      querySelector() { return this.children.find(child => typeof child === 'object' && 'databaseStatus' in child.dataset); },
      append(...children) { for (const child of children) { this.children.push(child); if (typeof child === 'object') child.parent = this; } },
      remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); },
      addEventListener(name, fn) { this[name] = fn; }
    };
  }
  const sections = { 'sec-mai-hd-settings-db': element(), 'sec-mf-hd-dbconfig': element() };
  for (const section of Object.values(sections)) section.classList.contains = () => section.active;
  const context = {
    URL, Promise, console: { error() {} }, location: { hash },
    MutationObserver: class { constructor(fn) { observers.push(fn); } observe() {} },
    document: {
      currentScript: { src: 'http://localhost/src/scripts/database-loader.js' },
      documentElement: { lang: 'ko' }, readyState: 'complete',
      getElementById: id => sections[id], createElement: element,
      head: { append(script) {
        requested.push(script.src);
        queueMicrotask(() => {
          if (failOnce && script.src.endsWith(failOnce)) { failOnce = ''; script.onerror(); }
          else script.onload();
        });
      } }
    },
    window: { addEventListener(name, fn) { listeners[name] = fn; } }
  };
  vm.runInNewContext(code, context);
  return { context, requested, sections, observers, listeners, loader: context.window.GenCoreDatabaseLoader };
}
test('opening an unrelated section downloads no database', () => {
  const b = browser(); assert.deepEqual(b.requested, []);
});
test('concurrent search and menu loads request every file only once', async () => {
  const b = browser();
  await Promise.all([b.loader.ensureAll(), b.loader.ensureAll(), b.loader.ensureAll()]);
  assert.equal(b.requested.length, new Set(b.requested).size);
  assert(b.requested.some(url => url.endsWith('/mai-dbconfig.js')));
  assert(b.requested.some(url => url.endsWith('/mf-dbconfig.js')));
  const mfRuntime = b.requested.findIndex(url => url.endsWith('/mf-dbconfig.js'));
  const translations = b.requested.findIndex(url => url.includes('hybrid-template-localizations.js'));
  const ko = b.requested.findIndex(url => url.endsWith('/dbconfig-data-ko.js'));
  assert(ko < translations && translations < mfRuntime);
});
test('direct template URLs load their product without the other product', async () => {
  const b = browser('#mai-template-CoCr_Crown_5X');
  await new Promise(resolve => setImmediate(resolve));
  assert(b.requested.some(url => url.endsWith('/mai-dbconfig.js')));
  assert(!b.requested.some(url => url.includes('dbconfig-data')));
  assert(!b.requested.some(url => url.endsWith('/mf-dbconfig.js')));
});
test('activating a menu starts loading without a hashchange', async () => {
  const b = browser(); b.sections['sec-mf-hd-dbconfig'].active = true;
  b.observers[0]();
  await new Promise(resolve => setImmediate(resolve));
  assert(b.requested.some(url => url.endsWith('/mf-dbconfig.js')));
  assert(!b.requested.some(url => url.endsWith('/mai-dbconfig.js')));
});
test('a failed download is retryable and successful files are retained', async () => {
  const b = browser('', 'mai-original-260830-templates.js');
  const first = await b.loader.ensureAll(); assert.equal(first[0], false);
  const second = await b.loader.ensureAll(); assert.equal(second[0], true);
  assert.equal(b.requested.filter(url => url.endsWith('/mai-original-260830-templates.js')).length, 2);
  assert.equal(b.requested.filter(url => url.endsWith('/mai-261030-updates.js')).length, 1);
  assert.equal(b.requested.filter(url => url.endsWith('/mai-dbconfig.js')).length, 1);
  assert(!b.sections['sec-mai-hd-settings-db'].querySelector('[data-database-status]'));
});
