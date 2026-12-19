# CivicTrack Security Specification (Phase 0)

## 1. Data Invariants
1. **Default Deny**: No Firestore document is accessible unless explicitly permitted by a matching rule.
2. **PII Isolation**: User contact details (`email`, `phone`, `address`) live only under `/users/{userId}` and are readable only by `uid == userId` or verified `isAdmin()`. Public `/complaints/{complaintId}` documents never store `citizenEmail`.
3. **No Self-Assigned Admin**: Users cannot create `/users/{userId}` with `role == 'admin'` and cannot mutate `role` during profile updates. Only verified admins (`exists(/admins/{uid})` or bootstrapped verified email `sudheerchinaboyina@gmail.com`) have admin overrides.
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Action-Based Updates & Terminal State Locking**: Complaint updates must pass `isValidComplaint()` and match an explicit `affectedKeys().hasOnly(...)` action branch. Once `status` is `'Closed'` or `'Rejected'`, non-admins cannot mutate the complaint.
6. **Master Gate on Subcollections**: Comments under `/complaints/{complaintId}/comments/{commentId}` verify the parent complaint exists and is accessible (`isPublic == true`, owner, or admin).

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing on Complaint Create**: `{ "ownerId": "victim_uid", ... }` -> DENIED (`ownerId == request.auth.uid`).
2. **Self-Assigned Admin on User Create**: `{ "uid": "me", "role": "admin", ... }` -> DENIED (`role != 'admin'`).
3. **Shadow/Ghost Field on Complaint Create**: `{ ..., "isVerified": true }` -> DENIED (`hasOnly` allowlist).
4. **Email Spoofing (unverified token)**: `email: "sudheerchinaboyina@gmail.com", email_verified: false` -> DENIED (`email_verified == true`).
5. **PII Cross-User Read**: `GET /users/other_uid` by non-admin -> DENIED.
6. **Unbounded ID Poisoning**: `CREATE /complaints/<1.5KB junk>` -> DENIED (`isValidId` <= 128 chars).
7. **Value Poisoning on Update**: `{ "progress": "999%" }` or `{ "title": "<10KB>" }` -> DENIED (`isValidComplaint`).
8. **Fake Client Timestamp**: `{ ..., "createdAt": "2020-01-01T00:00:00Z" }` -> DENIED (`createdAt == request.time`).
9. **State Shortcutting on Create**: `{ ..., "status": "Resolved" }` -> DENIED (non-admin cannot create already-resolved reports).
10. **Terminal State Mutation**: `UPDATE /complaints/closed_id` changing `progress` by non-admin -> DENIED.
11. **Orphan Comment Create**: `CREATE /complaints/nonexistent/comments/c1` -> DENIED (`exists` parent gate).
12. **Cross-User Notification Read/Update**: `GET /notifications/other_user_notif` -> DENIED (`ownerId == request.auth.uid`).
