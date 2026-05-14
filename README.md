# owlos-template-autorepair

A modern, dark-themed **auto repair shop website template** — three pages, mobile-friendly,
100% self-contained, GDPR compliant out of the box.

> **Template demo** — replace all placeholder content (business name, phone, address,
> prices, photos) before deploying as a real website.

---

## Features

- **3 pages** — Home (`index.html`), Services & Prices (`sluzby.html`), Contact (`kontakt.html`)
- **Dark industrial design** — orange brand accent (#f97316), clean typography
- **Self-hosted fonts** — Barlow Condensed + Inter loaded from `/fonts/` (woff2);
  zero requests to Google Fonts or any external CDN
- **No analytics, no tracking** — zero external HTTP requests at page load
- **Optional Google Sheets integration** — live service prices via `js/sheets.js`;
  works in demo mode with built-in fallback data when `SHEET_ID` is not configured
- **Demo disclaimer banner** — fixed-position notice with localStorage dismissal;
  remove the banner block before going live
- **MIT License** — use freely, replace `[Your Company Name]` in `LICENSE`

---

## Quick Start

1. Download or clone this repository
2. Open `index.html` in your browser — no build step required
3. Replace placeholder content:
   - Business name, phone, email, address (search for `Novák` / `000 000`)
   - Update `<meta name="author">` in all three HTML files
   - Replace `© 2026 Your Company Name` in all three footers
   - Remove the `<!-- Demo disclaimer -->` block from all three files (or just dismiss it once — it uses `localStorage`)
4. Optionally connect Google Sheets for live prices (see `js/sheets.js`)
5. Deploy: upload all files to any static web host

---

## Browser Support

Chrome 90+, Firefox 88+, Safari 14+, Edge 90+.

---

## GDPR Notice

This template is designed for use in the EU/EEA and follows GDPR best practices:

- **Fonts** — fully self-hosted (woff2 in `/fonts/`); no Google Fonts CDN requests
- **No analytics** — no Google Analytics, Matomo, Hotjar, or similar scripts are included
- **No tracking pixels** — no Facebook Pixel or third-party pixels
- **No contact form backend** — the contact form (`kontakt.html`) does not submit data
  anywhere in demo mode; you must connect your own backend or form service
- **Google Sheets (optional)** — if you configure `SHEET_ID` in `js/sheets.js`, the page
  will send requests to `docs.google.com` on every load (Google LLC, USA). Before enabling:
  - Disclose this transfer in your Privacy Policy
  - Obtain user consent if required in your jurisdiction
  - Consider self-hosting the price data as a static JSON instead

---

## Disclaimer

This is a **template** — a starting point for a real website. The business name, phone
numbers, addresses, prices, and images are fictional placeholders. owlos.sk provides
this template as-is, with no warranty. The licensee is responsible for all content,
legal compliance, and data protection obligations of the deployed website.

---

## License

MIT License — see [LICENSE](LICENSE).
Replace `[Your Company Name]` in `LICENSE` with your actual company or personal name.

---

## Third-Party Credits

| Asset | License | Source |
|---|---|---|
| Barlow Condensed | SIL Open Font License 1.1 | Jeremy Tribby via Google Fonts |
| Inter | SIL Open Font License 1.1 | Rasmus Andersson |

---

Designed with ♥ by [owlos.sk](https://owlos.sk)
