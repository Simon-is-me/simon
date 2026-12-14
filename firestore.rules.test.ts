// Security TDD specification & verification suite for Gram Auto Sewa Firestore Rules
export const DIRTY_DOZEN_SECURITY_CASES = [
  { name: 'Unauthenticated booking create', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email write', expected: 'PERMISSION_DENIED' },
  { name: 'Passenger ID spoofing on booking create', expected: 'PERMISSION_DENIED' },
  { name: 'State shortcutting on booking create (status=accepted)', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field injection (isAdmin=true)', expected: 'PERMISSION_DENIED' },
  { name: 'Non-driver attempting to accept pending booking', expected: 'PERMISSION_DENIED' },
  { name: 'Driver accepting booking with spoofed driverId', expected: 'PERMISSION_DENIED' },
  { name: 'Driver tampering with fare on accept', expected: 'PERMISSION_DENIED' },
  { name: 'Reopening terminal booking (completed/rejected/cancelled)', expected: 'PERMISSION_DENIED' },
  { name: 'Passenger scraping all bookings without passengerId filter', expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user read of /users/{uid}/private/info or /driverProfiles/{uid}', expected: 'PERMISSION_DENIED' },
  { name: 'ID poisoning or oversized string payload (>160 chars)', expected: 'PERMISSION_DENIED' },
] as const;
