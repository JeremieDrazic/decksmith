import { createHash } from 'node:crypto';

import type { FastifyReply, FastifyRequest } from 'fastify';

/** A cache may keep the response, but asks before each use whether it is still current. */
const REVALIDATE_BEFORE_USE = 'no-cache';

/**
 * Whether one of the tags a client sent in `If-None-Match` is the current one. The header holds
 * one tag, a comma-separated list, or `*`; a weak tag (`W/"…"`) counts, as the comparison for a
 * conditional GET is the weak one (RFC 9110 §13.1.2).
 */
function holdsCurrent(ifNoneMatch: string, etag: string): boolean {
  return ifNoneMatch
    .split(',')
    .map((tag) => tag.trim().replace(/^W\//, ''))
    .some((tag) => tag === '*' || tag === etag);
}

/**
 * An `onSend` hook for a route whose response a client may keep, but must never show stale: it adds
 * an entity tag and `Cache-Control: no-cache`, and answers `304` with no body when the client
 * already holds this exact response.
 *
 * The client then downloads the response once, asks on each later use whether it changed, and gets
 * it again only when it did (a data sync, or a deploy that changes its shape). The tag is a digest
 * of the serialised body, so it changes exactly when a byte of the response would. Anything but a
 * `200` with a text body (an error, an empty reply) passes through untouched.
 *
 * @param request - The request, for its `If-None-Match` header
 * @param reply - The reply, whose headers and status are set
 * @param payload - The serialised body Fastify is about to send
 * @returns The body to send: the same one, or `null` for the `304` of a GET
 */
// eslint-disable-next-line @typescript-eslint/require-await -- Fastify takes an async hook or a callback
export async function revalidateOnSend(
  request: FastifyRequest,
  reply: FastifyReply,
  payload: unknown
): Promise<unknown> {
  if (reply.statusCode !== 200 || typeof payload !== 'string') return payload;

  const etag = `"${createHash('sha1').update(payload).digest('base64url')}"`;
  void reply.header('cache-control', REVALIDATE_BEFORE_USE).header('etag', etag);

  const ifNoneMatch = request.headers['if-none-match'];
  if (ifNoneMatch === undefined || !holdsCurrent(ifNoneMatch, etag)) return payload;

  void reply.code(304);
  // A HEAD request keeps its payload: Fastify's own HEAD hook runs after this one, reads the
  // payload's length and drops the body itself, and fails on `null`.
  return request.method === 'HEAD' ? payload : null;
}
