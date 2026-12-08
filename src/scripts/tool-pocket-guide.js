(() => {
  const modal = document.getElementById('tool-pocket-guide-modal');
  if (!modal) return;
  const route = '#modal-tool-pocket';
  const fallback = '#sec-rep-mf-parts-guide';
  function pause() { modal.querySelectorAll('video').forEach(video => video.pause()); }
  window.openToolPocketGuide = function () {
    modal.style.display = 'flex';
    modal.querySelector('.tool-pocket-guide-body').scrollTop = 0;
    if (location.hash !== route) history.pushState(null, '', route);
    modal.querySelector('[data-tool-pocket-close]').focus({preventScroll:true});
  };
  function close() {
    modal.style.display = 'none';
    pause();
    if (location.hash === route) history.replaceState(null, '', fallback);
  }
  modal.querySelectorAll('[data-tool-pocket-close]').forEach(button => button.addEventListener('click', close));
  modal.addEventListener('click', event => { if (event.target === modal) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && modal.style.display === 'flex') close(); });
  function sync() {
    if (location.hash === route) window.openToolPocketGuide();
    else if (modal.style.display === 'flex') { modal.style.display = 'none'; pause(); }
  }
  window.addEventListener('hashchange', sync);
  window.addEventListener('popstate', sync);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync, {once:true});
  else sync();
})();
