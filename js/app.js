/* ========================================
   app.js — bootstrap, tabs, refresh timers
   ======================================== */
(function () {
  'use strict';

  const REFRESH_MS = 60_000;

  function setupTabs() {
    document.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
        document.querySelectorAll('.pane').forEach(x => x.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('pane-' + tab.dataset.pane).classList.add('active');

        // lazy-load deriv data on first activation
        if (tab.dataset.pane === 'deriv' && window.AppState.deriv.data.length === 0) {
          window.DerivView.load();
        }
      });
    });
  }

  function startTimers() {
    // spot: always refresh
    setInterval(() => {
      window.SpotView.loadGlobal();
      window.SpotView.loadMarkets();
    }, REFRESH_MS);

    // deriv: only refresh while its pane is visible
    setInterval(() => {
      if (document.getElementById('pane-deriv').classList.contains('active')) {
        window.DerivView.load();
      }
    }, REFRESH_MS);
  }

  function init() {
    window.SpotView.bind();
    window.DerivView.bind();
    setupTabs();
    window.SpotView.loadGlobal();
    window.SpotView.loadMarkets();
    window.DerivView.load();
    startTimers();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
