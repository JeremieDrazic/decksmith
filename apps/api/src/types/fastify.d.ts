import type { FastifyReply, FastifyRequest } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
    assertOwnership: (
      paramName: string
    ) => (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
  interface FastifyRequest {
    /**
     * The authenticated user, from the verified JWT claims (ADR-0033). Only the id
     * (`sub`) is carried — any need for fresh profile fields reads the DB by id.
     */
    user: { id: string };
  }
}
