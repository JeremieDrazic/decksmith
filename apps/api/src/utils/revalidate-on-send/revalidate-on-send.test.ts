import Fastify, { type FastifyInstance, type LightMyRequestResponse } from 'fastify';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { revalidateOnSend } from './revalidate-on-send.js';

const URL = '/list';
let list: { code: string }[];
let app: FastifyInstance;

/** Asks for the list as a client that holds the given tags. */
function getHolding(ifNoneMatch: string): Promise<LightMyRequestResponse> {
  return app.inject({ method: 'GET', url: URL, headers: { 'if-none-match': ifNoneMatch } });
}

/** The status the list answers with to a client that holds the given tags. */
async function statusHolding(ifNoneMatch: string): Promise<number> {
  const res = await getHolding(ifNoneMatch);
  return res.statusCode;
}

beforeEach(() => {
  list = [{ code: 'dsk' }, { code: 'fdn' }];
  app = Fastify();
  app.get(URL, { onSend: revalidateOnSend }, () => list);
  app.get('/missing', { onSend: revalidateOnSend }, (_request, reply) =>
    reply.code(404).send({ code: 'NOT_FOUND' })
  );
});

afterEach(async () => {
  await app.close();
});

describe('revalidateOnSend', () => {
  it('sends the body with a tag, to revalidate before each use', async () => {
    const res = await app.inject({ method: 'GET', url: URL });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual(list);
    expect(res.headers.etag).toMatch(/^"[\w-]+"$/);
    expect(res.headers['cache-control']).toBe('no-cache');
  });

  it('answers 304 with no body to a client that holds the current response', async () => {
    const first = await app.inject({ method: 'GET', url: URL });
    const etag = String(first.headers.etag);

    const same = await getHolding(etag);

    expect(same.statusCode).toBe(304);
    expect(same.body).toBe('');
    expect(same.headers.etag).toBe(etag);
    expect(same.headers['cache-control']).toBe('no-cache');
  });

  it('sends the new body, with a new tag, once the response changed', async () => {
    const first = await app.inject({ method: 'GET', url: URL });
    list = [{ code: 'dsk' }, { code: 'lea' }];

    const changed = await getHolding(String(first.headers.etag));

    expect(changed.statusCode).toBe(200);
    expect(changed.json()).toEqual(list);
    expect(changed.headers.etag).not.toBe(first.headers.etag);
  });

  it('accepts a weak tag, a list of tags and the wildcard', async () => {
    const first = await app.inject({ method: 'GET', url: URL });
    const etag = String(first.headers.etag);

    expect(await statusHolding(`W/${etag}`)).toBe(304);
    expect(await statusHolding(`"other", ${etag}`)).toBe(304);
    expect(await statusHolding('*')).toBe(304);
  });

  it('sends the body to a client whose tag is empty or malformed', async () => {
    expect(await statusHolding('')).toBe(200);
    expect(await statusHolding('not-a-tag')).toBe(200);
  });

  it('answers a HEAD request with the tag and no body, and 304 when the client is current', async () => {
    const first = await app.inject({ method: 'GET', url: URL });
    const etag = String(first.headers.etag);

    const head = await app.inject({ method: 'HEAD', url: URL });
    const current = await app.inject({
      method: 'HEAD',
      url: URL,
      headers: { 'if-none-match': etag },
    });

    expect(head.statusCode).toBe(200);
    expect(head.body).toBe('');
    expect(head.headers.etag).toBe(etag);
    expect(current.statusCode).toBe(304);
    expect(current.body).toBe('');
  });

  it('leaves an error response untouched', async () => {
    const res = await app.inject({ method: 'GET', url: '/missing' });

    expect(res.statusCode).toBe(404);
    expect(res.headers.etag).toBeUndefined();
    expect(res.headers['cache-control']).toBeUndefined();
    expect(res.json()).toEqual({ code: 'NOT_FOUND' });
  });
});
