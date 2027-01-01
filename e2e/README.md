# Buying-flow tests

Playwright tests that buy something the way a customer does, against the real
API: cash on delivery (up to delivery and refund), VNPay paid, cancelled and
abandoned. VNPay itself is replaced by `vnpay.ts`, so no money or VNPay account
is involved.

Never run them against production: they place orders as the seeded customer and
empty that customer's cart and address book.

## Running them

1. In ec-api, with an empty database, set in `.env.local`:

   ```
   VNPAY_TMN_CODE=E2ETEST1
   VNPAY_HASH_SECRET=e2e-vnpay-secret
   VNPAY_RETURN_URL=http://localhost:8000/payments/webhooks/vnpay/return
   VNPAY_RESULT_URL=http://localhost:3000/checkout/result
   ```

   then `npm run migration:run`, `npm run seed` and start it on port 8000.

2. Here: `npx playwright install chromium` (once), `npm run build`, then
   `npm run e2e`.

The API allows 5 sign-ins a minute, so wait a minute between repeated runs.
On GitHub they run for every pull request, against ec-api's `develop` branch.
