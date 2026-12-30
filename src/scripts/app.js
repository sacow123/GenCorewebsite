/* ===== Navigation & UI Logic ===== */
// Template details live in the user manual, which is split from the home page.
// Preserve the complete encoded template title and query when crossing documents.
function routeMaiTemplateDocument() {
  if (!window.location.hash.startsWith('#mai-template-') || document.getElementById('sec-mai-hd-settings-db')) return;
  window.location.replace(encodeURI('사용자 매뉴얼.html') + window.location.search + window.location.hash);
}
routeMaiTemplateDocument();
window.addEventListener('hashchange', routeMaiTemplateDocument);

function getSectionPage(sectionId) {
  if (sectionId === 'section-home' || sectionId === 'section-search') return 'index.html';
  if (sectionId === 'section-safety') return '취급시 주의사항.html';
  if (sectionId === 'section-faq') return '자주 묻는 질문.html';
  if (sectionId.startsWith('sec-rep-')) return '기술 지원 매뉴얼.html';
  if (sectionId.startsWith('sec-mai-') || sectionId.startsWith('sec-mf-') || sectionId.startsWith('sec-hyperdent-')) return '사용자 매뉴얼.html';
  return null;
}

function openSectionPage(sectionId) {
  const page = getSectionPage(sectionId);
  if (!page) return false;
  const currentPage = decodeURIComponent(window.location.pathname).split('/').pop() || 'index.html';
  if (currentPage === page) return false;
  window.location.assign(encodeURI(page) + '#' + encodeURIComponent(sectionId));
  return true;
}

