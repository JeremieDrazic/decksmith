import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import sensible from '@fastify/sensible';
import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { RATE_LIMITED } from '@decksmith/schema/errors/codes';

import { config } from './config.js';
import authPlugin from './plugins/auth.js';
import docs from './plugins/docs.js';
import errorHandler from './plugins/error-handler.js';
import health from './plugins/health.js';
import v1Routes from './plugins/v1-routes.js';
import version from './plugins/version.js';

/** Create a configured Fastify instance without starting it. */
export async function buildServer() {
  const app = Fastify({
    logger: {
      level: config.nodeEnv === 'production' ? 'info' : 'debug',
      ...(config.nodeEnv !== 'production' && {
        transport: { target: 'pino-pretty' },
      }),
    },
    trustProxy: true,
  });

  // Zod validation & serialization (replaces Ajv)
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // Plugins
  await app.register(cors, {
    origin: config.corsOrigin,
    credentials: true, // required for cookies to be sent cross-origin
  });
  await app.register(cookie, {
    secret: config.cookieSecret, // signs cookies to prevent tampering
  });
  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
    // In development every request is exempt, the stricter per-route limits (sign-in, register…)
    // included: they inherit this allow-list.
    allowList: config.rateLimitEnabled ? undefined : () => true,
    // Give 429 responses a typed code so the client shows "too many attempts"
    // (via i18n) instead of the generic REQUEST_ERROR fallback.
    errorResponseBuilder: (_request, context) => ({
      statusCode: 429,
      error: 'Too Many Requests',
      code: RATE_LIMITED,
      message: `Too many requests. Retry in ${context.after}.`,
    }),
  });
  await app.register(sensible);
  await app.register(errorHandler);
  await app.register(authPlugin);

  // API docs — must be registered before the routes so @fastify/swagger captures them.
  await app.register(docs);

  // Routes
  await app.register(health);
  await app.register(version);
  await app.register(v1Routes);

  return app;
}
