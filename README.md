# Marte Luxury Car Service frontend

Use Node 22 or newer. With dependencies installed, run `npm run lint`,
`node --test src/*.test.js` and `npm run build`. The tests mock customer
requests; no Square credentials or live services are needed.

### Production card acceptance

Set these **public build-time** variables explicitly, then rebuild:

- `VITE_PRODUCTION_ORIGIN`: the exact HTTPS site origin matching backend `FRONTEND_URL`.
- `VITE_API`: a different HTTPS API origin matching backend `BACKEND_URL`.

Use canonical origins only, without paths, trailing slashes, query strings,
fragments or credentials. Never put a Square secret in Vite. Missing, mixed
or mismatched destinations disable the card workflow. No host is inferred.
The API must enable production storage and return production Square settings
(`sq0idp-` application ID and location ID). Staging settings cannot be reused.

Customers open `/save-card#customer=<token>`. The page removes the fragment
before starting the router. It sends the token only in JSON POST bodies to
`/payments/card-session`, `/payments/save-card` and `/payments/card-result`,
without admin credentials. Path and query tokens are not supported. Reopen
the original link after refresh. Never log or share a customer link.

Acceptance requires both checkboxes: accept the displayed quote and authorize
Square card storage (`production-v1`). This does not charge the card or approve
the ride. After an uncertain submission, use **Check result**, not a second
submission. When admin rides reports `productionCards: true`, **Pending card
acceptance** lists unfinished attempts from `/payments/acceptance`. Reconcile
an existing card attempt or confirm closing an interrupted pre-card attempt
before asking the customer to submit again. Production has no message outbox.
Final ride approval and post-ride Square invoicing remain manual. Gratuity is
optional on the invoice.

Production `/save-card` uses the root `vercel.json` non-staging host rule,
not a global SPA header. It serves Vite's `card.html` with a production
Square-only script/frame policy, no framing, no referrer and no storage in
browser caches. A CSP meta tag before page resources restricts `connect-src`
to self, the exact configured API and Square production endpoints. Invalid
build configuration yields `connect-src 'none'`. The production form requires
this document. Keep the specific rewrite ahead of the SPA catch-all. Verify
the deployed response headers, generated meta policy, Square iframe and
verification challenge before enabling storage. Check that entering or leaving
the card page loads a fresh document, including navigation back to Maps.

## Usage

Each new customer request or administrator-scheduled ride has its own submission
ID. Retry an unchanged request in the same open form after an uncertain response.
Starting a new form or changing the booking creates a new submission, even for
the same customer. Duplicate protection requires backend migration 012.

The customer form submits explicit SMS consent. In the hosted staging admin
dashboard, use **Save & Simulate**, then expand **Message Outbox**. Retry only
missing simulations. **Open Test Link** opens an admin-only, read-only preview
on the hosted staging origin in the same tab; it cannot collect a card. Return
to the dashboard to reopen it. Do not share the link. No SMS is sent.

### Sandbox acceptance (not enabled by default)

**Open Sandbox Customer Link** is separate from **Open Test Link**. It opens a
customer-only signed fragment at the exact hosted staging `/save-card` route.
It does not require an admin login to accept a quote. Never share, log or store
the link. On refresh reopen the original link, or have the admin reopen it from
the outbox. A lost response is not a decline: use **Check result**, not another
card submission. If the link expired or the result is uncertain, contact the
administrator. Only use fictional billing names and Square Sandbox test cards.
No charge is made; the ride still needs administrator approval.

`VITE_API` must be `https://marte-backend-staging.vercel.app`. No Square secret
belongs in this project. The sandbox-v1 authorization records both the checkbox
accepting the displayed quote and the separate authorization to store the card
with Square without collecting payment now. Change the version in both applications
when changing the meaning of the wording.

The staging card page uses the following `headers` entry
alongside the existing root `vercel.json` SPA rewrite, not inside `public/`.
Preserve existing headers and the `/(.*)` to `/index.html` rewrite. Use an exact
host and path match; do not apply the card policy globally or to Google Maps pages.

```json
{
  "source": "/save-card",
  "has": [{ "type": "host", "value": "marte-luxury-frontend-staging.vercel.app" }],
  "headers": [
    {
      "key": "Content-Security-Policy",
      "value": "default-src 'self'; script-src 'self' https://sandbox.web.squarecdn.com; frame-src https://sandbox.web.squarecdn.com; connect-src 'self' https://sandbox.web.squarecdn.com https://marte-backend-staging.vercel.app https://pci-connect.squareupsandbox.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://sandbox.web.squarecdn.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
    },
    { "key": "Referrer-Policy", "value": "no-referrer" },
    { "key": "Cache-Control", "value": "no-store" }
  ]
}
```

Verify the actual HTTPS response headers and Square iframe/verification challenge
before enabling storage. A CSP stays with its document across SPA route changes:
verify a fresh document loads on exit to Maps pages. Recheck autocomplete and
route preview, the bare preview path and direct navigation. Never add production
Square hosts to staging, wildcard scripts or a global inline-script exception.

Terms (`/terms`) and Privacy (`/privacy`) share [LegalPage.css](./src/styles/LegalPage.css), the public navigation and the device-width layout.

The homepage (`/`) contains the hero and About Us (`/#about`). The ride request form (`/request-ride`) and Contact Us (`/contact`) have their own pages.

The homepage keeps its 920px composition on phones. Contact, ride requests, admin, login, bookings and Save Card use device-width layouts. Contact links stack on narrow screens. On `/save-card`, trip details stack below their labels on phones, and the acceptance button stays disabled until Square is ready and the customer gives both approvals.

For pickup and drop-off suggestions and driving directions, enable Maps JavaScript API, Places API (New), and Maps Embed API in a billing-enabled Google Cloud project. Restrict a browser key to those APIs and your website referrers (including `http://localhost:5173/*` for development). Set `VITE_GOOGLE_MAPS_API_KEY` in `.env.local` and restart Vite or rebuild. Vite browser keys are visible to visitors; never use a server key. Without a key, manual address entry remains available.

The inline Places Autocomplete Data API list uses a separate session per address search and requests only `formattedAddress` on selection. The booking and route preview use the selected prediction text or the manually entered address. Use **Enter manually** to turn off suggestions. For local testing use `http://localhost:5173/request-ride`; `127.0.0.1` and other ports are different referrers. For phone testing use a separate development browser key restricted to the exact LAN origin and the same three APIs, not a wider production allowlist.

Choose a suggestion or enter each address manually, then select **Preview route on Google Maps**. Invoice delivery is a preference for manual invoicing, separate from ride SMS consent. Apply backend migration 006 before using the updated form.

On `/view-rides` (View Your Bookings), results are grouped by New York pickup time: upcoming rides first (soonest first), then past rides (most recent first). The Upcoming count appears first even when zero. The desktop search controls sit side by side and ride details use two columns. At 700px and below, both switch to a single column with touch-sized controls.

The admin dashboard and login use the device viewport on phones and allow pinch zoom. On `/admin`, check the Qurellia Salesta heading and underlined Search Rides and Schedule Ride controls against the skyline. Expand a ride with a long address, open search and the price form, then open Schedule/Edit Ride. Labels and values should wrap within the screen, and the modal should scroll to its action buttons. Desktop retains the ride table.
