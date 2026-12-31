# WAQT — وَقْـت

An Arabic-first (RTL) watch storefront — a static HTML, CSS and JavaScript site with no build step.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Arabic RTL](https://img.shields.io/badge/Language-Arabic%20RTL-2ea44f)

![WAQT storefront banner](./assets/banners/waqt-home-original.jpg)

## What is WAQT?

WAQT (وَقْـت — "time") is the storefront for a watch brand, written entirely in hand-authored HTML, CSS and vanilla JavaScript. The interface is Arabic-first — `lang="ar" dir="rtl"` from the root, Cairo typography and EGP price formatting — and every asset (fonts, flags, product photos) is served locally, with no external requests. The site spans 31 pages and 370 files, split into 41 stylesheets and 11 scripts.

## Core Features

- **Browse & discover** — shop catalogue with filtering and sorting, site-wide search, and six product pages with image galleries.
- **Cart & checkout** — persistent cart plus a multi-step checkout covering order details, delivery, payment method and confirmation.
- **Payment** — mobile wallet, card, or cash on delivery, with a manual transfer screen and copy-to-clipboard details.
- **Accounts** — demo sign-in, account dashboard, order history, saved addresses and reviews.
- **Brand & support** — about, contact with a country phone selector, plus shipping, returns, terms, privacy and policy pages.
- **Responsive RTL UI** — mobile navigation drawer, animated homepage sections, and accessible, keyboard-friendly markup.

## Quick Structure

```text
├── index.html   # Homepage
├── pages/       # 30 subpages: catalogue & products, checkout, account, policies
├── css/         # 41 stylesheets: core layer + route-scoped page styles
├── js/          # 11 scripts: product catalogue, core runtime, checkout steps
├── assets/      # Product photos, banner, logo, Cairo fonts, flags, icons
└── README.md
```

## Run Locally

```bash
git clone https://github.com/AmrElnegery/WAQT.git
cd WAQT
python3 -m http.server 8000    # then open http://localhost:8000
```

Or in VS Code, install *Live Server* and choose **Open with Live Server** on `index.html`.

Use a local server rather than opening the file directly — browsers restrict cart and session storage on `file://` origins.

## Current Limitations

- Front-end only: no backend, database or server-side validation.
- Authentication is simulated in browser storage — per-browser, not secure, not synced.
- Payment is manual (transfer instructions or COD); no live payment gateway is integrated.
- Coupons, order tracking and review submission are interface only.

## License

© WAQT — All rights reserved. This is a private, proprietary project; no open-source licence is granted.
The bundled Cairo font and country flag set ship under their own licences, included in `assets/fonts/` and `assets/flags/`.
