// Security rules test specification for NER UNISEX SELON
// Verifies the Dirty Dozen adversarial payloads defined in security_spec.md.

export const dirtyDozenCases = [
  { id: 1, name: 'Spoofed ownerId on appointment create', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Shadow field isAdmin on user profile create', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified admin email spoof', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Non-owner PII read on appointments', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Orphan appointment without slotLock', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Orphan slotLock without appointment', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Oversized / malformed document ID', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Client-forged createdAt timestamp', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Resurrect cancelled appointment to confirmed', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Tamper payment amount on appointment update', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Out-of-range rating or oversized comment on review', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Client write to /admins/{uid}', expected: 'PERMISSION_DENIED' },
] as const;
