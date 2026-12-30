const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../src/scripts/app.js'), 'utf8');
const functionSource = source.slice(source.indexOf('  function showSection('), source.indexOf('  function renderSection('));
test('M AI detail links cross to the manual with query and encoded title preserved', () => {
  const redirects = [];
  const location = {hash:'#mai-template-Ti_Abutment%20Crown%20bridge_EXT%2FINT', search:'?lang=ja', replace:url=>redirects.push(url)};
  const routeSource = source.slice(source.indexOf('function routeMaiTemplateDocument()'), source.indexOf('function getSectionPage('));
  let hasSection = false;
  const context = {window:{location,addEventListener(){}},document:{getElementById:()=>hasSection}};
  vm.runInNewContext(routeSource, context);
  assert.deepEqual(redirects,[encodeURI('사용자 매뉴얼.html')+location.search+location.hash]);
  hasSection = true; context.routeMaiTemplateDocument();
  location.hash = '#section-home'; hasSection = false; context.routeMaiTemplateDocument();
  assert.equal(redirects.length,1);
});
function setup(crossPage) {
  const removed = [], activated = [], rendered = [];
  const old = ['initial-section', 'late-created-template'].map(id => ({ classList: { remove: () => removed.push(id) } }));
  const target = { classList: { add: () => activated.push('target') } };
  const context = {
    document: {
      getElementById: id => id === 'target' && !crossPage ? target : id === 'sidebar' ? { classList: { remove() {} } } : null,
      querySelectorAll: selector => selector.includes('content-section') ? old : [],
      querySelector: () => null
    },
    openSectionPage: () => crossPage, renderSection: id => rendered.push(id), resetMainScroll() {},
    history: { pushState() {} }, window: { location: {} }
  };
  vm.runInNewContext(functionSource + '\nthis.showSection = showSection;', context);
  return { show: context.showSection, removed, activated, rendered };
}
test('cross-page navigation leaves the outgoing document visible for history restoration', () => {
  const b = setup(true); b.show('other-page');
  assert.deepEqual(b.removed, []); assert.deepEqual(b.rendered, []);
});
test('switching sections also hides template views created after initial load', () => {
  const b = setup(false); b.show('target');
  assert.deepEqual(b.removed, ['initial-section', 'late-created-template']);
  assert.deepEqual(b.activated, ['target']); assert.deepEqual(b.rendered, ['target']);
});
