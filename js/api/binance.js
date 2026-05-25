/* ========================================
   api/binance.js — Binance USDT-M Futures
   exposes: window.Binance
   ======================================== */
(function () {
  'use strict';

  const BASE = 'https://fapi.binance.com';

  async function fetchJson(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  /** All 24h tickers. */
  function fetchTickers24h() {
    return fetchJson(`${BASE}/fapi/v1/ticker/24hr`);
  }

  /** All mark prices + funding rates. */
  function fetchPremiumIndex() {
    return fetchJson(`${BASE}/fapi/v1/premiumIndex`);
  }

  /** Current open interest (in base coin). */
  function fetchOpenInterest(symbol) {
    return fetchJson(`${BASE}/fapi/v1/openInterest?symbol=${symbol}`);
  }

  /** Historical OI (1d period, returns N samples). */
  function fetchOpenInterestHist(symbol, period = '1d', limit = 2) {
    return fetchJson(`${BASE}/futures/data/openInterestHist?symbol=${symbol}&period=${period}&limit=${limit}`);
  }

  /**
   * Build a per-symbol enriched record (OI in USD + 24h delta).
   * Returns null on failure (so callers can keep the row with placeholders).
   */
  async function enrichWithOI(symbol, markPrice) {
    try {
      const [oiRes, histRes] = await Promise.all([
        fetchOpenInterest(symbol),
        fetchOpenInterestHist(symbol, '1d', 2),
      ]);
      const oiCoin = parseFloat(oiRes.openInterest);
      const oiUsd = oiCoin * markPrice;
      let oiChange24h = null;
      if (Array.isArray(histRes) && histRes.length >= 2) {
        const oldOI = parseFloat(histRes[0].sumOpenInterest);
        const newOI = parseFloat(histRes[histRes.length - 1].sumOpenInterest);
        if (oldOI > 0) oiChange24h = ((newOI - oldOI) / oldOI) * 100;
      }
      return { oiCoin, oiUsd, oiChange24h };
    } catch (e) {
      return { oiCoin: null, oiUsd: null, oiChange24h: null };
    }
  }

  window.Binance = {
    fetchTickers24h,
    fetchPremiumIndex,
    fetchOpenInterest,
    fetchOpenInterestHist,
    enrichWithOI,
  };
})();
