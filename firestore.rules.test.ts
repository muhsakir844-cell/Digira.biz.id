/**
 * DIGIRA Firestore Security Rules — Dirty Dozen Test Matrix Specification
 * Verifies all 12 adversarial payloads against the Eight Pillars ruleset.
 */

export interface SecurityRuleTestCase {
  id: number;
  name: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  reason: string;
}

export const DIRTY_DOZEN_CASES: SecurityRuleTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Product Write',
    targetPath: '/products/malicious-prod',
    operation: 'create',
    auth: null,
    payload: { id: 'malicious-prod', name: 'Hacked', price: 0 },
    expected: 'PERMISSION_DENIED',
    reason: 'Requires isAdmin() with verified admin email.',
  },
  {
    id: 2,
    name: 'Self-Assigned Admin Role',
    targetPath: '/users/user_a',
    operation: 'create',
    auth: { uid: 'user_a', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'user_a', displayName: 'Attacker', role: 'admin' },
    expected: 'PERMISSION_DENIED',
    reason: 'User self-create enforces incoming().role == "customer".',
  },
  {
    id: 3,
    name: 'Shadow Field Injection on Order',
    targetPath: '/orders/ord_1',
    operation: 'create',
    auth: { uid: 'user_a', email: 'buyer@example.com', email_verified: true },
    payload: { id: 'ord_1', invoiceCode: 'INV-DIGIRA-2026-0001', isPaidOverride: true },
    expected: 'PERMISSION_DENIED',
    reason: 'isValidOrder enforces data.keys().hasOnly(...) strict allowlist.',
  },
  {
    id: 4,
    name: 'Payment Status Forgery on Create',
    targetPath: '/orders/ord_2',
    operation: 'create',
    auth: { uid: 'user_a', email: 'buyer@example.com', email_verified: true },
    payload: { id: 'ord_2', paymentStatus: 'Pembayaran Berhasil', orderStatus: 'Selesai' },
    expected: 'PERMISSION_DENIED',
    reason: 'Create forces paymentStatus == "Menunggu Pembayaran" and orderStatus == "Menunggu Pembayaran".',
  },
  {
    id: 5,
    name: 'Cross-User Order Spoofing',
    targetPath: '/orders/ord_3',
    operation: 'create',
    auth: { uid: 'user_a', email: 'buyer@example.com', email_verified: true },
    payload: { id: 'ord_3', userId: 'user_b' },
    expected: 'PERMISSION_DENIED',
    reason: 'Create enforces incoming().userId == request.auth.uid.',
  },
  {
    id: 6,
    name: 'PII Scraping List Query on Orders',
    targetPath: '/orders',
    operation: 'list',
    auth: { uid: 'user_a', email: 'buyer@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    reason: 'allow list requires isAdmin() or resource.data.userId == request.auth.uid.',
  },
  {
    id: 7,
    name: 'Other User Private Profile Read',
    targetPath: '/users/user_b/private/info',
    operation: 'get',
    auth: { uid: 'user_a', email: 'buyer@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    reason: 'PII subcollection restricted strictly to isOwner(userId) || isAdmin().',
  },
  {
    id: 8,
    name: 'Customer Order Status Escalation',
    targetPath: '/orders/ord_1',
    operation: 'update',
    auth: { uid: 'user_a', email: 'buyer@example.com', email_verified: true },
    payload: { orderStatus: 'Selesai', paymentStatus: 'Pembayaran Berhasil' },
    expected: 'PERMISSION_DENIED',
    reason: 'Customers may only cancel Menunggu Pembayaran orders, never mark paid or finished.',
  },
  {
    id: 9,
    name: 'Terminal Order Mutation by Customer',
    targetPath: '/orders/ord_done',
    operation: 'update',
    auth: { uid: 'user_a', email: 'buyer@example.com', email_verified: true },
    payload: { orderStatus: 'Dibatalkan', paymentStatus: 'Dibatalkan' },
    expected: 'PERMISSION_DENIED',
    reason: 'Customer cancellation only permitted when existing().orderStatus == "Menunggu Pembayaran".',
  },
  {
    id: 10,
    name: 'ID Poisoning Attack',
    targetPath: `/orders/${'a'.repeat(500)}`,
    operation: 'create',
    auth: { uid: 'user_a', email: 'buyer@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId enforces length <= 128 and regex ^[a-zA-Z0-9_\\-]+$.',
  },
  {
    id: 11,
    name: 'Unverified Email Spoofing',
    targetPath: '/products/prod_spoof',
    operation: 'create',
    auth: { uid: 'spoof', email: 'muhsakir844@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
    reason: 'isAdmin() requires isVerifiedUser() (email_verified == true).',
  },
  {
    id: 12,
    name: 'Client Timestamp Backdating',
    targetPath: '/orders/ord_4',
    operation: 'create',
    auth: { uid: 'user_a', email: 'buyer@example.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    reason: 'Rules enforce createdAt == request.time and updatedAt == request.time.',
  },
];
