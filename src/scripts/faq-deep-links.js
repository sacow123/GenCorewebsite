(() => {
  const entries = [
    ['nc-file-start-tool', 'nc-file-start-tool-faq-modal', null],
    ['glass-ceramic', 'glass-ceramic-faq-modal', 'openGlassCeramicFaqModal'],
    ['mai-dry-wet', 'mai-dry-wet-faq-modal', 'openMaiDryWetFaqModal'],
    ['hyperdent-projectz-hvz', 'hyperdent-projectz-hvz-faq-modal', 'openHyperdentProjectzHvzFaqModal'],
    ['mai-8mm-disc', 'mai-8mm-disc-faq-modal', null]
  ];
  const section = document.getElementById('section-faq');
  if (!section) return;
  const pageUrl = key => {
    const url = new URL(location.href);
    if (key) url.searchParams.set('faq', key);
    else url.searchParams.delete('faq');
    url.hash = 'section-faq';
    return url.href;
  };
  entries.forEach(([key, id, open]) => {
    if (open) window[open] = () => location.assign(pageUrl(key));
    section.querySelectorAll('button.faq-item').forEach(button => {
      const handler = button.getAttribute('onclick') || '';
      if (open ? handler !== open + '()' : !handler.includes(id)) return;
      const link = document.createElement('a');
      [...button.attributes].forEach(attribute => {
        if (!['type', 'onclick', 'aria-haspopup'].includes(attribute.name)) link.setAttribute(attribute.name, attribute.value);
      });
      link.href = pageUrl(key);
      link.style.textDecoration = 'none';
      link.innerHTML = button.innerHTML;
      button.replaceWith(link);
    });
  });
  const selected = entries.find(([key]) => key === new URL(location.href).searchParams.get('faq'));
  if (!selected) return;
  const article = document.getElementById(selected[1]);
  if (!article) return;
  const title = article.querySelector('h3');
  const back = document.createElement('a');
  back.href = pageUrl(null);
  back.setAttribute('data-i18n', 'section-faq-title');
  back.textContent = document.querySelector('[data-i18n="section-faq-title"]')?.textContent || 'FAQ';
  back.style.cssText = 'display:inline-block; margin-bottom:16px; color:#a855f7;';
  article.removeAttribute('role');
  article.removeAttribute('aria-modal');
  article.removeAttribute('onclick');
  article.style.cssText = 'display:block; width:100%;';
  const dialog = article.querySelector('.standard-modal-dialog');
  if (dialog) dialog.style.cssText = 'display:flex; flex-direction:column; width:100%; max-width:none; max-height:none; border:1px solid #e2e8f0; border-radius:14px; overflow:hidden; background:#fff; box-shadow:none;';
  article.querySelectorAll('button[onclick]:not([data-nc-jump])').forEach(button => button.remove());
  const frame = article.querySelector('iframe');
  if (frame) {
    frame.style.cssText = 'display:block; width:100%; height:1px; min-height:0; border:0;';
    frame.setAttribute('scrolling', 'no');
    frame.parentElement.style.cssText = 'overflow:visible; min-height:0;';
    const fitDocument = () => {
      const doc = frame.contentDocument;
      if (!doc?.body) return;
      doc.documentElement.style.overflowY = 'hidden';
      doc.body.style.overflowY = 'hidden';
      const resize = () => {
        const height = Math.ceil(Math.max(doc.body.scrollHeight, doc.body.getBoundingClientRect().height));
        if (height > 0 && frame.style.height !== height + 'px') frame.style.height = height + 'px';
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(doc.body);
      doc.fonts?.ready.then(resize);
      doc.querySelectorAll('img, video').forEach(media => media.addEventListener('load', resize));
    };
    frame.addEventListener('load', fitDocument);
    fitDocument();
  }
  const detailStyle = document.createElement('style');
  detailStyle.textContent = 'html, body { height:100%; overflow:hidden; } #section-faq { min-height:0; }';
  document.head.appendChild(detailStyle);
  section.replaceChildren(back, article);
  article.querySelectorAll('[data-nc-jump]').forEach(button => {
    button.addEventListener('click', () => {
      const heading = document.getElementById(button.dataset.ncJump);
      heading?.scrollIntoView({behavior: 'smooth', block: 'start'});
      heading?.focus({preventScroll: true});
    });
  });
  if (title) document.title = title.textContent + ' | GenCore';
})();
