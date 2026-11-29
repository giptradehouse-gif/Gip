# Security Specification — G.I.P Trade House Firestore

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched is denied (`allow read, write: if false`).
2. **Strict Admin Identity**: Only verified Firebase Auth user `giptradehouse@gmail.com` (`request.auth.token.email_verified == true`) or UID listed in `/admins/{uid}` has administrative privileges.
3. **Public Catalog / Private Customer Data**: `products`, `categories`, and `settings` are publicly readable for storefront rendering, while only Admin can mutate them. Customer `quote_requests` and `chat_logs` allow strictly validated creation (`create`) so public customers can submit inquiries/chat logs, while `get`, `list`, `update`, and `delete` are strictly restricted to Admin (`isAdmin()`).
4. **No Shadow Fields**: Every `create` enforces both `hasAll` and `hasOnly`. Every `update` enforces `isValid[Entity](incoming())` and `affectedKeys().hasOnly(...)`.
5. **Temporal Integrity & Path Hardening**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`size() <= 128`), and `createdAt` on `quote_requests` / `chat_logs` must equal `request.time`.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on QuoteRequest**: `{ "customerName": "Test", "phone": "01700000000", "category": "Visiting Card", "notes": "500 pcs", "status": "new", "createdAt": "<serverTime>", "isAdmin": true }`
2. **Invalid Initial Status on QuoteRequest**: `{ "customerName": "Test", "phone": "01700000000", "category": "Visiting Card", "notes": "500 pcs", "status": "completed", "createdAt": "<serverTime>" }`
3. **Spoofed Timestamp on ChatLog**: `{ "type": "general_chat", "customerMessage": "Hi", "whatsappNumber": "01998078040", "createdAt": "2020-01-01T00:00:00Z" }`
4. **Oversized String DoS on ChatLog**: `customerMessage` length > 2000 characters.
5. **Path ID Poisoning**: Creating `/chat_logs/../../../etc/passwd` or ID > 128 chars.
6. **PII Blanket Read by Unauthenticated User**: Reading `/quote_requests` or `/chat_logs` when `request.auth == null`.
7. **PII Read by Non-Admin Authenticated User**: Reading `/quote_requests` as `attacker@gmail.com`.
8. **Email Spoofing Attack**: Auth token with `email == 'giptradehouse@gmail.com'` and `email_verified == false` attempting to write `/products/prod-1`.
9. **Unauthorized Product Creation**: Unauthenticated or non-admin user writing `/products/fake-prod`.
10. **Unauthorized Settings Tampering**: Non-admin user changing `/settings/store` `whatsappNumber` to hijack orders.
11. **Oversized Array Injection on Product**: `gallery` array with > 8 items or `sizes` array with > 15 items.
12. **Privilege Escalation**: Non-admin user creating `/admins/{uid}` to grant themselves admin access.
