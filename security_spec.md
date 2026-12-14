# Gram Auto Sewa Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Owner-Scoped Accounts & PII**: `/users/{userId}`, `/users/{userId}/private/{docId}`, and `/driverProfiles/{driverId}` are strictly readable and writable only by the authenticated owner (`request.auth.uid == userId` / `driverId`) with `email_verified == true`.
2. **Booking Creator Integrity**: A booking can only be created when `passengerId == request.auth.uid`, `status == 'pending'`, `driverId == null`, and `createdAt == updatedAt == request.time`.
3. **Driver Authorization Gate**: Only users who have a valid `/driverProfiles/{request.auth.uid}` document (`isRegisteredDriver()`) can read open `pending` bookings, accept/reject `pending` bookings, or read bookings where `driverId == request.auth.uid`.
4. **Action-Based State Machine & Terminal Locking**:
   - `pending -> cancelled` (passenger only)
   - `pending -> accepted` (registered driver only; sets `driverId = request.auth.uid` and driver contact fields)
   - `pending -> rejected` (registered driver only; sets `driverId = request.auth.uid` and `driverName`)
   - `accepted -> completed` (passenger or assigned driver only)
   - Once `status` is `completed`, `cancelled`, or `rejected`, NO further updates are allowed.
5. **No Blanket List Scraping**: Every `allow list` rule evaluates `resource.data` against `request.auth.uid` or driver status.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Create**: Creating `/bookings/b1` with `request.auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Creating `/bookings/b1` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Booking Create**: Creating `/bookings/b1` with `passengerId: "other-user-uid"` -> `PERMISSION_DENIED`.
4. **State Shortcutting on Create**: Creating `/bookings/b1` with `status: "accepted"` or `driverId: "d1"` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Creating `/bookings/b1` with extra key `isAdmin: true` -> `PERMISSION_DENIED`.
6. **Non-Driver Accepting a Booking**: Passenger (no `/driverProfiles/{uid}`) updating `/bookings/b1` from `pending` to `accepted` -> `PERMISSION_DENIED`.
7. **Driver Accepting with Spoofed Driver ID**: Registered driver updating `/bookings/b1` to `accepted` with `driverId: "another-driver"` -> `PERMISSION_DENIED`.
8. **Immutable Field Tampering on Update**: Driver accepting `/bookings/b1` while also increasing `fare` from `250` to `999` -> `PERMISSION_DENIED`.
9. **Terminal State Re-opening**: Updating `/bookings/b1` after `status == "completed"` or `"rejected"` back to `"pending"` -> `PERMISSION_DENIED`.
10. **Cross-User Booking List Scraping**: Non-driver passenger listing `/bookings` without `where('passengerId', '==', uid)` -> `PERMISSION_DENIED`.
11. **PII Cross-User Read**: User A calling `get` on `/users/userB/private/info` or `/driverProfiles/userB` -> `PERMISSION_DENIED`.
12. **Resource / ID Poisoning**: Creating `/bookings/invalid id with spaces` or `pickup` > 160 chars or `fare <= 0` -> `PERMISSION_DENIED`.
