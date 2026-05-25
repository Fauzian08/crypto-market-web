# 📊 Crypto Market Web

Dashboard data market crypto real-time pakai CoinGecko API. Single-page app, no backend, no build step.

## Fitur

- Top 100 coin by market cap
- Global stats (total market cap, 24h volume, BTC dominance, active coins)
- Sparkline 7 hari per coin
- Sort semua kolom (rank, price, %, volume, mcap)
- Search by name/symbol
- Multi-currency: USD, IDR, EUR, BTC
- Auto-refresh tiap 60 detik
- Dark theme, responsive (mobile-friendly)

## Cara Pakai

### Lokal
```bash
git clone https://github.com/Fauzian08/crypto-market-web.git
cd crypto-market-web
python3 -m http.server 8765
# buka http://localhost:8765
```

Atau langsung buka `index.html` di browser.

### Deploy via GitHub Pages (gratis)
1. Buka **Settings** → **Pages**
2. Source: **Deploy from a branch** → `main` / `/ (root)`
3. Save → tunggu ~1 menit
4. URL: `https://fauzian08.github.io/crypto-market-web/`

## Stack

- HTML + CSS + Vanilla JS (no framework)
- API: [CoinGecko Public API](https://www.coingecko.com/api) (no auth, free tier)

## Lisensi

MIT
