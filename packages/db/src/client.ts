import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from './generated/prisma/client.js';
import { POOL_SIZE } from './pool-size.js';

/** How long a connection may be silent before the first keep-alive probe. */
const KEEP_ALIVE_AFTER_MS = 10_000;

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient(): PrismaClient {
  const connectionString = process.env['DATABASE_URL'];
  if (!connectionString) {
    throw new Error('Missing required environment variable: DATABASE_URL');
  }
  const adapter = new PrismaPg({
    connectionString,
    max: POOL_SIZE.max,
    // Below this count the pool sets no idle timer: these connections stay open.
    min: POOL_SIZE.keptOpen,
    // A connection that stays open for hours must not go quiet: TCP keep-alive probes let the
    // network path see it is in use, and tell us when the other end is gone.
    keepAlive: true,
    keepAliveInitialDelayMillis: KEEP_ALIVE_AFTER_MS,
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env['NODE_ENV'] !== 'production') {
  globalForPrisma.prisma = prisma;
}
