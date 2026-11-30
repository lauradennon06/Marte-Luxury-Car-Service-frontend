# Frontend Template

You can use this repository as a template for your frontend. It provides a very simple
React Router layout with a navbar and an `AuthContext` with login and register pages.

## Usage

The public landing page keeps its desktop composition on phones: the browser fits a 920px layout to the screen, with pinch zoom available. Check the hero, navigation, and ride request form at 566 x 888 and on narrower phones. Admin, login, and bookings use their own device-width layouts.

On `/view-rides` (View Your Bookings), the desktop search controls sit side by side and ride details use two columns. At 700px and below, both switch to a single column with touch-sized controls.

The admin dashboard and login use the device viewport on phones and allow pinch zoom. To check the mobile layout, open `/admin`, expand a ride with a long address, open search and the price form, then open Schedule/Edit Ride. Labels and values should wrap within the screen, and the modal should scroll to its action buttons. Desktop retains the ride table.

1. Change the name of the package in `package.json`.
2. Update the environment variables in `example.env` and rename the file to `.env`.
3. Build components and add routes to them in `App.jsx`.
