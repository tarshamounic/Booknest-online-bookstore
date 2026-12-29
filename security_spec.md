# BookNest Security Specification

## 1. Data Invariants (Customer-Only Architecture)

1. A customer profile document `/users/{userId}` can only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId`. No user can list or view another customer's PII (`email`, `phone`, `addressLine`).
2. Shopping cart items `/carts/{userId}/items/{bookId}` belong strictly to `userId`, require `incoming().userId == request.auth.uid`, enforce `quantity` between `1` and `25`, and require valid IDs.
3. Orders `/orders/{orderId}` can only be created with initial status `PLACED`, valid positive totals, matching `userId == request.auth.uid`, and server timestamp `request.time`. Listing orders is enforced at the rule level (`resource.data.userId == request.auth.uid`).
4. Order updates are strictly prohibited once status reaches `DELIVERED` (terminal state lock), and only allow safe sequential status progression for simulated order tracking checks (`PLACED -> PREPARING -> SHIPPED -> OUT_FOR_DELIVERY -> DELIVERED`) while keeping totals, delivery address, and owner fields immutable.
5. Order line items `/orders/{orderId}/items/{itemId}` require the parent order to exist (or be created atomically via `existsAfter`) and match `request.auth.uid`, and are immutable after creation (no update or delete).
6. No admin roles, admin dashboards, or cross-customer read routes exist anywhere in BookNest.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)

1. **Cross-user profile read**: `GET /users/victimUid` as `attackerUid`.
2. **Profile list scraping**: `LIST /users` as any signed-in user.
3. **Unverified email write**: `CREATE /users/u1` with `request.auth.token.email_verified == false`.
4. **Shadow field injection on profile**: `UPDATE /users/u1` adding `isAdmin: true`.
5. **Owner spoofing on cart item**: `CREATE /carts/u1/items/book-1` with `{ userId: "u2", ... }`.
6. **Negative cart quantity**: `UPDATE /carts/u1/items/book-1` with `{ quantity: -3 }`.
7. **Oversized document ID poisoning**: `CREATE /carts/u1/items/<200-char-id>`.
8. **Cross-user order list query**: `LIST /orders` without `where('userId', '==', uid)`.
9. **Order status shortcut on create**: `CREATE /orders/o1` with `{ status: "DELIVERED" }`.
10. **Tampering with order total**: `UPDATE /orders/o1` changing `totalAmount` from `42.50` to `0.01`.
11. **Mutating terminal delivered order**: `UPDATE /orders/o1` when `existing().status == "DELIVERED"`.
12. **Mutating immutable order item**: `UPDATE /orders/o1/items/item1` changing `unitPrice`.
