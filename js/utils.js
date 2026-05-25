/* ========================================
   utils.js — formatters & shared helpers
   exposes: window.Utils
   ======================================== */
(function () {
  'use strict';

  const CURRENCY_SYMBOLS = { usd: '$', idr: 'Rp ', eur: '€', btc: '₿' };

  /** Format a number with currency symbol + abbreviation (T/B/M). */
  function fmt(n, cur = 'usd') {
    if (n == null || isNaN(n)) return '—';
    const sym = CURRENCY_SYMBOLS[cur] || '$';
    const abs = Math.abs(n);
    if (abs >= 1e12) return sym + (n / 1e12).toFixed(2) + 'T';
    if (abs >= 1e9)  return sym + (n / 1e9).toFixed(2)  + 'B';
    if (abs >= 1e6)  return sym + (n / 1e6).toFixed(2)  + 'M';
    if (abs >= 1)    return sym + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
    return sym + n.toLocaleString('en-US', { maximumFractionDigits: 8 });
  }

  /** Color-coded percentage with arrow. */
  function pct(n) {
    if (n == null || isNaN(n)) return '<span>—</span>';
    const cls = n >= 0 ? 'pos' : 'neg';
    const arrow = n >= 0 ? '▲' : '▼';
    return `<span class="${cls}">${arrow} ${Math.abs(n).toFixed(2)}%</span>`;
  }

  /** Funding rate (already a fraction, e.g. 0.0001 → +0.0100%). */
  function fundingFmt(r) {
    if (r == null) return '<span>—</span>';
    const p = r * 100;
    const cls = p >= 0 ? 'pos' : 'neg';
    return `<span class="${cls}">${p >= 0 ? '+' : ''}${p.toFixed(4)}%</span>`;
  }

  /** Inline SVG sparkline from price array. */
  function sparkline(prices) {
    if (!prices || !prices.length) return '';
    const w = 120, h = 36;
    const min = Math.min(...prices), max = Math.max(...prices);
    const range = max - min || 1;
    const pts = prices.map((p, i) => {
      const x = (i / (prices.length - 1)) * w;
      const y = h - ((p - min) / range) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const color = prices[prices.length - 1] >= prices[0] ? '#0ecb81' : '#f6465d';
    return `<svg class="spark" viewBox="0 0 ${w} ${h}"><polyline fill="none" stroke="${color}" stroke-width="1.5" points="${pts}"/></svg>`;
  }

  /** Generic numeric/string sort comparator. */
  function compareBy(key, dir) {
    return (a, b) => {
      const va = a[key], vb = b[key];
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'string') return va.localeCompare(vb) * dir;
      return (va - vb) * dir;
    };
  }

  window.Utils = { fmt, pct, fundingFmt, sparkline, compareBy };
})();
