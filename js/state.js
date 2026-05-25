/* ========================================
   state.js — single source of truth
   exposes: window.AppState
   ======================================== */
(function () {
  'use strict';

  window.AppState = {
    spot: {
      data: [],
      currency: 'usd',
      sortKey: 'market_cap_rank',
      sortDir: 1,
    },
    deriv: {
      data: [],
      sortKey: 'oiUsd',
      sortDir: -1,
      limit: 50,
    },
  };
})();
