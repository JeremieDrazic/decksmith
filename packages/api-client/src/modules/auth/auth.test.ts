import { server } from '@decksmith/test-utils/server';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { ApiError } from '../../errors/errors.js';
import { createFetcher } from '../../fetcher/fetcher.js';
import { createAuthModule } from './auth.js';

const BASE_URL = 'http://localhost:3000';
const auth = createAuthModule(createFetcher(BASE_URL));

describe('auth.login', () => {
  it('returns the user on a successful login', async () => {
    const mockUser = {
      id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      email: 'user@example.com',
      username: null,
      displayName: null,
      avatarUrl: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    server.use(
      http.post(`${BASE_URL}/api/v1/auth/login`, () => HttpResponse.json({ user: mockUser }))
    );

    const result = await auth.login({ email: 'user@example.com', password: 'Password1' });

    expect(result.user).toEqual(mockUser);
  });

  it('throws ApiError with INVALID_CREDENTIALS on wrong password', async () => {
    server.use(
      http.post(`${BASE_URL}/api/v1/auth/login`, () =>
        HttpResponse.json(
          {
            statusCode: 401,
            error: 'Unauthorized',
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid email or password.',
          },
          { status: 401 }
        )
      )
    );

    await expect(
      auth.login({ email: 'user@example.com', password: 'wrongpassword' })
    ).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.code === 'INVALID_CREDENTIALS');
  });
});

describe('auth.me', () => {
  const mockUser = {
    id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    email: 'user@example.com',
    username: null,
    displayName: null,
    avatarUrl: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  it('returns the user when authenticated', async () => {
    server.use(http.get(`${BASE_URL}/api/v1/auth/me`, () => HttpResponse.json(mockUser)));

    const result = await auth.me();

    expect(result).toEqual(mockUser);
  });

  it('returns null on 401 (not authenticated)', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () =>
        HttpResponse.json(
          {
            statusCode: 401,
            error: 'Unauthorized',
            code: 'SESSION_EXPIRED',
            message: 'Session expired.',
          },
          { status: 401 }
        )
      )
    );

    const result = await auth.me();

    expect(result).toBeNull();
  });

  it('returns null on 404 (valid session but profile row deleted)', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () =>
        HttpResponse.json(
          {
            statusCode: 404,
            error: 'Not Found',
            code: 'USER_NOT_FOUND',
            message: 'User profile not found.',
          },
          { status: 404 }
        )
      )
    );

    const result = await auth.me();

    expect(result).toBeNull();
  });

  it('throws on a 404 that is not the profile one (the request reached another server)', async () => {
    // What Fastify answers for a route it does not have: a 404 with no `code`.
    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () =>
        HttpResponse.json(
          {
            statusCode: 404,
            error: 'Not Found',
            message: 'Route GET:/api/v1/auth/me not found',
          },
          { status: 404 }
        )
      )
    );

    await expect(auth.me()).rejects.toSatisfy(
      (e: unknown) => e instanceof ApiError && e.statusCode === 404
    );
  });

  it('throws on a 404 with no JSON body', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () => new HttpResponse('Not Found', { status: 404 }))
    );

    await expect(auth.me()).rejects.toSatisfy(
      (e: unknown) => e instanceof ApiError && e.statusCode === 404
    );
  });

  it('throws ApiError on unexpected server errors', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () =>
        HttpResponse.json(
          {
            statusCode: 500,
            error: 'Internal Server Error',
            code: 'INTERNAL_ERROR',
            message: 'Unexpected error.',
          },
          { status: 500 }
        )
      )
    );

    await expect(auth.me()).rejects.toSatisfy(
      (e: unknown) => e instanceof ApiError && e.statusCode === 500
    );
  });
});

describe('auth.logout', () => {
  it('sends a POST with no body and returns a message', async () => {
    let receivedBody: unknown = undefined;

    server.use(
      http.post(`${BASE_URL}/api/v1/auth/logout`, async ({ request }) => {
        const text = await request.text();
        receivedBody = text === '' ? undefined : JSON.parse(text);
        return HttpResponse.json({ message: 'Logged out.' });
      })
    );

    const result = await auth.logout();

    expect(receivedBody).toBeUndefined();
    expect(result.message).toBe('Logged out.');
  });
});
