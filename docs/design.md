# Design decisions

## Direction

SoleShift pairs an oversized, condensed headline and a blue street photography banner with a neutral product grid. The lime accent highlights new drops and successful actions. The checkout uses smaller typography, familiar payment controls and more white space. Prices are always in Indian rupees.

Each pair has the same viewing angle, scale and soft grey background to make comparison easy. The shoe images are illustrative, generated for this demo. Product names and prices are sample data.

## Interaction and pricing

The product card opens a size picker instead of assuming a size. On a phone the picker opens as a bottom sheet. Native dialogs handle keyboard focus and Escape. The mobile payment action stays at the bottom of the screen while the desktop summary stays beside the form.

A line is identified by product and UK size. The limit is ten per line. A size change that would exceed the limit leaves both lines untouched. Undo is offered after removal or a move to the wishlist.

All calculations use integer rupees. Discounts are calculated from selling prices and rounded to the nearest rupee. Coupons are ranked by actual savings after caps. The selling-price subtotal before coupon discounts determines delivery. At ₹999 delivery costs ₹49. At ₹1,000 delivery becomes free. This avoids losing free delivery after applying a coupon. COD eligibility uses the final amount payable.

## Engineering trade-offs

React and Tailwind handle the responsive layout. Node and Express provide a small API and Mongoose stores the catalog, offers and mock receipts. Shared JavaScript pricing functions keep all screens consistent and allow the same flow to run without a server.

A receipt snapshot protects previous order totals from catalog changes. A submission lock handles repeated clicks and the API's unique request ID handles retries. The purchased bag clears on successful order creation so navigating back cannot submit it again.

The bag belongs to one browser. Addresses are fictional and transient. The payment simulator supports 16-digit demonstration cards and a limited set of banks. No gateway, inventory reservation, accounts or fulfilment are included.

With more time I would test the size selector with shoppers, add size-specific inventory and fit guidance, extend browser coverage to WebKit and Firefox, and run keyboard and screen-reader sessions with users.
