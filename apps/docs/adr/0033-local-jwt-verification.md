# ADR-0033: Local JWT Verification with getClaims

**Last Updated:** 2026-12-01  
**Status:** Active  
**Context:** Decksmith

---

## Context

Every authenticated request to `apps/api` runs the `app.authenticate` preHandler, which validates
the access-token cookie by calling `supabase.auth.getUser(token)`. That call **always performs a
network round-trip to the Supabase Auth server** (eu-west-1) to verify the JWT.

Measured locally, that round-trip costs **70–370 ms per call**. It is paid on _every_ protected
request, and the web app's `_authenticated` layout re-runs `$getMe()` (a server function that calls
`/api/v1/auth/me`) on every navigation — so the latency is visible on every authenticated page,
including the otherwise-trivial dashboard.

A Supabase access token is a **JWT**: a payload signed by Supabase. If the project signs tokens with
**asymmetric keys** (ECC/RSA), the signature can be verified **locally** against the public key
published at the project's JWKS endpoint (`/.well-known/jwks.json`) — no Auth-server round-trip. The
project's JWT signing key is already **ECC (P-256)** (migrated ~4 months ago; the legacy HS256 key
remains only as a "previously used" key to verify not-yet-expired tokens), so local verification is
available today with no dashboard migration.

## Current Decision

`app.authenticate` will verify the access token **locally** with `supabase.auth.getClaims(token)`
instead of `supabase.auth.getUser(token)`.

- `getClaims()` fetches and caches the JWKS once, then verifies signature and expiry locally — sub-
  millisecond after the first fetch.
- `req.user` is populated from the JWT claims as `{ id: claims.sub }`. Only `req.user.id` is
  consumed anywhere in the API (`assertOwnership`, logout, `/me`, reset-password), so no caller
  loses data.
- `getUser()` is reserved for the rare case that genuinely needs fresh server-side user data (none
  today).

## Rationale

- **Maintainability / clarity:** the auth guard stops depending on a remote service on its hot path;
  a protected request no longer fails or stalls when the Auth API is slow.
- **Explicit data contracts:** `req.user` becomes an explicit, minimal shape (`{ id }`) derived from
  verified claims, instead of leaking the full third-party `User` object into request state.
- **Security posture:** verification stays cryptographically sound (signature checked against
  Supabase's public key), and the API no longer needs the symmetric JWT secret — the public JWKS is
  enough. This aligns with Supabase's own current recommendation (`getClaims` over `getUser`).

## Trade-offs

**Benefits:**

- Eliminates a 70–370 ms network round-trip on every authenticated request (sub-ms after JWKS
  cache).
- No symmetric secret stored in the API; verification uses the public key only.
- Auth guard is resilient to Supabase Auth-server latency/outages.

**Costs:**

- `req.user` no longer carries the full Supabase `User` (email, metadata) — only the JWT claims. Any
  future need for fresh user fields must read the DB profile (by `id`) or opt into `getUser` for
  that specific route.
- The legacy HS256 "previously used" key must remain until all tokens signed with it have expired
  (already handled by Supabase key rotation).

**Risks:**

- **Revocation is not immediate.** A token revoked server-side stays accepted until it expires — the
  access-token TTL (Supabase default **1 h**). After that the refresh fails and the session ends.
  Accepted for Decksmith (no high-stakes data, no instant-kick requirement); this is standard JWT
  behavior. Mitigations if ever needed: shorten the access-token TTL, or fall back to `getUser` on
  specific ultra-sensitive actions.
- First verification after a cold start fetches the JWKS over the network (then cached); a transient
  failure there would reject requests until the fetch succeeds.

## Evolution History

### 2026-12-01: Initial decision

- Replaced the per-request `getUser` network round-trip with local `getClaims` verification.
- Enabled by the project's existing ECC (P-256) signing key; no dashboard migration required.
- `req.user` narrowed to `{ id }` (the only consumed field); revocation-window trade-off (1 h)
  explicitly accepted.

## References

- `apps/api/src/plugins/auth.ts` — the `authenticate` / `assertOwnership` preHandlers
- [ADR-0014](0014-auth-api-proxied.md) — API-proxied auth (tokens in httpOnly cookies)
- [ADR-0022](0022-row-level-security.md) — RLS defense-in-depth (the API still bypasses RLS)
- Supabase — `auth.getClaims()`: https://supabase.com/docs/reference/javascript/auth-getclaims
- Supabase — JWT signing keys (asymmetric / JWKS):
  https://supabase.com/docs/guides/auth/signing-keys
