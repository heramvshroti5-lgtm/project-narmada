# Security Specification — Project Narmada (Firestore Zero-Trust Rules)

## 1. Data Invariants
1. **Master Identity & Email Verification**: All writes require an authenticated Firebase user with `request.auth.token.email_verified == true`.
2. **Bootstrapped Admin Privilege**: Admin access (`isAdmin()`) is strictly limited to users whose `request.auth.token.email == 'heramvshroti5@gmail.com' && request.auth.token.email_verified == true` or whose UID exists in `/admins/{uid}`. Normal users can never self-assign `'admin'` in `/users/{uid}`.
3. **Report Ownership & Registration Email Integrity**: Every document in `/reports/{reportId}` must set `userId == request.auth.uid`, `reporterEmail == request.auth.token.email`, `status == 'Active'`, and `seenByAdmin == false` at creation. Neither `userId`, `reporterEmail`, nor `createdAt` may ever be mutated afterward.
4. **PII Isolation**: `/users/{userId}` and `/reports/{reportId}` contain citizen emails (`email`, `reporterEmail`). `get` and `list` access is restricted strictly to the document owner (`userId == request.auth.uid`) or `isAdmin()`.
5. **Admin-Only Triage & Notification Dispatch**: Only `isAdmin()` can mark `seenByAdmin = true`, change `status` to `'Verified'` or `'Resolved'`, write `adminNote`, delete reports, or create documents in `/notifications/{notificationId}` referencing an existing `/reports/{reportId}` belonging to `recipientUid`.
6. **Strict Schema, Size Bounds & Server Timestamps**: Every string has bounded `.size()`, every document enforces `keys().hasAll(...)` and `keys().hasOnly(...)`, and `createdAt`/`updatedAt` strictly equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read/Write**: Read `/reports/rep_1` or create a report with `request.auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Admin Spoof**: Sign in with `email: "heramvshroti5@gmail.com"` and `email_verified: false`, then `list` `/reports` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Role**: Normal user writes `/users/{uid}` with `role: "admin"` -> `PERMISSION_DENIED`.
4. **UID Spoofing on Report Create**: Normal user creates `/reports/rep_spoof` with `userId: "other_uid"` -> `PERMISSION_DENIED`.
5. **Email Spoofing on Report Create**: Normal user creates `/reports/rep_email_spoof` with `reporterEmail: "someone@else.com"` -> `PERMISSION_DENIED`.
6. **State Shortcutting on Report Create**: Normal user creates `/reports/rep_shortcut` with `status: "Verified"` or `seenByAdmin: true` -> `PERMISSION_DENIED`.
7. **Shadow / Ghost Field Injection**: Normal user creates `/reports/rep_ghost` including undeclared `"isAdminApproved": true` -> `PERMISSION_DENIED`.
8. **Cross-User PII Blanket Read**: Normal user calls `get` on another user's `/reports/rep_other` or `list` `/reports` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
9. **Non-Admin Report Escalation**: Report owner attempts `update` on `/reports/rep_own` to set `seenByAdmin: true` or `status: "Resolved"` -> `PERMISSION_DENIED`.
10. **ID Poisoning & 1MB String Exhaustion**: Normal user creates `/reports/invalid$id!!` or injects a 300,000-character `notes` field -> `PERMISSION_DENIED`.
11. **Orphan Notification / Forged Notification**: Non-admin creates `/notifications/notif_1`, or admin creates notification referencing non-existent `reportId` -> `PERMISSION_DENIED`.
12. **Client Timestamp Tampering**: Normal user creates `/reports/rep_time` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
