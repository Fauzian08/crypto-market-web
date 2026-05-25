/* ========================================
   views/spot.js — Spot tab controller
   exposes: window.SpotView
   ======================================== */
(function () {
  'use strict';

  const { fmt, pct, sparkline, compareBy } = window.Utils;
  const state = window.AppState.spot;

  const $rows   = () => document.getElementById('rows-spot');
  const $status = () => document.getElementById('status-spot');
  const $search = () => document.getElementById('search');

  /** Fetch global stats and update top cards. */
  async function loadGlobal() {
    try {
      const g = await window.CoinGecko.fetchGlobal();
      document.getElementById('g-mcap').textContent = fmt(g.total_market_cap[state.currency], state.currency);
      document.getElementById('g-vol').textContent  = fmt(g.total_volume[state.currency], state.currency);
      document.getElementById('g-btc').textContent  = g.market_cap_percentage.btc.toFixed(2) + '%';
    } catch (e) {
      console.error('global stats failed', e);
    }
  }

  /** Fetch top-100 markets and render. */
  async function loadMarkets() {
    const status = $status();
    status.className = 'status';
    status.textContent = 'Fetching…';
    try {
      state.data = await window.CoinGecko.fetchMarkets(state.currency, 100);
      render();
      status.textContent = `Updated ${new Date().toLocaleTimeString()}`;
    } catch (e) {
      status.className = 'status err';
      status.textContent = `Error: ${e.message} (CoinGecko rate limit? coba refresh)`;
    }
  }

  function render() {
    const q = $search().value.toLowerCase().trim();
    const rows = state.data
      .filter(c => !q || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q))
      .slice()
      .sort(compareBy(state.sortKey, state.sortDir));

    if (rows.length === 0) {
      $rows().innerHTML = '<tr><td colspan="9" class="status">No results</td></tr>';
      return;
    }

    $rows().innerHTML = rows.map(c => `
      <tr>
        <td>${c.market_cap_rank ?? '—'}</td>
        <td>
          <div class="coin">
            <img src="${c.image}" alt="">
            <div>${c.name}<div class="sym">${c.symbol}</div></div>
          </div>
        </td>
        <td>${fmt(c.current_price, state.currency)}</td>
        <td>${pct(c.price_change_percentage_1h_in_currency)}</td>
        <td>${pct(c.price_change_percentage_24h)}</td>
        <td>${pct(c.price_change_percentage_7d_in_currency)}</td>
        <td>${fmt(c.total_volume, state.currency)}</td>
        <td>${fmt(c.market_cap, state.currency)}</td>
        <td>${sparkline(c.sparkline_in_7d?.price)}</td>
      </tr>
    `).join('');
  }

  function bind() {
    document.querySelectorAll('th[data-sort]').forEach(th => {
      th.addEventListener('click', () => {
        const k = th.dataset.sort;
        state.sortDir = (state.sortKey === k) ? -state.sortDir : -1;
        state.sortKey = k;
        render();
      });
    });
    $search().addEventListener('input', render);
    document.getElementById('currency').addEventListener('change', e => {
      state.currency = e.target.value;
      loadGlobal();
      loadMarkets();
    });
    document.getElementById('refresh').addEventListener('click', () => {
      loadGlobal();
      loadMarkets();
    });
  }

  window.SpotView = { bind, loadGlobal, loadMarkets, render };
})();
