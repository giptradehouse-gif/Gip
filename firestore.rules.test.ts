/**
 * Firestore Security Rules Verification Specification (Dirty Dozen Suite)
 * Documents required PERMISSION_DENIED assertions against firestore.rules.
 */
export const DIRTY_DOZEN_SECURITY_CASES = [
  {
    name: 'Rejects shadow field on quote_requests create',
    operation: 'create',
    path: '/quote_requests/req-shadow-1',
    payload: {
      customerName: 'Attacker',
      phone: '01700000000',
      category: 'Visiting Card',
      notes: 'Test',
      status: 'new',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects non-new initial status on quote_requests create',
    operation: 'create',
    path: '/quote_requests/req-status-1',
    payload: {
      customerName: 'Attacker',
      phone: '01700000000',
      category: 'Visiting Card',
      notes: 'Test',
      status: 'completed',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects client-forged timestamp on chat_logs create',
    operation: 'create',
    path: '/chat_logs/log-time-1',
    payload: {
      type: 'general_chat',
      customerMessage: 'Hello',
      whatsappNumber: '01998078040',
      createdAt: '2020-01-01T00:00:00.000Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects oversized customerMessage > 2000 chars',
    operation: 'create',
    path: '/chat_logs/log-dos-1',
    payload: {
      type: 'general_chat',
      customerMessage: 'A'.repeat(2500),
      whatsappNumber: '01998078040',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects invalid document ID characters',
    operation: 'create',
    path: '/chat_logs/invalid id with spaces',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects unauthenticated list/get on quote_requests',
    operation: 'list',
    path: '/quote_requests',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects non-admin authenticated read on chat_logs',
    operation: 'list',
    path: '/chat_logs',
    auth: { uid: 'user-1', email: 'other@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects unverified admin email spoofing on products write',
    operation: 'create',
    path: '/products/prod-spoof',
    auth: { uid: 'spoof', email: 'giptradehouse@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects unauthorized product creation',
    operation: 'create',
    path: '/products/prod-hack',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects unauthorized settings hijack',
    operation: 'update',
    path: '/settings/store',
    auth: { uid: 'user-2', email: 'hacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects oversized gallery array on product',
    operation: 'create',
    path: '/products/prod-big-gallery',
    auth: { uid: 'admin', email: 'giptradehouse@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Rejects self-escalation on /admins collection',
    operation: 'create',
    path: '/admins/self-uid',
    auth: { uid: 'self-uid', email: 'attacker@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
