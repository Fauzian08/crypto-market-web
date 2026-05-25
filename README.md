# 📊 Crypto Market Web

Dashboard data market crypto real-time. Static site, no build step.

**Live:** https://fauzian08.github.io/crypto-market-web/

## Fitur

**Spot (CoinGecko)**
- Top 100 coin by market cap
- Global stats: total mcap, 24h volume, BTC dominance
- Sparkline 7 hari per coin
- Multi-currency: USD, IDR, EUR, BTC
- Sort & search

**Derivatives (Binance USDT-M Futures)**
- Open Interest (USD) per perp
- Funding rate (8h)
- OI 24h delta % (positioning leading indicator)
- Total OI di global stats
- Top 30 / 50 / 100 by volume

Auto-refresh tiap 60 detik. Dark theme, responsive.

## Struktur Project

```
crypto-market-web/
├── index.html              # markup only
├── css/
│   ├── base.css            # reset + design tokens (warna, spacing)
│   ├── layout.css          # grid & page sections
│   └── components.css      # card, table, tabs, badges
├── js/
│   ├── utils.js            # formatters (fmt, pct, sparkline, compareBy)
│   ├── state.js            # window.AppState — single source of truth
│   ├── api/
│   │   ├── coingecko.js    # spot data client
│   │   └── binance.js      # futures + OI client
│   ├── views/
│   │   ├── spot.js         # Spot tab controller
│   │   └── derivatives.js  # Derivatives tab controller
│   └── app.js              # bootstrap, tabs, refresh timers
└── README.md
```

Setiap modul expose satu namespace global (`window.CoinGecko`, `window.SpotView`, dst). Load order ditentukan di `index.html`.

## Cara Pakai

### Lokal
```bash
git clone https://github.com/Fauzian08/crypto-market-web.git
cd crypto-market-web
python3 -m http.server 8765
# buka http://localhost:8765
```

### Deploy (GitHub Pages)
1. **Settings** → **Pages**
2. Source: **Deploy from a branch** → `main` / `/ (root)`
3. Save → ~1 menit

## Catatan

- Binance API geo-block di beberapa region. Kalau tab Derivatives error, IP kena block — perlu proxy atau ganti source.
- CoinGecko free tier rate-limit ~10-30 req/min. Refresh 60s aman.

## Lisensi

MIT
