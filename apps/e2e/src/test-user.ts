/**
 * The single account the journey tests sign in with. Seeded by global-setup.ts into the local
 * Supabase stack before the browser runs, deleted and recreated each run so tests never depend on
 * leftover state. The password satisfies PasswordSchema (8+ chars, upper + lower + number).
 */
export const TEST_USER = {
  email: 'journey@decksmith.test',
  password: 'JourneyTest1',
  username: 'journeyrunner',
} as const;