document.addEventListener("DOMContentLoaded", () => {
  // Image annotations are hover-driven on desktop.  On small screens a hover
  // state can remain stuck and the desktop-sized callout may overflow.  Make
  // each hotspot explicitly toggle one centred, viewport-safe explanation.
  const mobileCalloutQuery = '.mf-callout, .mf-callout-custom, #sec-mf-settings .callout';
  const isMobileCalloutView = () => window.matchMedia('(max-width: 768px)').matches;
  const closeMobileCallouts = () => {
    document.querySelectorAll('.mobile-hotspot-detail.mobile-detail-open').forEach((detail) => {
      detail.classList.remove('mobile-detail-open');
    });
    document.querySelectorAll('.mf-hotspot[aria-expanded="true"], .mf-jog-border[aria-expanded="true"], #sec-mf-settings .hotspot[aria-expanded="true"]').forEach((hotspot) => {
      hotspot.setAttribute('aria-expanded', 'false');
    });
  };

  const renderMobileCalloutDetail = (hotspot, callout) => {
    const stage = hotspot.offsetParent;
    if (!stage) return;
    let detail = stage.parentElement?.querySelector(':scope > .mobile-hotspot-detail');
    if (!detail) {
      detail = document.createElement('div');
      detail.className = 'mobile-hotspot-detail';
      detail.setAttribute('role', 'status');
      stage.insertAdjacentElement('afterend', detail);
    }
    detail.innerHTML = callout.innerHTML;
    detail.classList.add('mobile-detail-open');
  };

  document.addEventListener('click', (event) => {
    if (!isMobileCalloutView()) return;
    const hotspot = event.target.closest('.mf-hotspot, .mf-jog-border, #sec-mf-settings .hotspot');
    if (!hotspot) {
      if (!event.target.closest('.mobile-hotspot-detail')) closeMobileCallouts();
      return;
    }

    let callout = hotspot.nextElementSibling;
    while (callout && !callout.matches(mobileCalloutQuery)) callout = callout.nextElementSibling;
    if (hotspot.classList.contains('trigger-shared-popup')) {
      callout = hotspot.parentElement?.querySelector('#shared-popup') || callout;
    }
    if (!callout) return;

    event.preventDefault();
    closeMobileCallouts();
    hotspot.setAttribute('aria-expanded', 'true');
    renderMobileCalloutDetail(hotspot, callout);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMobileCallouts();
  });

  // --- Language Selector ---
  const langBtn = document.getElementById("langBtn");
  const langDropdown = document.getElementById("langDropdown");

  langBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    langDropdown.classList.toggle("open");
  });
  document.addEventListener("click", () => langDropdown.classList.remove("open"));

  langDropdown.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.dataset.lang);
      langDropdown.classList.remove("open");
    });
  });

  // --- Section Switching ---
  const mainContent = document.querySelector(".main-content");

  function resetMainScroll() {
    if (mainContent) {
      mainContent.scrollTop = 0;
    } else {
      window.scrollTo(0, 0);
    }
  }

  function showSection(id, pushHistory = true, activeNavItem = null) {
    
    // M AI calibration sub-items are grouped in one calibration page.  Keep their
    // dedicated menu links functional while that shared page is used.
    const calibrationSubSections = [
      'sec-mai-cal-disk-ai',
      'sec-mai-cal-disk-manual',
      'sec-mai-cal-premill-v1',
      'sec-mai-cal-premill-v2',
      'sec-mai-cal-tool-auto',
      'sec-mai-cal-tool-manual'
    ];
    let target = document.getElementById(id);
    if (!target && calibrationSubSections.includes(id)) {
      target = document.getElementById('sec-mai-calibration');
    }
    if (!target && openSectionPage(id)) return;
    // Keep the outgoing document visible for browser back/forward restoration.
    document.querySelectorAll(".content-section.active").forEach(s => s.classList.remove("active"));
    // Remove active from all leaf nav-items
    document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));

    if (target) {
      target.classList.add("active");
      renderSection(id);
      resetMainScroll();
      
      // Update URL hash without jumping/reloading
      if (pushHistory) {
        if(history.pushState) {
          history.pushState({ id: id }, null, '#' + id);
        } else {
          window.location.hash = '#' + id;
        }
      }
    }
    
    // Highlight the clicked leaf nav-item
    const navTarget = activeNavItem || document.querySelector(`.nav-item[data-section="${id}"]`);
    if (navTarget) navTarget.classList.add("active");
    // Close mobile sidebar
    document.getElementById("sidebar").classList.remove("open");
  }

  function renderSection(id) {
    const target = document.getElementById(id);
    if (!target) return;

    // Apply i18n text to elements within this section
    if (typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[currentLang]) {
      const dict = TRANSLATIONS[currentLang];
      target.querySelectorAll("[data-i18n]").forEach(el => {
        if (!el.hasAttribute("data-i18n-default")) {
          el.setAttribute("data-i18n-default", el.innerHTML);
        }
        const key = el.getAttribute("data-i18n");
        const fallbackText = el.getAttribute("data-i18n-default");
        const text = typeof getI18nText === "function" ? getI18nText(currentLang, key, fallbackText) : dict[key];
        if (text !== undefined) el.innerHTML = text;
      });
    }

    // Load Dynamic Base64 Images for this section
    if (typeof IMAGES !== 'undefined') {
      target.querySelectorAll("img[data-img-key]").forEach(img => {
        const key = img.getAttribute("data-img-key");
        if (IMAGES[key]) {
          img.src = IMAGES[key];
        }
      });
    }

    if (currentLang !== "ko" && typeof sanitizeMissingTranslationDom === "function") {
      sanitizeMissingTranslationDom(currentLang, target);
    }
  }

  // --- Tree Menu: expand/collapse ---
  document.querySelectorAll(".nav-parent").forEach(parent => {
    const toggle = parent.querySelector(":scope > .nav-item");
    const subMenu = parent.querySelector(":scope > .sub-menu");
    if (!toggle || !subMenu) return;

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      // Enter the protected document before expanding its menu.
      if (parent.id === 'nav-repair-manual') {
        if (!document.getElementById('sec-rep-overview')) {
          openSectionPage('sec-rep-overview');
          return;
        }
      } else if (toggle.dataset.section) {
        showSection(toggle.dataset.section);
      }
      parent.classList.toggle("open");
      subMenu.classList.toggle("open");
    });
  });

  // --- Leaf nav-item clicks (items with data-section) ---
  document.querySelectorAll(".nav-item[data-section]").forEach(item => {
    item.addEventListener("click", (e) => {
      e.stopPropagation();
      if (item.parentElement?.id === 'nav-repair-manual') return;
      showSection(item.dataset.section, true, item);
    });
  });

  // --- Home button (logo) ---
  document.getElementById("homeBtn").addEventListener("click", () => {
    showSection("section-home");
    // Collapse all tree menus
    document.querySelectorAll(".nav-parent.open").forEach(p => p.classList.remove("open"));
    document.querySelectorAll(".sub-menu.open").forEach(s => s.classList.remove("open"));
  });

  // --- Mobile menu toggle ---
  document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });

  // --- Apply saved language ---
  applyLanguage(currentLang);

  // --- Load Dynamic Base64 Images ---
  if (typeof IMAGES !== 'undefined') {
    document.querySelectorAll("img[data-img-key]").forEach(img => {
      const key = img.getAttribute("data-img-key");
      if (IMAGES[key]) {
        img.src = IMAGES[key];
      }
    });
  }

  // --- Check URL Hash for Direct Linking ---
  if (window.location.hash) {
    // Open the top-level repair menu before the deferred hash handling below.
    // This prevents a visible closed-menu flash after navigating to its overview.
    if (document.getElementById('sec-rep-overview') && window.location.hash.substring(1).split('?')[0].split('/')[0] === 'sec-rep-overview') {
      const repairMenu = document.getElementById('nav-repair-manual');
      repairMenu?.classList.add('open');
      repairMenu?.querySelector(':scope > .sub-menu')?.classList.add('open');
    }

    setTimeout(() => {
      let hashId = window.location.hash.substring(1);
      if (hashId.indexOf('search:') === 0) {
        var restoredQuery = decodeURIComponent(hashId.slice(7));
        if (restoredQuery.trim() && searchInput) {
          searchInput.value = restoredQuery;
          runSearch(restoredQuery);
        }
        return;
      }
      // Remove any query params or trailing slashes that might be added by messenger apps
      hashId = hashId.split('?')[0].split('/')[0];
      
      if (document.querySelector(`.nav-item[data-section="${hashId}"]`) || document.getElementById(hashId)?.classList.contains('content-section')) {
        showSection(hashId, false);
        // Expand parent menus in the sidebar
        const navItem = document.querySelector(`.nav-item[data-section="${hashId}"]`);
        if (navItem) {
          let currentParent = navItem.closest('.sub-menu');
          while (currentParent) {
            currentParent.classList.add('open');
            if (currentParent.parentElement.classList.contains('nav-parent')) {
              currentParent.parentElement.classList.add('open');
            }
            currentParent = currentParent.parentElement.closest('.sub-menu');
          }
        }

        // The technical-support overview is the top-level repair menu's own
        // destination. Its parent is not inside a sub-menu, so open it
        // explicitly after cross-page navigation.
        if (hashId === 'sec-rep-overview') {
          const repairMenu = document.getElementById('nav-repair-manual');
          repairMenu?.classList.add('open');
          repairMenu?.querySelector(':scope > .sub-menu')?.classList.add('open');
        }
        // Scroll to top just in case
        window.scrollTo(0, 0);
      }
    }, 50); // slight delay to bypass native anchor jumping
  }

  // --- Handle Browser Back/Forward Buttons ---
  window.addEventListener("popstate", function(e) {
    if (e.state && e.state.searchQuery) {
      // Restore search results page
      searchInput.value = e.state.searchQuery;
      runSearch(e.state.searchQuery);
    } else if (window.location.hash) {
      var hashId = window.location.hash.substring(1);
      if (document.querySelector(`.nav-item[data-section="${hashId}"]`) || document.getElementById(hashId)?.classList.contains('content-section')) {
        showSection(hashId, false);
      }
    } else {
      showSection("section-home", false);
    }
  });

  // ===== TOOL USAGE TIME TOOLTIP SYSTEM =====
  const TOOL_USAGE_DATA = {
    T31: { name: 'T31-Z2.0B', times: [{ material: 'Zirconia', time: '3,000 min' }] },
    T32: { name: 'T32-Z1.0B', times: [{ material: 'Zirconia', time: '2,000 min' }] },
    T33: { name: 'T33-Z0.6B', times: [{ material: 'Zirconia', time: '1,000 min' }, { material: 'PMMA / PEEK', time: '300 min' }] },
    T34: { name: 'T34-Z0.3B', times: [{ material: 'Zirconia', time: '600 min' }, { material: 'PMMA / PEEK', time: '200 min' }] },
    T35: { name: 'T35-G2.0B', times: [{ material: 'Hybrid Ceramic', time: '400 min' }] },
    T36: { name: 'T36-G1.0B', times: [{ material: 'Hybrid Ceramic', time: '400 min' }] },
    T37: { name: 'T37-G0.6B', times: [{ material: 'Hybrid Ceramic', time: '300 min' }] },
    T38: { name: 'T38-M2.0B', times: [{ material: 'PMMA / PEEK', time: '2,000 min' }] },
    T39: { name: 'T39-M1.0B', times: [{ material: 'PMMA / PEEK', time: '1,500 min' }] },
    T42: { name: 'T42-M1.5FL', times: [{ material: 'Zirconia', time: '200 min' }, { material: 'PMMA / PEEK', time: '150 min' }] },
    T43: { name: 'T43-M1.0F', times: [{ material: 'Zirconia', time: '150 min' }, { material: 'PMMA / PEEK', time: '100 min' }] },
    T44: { name: 'T44-M1.5R', times: [{ material: 'Zirconia', time: '200 min' }, { material: 'PMMA / PEEK', time: '150 min' }] },
    T45: { name: 'T45-M1.6T', times: [{ material: 'Zirconia', time: '150 min' }, { material: 'PMMA / PEEK', time: '100 min' }] }
  };

  // Create a reusable tooltip element
  const toolTooltip = document.createElement('div');
  toolTooltip.className = 'tool-usage-tooltip';
  document.body.appendChild(toolTooltip);

  // Get the grid container
  const toolGrid = document.querySelector('#sec-mf-tools [style*="display:grid"]');
  if (toolGrid) {
    const toolCards = toolGrid.querySelectorAll('.parts-card[data-tool-id]');

    toolCards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        const toolId = card.dataset.toolId;
        const data = TOOL_USAGE_DATA[toolId];
        if (!data) return;

        // Dim other cards
        toolGrid.classList.add('tool-grid-hover');
        card.classList.add('tool-active');

        // Build tooltip HTML
        let rowsHtml = data.times.map(t =>
          `<div class="usage-row">
            <span class="usage-material">${t.material}</span>
            <span class="usage-time">${t.time}</span>
          </div>`
        ).join('');

        const recommendedTimeLabel = typeof getI18nText === 'function'
          ? getI18nText(currentLang, 'tooltip-recommended-time', '권장 사용시간')
          : ((typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang]['tooltip-recommended-time']) || '권장 사용시간');

        toolTooltip.innerHTML = `
          <div class="tooltip-header">
            <span class="tooltip-icon">⏱️</span>
            <span class="tooltip-title">${data.name} ${recommendedTimeLabel}</span>
          </div>
          <div class="tooltip-body">${rowsHtml}</div>
        `;

        // Position the tooltip
        const cardRect = card.getBoundingClientRect();
        const gridRect = toolGrid.getBoundingClientRect();
        const tooltipWidth = 240;
        const gap = 12;

        // Check if there's enough space on the right within the grid
        const spaceRight = gridRect.right - cardRect.right;
        const spaceLeft = cardRect.left - gridRect.left;

        toolTooltip.classList.remove('tooltip-left', 'tooltip-right');

        let tooltipLeft, tooltipTop;
        tooltipTop = cardRect.top + window.scrollY;

        if (spaceRight >= tooltipWidth + gap) {
          // Position to the right
          tooltipLeft = cardRect.right + gap;
          toolTooltip.classList.add('tooltip-right');
        } else if (spaceLeft >= tooltipWidth + gap) {
          // Position to the left
          tooltipLeft = cardRect.left - tooltipWidth - gap;
          toolTooltip.classList.add('tooltip-left');
        } else {
          // Fallback: position to the right but constrain
          tooltipLeft = Math.min(cardRect.right + gap, gridRect.right - tooltipWidth);
          toolTooltip.classList.add('tooltip-right');
        }

        toolTooltip.style.left = tooltipLeft + 'px';
        toolTooltip.style.top = tooltipTop + 'px';
        toolTooltip.style.width = tooltipWidth + 'px';
        toolTooltip.style.position = 'absolute';

        // Show with slight delay for smoothness
        requestAnimationFrame(() => {
          toolTooltip.classList.add('visible');
        });
      });

      card.addEventListener('mouseleave', () => {
        toolGrid.classList.remove('tool-grid-hover');
        card.classList.remove('tool-active');
        toolTooltip.classList.remove('visible');
      });
    });
  }

  // ===== SEARCH FEATURE =====
  var searchInput = document.getElementById("searchInput");
  var searchResultsGrid = document.getElementById("search-results-grid");
  var searchResultsTitle = document.getElementById("search-results-title");
  var searchResultsSubtitle = document.getElementById("search-results-subtitle");

  if (searchInput && searchResultsGrid) {
    var searchTimeout;

    // Add focus style
    searchInput.addEventListener("focus", function() {
      searchInput.style.borderColor = "var(--primary)";
      searchInput.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.15)";
    });
    searchInput.addEventListener("blur", function() {
      searchInput.style.borderColor = "var(--border)";
      searchInput.style.boxShadow = "none";
    });

    searchInput.addEventListener("input", function(e) {
      var query = e.target.value.trim();
      if (!query) {
        showSection("section-home");
      }
    });

    searchInput.addEventListener("keydown", function(e) {
      if (e.key === "Enter") {
        clearTimeout(searchTimeout);
        var query = searchInput.value.trim();
        if (query) runSearch(query);
      }
      if (e.key === "Escape") {
        searchInput.value = "";
        showSection("section-home");
        searchInput.blur();
      }
    });
  }

  function getBreadcrumb(navItem) {
    var parts = [];
    var el = navItem.parentElement; // start from the parent of the nav-item
    while (el) {
      if (el.classList && el.classList.contains('nav-parent')) {
        var label = el.querySelector(':scope > .nav-item');
        if (label) {
          var text = label.textContent.trim().replace(/\s*[›▶❯]\s*$/, '').trim();
          if (text) parts.unshift(text);
        }
      }
      el = el.parentElement;
    }
    return parts.join(' › ');
  }

  // The manuals are split into separate HTML files.  Build a lightweight, in-memory
  // index from those pages only when the user searches, so the global search keeps
  // finding content outside the currently open manual without making the initial
  // page load heavier.
  var siteSearchIndexPromise = null;
  var siteSearchIndexLanguage = null;
  let repairSearchTranslations;

  function canReadRepairManual() {
    if (location.protocol === 'file:') return Promise.resolve(true);
    return fetch('src/repair/i18n.js', { method: 'HEAD', cache: 'no-store', redirect: 'manual' })
      .then(response => response.ok).catch(() => false);
  }

  // Recheck pages restored from history and tabs left open during logout.
  async function recheckRepairAccess() {
    if (!document.querySelector('#sec-rep-overview, .search-card[data-target^="sec-rep-"]')) return;
    if (!await canReadRepairManual()) location.reload();
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) recheckRepairAccess();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) recheckRepairAccess();
  });

  function loadRepairSearchTranslations() {
    if (typeof window.REPAIR_I18N_AUTO !== 'undefined' && typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS.ko['rep-overview-title']) return Promise.resolve();
    if (!repairSearchTranslations) {
      const load = src => new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
      repairSearchTranslations = load('src/repair/visible-i18n-auto.js')
        .then(() => load('src/repair/i18n.js'))
        .catch(error => {
          repairSearchTranslations = null;
          throw error;
        });
    }
    return repairSearchTranslations;
  }

  function buildSiteSearchIndex() {
    var language = typeof currentLang === 'string' ? currentLang : 'ko';
    if (siteSearchIndexLanguage !== language) {
      siteSearchIndexPromise = null;
      siteSearchIndexLanguage = language;
    }
    if (siteSearchIndexPromise) return siteSearchIndexPromise;

    siteSearchIndexPromise = new Promise(function(resolve) {
      var pageFiles = Array.from(document.querySelectorAll('.nav-item[data-section]'))
        .map(function(item) { return getSectionPage(item.dataset.section); })
        .filter(function(page, index, pages) { return page && pages.indexOf(page) === index; });
      var currentPage = decodeURIComponent(window.location.pathname).split('/').pop() || 'index.html';
      var entries = [];
      var pending = pageFiles.length;
      var settled = false;
      var temporaryFrames = [];
      var timeoutId;

      function searchableText(html) {
        var parsed = new DOMParser().parseFromString(html || '', 'text/html');
        parsed.querySelectorAll('script, style, noscript').forEach(function(node) { node.remove(); });
        parsed.querySelectorAll('[data-i18n]').forEach(function(node) {
          if (typeof getI18nText !== 'function') return;
          var value = getI18nText(language, node.getAttribute('data-i18n'), node.innerHTML);
          if (value) node.innerHTML = value;
        });
        return parsed.body.textContent.replace(/\s+/g, ' ').trim();
      }

      function collectFeatureBodies() {
        return fetch('src/data/feature-search.json').then(function(response) {
          if (!response.ok) throw new Error('Feature search data: ' + response.status);
          return response.json();
        }).then(function(features) {
          return Promise.all(features.map(function(feature) {
            return Promise.all(feature.pages.map(function(page) {
              return fetch(encodeURI(page)).then(function(response) {
                if (!response.ok) throw new Error('Feature document: ' + response.status);
                return response.text();
              }).then(searchableText);
            })).then(function(documents) {
              var entry = entries.find(function(item) { return item.featureKey === feature.key; });
              if (!entry) {
                entry = {type:'feature',featureKey:feature.key,parentSectionId:'sec-mf-hd-features',
                  titleText:searchableText(feature.title),breadcrumb:''};
                entries.push(entry);
              }
              entry.contentText = searchableText(feature.html) + ' ' + documents.join(' ');
            });
          }));
        });
      }

      function collectDocument(sourceDocument) {
        if (!sourceDocument) return;
        var lang = typeof currentLang === 'string' ? currentLang : 'ko';
        sourceDocument.querySelectorAll('[data-i18n]').forEach(function(node) {
          if (typeof getI18nText !== 'function') return;
          var translated = getI18nText(lang, node.getAttribute('data-i18n'), node.innerHTML);
          if (translated) node.innerHTML = translated;
        });
        sourceDocument.querySelectorAll('.content-section[id]').forEach(function(section) {
          if (section.id === 'section-search' || section.id === 'section-home') return;
          if (entries.some(function(entry) { return entry.sectionId === section.id; })) return;

          var navItem = sourceDocument.querySelector('.nav-item[data-section="' + section.id + '"]') ||
            document.querySelector('.nav-item[data-section="' + section.id + '"]');
          var heading = section.querySelector('h2, h3');
          if (!navItem && !heading) return;
          var cleanSection = section.cloneNode(true);
          cleanSection.querySelectorAll('script, style, noscript').forEach(function(node) { node.remove(); });
          entries.push({
            type: 'section',
            sectionId: section.id,
            titleText: (navItem || heading).textContent.replace(/\s+/g, ' ').trim(),
            contentText: cleanSection.textContent.replace(/\s+/g, ' ').trim(),
            breadcrumb: navItem ? getBreadcrumb(navItem) : ''
          });
        });
        sourceDocument.querySelectorAll('.feature-card[data-feature-key]').forEach(function(card) {
          var key = card.dataset.featureKey;
          if (entries.some(function(entry) { return entry.featureKey === key; })) return;
          var section = card.closest('.content-section');
          var nav = section && (sourceDocument.querySelector('.nav-item[data-section="' + section.id + '"]') ||
            document.querySelector('.nav-item[data-section="' + section.id + '"]'));
          entries.push({type:'feature', featureKey:key,
            parentSectionId:section ? section.id : 'sec-mf-hd-features',
            titleText:card.textContent.replace(/\s+/g, ' ').trim(),
            contentText:card.textContent.replace(/\s+/g, ' ').trim(),
            breadcrumb:nav ? getBreadcrumb(nav) : ''});
        });
      }

      function finishOne() {
        pending -= 1;
        if (pending <= 0) finish();
      }

      function finish() {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        temporaryFrames.forEach(function(frame) { frame.remove(); });
        entries.sort(function(a, b) {
          var left = (a.type === 'feature' ? '1' : '0') + (a.sectionId || a.featureKey);
          var right = (b.type === 'feature' ? '1' : '0') + (b.sectionId || b.featureKey);
          return left.localeCompare(right);
        });
        resolve(entries);
      }

      // Fetch complete HTML rather than racing iframe/video loads against a timer.
      // All pages and feature cards must be indexed before results are rendered.
      if (window.location.protocol !== 'file:') {
        Promise.all(pageFiles.map(function(page) {
          const isRepair = page === getSectionPage('sec-rep-overview');
          if (page === currentPage && !isRepair) {
            collectDocument(document.cloneNode(true));
            return Promise.resolve();
          }
          return fetch(encodeURI(page), isRepair ? { cache: 'no-store' } : {}).then(function(response) {
            if (isRepair && new URL(response.url).pathname.startsWith('/dealer-access')) return null;
            if (!response.ok) throw new Error('Search page: ' + response.status);
            return response.text();
          }).then(async function(html) {
            if (!html) return;
            if (isRepair && language !== 'ko') await loadRepairSearchTranslations();
            collectDocument(new DOMParser().parseFromString(html, 'text/html'));
          });
        })).then(collectFeatureBodies).then(finish).catch(function(error) {
          // A failed request must not permanently cache an incomplete index.
          siteSearchIndexPromise = null;
          console.error('Unable to build complete search index', error);
          finish();
        });
        return;
      }

      // Nested tutorial iframes can keep a document's load event pending.  Its own
      // text is already parsed by this point, so do not make the search wait for
      // third-party video resources.
      timeoutId = window.setTimeout(function() {
        temporaryFrames.forEach(function(frame) {
          try {
            collectDocument(frame.contentDocument);
          } catch (error) {
            // Keep the current-page index if a browser blocks a local frame.
          }
        });
        finish();
      }, 900);
      pageFiles.forEach(function(page) {
        if (page === currentPage) {
          collectDocument(document);
          finishOne();
          return;
        }

        var frame = document.createElement('iframe');
        frame.setAttribute('aria-hidden', 'true');
        frame.tabIndex = -1;
        frame.style.cssText = 'position:fixed; width:1px; height:1px; opacity:0; pointer-events:none; border:0; left:-9999px; top:-9999px;';
        temporaryFrames.push(frame);
        frame.addEventListener('load', function() {
          try {
            collectDocument(frame.contentDocument);
          } catch (error) {
            // The current page remains searchable even if a local browser blocks a frame.
          }
          finishOne();
        }, { once: true });
        frame.addEventListener('error', finishOne, { once: true });
        frame.src = encodeURI(page);
        document.body.appendChild(frame);
      });
    });

    return siteSearchIndexPromise;
  }

  var searchRequestId = 0;
  function runSearch(query) {
    var requestId = ++searchRequestId;
    var databasesReady = window.GenCoreDatabaseLoader ? window.GenCoreDatabaseLoader.ensureAll() : Promise.resolve();
    databasesReady.then(buildSiteSearchIndex).then(async function(siteSearchEntries) {
      // A cached search can outlive the session in another tab.
      if (siteSearchEntries.some(entry => entry.sectionId?.startsWith('sec-rep-')) && !await canReadRepairManual()) {
        siteSearchIndexPromise = null;
        siteSearchEntries = siteSearchEntries.filter(entry => !entry.sectionId?.startsWith('sec-rep-'));
      }
      if (requestId === searchRequestId) renderSearch(query, siteSearchEntries);
    });
  }

  function renderSearch(query, siteSearchEntries) {
    var lowerQuery = query.toLowerCase();
    
    // Create a space-insensitive regex
    var noSpaceQuery = query.replace(/\s+/g, '');
    if (!noSpaceQuery) return; // Prevent empty search
    var regexStr = noSpaceQuery.split('').map(function(c) {
      return c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('\\s*');
    var searchRegex = new RegExp(regexStr, 'i');
    var searchRegexGlobal = new RegExp('(' + regexStr + ')', 'gi');

    // Sections and feature cards both come from the same complete site index.
    var results = [];

    siteSearchEntries.forEach(function(entry) {
      if (entry.type === 'feature') return;
      var sectionId = entry.sectionId;

      // Skip if this sectionId is already in results (deduplication)
      if (results.some(function(r) { return r.type === 'section' && r.sectionId === sectionId; })) return;

      var titleText = entry.titleText;
      var contentText = entry.contentText;

      if (searchRegex.test(titleText) || searchRegex.test(contentText)) {
        var snippet = "";
        var matchObj = searchRegex.exec(contentText);
        var matchIndex = matchObj ? matchObj.index : -1;
        
        if (matchIndex !== -1) {
          var matchedLength = matchObj[0].length;
          var start = Math.max(0, matchIndex - 40);
          var end = Math.min(contentText.length, matchIndex + matchedLength + 80);
          snippet = (start > 0 ? "..." : "") + contentText.substring(start, end) + (end < contentText.length ? "..." : "");
          snippet = snippet.replace(searchRegexGlobal, '<mark style="background:rgba(124,58,237,0.15); color:var(--primary); border-radius:3px; padding:0 2px;">$1</mark>');
        } else {
          snippet = contentText.substring(0, 100) + "...";
        }
        var breadcrumb = entry.breadcrumb;
        results.push({ type: 'section', sectionId: sectionId, titleText: titleText, snippet: snippet, breadcrumb: breadcrumb });
      }
    });

    siteSearchEntries.filter(function(entry) { return entry.type === 'feature'; }).forEach(function(entry) {
      var featureKey = entry.featureKey;
      // Skip if already in results
      if (results.some(function(r) { return r.type === 'feature' && r.featureKey === featureKey; })) return;
      
      var titleText = entry.titleText;
      
      if (searchRegex.test(titleText) || searchRegex.test(entry.contentText || '')) {
        var bodyText = entry.contentText || titleText;
        var bodyMatch = searchRegex.exec(bodyText);
        var bodyStart = bodyMatch ? Math.max(0, bodyMatch.index - 40) : 0;
        var snippet = bodyText.slice(bodyStart, bodyStart + 160);
        if (bodyStart) snippet = '...' + snippet;
        snippet = snippet.replace(searchRegexGlobal, '<mark style="background:rgba(124,58,237,0.15); color:var(--primary); border-radius:3px; padding:0 2px;">$1</mark>');
        
        // Find breadcrumb from its parent section
        var breadcrumb = entry.breadcrumb;

        results.push({ type: 'feature', featureKey: featureKey, parentSectionId: entry.parentSectionId, titleText: "✨ " + titleText.substring(0, 30) + (titleText.length > 30 ? "..." : ""), snippet: snippet, breadcrumb: breadcrumb });
      }
    });

    // Show the search section & push to history
    var sections = document.querySelectorAll(".content-section");
    sections.forEach(function(s) { s.classList.remove("active"); });
    document.querySelectorAll(".nav-item").forEach(function(n) { n.classList.remove("active"); });
    document.getElementById("section-search").classList.add("active");
    // Push search state to browser history
    var searchHash = '#search:' + encodeURIComponent(query);
    if (window.location.hash === searchHash) history.replaceState({ searchQuery: query }, null, searchHash);
    else history.pushState({ searchQuery: query }, null, searchHash);

    // Update title/subtitle
    searchResultsTitle.textContent = '🔍 검색 결과: "' + query + '"';
    searchResultsSubtitle.textContent = results.length > 0
      ? results.length + '개의 결과가 발견되었습니다.'
      : '검색 결과가 없습니다.';

    var searchTitleTemplate = typeof getI18nText === 'function'
      ? getI18nText(currentLang, 'search-results-title', '🔍 Search results: "{query}"')
      : '🔍 Search results: "{query}"';
    var searchFoundTemplate = typeof getI18nText === 'function'
      ? getI18nText(currentLang, 'search-results-found', '{count} results found.')
      : '{count} results found.';
    var searchEmptyText = typeof getI18nText === 'function'
      ? getI18nText(currentLang, 'search-results-empty', 'No results found.')
      : 'No results found.';
    var searchTryAgainText = typeof getI18nText === 'function'
      ? getI18nText(currentLang, 'search-results-try-again', 'Try another keyword.')
      : 'Try another keyword.';

    searchResultsTitle.textContent = searchTitleTemplate.replace('{query}', query);
    searchResultsSubtitle.textContent = results.length > 0
      ? searchFoundTemplate.replace('{count}', results.length)
      : searchEmptyText;

    if (results.length > 0) {
      searchResultsGrid.innerHTML = results.map(function(res) {
        var breadcrumbHtml = res.breadcrumb
          ? '<div style="font-size:11px; color:var(--primary); margin-bottom:6px; font-weight:500; opacity:0.8;">' + res.breadcrumb + '</div>'
          : '';
        return '<div class="search-card" data-type="' + res.type + '" data-target="' + (res.sectionId || res.featureKey) + '" data-parent="' + (res.parentSectionId || '') + '" style="' +
          'background: var(--bg-card);' +
          'border: 1px solid var(--border);' +
          'border-radius: 12px;' +
          'padding: 20px 22px;' +
          'cursor: pointer;' +
          'transition: box-shadow 0.2s, transform 0.2s, border-color 0.2s;' +
          '">' +
          breadcrumbHtml +
          '<div style="font-size: 15px; font-weight: 700; color: #222; margin-bottom: 8px;">' + res.titleText + '</div>' +
          '<div style="font-size: 13px; color: var(--text-muted); line-height: 1.6;">' + res.snippet + '</div>' +
          '</div>';
      }).join('');

      // Attach click + hover to cards
      Array.from(searchResultsGrid.querySelectorAll('.search-card')).forEach(function(card) {
        card.addEventListener('mouseenter', function() {
          card.style.boxShadow = '0 6px 20px rgba(124,58,237,0.15)';
          card.style.transform = 'translateY(-2px)';
          card.style.borderColor = 'var(--primary)';
        });
        card.addEventListener('mouseleave', function() {
          card.style.boxShadow = '';
          card.style.transform = '';
          card.style.borderColor = 'var(--border)';
        });
        card.addEventListener('click', function() {
          var type = card.dataset.type;
          var targetId = card.dataset.target;
          var sectionToOpen = type === 'feature' ? card.dataset.parent : targetId;
          if (type === 'feature') {
            var featurePage = getSectionPage(sectionToOpen);
            var currentPage = decodeURIComponent(window.location.pathname).split('/').pop() || 'index.html';
            if (featurePage && featurePage !== currentPage) {
              window.location.assign(encodeURI(featurePage) + '#feature-' + encodeURIComponent(targetId));
              return;
            }
          }
          
          // Show the section
          showSection(sectionToOpen);
          
          // Expand sidebar parents
          var navItem = document.querySelector('.nav-item[data-section="' + sectionToOpen + '"]');
          if (navItem) {
            var cur = navItem.closest('.sub-menu');
            while (cur) {
              cur.classList.add('open');
              if (cur.parentElement.classList.contains('nav-parent')) {
                cur.parentElement.classList.add('open');
              }
              cur = cur.parentElement.closest('.sub-menu');
            }
          }
          
          // Open the modal if it's a feature
          if (type === 'feature' && typeof window.openFeatureModal === 'function') {
            window.openFeatureModal(targetId, sectionToOpen);
          }
        });
      });
    } else {
      searchResultsGrid.innerHTML =
        '<div style="grid-column:1/-1; text-align:center; padding:60px 20px; color:var(--text-muted);">' +
        '<div style="font-size:48px; margin-bottom:16px;">🔍</div>' +
        '<div style="font-size:16px; font-weight:600; color:#444; margin-bottom:8px;">검색 결과가 없습니다</div>' +
        '<div style="font-size:13px;">다른 키워드로 다시 시도해 보세요.</div>' +
        '</div>';
      searchResultsGrid.innerHTML =
        '<div style="grid-column:1/-1; text-align:center; padding:60px 20px; color:var(--text-muted);">' +
        '<div style="font-size:48px; margin-bottom:16px;">🔍</div>' +
        '<div style="font-size:16px; font-weight:600; color:#444; margin-bottom:8px;">' + searchEmptyText + '</div>' +
        '<div style="font-size:13px;">' + searchTryAgainText + '</div>' +
        '</div>';
    }
  }
});

// M AI°와 MillFix의 hyperDENT 사용 방법은 공용 섹션 하나를 사용합니다.
(() => {
  const sharedSectionId = 'sec-mf-hd-features';
  const legacySectionId = 'sec-mai-hd-features';
  const maiMenu = document.getElementById('menu-sec-mai-hd-features');

  if (maiMenu) maiMenu.dataset.section = sharedSectionId;

  const redirectLegacyHash = () => {
    if (window.location.hash !== `#${legacySectionId}`) return;
    history.replaceState(null, '', `#${sharedSectionId}`);
    // showSection은 기존 초기화 범위 안에 있으므로, 공용 메뉴를 통해
    // 같은 기존 이동 흐름을 실행합니다.
    window.setTimeout(() => {
      (document.getElementById('menu-sec-mf-hd-features') ||
        document.getElementById('menu-sec-mai-hd-features'))?.click();
    }, 60);
  };

  redirectLegacyHash();
  window.addEventListener('hashchange', redirectLegacyHash);
})();
