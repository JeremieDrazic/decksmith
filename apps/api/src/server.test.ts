import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@decksmith/db', () => import('@/test-utils/mocks/db.js'));
vi.mock('@/config.js', async () => {
  const mock = await import('@/test-utils/mocks/config.js');
  // A copy the tests may edit before building a server.
  return { config: { ...mock.config } };
});

import { supabase } from '@decksmith/db';
import { RATE_LIMITED } from '@decksmith/schema/errors/codes';
import type { FastifyInstance } from 'fastify';

import { config } from '@/config.js';
import { buildServer } from '@/server.js';
import { asGuest } from '@/test-utils/inject.js';

/** The strictest per-route limit: forgot-password allows this many requests an hour. */
const FORGOT_PASSWORD_MAX = 3;

let app: FastifyInstance | undefined;

afterEach(async () => {
  await app?.close();
  vi.mocked(config).rateLimitEnabled = true;
});

/** Calls forgot-password once past its limit and returns the status of each call. */
async function hammerForgotPassword(server: FastifyInstance): Promise<number[]> {
  vi.mocked(supabase.auth.resetPasswordForEmail).mockResolvedValue({ data: {}, error: null });
  const statuses: number[] = [];
  for (let call = 0; call <= FORGOT_PASSWORD_MAX; call++) {
    const response = await asGuest(server, 'POST', '/api/v1/auth/forgot-password', {
      email: 'player@example.test',
    });
    statuses.push(response.statusCode);
  }
  return statuses;
}

describe('rate limiting', () => {
  it('refuses a request past a route limit, with the typed code', async () => {
    app = await buildServer();
    expect(await hammerForgotPassword(app)).toEqual([200, 200, 200, 429]);
    const refused = await asGuest(app, 'POST', '/api/v1/auth/forgot-password', {
      email: 'player@example.test',
    });
    expect(refused.json<{ code: string }>().code).toBe(RATE_LIMITED);
  });

  it('exempts every request in development, the per-route limits included', async () => {
    vi.mocked(config).rateLimitEnabled = false;
    app = await buildServer();
    expect(await hammerForgotPassword(app)).toEqual([200, 200, 200, 200]);
  });
});
