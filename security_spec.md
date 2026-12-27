# DIGIRA Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Owner & Identity Integrity**: Every `orders/{orderId}` document must have `userId == request.auth.uid` on creation, and `userId` / `invoiceCode` / `createdAt` are immutable once created.
2. **No Self-Promoted Payment or Role**: A customer creating an order MUST initialize `paymentStatus == 'Menunggu Pembayaran'` and `orderStatus == 'Menunggu Pembayaran'`. Only verified admins can transition `paymentStatus` to `'Pembayaran Berhasil'` or advance production statuses (`Sedang Diproses`, `Dalam Pengerjaan`, `Menunggu Revisi`, `Selesai`).
3. **No Self-Assigned Admin Role**: Users creating `/users/{userId}` can only set `role == 'customer'`. Admin privileges require `request.auth.token.email == 'muhsakir844@gmail.com' && request.auth.token.email_verified == true` or an existing `/admins/{uid}` marker.
4. **PII Isolation**: Customer `email`, `whatsapp`, and `address` live in `/users/{userId}/private/info` and `/orders/{orderId}`, readable strictly by the owning user (`isOwner`) or `isAdmin()`.
5. **Catalog & CMS Integrity**: Only verified admins can create, update, or delete `/products`, `/site_settings`, `/articles`, `/faqs`, and `/testimonials`.
6. **Temporal & Volumetric Bounds**: All `createdAt` / `updatedAt` timestamps must match `request.time`. All strings and bounded arrays enforce `.size()` limits, and all document IDs enforce `^[a-zA-Z0-9_\-]+$`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Product Write**: Anonymous client writes to `/products/malicious-prod`.
2. **Self-Assigned Admin Role**: Signed-in customer creates `/users/{uid}` with `role: "admin"`.
3. **Shadow Field Injection on Order**: Customer creates `/orders/ord_1` with extra ghost field `isPaidOverride: true`.
4. **Payment Status Forgery on Create**: Customer creates `/orders/ord_2` with `paymentStatus: "Pembayaran Berhasil"`.
5. **Cross-User Order Spoofing**: User A creates `/orders/ord_3` with `userId: "user_B_uid"`.
6. **PII Scraping List Query**: User A executes `list` on `/orders` without scoping to `userId == request.auth.uid`.
7. **Other User Private Profile Read**: User A reads `/users/user_B/private/info`.
8. **Customer Status Escalation**: Customer updates own order to `orderStatus: "Selesai"` or `paymentStatus: "Pembayaran Berhasil"`.
9. **Terminal Order Mutation**: Customer cancels or modifies an order already marked `Selesai`.
10. **ID Poisoning Attack**: Attacker creates `/orders/` with a 1500-char ID or invalid characters `../admin`.
11. **Unverified Email Spoofing**: Token with admin email string but `email_verified: false` attempts admin write.
12. **Client Timestamp Backdating**: Customer creates `/orders/ord_4` with `createdAt` set to a past client timestamp instead of `request.time`.
