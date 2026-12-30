(() => {
  'use strict';
  const section = document.getElementById('sec-mai-hd-settings-db');
  const canonicalRecords = window.MaiOriginal260830Templates || [];
  const revision = window.Mai261030Updates || {updates:{},additions:[],labels:{}};
  const records = canonicalRecords.map(original => {
    const update = revision.updates[original.sourceProfileId];
    const originalThreads = revision.originalThreads?.[original.sourceProfileId] || [];
    if (!update && !originalThreads.length) return original;
    const record = structuredClone(original);
    for (const process of originalThreads) {
      if (!record.processes.some(p => p.sourceJobId === process.sourceJobId || p.title === process.title)) record.processes.push(structuredClone(process));
    }
    if (!update) return record;
    for (const job of update.jobs) {
      let process = record.processes.find(p => p.sourceJobId === job.sourceJobId);
      if (!process) {
        process = {title:job.title,sourceJobId:job.sourceJobId,descriptions:job.baselineDescriptions || []};
        const paired5x = ['calculate','selectable'].includes(job.kind) && /3\+2/.test(job.title) ? record.processes.findIndex(p => /90.*5x/i.test(p.title)) : -1;
        if (paired5x >= 0) record.processes.splice(paired5x, 0, process);
        else record.processes.push(process);
      }
      if (job.kind === 'calculate') process.descriptions = process.descriptions.map(item => {
        if (!item.en.startsWith('Calculate default:') || item.en.includes('(260830)')) return item;
        return {...item,ko:item.ko+' (260830 기준)',en:item.en+' (260830)',ja:item.ja+'（260830基準）'};
      });
      if (job.kind === 'added') process.addedIn = '261030';
      process.descriptions.push(...job.descriptions.map(item => {
        const description = {...item,versionUpdate:job.kind !== 'added'};
        if (job.kind === 'added') for (const lang of ['ko','en','ja']) {
          const prefix = revision.labels.added[lang] + (lang === 'ja' ? '：' : ':');
          if (description[lang].startsWith(prefix)) description[lang] = description[lang].slice(prefix.length).trimStart();
        }
        return description;
      }));
    }
    return record;
  }).concat(revision.additions);
  const memberships = r => r.filterMemberships || [{type:r.type, family:r.family}];
  const inFamily = (r, value) => memberships(r).some(m => m.family === value);
  if (!section || !records.length) return;
  const copy = {
    ko: { intro: '소재별 포함 템플릿 목록입니다.', material: '소재', prosthesis: '보철물 종류', all: '전체', filters: '템플릿 필터', conditions: '사용 조건', adjustable: '조정 가능 항목', uda: '사용자 정의 영역 (UDA)', tools: '공구', basic: '기본 사용 공구', basicHint: '항상 사용', optional: '조건부 사용 공구', optionalHint: '조건에 따라 사용', close: '닫기' },
    en: { intro: 'Templates included by material.', material: 'Material', prosthesis: 'Prosthesis type', all: 'All', filters: 'Template filters', conditions: 'WHEN TO USE', adjustable: 'ADJUSTABLE', uda: 'USER-DEFINED AREA (UDA)', tools: 'TOOLS', basic: 'Basic tools', basicHint: 'Always used', optional: 'Conditional tools', optionalHint: 'Used when applicable', close: 'Close' },
    ja: { intro: '素材別の収録テンプレート一覧です。', material: '素材', prosthesis: '補綴物の種類', all: 'すべて', filters: 'テンプレートフィルター', conditions: '使用条件', adjustable: '調整可能な項目', uda: 'ユーザー定義領域 (UDA)', tools: '工具', basic: '基本使用工具', basicHint: '常に使用', optional: '条件付き使用工具', optionalHint: '条件に応じて使用', close: '閉じる' }
  };
  // Hide numeric tool suffixes in every template label, description and attribute.
  const displayToolText = value => String(value).replace(/(\b(?:T\d+_)?[A-Z]\d+(?:\.\d+)?[A-Z]+_L\d+)\(-?\d+\)/gi, '$1');
  const escape = value => displayToolText(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const language = () => typeof currentLang !== 'undefined' && copy[currentLang] ? currentLang : 'en';
  const imageCopy = {
    ko: { open: '사진 확대', title: '확대 사진', close: '확대 사진 닫기' },
    en: { open: 'Enlarge photo', title: 'Enlarged photo', close: 'Close enlarged photo' },
    ja: { open: '写真を拡大', title: '拡大写真', close: '拡大写真を閉じる' }
  };
  const boundaryImageCopy = {
    ko: { open: '사진으로 보기', close: '사진 닫기', offset: '증분식 경계 옵셋', angle: '증분식 경계 각도', note: ["만약 계산중에 '경계 옵셋이나 경계각이 너무 적음'과 같은 에러가 발생한다면", '해당 수치들을 조금 늘려 다시 시도해보세요.'] },
    en: { open: 'View image', close: 'Close image', offset: 'Incremental Boundary offset', angle: 'Incremental Boundary angle', note: ["If an error such as 'boundary offset or angle is too small' occurs during calculation,", 'increase these values slightly and try again.'] },
    ja: { open: '画像を見る', close: '画像を閉じる', offset: '増分境界オフセット', angle: '増分境界角度', note: ['計算中に「境界オフセットまたは角度が小さすぎる」などのエラーが発生した場合は、', 'これらの値を少し大きくして再試行してください。'] }
  };
  let family = '', type = '', selectedMaterial = '', activeRecord = null;
  const prosthesisTypeNames = new Map();
  const prosthesisTypeKey = value => String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
  const capitalizeProsthesisWords = value => String(value || '').trim().replace(/\s+/g, ' ').split(' ').map(word => word.replace(/[a-z]/i, letter => letter.toUpperCase())).join(' ');
  records.forEach(record => {
    const key = prosthesisTypeKey(record.type);
    if (!prosthesisTypeNames.has(key)) prosthesisTypeNames.set(key, capitalizeProsthesisWords(record.type));
  });
  const prosthesisTypeName = value => prosthesisTypeNames.get(prosthesisTypeKey(value)) || value;
  const icons = { Abutment: 'abutment', Crown: 'crown', Bridge: 'bridge', Coping: 'coping', 'Inlay/Onlay': 'inlay-onlay', 'Over Structure': 'assets/images/dbconfig-filter-icons/over-structure-purple.webp', 'Denture & Frame': 'denture-frame', Other: null };
  const extraFamilyCopy = {
    ko: { Other: '기타', Connector: '커넥터', Interface: '인터페이스', 'Screw Head (T-cut)': '스크류 헤드 (T-cut)', 'Screw Hole Finishing (expansion)': '스크류 홀 정삭 (확장)', 'Userdefined areas': '사용자 정의 영역 확인' },
    en: { Other: 'Other', Connector: 'Connector', Interface: 'Interface', 'Screw Head (T-cut)': 'Screw Head (T-cut)', 'Screw Hole Finishing (expansion)': 'Screw Hole Finishing (expansion)', 'Userdefined areas': 'User-defined area check' },
    ja: { Other: 'その他', Connector: 'コネクター', Interface: 'インターフェース', 'Screw Head (T-cut)': 'スクリューヘッド (T-cut)', 'Screw Hole Finishing (expansion)': 'スクリューホール仕上げ（拡張）', 'Userdefined areas': 'ユーザー定義領域の確認' }
  };
  const modal = document.createElement('div');
  modal.id = 'mai-template-modal';
  modal.innerHTML = '<div><header><h3 id="mai-template-title"></h3><button type="button" class="mai-template-close"></button></header><div class="mai-template-body"></div></div>';
  const title = modal.querySelector('h3'), close = modal.querySelector('button'), body = modal.querySelector('.mai-template-body');
  window.TemplateArticleNavigation.register('mai', { root: modal, title, backButton: close, body, listId: section.id });
  const imageViewer = document.createElement('dialog');
  imageViewer.id = 'mai-template-image-viewer';
  imageViewer.innerHTML = '<button type="button" class="mai-image-close">&times;</button><div class="mai-image-content"><img alt=""></div>';
  document.body.append(imageViewer);
  const enlargedImage = imageViewer.querySelector('img'), imageClose = imageViewer.querySelector('button');
  let viewingSource = '';
  function updateImageLabels() {
    const labels = imageCopy[language()];
    imageViewer.setAttribute('aria-label', labels.title);
    imageClose.setAttribute('aria-label', labels.close);
    if (viewingSource) {
      const source = body.querySelector('img[src="' + viewingSource + '"]');
      if (source) enlargedImage.alt = source.alt;
    }
  }
  imageClose.addEventListener('click', () => imageViewer.close());
  imageViewer.addEventListener('click', event => {
    if (event.target !== imageViewer) return;
    const bounds = imageViewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) imageViewer.close();
  });
  imageViewer.addEventListener('close', () => { enlargedImage.removeAttribute('src'); enlargedImage.alt = ''; viewingSource = ''; });
  body.addEventListener('click', event => {
    const guideToggle = event.target.closest('[data-mai-outside-toggle]');
    if (guideToggle) {
      const panel = guideToggle.closest('.mai-outside-guide').querySelector('.mai-outside-guide-panel');
      const expanded = guideToggle.getAttribute('aria-expanded') !== 'true';
      guideToggle.setAttribute('aria-expanded', String(expanded));
      panel.classList.toggle('is-open', expanded);
      panel.inert = !expanded;
      return;
    }
    const trigger = event.target.closest('[data-mai-image]');
    if (!trigger) return;
    const photo = trigger.querySelector('img');
    viewingSource = photo.getAttribute('src');
    enlargedImage.src = photo.currentSrc || photo.src;
    enlargedImage.alt = photo.alt;
    imageViewer.classList.toggle('is-tool', trigger.classList.contains('mai-template-tool-photo'));
    updateImageLabels();
    imageViewer.showModal();
  });
  function filterButton(label, active, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dbconfig-filter-button' + (active ? ' is-active' : '');
    button.textContent = label;
    button.setAttribute('aria-pressed', String(active));
    button.addEventListener('click', action);
    return button;
  }
  function renderFilters() {
    const c = copy[language()];
    section.querySelector('.mai-db-intro').textContent = c.intro;
    section.querySelector('[data-mai-label="material"]').textContent = c.material;
    section.querySelector('[data-mai-label="prosthesis"]').textContent = c.prosthesis;
    section.querySelector('.dbconfig-filter-panel').setAttribute('aria-label', c.filters);
    const materials = section.querySelector('.mai-material-filters');
    materials.replaceChildren(...['', ...new Set(records.map(r => r.material))].map(value => filterButton(value || c.all, selectedMaterial === value, () => { selectedMaterial = value; family = type = ''; renderFilters(); })));
    const materialRecords = records.filter(r => !selectedMaterial || r.material === selectedMaterial);
    const families = section.querySelector('.dbconfig-prosthesis-types');
    families.replaceChildren(...Object.keys(icons).filter(value => materialRecords.some(r => inFamily(r, value))).map(value => {
      const label = extraFamilyCopy[language()][value] || value;
      const button = filterButton(label, family === value, () => { family = family === value ? '' : value; type = ''; renderFilters(); });
      button.className = 'dbconfig-prosthesis-type' + (family === value ? ' is-active' : '');
      const icon = !icons[value] ? '' : icons[value].startsWith('assets/') ? icons[value] : 'assets/images/dbconfig-filter-icons/' + icons[value] + '-purple.webp';
      button.innerHTML = '<span class="dbconfig-prosthesis-icon">' + (icon ? '<img src="' + icon + '" alt="">' : '') + '</span><span>' + escape(label) + '</span>';
      return button;
    }));
    families.style.setProperty('--prosthesis-count', Math.max(1, families.childElementCount));
    const details = section.querySelector('.dbconfig-prosthesis-detail');
    details.hidden = !family;
    const types = [...new Set(materialRecords.flatMap(r => memberships(r).filter(m => m.family === family).map(m => prosthesisTypeName(m.type))))];
    const typeLabel = value => {
      const dictionary = extraFamilyCopy[language()];
      const translationKey = Object.keys(dictionary).find(key => prosthesisTypeKey(key) === prosthesisTypeKey(value));
      const label = family === 'Other' && translationKey ? dictionary[translationKey] : value;
      return language() === 'en' ? capitalizeProsthesisWords(label) : label;
    };
    details.replaceChildren(...['', ...types].map(value => filterButton(value ? typeLabel(value) : c.all, type === value, () => { type = value; renderFilters(); })));
    details.style.setProperty('--detail-count', Math.max(1, details.childElementCount));
    const visible = materialRecords.filter(r => {
      if (r.sourceCatalog) return memberships(r).some(m => (!family || m.family === family) && (!type || prosthesisTypeKey(m.type) === prosthesisTypeKey(type)));
      return (!family || r.family === family) && (!type || prosthesisTypeKey(r.type) === prosthesisTypeKey(type));
    });
    section.querySelector('.mai-template-groups').replaceChildren(...[...new Set(visible.map(r => r.material))].map(material => {
      const group = document.createElement('div'), heading = document.createElement('h4'), list = document.createElement('ul');
      group.className = 'mai-template-group'; heading.textContent = material; list.className = 'card-list mai-template-list';
      list.replaceChildren(...visible.filter(r => r.material === material).map(record => {
        const li = document.createElement('li'), button = document.createElement('button');
        button.type = 'button'; button.textContent = record.title + (record.sourceRevision === '261030' ? ' — ' + revision.labels.added[language()] : ''); button.dataset.maiTemplate = record.title;
        button.addEventListener('click', () => open(record)); li.append(button); return li;
      }));
      group.append(heading, list); return group;
    }));
    if (!visible.length) {
      const empty = document.createElement('p');
      empty.className = 'dbconfig-filter-empty';
      empty.textContent = {ko:'선택한 조건에 연결된 템플릿이 원본 DB에 없습니다.',en:'The original DB has no templates assigned to the selected conditions.',ja:'選択した条件に割り当てられたテンプレートはオリジナルDBにありません。'}[language()];
      section.querySelector('.mai-template-groups').append(empty);
    }
    requestAnimationFrame(() => {fitPickerLabels();updateConnector();});
  }
  function fitPickerLabels() {
    const buttons=[...section.querySelectorAll('.dbconfig-prosthesis-types button, .dbconfig-prosthesis-detail button')];
    buttons.forEach(button=>button.style.removeProperty('font-size'));
    for(let pass=0;pass<3;pass++) for(const button of buttons){
      if(!button.clientWidth)continue;
      const style=getComputedStyle(button), label=button.querySelector('span:last-child') || button;
      const padding=parseFloat(style.paddingLeft)+parseFloat(style.paddingRight);
      const available=button.clientWidth-padding;
      const required=label===button?button.scrollWidth-padding:label.scrollWidth;
      if(required>available+.5)button.style.fontSize=Math.max(4,parseFloat(style.fontSize)*available/required-.1)+'px';
    }
  }
  function updateConnector() {
    const selected = section.querySelector('.dbconfig-prosthesis-type.is-active');
    const detail = section.querySelector('.dbconfig-prosthesis-detail');
    if (!selected || detail.hidden) return;
    const a = selected.getBoundingClientRect(), b = detail.getBoundingClientRect();
    detail.style.setProperty('--dbconfig-detail-connector-x', (a.left + a.width / 2 - b.left) + 'px');
  }
  const listText = (item, lang) => String(item[lang])
    .replace(/연결 공구:/g, '사용 공구:')
    .replace(/Linked tool:/g, 'Tool used:')
    .replace(/割り当て工具：/g, '使用工具：')
    .replace(/\s*\(기본값:\s*(?:켜짐|꺼짐)\)/g, '')
    .replace(/\s*\(Default:\s*(?:On|Off)\)/gi, '')
    .replace(/\s*（初期値：(?:ON|OFF)）/g, '');
  const listMarkup = items => '<ul>' + items.filter(item => !/Calculate default/i.test(item.en || '') && !/계산 기본값/.test(item.ko || '')).map(item => {
    const lang = language();
    const photo = item.photo;
    const disclosure = photo ? '<details class="mai-process-photo" style="margin-top:10px"><summary style="cursor:pointer;color:#7c3aed;text-decoration:underline">' + escape(photo.label[lang]) + '</summary><img src="' + escape(photo.src) + '" alt="' + escape(photo.alt[lang]) + '" loading="lazy" style="display:block;width:100%;max-width:481px;height:auto;margin-top:12px;border-radius:8px"></details>' : '';
    const text = escape(listText(item, lang));
    return '<li' + (item.versionUpdate ? ' class="mai-version-update"' : '') + '>' + (item.bold ? '<strong>' + text + '</strong>' : text) + disclosure + '</li>';
  }).join('') + '</ul>';
  const cardSection = (label, content) => '<section class="hybrid-card-section"><h4><span aria-hidden="true"></span>' + escape(label) + '</h4>' + content + '</section>';
  const disclosureSection = (label, content, lang) => {
    const hint = {ko:'(클릭)', en:'(Click)', ja:'（クリック）'}[lang];
    const threadGuide = label === 'Thread machining' ? '<p class="mai-thread-guide"><a href="#feature-create-thread">' + escape({ko:'Thread(나사산) 생성 방법',en:'How to create a thread',ja:'Thread（ねじ山）の作成方法'}[lang]) + '</a></p>' : '';
    return '<details class="hybrid-card-section mai-uda-toggle"><summary><h4><span aria-hidden="true"></span>' + escape(label) + ' ' + hint + '</h4></summary>' + threadGuide + content + '</details>';
  };
  function udaSection(record, lang, label) {
    const categories = new Set();
    const other = [];
    record.uda.forEach(item => {
      const match = (item.en || '').match(/^\s*Category\s*(\d+(?:\s*\/\s*\d+)*)\s*:/i);
      if (match) match[1].split('/').forEach(value => categories.add(Number(value.trim())));
      else other.push(item);
    });
    const format = {
      ko: values => '유형 ' + values + ' 사용 가능',
      en: values => 'Categories ' + values + ' available',
      ja: values => 'タイプ ' + values + ' 使用可能'
    };
    const groups = [1, 0].map(parity => [...categories].filter(n => n % 2 === parity).sort((a, b) => a - b)).filter(values => values.length);
    const content = groups.length ? '<ul>' + groups.map(values => '<li>' + escape(format[lang](values.join('/'))) + '</li>').join('') + '</ul>' : '';
    return disclosureSection(label, content + (other.length ? listMarkupForUda(other, lang) : ''), lang);
  }
  const listMarkupForUda = (items, lang) => '<ul>' + items.map(item => '<li>' + escape(item[lang]) + '</li>').join('') + '</ul>';
  function renderDetail() {
    const record = activeRecord, lang = language(), c = copy[lang];
    const isThreadPreparation = process => /screwchannel[\s_]+thread/i.test(process.title);
    const isThreadProcess = process => /(?:^|[\s_])thread(?:[\s_]|$)/i.test(process.title);
    const adjustableProcesses = record.processes.filter(process => !isThreadProcess(process) && !isThreadPreparation(process));
    const threadProcesses = record.processes.filter(process => isThreadProcess(process) && !isThreadPreparation(process));
    title.textContent = record.title;
    window.TemplateArticleNavigation.updateLabels();
    function toolsMarkup(optional) {
      const tools = record.tools.filter(t => t.optional === optional);
      if (!tools.length) return '';
      const hint = record.toolHints?.[optional ? 'optional' : 'basic']?.[lang] || (optional ? c.optionalHint : c.basicHint);
      return '<p class="hybrid-tool-group">' + (optional ? c.optional : c.basic) + '<small>' + escape(hint) + '</small></p><div class="hybrid-tool-grid ' + (optional ? 'conditional' : 'basic') + '">' + tools.map(t => '<div class="hybrid-tool' + (optional ? ' is-conditional' : '') + '">' + (t.id && t.name && t.imageAvailable !== false ? '<button type="button" data-mai-image class="mai-template-tool-photo" aria-label="' + escape(imageCopy[lang].open + ': ' + t.id + ' ' + t.name) + '"><img loading="lazy" src="assets/images/sec-mai-tools/tool-list/t' + (t.imageId || t.id).slice(1).padStart(2, '0') + '.webp" alt="' + escape(t.id + ' ' + t.name) + '"></button>' : '') + '<strong>' + escape(t.id) + '</strong><em>' + escape(t.name) + '</em>' + t.comments.map(comment => '<small>' + escape(comment[lang]) + '</small>').join('') + '</div>').join('') + '</div>';
    }
    const illustrations = (process = '') => {
      // General settings always has its boundary guide, independently of source DB image metadata.
      if (process === 'General settings') return window.GenCoreMaterialTemplateCard.boundaryImage(lang);
      const images = (record.images || []).filter(img => (img.process || '') === process);
      if (!images.length) return '';
      const photos = '<div class="mai-template-illustrations">' + images.map(img => '<button type="button" data-mai-image aria-label="' + escape(imageCopy[lang].open + ': ' + img.alt[lang]) + '"><img loading="lazy" src="' + escape(img.src) + '" alt="' + escape(img.alt[lang]) + '"></button>').join('') + '</div>';
      return photos;
    };
    const processDescriptions = process => {
      if (process.title === 'Finishing abutment outside_[M1.5Bx10]') {
        const notice = {
          ko: '※주의: 해당 에러 발생시 아래(클릭)와 같이 진행해주세요.',
          en: '※Caution: If this error occurs, please follow the instructions below (click).',
          ja: '※注意：該当するエラーが発生した場合は、下記（クリック）の手順に従ってください。'
        };
        const steps = {
          ko: ['해당 공정에서 에러가 생기면', '사진과 같이 그 공정을 클릭 후 선택 해제 하세요', '해제 후 사진과 같이 인터페이스를 두르는 이머전시 라인을 설정하세요.'],
          en: ['If an error occurs in this process', 'Click the process and uncheck it as shown in the image', 'After unchecking it, set an emergence line around the interface as shown in the image.'],
          ja: ['該当する工程でエラーが発生した場合', '画像のように該当する工程をクリックし、チェックを外してください', 'チェックを外した後、画像のようにインターフェースを囲むエマージェンスラインを設定してください。']
        };
        const triggerText = {ko:'아래(클릭)',en:'below (click)',ja:'下記（クリック）'}[lang];
        const parts = notice[lang].split(triggerText);
        const cards = steps[lang].map((caption, index) => '<figure class="mai-outside-step"><figcaption>' + (index + 1) + '. ' + escape(caption) + '</figcaption><button type="button" data-mai-image aria-label="' + escape(imageCopy[lang].open + ': ' + caption) + '"><img loading="lazy" src="assets/images/sec-mai-dbconfig/abutment-outside-guide/step-' + (index + 1) + '.webp" alt="' + escape(caption) + '"></button></figure>').join('');
        return listMarkup(process.descriptions) + '<div class="mai-outside-guide"><p class="hybrid-adjustment-note" data-mai-abutment-outside-notice>' + escape(parts[0]) + '<button type="button" data-mai-outside-toggle aria-expanded="false" aria-controls="mai-outside-guide-panel">' + escape(triggerText) + '</button>' + escape(parts[1]) + '</p><div id="mai-outside-guide-panel" class="mai-outside-guide-panel" inert><div>' + cards + '</div></div></div>';
      }
      if (isThreadProcess(process) && !isThreadPreparation(process)) {
        const category = process.title.match(/\bcat\s*(\d+)\b/i)?.[1];
        if (category) {
          const number = String(Number(category));
          const descriptions = process.descriptions.slice();
          const defaultIndex = descriptions.findIndex(item => /Calculate default/i.test(item.en || ''));
          descriptions.splice(defaultIndex < 0 ? descriptions.length : defaultIndex, 0, {
            ko:'CAT 설정: ' + number,
            en:'CAT setting: ' + number,
            ja:'CAT 設定：' + number
          });
          return listMarkup(descriptions);
        }
      }
      if (process.title !== 'General settings' || record.material !== 'Hybrid Ceramic' || record.sourceCatalog) return listMarkup(process.descriptions);
      const labels = boundaryImageCopy[lang];
      return '<ul><li>' + escape(labels.offset) + '</li><li>' + escape(labels.angle) + '</li></ul><p class="hybrid-adjustment-note"><strong>※</strong> ' + labels.note.map(escape).join('<br>') + '</p>';
    };
    const addedBadge = '<span class="mai-version-badge">' + escape(revision.labels.added?.[lang] || '261030') + '</span>';
    const templateTag = '<span class="hybrid-template-card__tag">M AI TEMPLATE</span>';
    const templateMeta = record.sourceRevision === '261030' ? '<div class="mai-template-meta">' + templateTag + addedBadge + '</div>' : templateTag;
    const processMarkup = processes => processes.map(p => '<div class="hybrid-adjustment-group"><div class="mai-process-heading"><h5>' + escape(p.titleText?.[lang] || p.title) + '</h5>' + (p.addedIn ? addedBadge : '') + '</div>' + processDescriptions(p) + illustrations(p.title) + '</div>').join('');
    body.innerHTML = window.GenCoreMaterialTemplateCard.styles() + '<article class="hybrid-template-card" lang="' + lang + '">' + templateMeta + '<h3>' + escape(record.material) + '</h3><p class="hybrid-template-card__subtitle">' + escape((record.subtitle || record.title.slice(record.material.length + 1)).replace(/_/g, ' · ')) + '</p>' + cardSection(c.conditions, listMarkup(record.conditions) + illustrations()) + (adjustableProcesses.length ? disclosureSection(c.adjustable, processMarkup(adjustableProcesses), lang) : '') + (record.uda.length ? udaSection(record, lang, c.uda) : '') + ((record.interfaces || []).length ? disclosureSection('Implant Interfaces wall', listMarkup(record.interfaces), lang) : '') + (threadProcesses.length ? disclosureSection('Thread machining', processMarkup(threadProcesses), lang) : '') + (record.tools.length ? '<section class="hybrid-tools"><h4><span aria-hidden="true"></span>' + c.tools + '</h4>' + toolsMarkup(false) + toolsMarkup(true) + '</section>' : '') + '</article>';
  }
  function open(record, push = true) {
    activeRecord = record; renderDetail();
    window.TemplateArticleNavigation.show('mai', record.title, push);
  }
  function hide() {
    window.TemplateArticleNavigation.back('mai');
  }
  close.addEventListener('click', hide);
  window.addEventListener('gencore-language-changed', () => { renderFilters(); if (activeRecord && modal.classList.contains('active')) renderDetail(); updateImageLabels(); });
  window.addEventListener('hashchange', () => { if (imageViewer.open) imageViewer.close(); });
  window.addEventListener('resize', () => {fitPickerLabels();updateConnector();});
  document.fonts?.ready.then(fitPickerLabels);
  renderFilters();
  function route() {
    if (!location.hash.startsWith('#mai-template-')) return;
    const requested = decodeURIComponent(location.hash.slice(14));
    const canonicalTitle = window.MaiOriginal260830Aliases?.[requested] || requested;
    const record = records.find(r => r.title === canonicalTitle);
    if (record) open(record, false);
  }
  window.addEventListener('hashchange', route);
  route();
})();
