# Security Specification — NER UNISEX SELON

## 1. Data Invariants
1. **Identity Integrity**: Every `/users/{userId}`, `/appointments/{appointmentId}`, `/slotLocks/{slotId}`, and `/reviews/{reviewId}` write must prove `ownerId == request.auth.uid` (or `uid == request.auth.uid`) and `request.auth.token.email_verified == true`.
2. **PII Isolation**: `/users/{userId}` and `/appointments/{appointmentId}` hold personal contact details (`clientEmail`, `clientPhone`, `email`, `phone`) and may ONLY be read or listed by their owner or a verified admin (`radharapusairam@gmail.com` with `email_verified == true` or doc in `/admins/{uid}`).
3. **Atomic Double-Booking Prevention**: Creating an `/appointments/{appointmentId}` document must atomically create its `/slotLocks/{primarySlotId}` document (`existsAfter(...)`) in the same batch, and creating a `/slotLocks/{slotId}` document must atomically reference a newly created or existing `/appointments/{appointmentId}` (`existsAfter(...)`).
4. **Immutable Fields & Temporal Integrity**: `createdAt`, `ownerId`, `bookingCode`, `appointmentId`, `staffId`, `date`, `startTime`, `totalAmount`, and `paymentRef` cannot change on update. `createdAt == request.time` on create; `updatedAt == request.time` on update.
5. **Terminal State Locking**: Once an appointment reaches `'completed'` or `'cancelled'`, non-admin clients cannot mutate it further.
6. **Admin Registry Lockdown**: `/admins/{adminId}` denies all client reads and writes.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Spoofed Owner on Appointment Create**: `ownerId: "victim-uid"` when `request.auth.uid == "attacker-uid"`.
2. **Shadow Field Injection on User Profile**: Adding `isAdmin: true` or `role: "owner"` on `/users/{uid}` create/update.
3. **Unverified Admin Email Spoof**: Token has `email: "radharapusairam@gmail.com"` with `email_verified: false`.
4. **PII Blanket Read Attack**: Authenticated non-owner attempting `get` or `list` on `/appointments` without `ownerId == request.auth.uid`.
5. **Orphan Appointment (Missing SlotLock)**: Creating `/appointments/apt_1` without batching `/slotLocks/{primarySlotId}`.
6. **Orphan SlotLock (Blocking Staff Calendar)**: Creating `/slotLocks/lock_1` without batching its parent `/appointments/{appointmentId}`.
7. **ID Poisoning Attack**: 500-character document ID containing spaces or special characters in `/appointments/{badId}`.
8. **Client-Forged Timestamp**: Setting `createdAt` to a past timestamp instead of `serverTimestamp()`.
9. **Post-Cancellation Resurrection**: Client updating an appointment with `existing().status == 'cancelled'` back to `'confirmed'`.
10. **Payment Amount Tampering on Update**: Client modifying `totalAmount`, `amountPaid`, or `paymentStatus` during a cancellation update.
11. **Value Poisoning on Review**: Passing `rating: 99`, `rating: "five"`, or a 2,000-character `comment` on `/reviews/{reviewId}`.
12. **Client Admin Escalation**: Writing `/admins/{request.auth.uid}` from client SDK.
