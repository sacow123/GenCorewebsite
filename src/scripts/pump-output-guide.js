(() => {
  const modal = document.getElementById('pump-output-guide-modal');
  if (!modal) return;
  const route = '#modal-pump-output';
  const fallback = '#sec-rep-mai-parts-guide';
  function stopMedia() {
    modal.querySelectorAll('video').forEach(video => video.pause());
    modal.querySelectorAll('iframe').forEach(frame => frame.removeAttribute('src'));
  }
  window.openPumpOutputGuide = function () {
    modal.style.display = 'flex';
    const frame = modal.querySelector('[data-pump-youtube]');
    if (!frame.hasAttribute('src')) frame.src = frame.dataset.src;
    modal.querySelector('.pump-guide-body').scrollTop = 0;
    if (location.hash !== route) history.pushState(null, '', route);
    modal.querySelector('[data-pump-close]').focus({preventScroll:true});
  };
  function close() {
    modal.style.display = 'none';
    stopMedia();
    if (location.hash === route) history.replaceState(null, '', fallback);
  }
  modal.querySelectorAll('[data-pump-close]').forEach(button => button.addEventListener('click', close));
  modal.addEventListener('click', event => { if (event.target === modal) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && modal.style.display === 'flex') close(); });
  function syncRoute() {
    if (location.hash === route) window.openPumpOutputGuide();
    else if (modal.style.display === 'flex') { modal.style.display = 'none'; stopMedia(); }
  }
  window.addEventListener('hashchange', syncRoute);
  window.addEventListener('popstate', syncRoute);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncRoute, {once:true});
  else syncRoute();
})();
