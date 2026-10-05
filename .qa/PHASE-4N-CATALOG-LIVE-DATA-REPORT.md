# Phase 4N — Customer Catalog Live Data Report

## Implemented
- `/shop` receives catalog data from the server-side Supabase catalog layer.
- `/search` receives catalog data from the server-side Supabase catalog layer.
- Product detail routes load product data server-side.
- Product metadata uses the live product lookup.
- PDP related products are supplied from the live storefront catalog.
- A storefront adapter maps safe database records into the existing display UI contract.
- Product images resolve through the `product-images` bucket.
- AVAILABLE, UNAVAILABLE and REQUESTABLE states remain preserved.
- Exact stock quantity is not included in the customer display adapter.
- Existing client filtering, sorting, wishlist and cart presentation behavior is retained; this phase changes the data source, not the business UX.

## Not included
- Home page mock-data migration.
- Customer account/wishlist persistence.
- Customer cart persistence.
- Love reaction persistence.
- Search/filter database optimization.
- Admin catalog UI.
- Live Supabase verification because the project is not connected.

## Important
The legacy mock catalog remains temporarily for shared UI types/formatting and pages not yet migrated. It is no longer the source for `/shop`, `/search`, or the PDP.

## Verification
Static boundary tests were added. Live database execution remains deferred until a Supabase project is connected.
