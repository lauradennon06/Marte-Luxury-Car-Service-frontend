# Frontend Template

You can use this repository as a template for your frontend. It provides a very simple
React Router layout with a navbar and an `AuthContext` with login and register pages.

## Usage

The customer form submits explicit SMS consent. In the hosted staging admin
dashboard, use **Save & Simulate**, then expand **Message Outbox**. Retry only
missing simulations. **Open Test Link** opens an admin-only, read-only preview
on the hosted staging origin in the same tab; it cannot collect a card. Return
to the dashboard to reopen it. Do not share the link. No SMS is sent.

Terms (`/terms`) and Privacy (`/privacy`) share [LegalPage.css](./src/styles/LegalPage.css), the public navigation and the device-width layout.

The homepage (`/`) contains the hero and About Us (`/#about`). The ride request form (`/request-ride`) and Contact Us (`/contact`) have their own pages.

The homepage keeps its 920px composition on phones. Contact, ride requests, admin, login, bookings and Save Card use device-width layouts. Contact links stack on narrow screens. On `/save-card/:token`, trip details stack below their labels on phones, and the acceptance button stays disabled until Square is ready and the customer gives consent.

For pickup and drop-off suggestions and driving directions, enable Maps JavaScript API, Places API (New), and Maps Embed API in a billing-enabled Google Cloud project. Restrict a browser key to those APIs and your website referrers (including `http://localhost:5173/*` for development). Set `VITE_GOOGLE_MAPS_API_KEY` in `.env.local` and restart Vite or rebuild. Vite browser keys are visible to visitors; never use a server key. Without a key, manual address entry remains available.

Choose a suggestion or enter each address manually, then select **Preview route on Google Maps**. Invoice delivery is a preference for manual invoicing, separate from ride SMS consent. Apply backend migration 006 before using the updated form.

On `/view-rides` (View Your Bookings), results are grouped by New York pickup time: upcoming rides first (soonest first), then past rides (most recent first). The Upcoming count appears first even when zero. The desktop search controls sit side by side and ride details use two columns. At 700px and below, both switch to a single column with touch-sized controls.

The admin dashboard and login use the device viewport on phones and allow pinch zoom. On `/admin`, check the Qurellia Salesta heading and underlined Search Rides and Schedule Ride controls against the skyline. Expand a ride with a long address, open search and the price form, then open Schedule/Edit Ride. Labels and values should wrap within the screen, and the modal should scroll to its action buttons. Desktop retains the ride table.

1. Change the name of the package in `package.json`.
2. Update the environment variables in `example.env` and rename the file to `.env`.
3. Build components and add routes to them in `App.jsx`.
