# Security Specification — Kanban Curso WordPress

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every `/users/{userId}` document and every `/users/{userId}/tasks/{taskId}` document belongs exclusively to `request.auth.uid == userId`. No user can read, list, create, update, or delete another user's workspace or tasks.
2. **Verified Identity Only**: Every authenticated operation requires `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Master Gate Parent Existence**: Tasks under `/users/{userId}/tasks/{taskId}` require the parent `/users/{userId}` document to exist on create and update.
4. **Immutable Ownership & Provenance**: Once created, `uid`, `createdAt`, and (for tasks) `isPreset` cannot be modified.
5. **Strict Schema & Bounds**: Unknown shadow fields are rejected (`keys().hasOnly(...)`). All strings enforce `.size()` bounds; `status` is strictly in `['pendiente', 'en_progreso', 'hecho']`.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time`.
7. **Query Enforcement**: `allow list` on `/users/{userId}/tasks` explicitly checks `resource.data.uid == request.auth.uid` and `allow list` on `/users` is denied (`false`).

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Task Create**: `{ uid: "attacker", title: "Hack", description: "", status: "pendiente", order: 1, isPreset: false }` with `auth = null` -> `PERMISSION_DENIED`.
2. **Cross-User Read (`get`)**: User B requests `get /users/userA/tasks/task1` -> `PERMISSION_DENIED`.
3. **Cross-User List Scraping**: User B queries `list /users/userA/tasks` -> `PERMISSION_DENIED`.
4. **User Directory Scraping**: Any user queries `list /users` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Create**: User A writes `/users/userA/tasks/t1` with `uid: "userB"` -> `PERMISSION_DENIED`.
6. **Unverified Email Spoofing**: User A with `email_verified: false` attempts write -> `PERMISSION_DENIED`.
7. **Shadow Field Injection**: User A creates task with extra field `isAdmin: true` or `role: "owner"` -> `PERMISSION_DENIED`.
8. **Path ID Poisoning**: User A writes `/users/userA/tasks/invalid$id*with!junk` -> `PERMISSION_DENIED`.
9. **Value / Type Poisoning on Update**: User A updates task `title` to a number `12345` or 5000-char string -> `PERMISSION_DENIED`.
10. **Invalid Status Injection**: User A updates task `status` to `"archived"` -> `PERMISSION_DENIED`.
11. **Client Timestamp Forgery**: User A creates task with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
12. **Immutable Field Tampering**: User A updates task changing `uid` or `createdAt` or `isPreset` -> `PERMISSION_DENIED`.
