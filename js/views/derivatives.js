/* ========================================
   views/derivatives.js — Derivatives tab
   exposes: window.DerivView
   ======================================== */
(function () {
  'use strict';

  const { fmt, pct, fundingFmt, compareBy } = window.Utils;
  const state = window.AppState.deriv;

  const $rows   = () => document.getElementById('rows-deriv');
  const $status = () => document.getElementById('status-deriv');
  const $search = () => document.getElementById('search-d');
  const $limit  = () => document.getElementById('limit-d');
  const $totalOi = () => document.getElementById('g-oi');

  /** Pull tickers + premiums, build a top-N USDT perp list, enrich each with OI. */
  async function load() {
    const status = $status();
    status.className = 'status';
    status.textContent = 'Fetching futures data…';
    try {
      const [tickers, premiums] = await Promise.all([
        window.Binance.fetchTickers24h(),
        window.Binance.fetchPremiumIndex(),
      ]);
      const premMap = Object.fromEntries(premiums.map(p => [p.symbol, p]));

      const limit = parseInt($limit().value, 10) || 50;
      const perps = tickers
        .filter(t => t.symbol.endsWith('USDT') && premMap[t.symbol])
        .map(t => ({
          symbol: t.symbol,
          base: t.symbol.replace(/USDT$/, ''),
          markPrice: parseFloat(premMap[t.symbol].markPrice),
          priceChangePercent: parseFloat(t.priceChangePercent),
          fundingRate: parseFloat(premMap[t.symbol].lastFundingRate),
          quoteVolume: parseFloat(t.quoteVolume),
        }))
        .sort((a, b) => b.quoteVolume - a.quoteVolume)
        .slice(0, limit);

      status.textContent = `Fetching OI for ${perps.length} symbols…`;

      const enriched = await Promise.all(perps.map(async (p, i) => {
        const oi = await window.Binance.enrichWithOI(p.symbol, p.markPrice);
        return { rank: i + 1, ...p, ...oi };
      }));

      state.data = enriched;
      $totalOi().textContent = fmt(enriched.reduce((s, x) => s + (x.oiUsd || 0), 0), 'usd');
      render();
      status.className = 'status';
      status.textContent = `Updated ${new Date().toLocaleTimeString()} · ${enriched.length} perps`;
    } catch (e) {
      status.className = 'status err';
      status.textContent = `Error: ${e.message}`;
    }
  }

  function render() {
    const q = $search().value.toLowerCase().trim();
    const rows = state.data
      .filter(r => !q || r.symbol.toLowerCase().includes(q) || r.base.toLowerCase().includes(q))
      .slice()
      .sort(compareBy(state.sortKey, state.sortDir));

    if (rows.length === 0) {
      $rows().innerHTML = '<tr><td colspan="8" class="status">No results</td></tr>';
      return;
    }

    $rows().innerHTML = rows.map((r, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>
          <div class="coin">
            <div>${r.base}<div class="sym">${r.symbol}</div></div>
          </div>
        </td>
        <td>${fmt(r.markPrice, 'usd')}</td>
        <td>${pct(r.priceChangePercent)}</td>
        <td>${fundingFmt(r.fundingRate)}</td>
        <td>${fmt(r.oiUsd, 'usd')}</td>
        <td>${pct(r.oiChange24h)}</td>
        <td>${fmt(r.quoteVolume, 'usd')}</td>
      </tr>
    `).join('');
  }

  function bind() {
    document.querySelectorAll('th[data-sort-d]').forEach(th => {
      th.addEventListener('click', () => {
        const k = th.dataset.sortD;
        state.sortDir = (state.sortKey === k) ? -state.sortDir : -1;
        state.sortKey = k;
        render();
      });
    });
    $search().addEventListener('input', render);
    $limit().addEventListener('change', () => {
      state.limit = parseInt($limit().value, 10);
      load();
    });
    document.getElementById('refresh-d').addEventListener('click', load);
  }

  window.DerivView = { bind, load, render };
})();
