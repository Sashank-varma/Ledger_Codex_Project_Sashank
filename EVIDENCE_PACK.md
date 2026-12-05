# ShopLedger — Codex Evidence Pack

## Project

ShopLedger is a browser-based billing and inventory app for retail and wholesale shops. It supports GST and coupon calculations, order management, inventory tracking, printable invoices, and customer Khata accounts.

**Repository:** [Sashank-varma/Ledger_Codex_Project_Sashank](https://github.com/Sashank-varma/Ledger_Codex_Project_Sashank)  
**Branch:** `main`  
**Current commit:** `838264f24446840f25fedd213ad356be19dfe4dc`

## Work completed

### Invoice totals and GST

- Made invoice calculations use checkout pricing for the subtotal, coupon discount, GST split, total, and per-line GST.
- Covered mixed GST slabs, SAVE10, the ₹150 discount cap, and an all-18% order.
- Before the fix, order #1002 showed an invoice total of ₹1,083.24 against the ₹963.90 ledger total. The fixed invoice matches checkout at ₹963.90, including ₹45.90 GST.

### Order history and Khata settlements

- Normalized `DD/MM/YYYY` and date-picker `YYYY-MM-DD` values to sortable calendar keys for newest-first ordering and date filtering.
- Converted numeric string settlements to numbers and rejected zero, negative, and non-numeric amounts.
- Verified a ₹500 settlement changes the sample balance from ₹1,232.01 to ₹732.01.

### Sellable stock and cancellation

- Allowed an order for exactly the remaining sellable quantity while rejecting quantities above it.
- Returned route-shaped order items to stock when cancelled. The existing cancellation guard prevents a second restoration.
- In the isolated app copy, a product with one sellable unit could be ordered; stock changed `1 → 0 → 1` after order and cancellation, and remained `1` after a repeated cancellation.

## Verification

Command run from the project root:

```text
node --test
```

Result:

```text
ℹ tests 19
ℹ pass 19
ℹ fail 0
```

The suite includes tests in `test/invoice.test.js`, `test/orders-ledger.test.js`, and `test/inventory.test.js`. Isolated workshop copies were used for API reproductions; the original `data/db.json` was kept unchanged.

## Run locally

```sh
npm install
npm start
```

Open the local URL printed by the server. The default is `http://localhost:3000`. If that port is occupied, in PowerShell run these as separate commands:

```powershell
$env:PORT = '3001'
npm start
```

Then open `http://localhost:3001` on the same computer. GitHub displays this project’s source; it does not host the running app.

## Main evidence files

- `lib/invoice.js` — invoice figures use checkout pricing.
- `lib/dates.js`, `lib/orders.js` — date normalization, filtering, and ordering.
- `lib/ledger.js` — settlement validation and numeric handling.
- `lib/inventory.js` — sellable quantity checks and stock release.
- `test/` — regression and behavior tests.
- `README.md` — project overview and local setup instructions.
