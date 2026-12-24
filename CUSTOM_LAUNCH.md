# The Sacred custom storefront

## Current local preview

The Vite preview supports six browsing currencies, WhatsApp community invites and a two-stage checkout preview. Orders require online payment. When the API is unavailable the payment action stays disabled. Preview both shipping states locally at /design-system/checkout-confirmation.

The sign-in code, order history, newsletter and support forms are demonstrations. Disable those demos or connect real services before public launch. The resend countdown is a client-side convenience. The eventual authentication service must enforce code expiry, retry limits and resend limits.

## Custom checkout

Use Node 24 with a persistent private volume. Build with `npm run build`, test with `npm test` and serve the app and API together with `npm start`. Vite and the separate static Sites export do not run the payment API. The Node server defaults to 127.0.0.1 on port 3000. Set HOST and PORT for the hosting environment.

The public WhatsApp contact is in `src/data/contact.js`. Build-time VITE_WHATSAPP_NUMBER overrides it. VITE_WHATSAPP_INVITE_URL accepts a direct community invite and takes priority on the community page only. Keep secrets out of all VITE variables.

Configure these server settings through the host's secret manager or an untracked local .env.server.local file.

| Setting | Purpose |
| --- | --- |
| STORE_URL | Exact public HTTPS origin of this deployment |
| ORDERS_DB | Absolute path to a persistent SQLite file outside the served site and project tree. Use separate files for testing and production. |
| PAYMENT_PROVIDERS_IN, PAYMENT_PROVIDERS_GB, PAYMENT_PROVIDERS_US, PAYMENT_PROVIDERS_AE, PAYMENT_PROVIDERS_SG, PAYMENT_PROVIDERS_AU | Optional comma-separated priority list per delivery market. India defaults to razorpay,stripe and other markets to stripe. Only configured, integrated providers are eligible. Additional gateways require server adapters. |
| BREVO_API_KEY, BREVO_FROM_EMAIL, BREVO_SMS_SENDER | Transactional messaging credentials and approved sender identities. Configure and test both channels before launch. |
| PAYMENT_MODE | Set to test for sandbox credentials. Leave unset to disable payments. |
| STRIPE_SECRET_KEY | Stripe server key for hosted checkout |
| RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET | Razorpay credentials for standard payment links |
| SHIPPING_INR, SHIPPING_GBP, SHIPPING_USD, SHIPPING_AED, SHIPPING_SGD, SHIPPING_AUD | Flat shipping in whole local currency units. Use 0 for free shipping. Missing rates disable online payments for that country. Existing India promotion gives free shipping over ₹5,000. |

## Before accepting payments

- Replace the sample USD inventory and regional factors in src/data with approved prices, product assets, variants and stock. Confirm shipping rates and the India promotion. Confirm final taxes, duties, returns and contact details for each market. The checkout does not calculate additional taxes or duties.
- Test both providers with sandbox credentials, including failed and cancelled checkouts, payment redirects and supported currencies for the merchant account. Only after approval use live keys, PAYMENT_MODE=live and APPROVED_PRICES=yes.
- The orders table contains private delivery data. Restrict access, configure backups and retention, and protect the service with HTTPS and request limits. Rows store the order ID, provider payment ID, JSON details, creation time, last check and status. The server checks the provider on return and periodically reconciles pending payments for seven days. Fulfilment, stock adjustments, refunds and tracking assignments are manual. Check the provider dashboard before shipping.
- No public deployment, payment credentials or production account integration are included in this local build.

## Receipts and delivery tracking

Verified live payments queue a link to an itemised receipt and printable invoice. Sign-in email takes the email channel, phone login takes SMS, and guests use the shipping phone. Demo login supplies this contact from the browser. Bind the contact to a verified server session before offering registered-account delivery in production. Confirm seller identity, invoice numbering, taxes and local invoice requirements before using this sample invoice for business records.

The private receipt URL works for 90 days. Keep URLs out of logs. Notification submission uses the Brevo email and SMS APIs. Monitor unsent rows in receipts. The server retries failed submissions up to eight attempts within seven days. A sent timestamp indicates API acceptance. Test payments never send messages.

The confirmation page is the tracking link. After dispatch, staff can assign a trusted courier URL from the private store server using the same ORDERS_DB. The final provider name is optional.

```sh
node --env-file-if-exists=.env.server.local scripts/assign-shipment.mjs ORDER_ID COURIER TRACKING_ID HTTPS_TRACKING_URL PROVIDER
```

Customers can reopen the tracking link to see the latest assignment. Automatic Shiprocket fulfilment and courier webhooks are not connected.
