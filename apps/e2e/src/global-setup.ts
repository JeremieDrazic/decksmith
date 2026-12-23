// Playwright global setup (#143 §6). Runs once, before the webServers start and before any test.
//
// Seeds the one account the journey tests sign in with, directly into the local Supabase stack:
// the auth user (so GoTrue accepts the password) and the matching Prisma profile + preferences (so
// `GET /me` resolves and the dashboard loads). It mirrors what `registerUser` does, rather than
// calling it: apps/e2e imports nothing from the application's logic layers (architecture wall,
// ADR-0005) — only @decksmith/db, to seed, exactly as the §5 integration tests do.
//
// Idempotent: it deletes any previous instance first, so a re-run against a persistent local stack
// starts clean. In CI the stack is fresh each run, so there is nothing to delete.

import { seedCardFixture } from './card-fixture.js';
import { loadStackEnv } from './e2e-env.js';
import { TEST_USER } from './test-user.js';

export default async function globalSetup(): Promise<void> {
  // Resolve + guard the stack variables (refuses any non-local host) BEFORE importing
  // @decksmith/db, which constructs the Prisma and Supabase clients from them at module load. This
  // runs before Playwright starts the webServers, so a non-local host aborts the run before any
  // server connects to a database or any row is touched.
  loadStackEnv(true);
  const { prisma, supabase } = await import('@decksmith/db');

  try {
    // 1. Remove a previous instance of the test user (profile first — the auth user is the FK root).
    const { data: list, error: listError } = await supabase.auth.admin.listUsers({ perPage: 1000 });
    if (listError) throw listError;
    const existing = list.users.find((user) => user.email === TEST_USER.email);
    if (existing) {
      await prisma.user.deleteMany({ where: { id: existing.id } });
      const { error: deleteError } = await supabase.auth.admin.deleteUser(existing.id);
      if (deleteError) throw deleteError;
    }

    // 2. Create the auth user, already confirmed (the local stack also has confirmations off, but
    //    email_confirm here makes the seed independent of that config).
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: TEST_USER.email,
      password: TEST_USER.password,
      email_confirm: true,
      user_metadata: { username: TEST_USER.username },
    });
    if (createError) throw createError;
    if (!created.user) throw new Error('Supabase created no user for the journey test account.');

    // 3. Create the Prisma profile + preferences (same shape as registerUser).
    await prisma.user.create({
      data: {
        id: created.user.id,
        email: TEST_USER.email,
        username: TEST_USER.username,
        preferences: {
          create: { language: 'en', units: 'mm', defaultCurrency: 'eur', theme: 'system' },
        },
      },
    });

    // 4. Seed the browse-journey card fixture (idempotent; #142 step 1).
    await seedCardFixture(prisma);
  } finally {
    await prisma.$disconnect();
  }
}
