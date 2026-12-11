# Firestore Security Specification — Beyond Immersion

## Data Invariants
1. Bulk orders (`bulkOrders/{orderId}`) may only be created, read, or listed by the authenticated user whose `uid` matches `userId` and whose email is verified (`request.auth.token.email_verified == true`).
2. Order line items (`bulkOrders/{orderId}/items/{itemId}`) must belong to an existing or batch-created parent order owned by `request.auth.uid` and strictly match `incoming().userId == request.auth.uid`.
3. Custom manufacturing quotes (`bulkQuotes/{quoteId}`) may only be created, read, or listed by the authenticated owner (`userId == request.auth.uid`) with `quantity >= 10` and server timestamp `createdAt == request.time`.
4. Clients cannot delete or alter historical orders/quotes (`update, delete: if false`) once confirmed, preventing post-submission tampering.

## Dirty Dozen Attack Payloads Checked
1. Unauthenticated create on `/bulkOrders/{orderId}` -> DENIED (`isSignedIn()`).
2. Unverified email user create on `/bulkOrders/{orderId}` -> DENIED (`email_verified == true`).
3. Cross-user spoofing (`userId: "other-uid"`) -> DENIED (`incoming().userId == request.auth.uid`).
4. Oversized document ID (`> 128` chars or invalid chars) -> DENIED (`isValidId()`).
5. Shadow field injection (`isAdmin: true`, `discountOverride: 100`) -> DENIED (`keys().hasOnly(...)`).
6. Client-forged `createdAt` timestamp -> DENIED (`incoming().createdAt == request.time`).
7. Non-confirmed initial order status (`status: "shipped"`) -> DENIED (`status == 'confirmed'`).
8. Negative or zero totals (`total <= 0`) -> DENIED (`total > 0`).
9. Cross-user `get` on `/bulkOrders/{orderId}` -> DENIED (`existing().userId == request.auth.uid`).
10. Blanket `list` without `where('userId', '==', uid)` -> DENIED (`existing().userId == request.auth.uid`).
11. Orphaned line item under another user's `/bulkOrders/{orderId}/items/{itemId}` -> DENIED (parent `getAfter`/`get` + `userId` check).
12. Quote request below minimum MOQ (`quantity < 10`) -> DENIED (`incoming().quantity >= 10`).
