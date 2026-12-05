# ShopLedger

ShopLedger is a browser-based billing and inventory app for a small retail and wholesale shop. It helps staff create sales, calculate GST and coupon discounts, track stock, issue invoices, and manage customer credit accounts (Khata).

## Features

- **Point of sale:** Build a bill from the product catalog, choose a customer and payment mode, and preview totals before placing the order.
- **GST and coupons:** Calculate tax by each product’s HSN slab and apply configured coupons, including minimum order rules and discount caps.
- **Orders and invoices:** Browse and filter order history, cancel orders, and open printable GST invoices.
- **Inventory:** Track physical stock, reserved quantities, sellable stock, and low or depleted items.
- **Customer Khata:** Record credit sales, view outstanding balances, and enter customer settlements.
- **Reports:** View sales and receivables summaries and review GST reconciliation.

## Requirements

- Node.js 18 or later
- npm

## Run locally

```sh
npm install
npm start
```

After the server starts, open the local address printed in the terminal. By default, it is `http://localhost:3000`. This address works only on the computer running the server; GitHub does not host the app. If port 3000 is already in use, start ShopLedger on port 3001 with these two separate PowerShell commands:

```powershell
$env:PORT = '3001'
npm start
```

Then open `http://localhost:3001` on the same computer.

## Tests

Run the test files with Node’s built-in test runner:

```sh
node --test
```

The project does not currently define a working `npm test` script.

## Data and configuration

- `data/db.json` is the local JSON database used by the app. Orders, inventory changes, customer balances, settlements, and audit entries are saved there.
- `config.js` contains the shop details, default tax settings, HSN GST slabs, coupon rules, and default port.
- Back up `data/db.json` before replacing it or making manual edits.

## Project layout

```text
server.js       Express app entry point
routes/         HTTP routes for products, orders, customers, and reports
lib/            Pricing, tax, inventory, orders, invoices, ledger, and persistence logic
public/         Browser UI, CSS, and JavaScript
data/db.json    Local application data
docs/           Project documentation and architecture diagram
test/           Node.js tests
```

## Main API routes

- `GET /api/products` — list products and sellable stock
- `GET /api/orders` — list orders, with optional status, search, and date filters
- `POST /api/orders` — create an order
- `POST /api/orders/:id/cancel` — cancel an order and return its items to stock
- `GET /api/customers` — list customer accounts and recent settlements
- `POST /api/customers/:id/settle` — record a Khata settlement
- `GET /api/reports/dashboard` — retrieve dashboard figures
- `GET /api/reports/gst-reconciliation` — compare ledger and invoice totals
- `GET /orders/:id/invoice` — open a printable invoice
