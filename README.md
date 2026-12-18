# SoleShift · Quickeee sneaker store

SoleShift takes a shopper from browsing 12 sneakers to a downloadable receipt in five screens. Search by brand, filter by UK size, save a pair, compare six coupons and try a simulated checkout. The bag survives a page refresh.

[Watch the 70-second walkthrough](docs/walkthrough.webm) · [View screenshots](#screenshots) · [Read the design notes](docs/design.md)

<img src="docs/screenshots/desktop/1-shop.png" alt="SoleShift storefront with the Fresh Drops collection, filters and sneaker grid" width="640">

## Stack

| Layer | Tools |
| --- | --- |
| Storefront | React 19, Tailwind CSS 4, Vite, Lucide icons |
| API | Node.js, Express 5, Zod request validation |
| Database | MongoDB Community Server and Mongoose |
| Tests | Node.js test runner and Playwright with Chromium |

The MERN app and the browser-only demo share the same pricing rules and catalog. Payments are simulated in both modes. No API keys or payment credentials are required.

## Run locally

Use Node.js 22.12+ and npm. From the repository root, install both workspaces once with `npm ci`. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

Choose one mode and open [the store](http://127.0.0.1:5173/). Press Ctrl+C to stop before switching modes.

### Browser-only demo

This is the quickest way to review the five screens. It uses local product data and needs no database.

```sh
npm run mock
```

### MERN app

Install MongoDB Community Server. The launcher uses `MONGOD_BIN` when set to the absolute path of the executable. Otherwise it checks the standard MongoDB 9.0 Windows installation and falls back to `mongod` on PATH.

```sh
npm run dev
```

The launcher starts a project-specific MongoDB instance, seeds missing products and coupons, then starts Express and Vite. Vite proxies `/api` to `http://127.0.0.1:41671`. No database URL or running MongoDB service is needed.

### Other commands

| Command | Purpose |
| --- | --- |
| `npm run build` | Build the API-backed frontend in `client/dist` |
| `npm run build:mock` | Build a standalone static site in `client/dist-mock` |
| `npm run dev -w server` | Run only MongoDB and Express |
| `npm run dev -w client` | Run only the Vite dev server |
| `npm test` | Run pricing, payment and Express/MongoDB tests |
| `npm run test:e2e` | Test the built MERN version in headless Chromium |

## Walkthrough

1. Select the Nike Dunk Low Retro, choose UK 8 and add it to your bag.
2. Open the bag and try changing the quantity or size. Identical pairs merge. Removing an item can be undone.
3. Open coupons and apply **KICKS15**. A ₹4,499 pair saves ₹675, making the payable amount ₹3,824 with free delivery.
4. Choose an address, then use a simulated payment option. Use only the dummy values below.
5. Download the receipt and continue shopping. The order snapshot is separate from the bag, so refreshing the confirmation page keeps the receipt.

| Method | Test input |
| --- | --- |
| UPI | Pick an app or use `shopper@upi`. Use `fail@upi` to exercise failure and retry. |
| Card | `4242 4242 4242 4242`, any future MM/YY, `123`, Demo Shopper |
| Net banking | Select a quick pick or choose from all supported demo banks |
| Cash on delivery | Available only below ₹5,000 payable. The receipt displays the balance due. |

All transactions are simulated. No real money moves. Card, bank, UPI and address inputs stay in component memory. The payment method label is the only payment field sent. The browser retains the bag, coupon and wishlist in local storage and the latest receipt in session storage. Both modes use the same browser storage if run on the same origin.

## Screenshots

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Product listing | [Desktop catalog](docs/screenshots/desktop/1-shop.png) | [Mobile catalog](docs/screenshots/mobile/1-shop.png) |
| Shopping bag | [Desktop bag](docs/screenshots/desktop/2-bag.png) | [Mobile bag](docs/screenshots/mobile/2-bag.png) |
| Coupons | [Desktop offers](docs/screenshots/desktop/3-coupons.png) | [Mobile offers](docs/screenshots/mobile/3-coupons.png) |
| Checkout | [Desktop payment](docs/screenshots/desktop/4-checkout.png) | [Mobile payment](docs/screenshots/mobile/4-checkout.png) |
| Order confirmation | [Desktop receipt](docs/screenshots/desktop/5-success.png) | [Mobile receipt](docs/screenshots/mobile/5-success.png) |

## Structure

- `client/src/pages` contains Shop, Bag, Coupons, Checkout and Success.
- `client/src/components` contains the header, payment fields, address picker, dialogs and summaries.
- `client/src/state` manages shopping and persistence. `api` selects the HTTP or mock implementation. `utils` contains payment validation. `styles` contains Tailwind and responsive styles.
- `server/server.js` starts the app. `config/db.js` owns the local MongoDB process and inserts missing seed rows. Express routes, controllers, middleware and Mongoose models live in `routers`, `controllers`, `middlewares` and `models`.
- `shared/catalog.js` defines products and coupons. `shared/store.js` calculates prices and creates receipts in both modes.
- `tests` contains Node and Playwright tests. `docs` contains [design notes](docs/design.md), [image prompts](docs/imagery.md) and screenshots for [desktop](docs/screenshots/desktop) and [mobile](docs/screenshots/mobile).

## HTTP API

| Route | Input and result |
| --- | --- |
| GET /api/catalog | Returns products and coupons |
| POST /api/bag/quote | Accepts bag and optional code, returns prices and discounts |
| POST /api/orders | Adds total, method and requestId, verifies the quote and returns a receipt |

Example order body

```json
{
  "bag": [{ "id": 1, "size": 8, "qty": 1 }],
  "code": "KICKS15",
  "total": 3824,
  "method": "UPI",
  "requestId": "d1418bc6-79af-426c-9f4a-4443159114d0"
}
```

The server validates strict request shapes with Zod, looks up product prices in MongoDB and rechecks coupon eligibility and the total. Replaying a request ID with the same payload returns the original receipt. A different payload with the same ID returns HTTP 409.

## Local data and tests

Each MongoDB process binds to a dynamically chosen loopback port. The store uses `.local/store` and automated tests use `.local/test-store`. Both are inside this project. The launcher never connects to an existing database service and has no drop, truncate or reset step. Tests create new dummy orders, so run database suites sequentially. This local demo has no account system or public deployment configuration.

The browser tests use a project-local copy of Chromium, which is excluded from Git. Install it once in PowerShell.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = "$PWD\.local\browsers"
npx playwright install chromium --only-shell
```

Then run the builds and test suites

```powershell
npm run build
npm run build:mock
npm test
npm run test:e2e
$env:TEST_MOCK = "1"
npm run test:e2e
Remove-Item Env:TEST_MOCK
```

Set `CAPTURE_SCREENS=1` for a browser test run to regenerate the screenshots. The tests cover phone (360px), tablet (768px) and desktop (1440px) widths, totals, recovery after refresh, size merging, coupon removal, failed UPI retry, card privacy, checkout and receipt download.
