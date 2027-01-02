/**
 * The size of each process's pool of database connections (the API, the worker, a script).
 *
 * `max` caps it: we connect through Supabase's session-mode pooler, where each open connection
 * holds a dedicated server connection and the free tier's budget is small (15). 5 gives one API
 * instance enough concurrency; revisit if we ever run several replicas.
 *
 * `keptOpen` connections are never closed for being idle. The pool's default is to close a
 * connection after 10 s without a query; the next query then opens one: a TCP and TLS handshake
 * and a sign-in with the pooler, 100 to 400 ms in production against 30 ms for the query itself.
 * With one user clicking every 15 to 60 s, nearly every request paid it (2027-01-02, from the API
 * logs). 3 is what one page of the card browser asks at once: the search, the edition list and
 * the keyword list.
 */
export const POOL_SIZE = { max: 5, keptOpen: 3 } as const;
