import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

const profile = read("src/lib/customer/actions.ts");
const wishlist = read("src/lib/wishlist/actions.ts");
const merge = read("src/lib/cart/merge.ts");
const sync = read("src/components/customer/CustomerDataSync.tsx");
const identity = read("src/components/customer/CustomerIdentityCard.tsx");

assert.match(profile, /getAuthenticatedUser/);
assert.match(profile, /customer_profiles/);
assert.match(profile, /\.eq\("id", user\.id\)/);

assert.match(wishlist, /\.eq\("customer_id", user\.id\)/);
assert.match(wishlist, /onConflict: "product_id,customer_id"/);
assert.match(wishlist, /toggleWishlistAction/);

assert.match(merge, /\.eq\("customer_id", user\.id\)/);
assert.match(merge, /existing\?\.quantity/);
assert.match(merge, /existing.*line\.quantity|quantity =/s);

assert.match(sync, /ensureCustomerProfileAction/);
assert.match(sync, /syncWishlistAction/);
assert.match(sync, /mergeGuestCartAction/);
assert.match(sync, /localStorage\.removeItem/);

assert.match(identity, /ensureCustomerProfileAction/);
assert.match(identity, /profile\.email/);
assert.match(identity, /auth\/logout/);

console.log("Phase 4Q customer data foundation static checks: PASS");
