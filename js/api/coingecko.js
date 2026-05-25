/* ========================================
   api/coingecko.js — CoinGecko REST client
   exposes: window.CoinGecko
   ======================================== */
(function () {
  'use strict';

  const BASE = 'https://api.coingecko.com/api/v3';

  async function fetchJson(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  /** Global market stats. */
  async function fetchGlobal() {
    const j = await fetchJson(`${BASE}/global`);
    return j.data;
  }

  /** Top coins by market cap with sparkline + multi-window % change. */
  async function fetchMarkets(currency = 'usd', perPage = 100) {
    const params = new URLSearchParams({
      vs_currency: currency,
      order: 'market_cap_desc',
      per_page: String(perPage),
      page: '1',
      sparkline: 'true',
      price_change_percentage: '1h,24h,7d',
    });
    return fetchJson(`${BASE}/coins/markets?${params}`);
  }

  window.CoinGecko = { fetchGlobal, fetchMarkets };
})();
