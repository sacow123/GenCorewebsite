// Keep large product databases off the initial page load. Classic scripts retain
// their original globals, execution order and file:// compatibility.
(() => {
  'use strict';
  const scriptRoot = new URL('../', document.currentScript.src);
  const files = new Map();
  const groups = {
    mai: {
      sectionId: 'sec-mai-hd-settings-db', prefix: '#mai-template-',
      data: ['mai-cocr-templates.js', 'mai-glass-templates.js', 'mai-hybrid-templates.js',
        'mai-peek-templates.js', 'mai-pmma-templates.js', 'mai-batch-templates.js',
        'mai-original-260830-templates.js', 'mai-261030-updates.js'],
      scripts: ['mai-dbconfig.js']
    },
    mf: {
      sectionId: 'sec-mf-hd-dbconfig', prefix: '#template-',
      data: ['dbconfig-data-en.js', 'dbconfig-data-ko.js', 'dbconfig-data-ja.js',
        'mf-hybrid-260830-templates.js', 'mf-pmma-260830-templates.js',
        'mf-peek-260830-templates.js', 'mf-wax-260830-templates.js', 'mf-zirconia-260830-templates.js'],
      scripts: ['../data/hybrid-template-localizations.js?v=20260806d', 'mf-hybrid-dbconfig.js', 'mf-dbconfig.js']
    }
  };
  const copy = {
    ko: ['자료를 불러오는 중입니다.', '자료를 불러오지 못했습니다.', '다시 시도'],
    en: ['Loading data.', 'Unable to load data.', 'Retry'],
    ja: ['データを読み込んでいます。', 'データを読み込めませんでした。', '再試行'],
    es: ['Cargando datos.', 'No se pudieron cargar los datos.', 'Reintentar']
  };
  function loadFile(relative) {
    if (files.has(relative)) return files.get(relative);
    const pending = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(relative, scriptRoot).href;
      script.async = false;
      script.onload = resolve;
      script.onerror = () => { files.delete(relative); script.remove(); reject(new Error('Cannot load ' + relative)); };
      document.head.append(script);
    });
    files.set(relative, pending);
    return pending;
  }
  function status(group) {
    const section = document.getElementById(group.sectionId);
    if (!section) return;
    let panel = section.querySelector('[data-database-status]');
    if (group.ready) { panel?.remove(); section.removeAttribute('aria-busy'); return; }
    if (!group.pending && !group.error) return;
    if (!panel) {
      panel = document.createElement('p');
      panel.dataset.databaseStatus = '';
      panel.setAttribute('role', 'status');
      section.append(panel);
    }
    const language = typeof currentLang === 'string' ? currentLang : document.documentElement.lang;
    const labels = copy[language] || copy.en;
    section.setAttribute('aria-busy', String(!group.error));
    panel.textContent = labels[group.error ? 1 : 0];
    if (group.error) {
      const retry = document.createElement('button');
      retry.type = 'button'; retry.textContent = labels[2];
      retry.addEventListener('click', () => ensure(group));
      panel.append(' ', retry);
    }
  }
  function ensure(group) {
    if (group.ready) return Promise.resolve(true);
    if (group.pending) return group.pending;
    group.error = false;
    group.pending = Promise.all(group.data.map(file => loadFile('data/' + file)))
      .then(async () => {
        for (const script of group.scripts) await loadFile('scripts/' + script);
        group.ready = true;
        return true;
      }).catch(error => {
        group.error = true;
        console.error('Database loading failed', error);
        return false;
      }).finally(() => { group.pending = null; status(group); });
    status(group);
    return group.pending;
  }
  function loadVisible() {
    for (const group of Object.values(groups)) {
      const section = document.getElementById(group.sectionId);
      if (section && (section.classList.contains('active') || location.hash.startsWith(group.prefix))) {
        // Failed requests retry only on an explicit user action, not every DOM mutation.
        if (!group.error) ensure(group);
      }
    }
  }
  function init() {
    const observer = new MutationObserver(loadVisible);
    for (const group of Object.values(groups)) {
      const section = document.getElementById(group.sectionId);
      if (section) observer.observe(section, { attributes: true, attributeFilter: ['class'] });
    }
    window.addEventListener('hashchange', loadVisible);
    window.addEventListener('popstate', loadVisible);
    window.addEventListener('gencore-language-changed', () => {
      Object.values(groups).forEach(status);
      loadVisible();
    });
    loadVisible();
  }
  window.GenCoreDatabaseLoader = {
    ensureAll: () => Promise.all(Object.values(groups).map(ensure))
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
