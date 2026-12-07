# 💱 Currency Converter with API Integration

A responsive web application that converts between 37 world currencies using **live exchange rates** from a public REST API. Built with plain HTML, CSS and JavaScript — no frameworks, no build step, no API key.

The design follows the provided Figma mockup (*Currency Converter (Community)*). The mockup only contained a mobile (Android) layout, so a matching **desktop version** was designed with the same visual language (colors, card, typography, controls).

| Figma reference (mobile) | Implementation (mobile) | Implementation (desktop) |
|---|---|---|
| ![figma](docs/figma-reference-1.png) | ![mobile](docs/screenshot-mobile.png) | ![desktop](docs/screenshot-desktop.png) |

## ✨ Features

**Core (from the Figma design)**
- Amount input and instantly converted amount
- "From" / "To" currency selectors with round country flags
- Swap button (animated)
- "Indicative Exchange Rate" line, e.g. `1 SGD = 0.7367 USD`
- Soft lavender-to-grey gradient background, white rounded card, navy `#26278D` accents, Roboto font

**API integration**
- Live rates from [open.er-api.com](https://www.exchangerate-api.com/docs/free) (free, no key, CORS-enabled)
- 7-day trend chart from [Frankfurter](https://frankfurter.dev) (European Central Bank data)
- Error handling for network failures, invalid responses and unsupported pairs
- Race-condition protection (stale responses are ignored)

**Extra improvements**
- 🔎 Searchable currency picker (by code, name or country)
- 📈 7-day trend chart drawn on `<canvas>` with % change
- ⭐ Popular rates panel — click to switch the target currency
- 🕘 Recent conversions history (last 5, saved in `localStorage`, click to restore)
- 🌙 Dark mode (remembers choice, respects system preference)
- 📋 "Copy result" and "Copy link" buttons; shareable URLs like `?from=SGD&to=USD&amount=1000`
- ⚡ 30-minute rate cache and **offline fallback** to last saved rates
- ⌨️ Keyboard support (Enter to select, Esc to close picker)
- ✅ Input validation (digits and one decimal point only; error highlight)
- 📱 Fully responsive — mobile layout matches the Figma frame, desktop uses a two-column dashboard

## 🧰 Tech stack

- HTML5, CSS3 (custom properties, grid, flexbox, media queries)
- Vanilla JavaScript (ES2020, `fetch`, `async/await`, `localStorage`, Canvas API)
- Google Fonts (Roboto), flagcdn.com (flag images)

## 🚀 Installation & launch

No dependencies are required.

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/currency-converter.git
cd currency-converter

# 2. Run it — option A: just open the file
open index.html            # macOS  (Windows: start index.html)

# option B: run a local server (recommended)
python3 -m http.server 8000
# then open http://localhost:8000
```

An internet connection is needed for live rates, fonts and flags.

### Deploy to GitHub Pages (optional)
1. Push the project to GitHub.
2. *Settings → Pages → Branch: `main` / root → Save*.
3. The site will be available at `https://<your-username>.github.io/currency-converter/`.

## 🗂 Project structure

```
currency-converter/
├── index.html          # markup
├── css/style.css       # styles (light/dark themes, responsive)
├── js/
│   ├── currencies.js   # currency list + flag mapping
│   └── app.js          # API calls, conversion logic, UI, chart
├── docs/               # Figma references, screenshots, presentation
├── README.md
└── LICENSE
```

## 🔌 API details

| Purpose | Endpoint |
|---|---|
| Latest rates | `GET https://open.er-api.com/v6/latest/{BASE}` |
| Historical series | `GET https://api.frankfurter.dev/v1/{start}..{end}?base={FROM}&symbols={TO}` |

Conversion: `result = amount × rates[TO]` where `rates` are relative to the selected base currency.

## ⚠️ Notes

- Rates are **indicative** and not suitable for financial transactions.
- The trend chart uses ECB data, so it is unavailable for currencies the ECB does not publish (e.g. KGS, KZT) — the app shows a message instead.

## 📄 License

MIT — see [LICENSE](LICENSE).
