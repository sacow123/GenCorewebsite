const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { randomBytes } = require('node:crypto');
const { createSessionToken, getSessionCookie } = require('../lib/auth');

const origin = 'https://manual.example';
const repair = '/기술 지원 매뉴얼';
const request = (path, cookie = '') => new Request(origin + path, { headers: { cookie } });

test('public pages and dependencies work without dealer credentials', async () => {
  const { default: middleware } = await import('../middleware.ts');
  for (const path of [
    '/', '/index.html', '/취급시 주의사항', '/사용자 매뉴얼.html', '/자주 묻는 질문',
    '/interface-internal', '/interface-external.html', '/dealer-access', '/api/auth/login',
    '/api/auth/logout', '/src/scripts/app.js', '/src/data/feature-search.json',
    '/assets/images/sec-mai-parts/overview/01-mai-front.webp', '/assets/css/styles.css',
    '/assets/documents/mai-dry-wet-switching.html', '/assets/videos/faq/guide.mp4'
  ]) assert.equal(await middleware(request(path)), undefined, path);
});

test('manual pages, fragments, dedicated media and dictionaries require a current session', async t => {
  const { default: middleware } = await import('../middleware.ts');
  const previous = process.env;
  process.env = { ...previous, SESSION_SECRET: randomBytes(32).toString('hex'), DEALER_PASSWORD_HASH: 'test' };
  t.after(() => { process.env = previous; });
  const valid = getSessionCookie(createSessionToken());
  const expired = getSessionCookie(createSessionToken(Math.floor(Date.now() / 1000) - 8 * 86400));
  for (const path of [
    repair, repair + '.html?lang=en', repair + '/', '/technical_support_manual (2).html',
    '/src/components/sections/sec-rep-mai-errorcode', '/src/index.template.html',
    '/src/repair/i18n.js', '/src/repair/visible-i18n-auto.js', '/src/scripts/tool-touch-sensor-guide.js',
    '/assets/images/sec-mai-parts/mainboard/mb_step_1.webp', '/assets/images/sec-mai-troubleshoot/spindle-alarm.webp',
    '/assets/images/repairs/spindle-drive-removal.webp', '/assets/videos/millfix-parts/tool-pocket-replacement.mp4',
    '/assets/videos/sec-mai-parts/b-axis-timing-belt/web/symptom-homing.mp4', '/htmls/b-axis-timing-belt-en.html'
  ]) {
    for (const cookie of ['', expired]) {
      const response = await middleware(request(path, cookie));
      assert.equal(response?.status, 307, path);
      const destination = new URL(response.headers.get('location'));
      assert.equal(destination.pathname, '/dealer-access');
      assert.equal(destination.searchParams.get('next'), encodeURI(path));
    }
    assert.equal(await middleware(request(path, valid)), undefined, path);
  }
});

test('public documents and search data do not embed repair instructions', () => {
  for (const file of ['index.html', '사용자 매뉴얼.html', '취급시 주의사항.html', '자주 묻는 질문.html',
    'src/data/feature-search.json', 'src/data/visible-i18n-auto.js', 'src/scripts/i18n.js']) {
    assert.doesNotMatch(readFileSync(file, 'utf8'),
      /pc-mainboard-modal|spindle-troubleshoot-modal|b-axis-timing-belt-modal|rep-mai-parts-mainboard|메인보드 탈거 및 새 메인보드 장착|펌프의 출력이 사용하기에 부족하다면/, file);
  }
});
