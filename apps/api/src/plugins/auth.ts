import { supabase } from '@decksmith/db';
import { FORBIDDEN, SESSION_EXPIRED, UNAUTHORIZED } from '@decksmith/schema/errors/codes';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';

import { createHttpError } from '../utils/http-errors/http-errors.js';

/**
 * Auth plugin — exposes two preHandler decorators on the Fastify instance:
 *
 * - `app.authenticate` — verifies the access token cookie and populates `req.user`
 * - `app.assertOwnership(paramName)` — ensures the caller owns the resource identified
 *   by the given URL param (must be called after `app.authenticate`)
 *
 * Both are designed to live in the `preHandler` array of a route so that ownership
 * checks are visible at the route definition level, not buried in the handler body.
 *
 * @example
 * fastify.get('/:id', { preHandler: [app.authenticate, app.assertOwnership('id')] }, handler)
 */
export default fp(
  (app: FastifyInstance) => {
    app.decorate('authenticate', async (req: FastifyRequest, _reply: FastifyReply) => {
      const token = req.cookies['access_token'];

      if (!token) {
        throw createHttpError(UNAUTHORIZED, 'No access token. Please log in.', 401);
      }

      // Verify the JWT locally against the project's public signing key (JWKS, cached on the
      // client), instead of a per-request round-trip to the Auth server (ADR-0033). Signature
      // AND expiry are validated by default (`allowExpired` is false), so an expired or
      // tampered token is rejected here. Falls back to a network call only for symmetric keys
      // or when WebCrypto is unavailable — neither applies (ECC key + Node WebCrypto).
      const { data, error } = await supabase.auth.getClaims(token);

      // A present-but-rejected token maps to SESSION_EXPIRED; no token at all maps to UNAUTHORIZED
      // (handled above). `data` is null on both an error and the no-claims case — either means
      // the token can't establish a session.
      if (error || !data) {
        throw createHttpError(SESSION_EXPIRED, 'Session expired. Please log in again.', 401);
      }

      // `sub` is the user id. Only `req.user.id` is consumed anywhere in the API (ADR-0033).
      req.user = { id: data.claims.sub };
    });

    app.decorate(
      'assertOwnership',
      // The decorator contract types the handler as returning Promise<void> (Fastify
      // preHandler), so it must be async even though it only throws synchronously.
      // oxlint-disable-next-line typescript/require-await
      (paramName: string) => async (req: FastifyRequest, _reply: FastifyReply) => {
        const resourceId = (req.params as Record<string, string>)[paramName];
        if (req.user.id !== resourceId) {
          throw createHttpError(
            FORBIDDEN,
            'You do not have permission to access this resource.',
            403
          );
        }
      }
    );
  },
  { name: 'auth' }
);
