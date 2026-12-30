# ADR-0028: Release & Versioning — release-please in the deploy pipeline

**Last Updated:** 2026-12-30  
**Status:** Active  
**Context:** Decksmith

---

## Context

Decksmith used to deploy every push to `main` (CI → deploy, ADR-0026), identified only by its commit
SHA. Conventional commits (`feat`/`fix`/`chore`…) were already the norm, so a version can be derived
from them, shown in the running app, and written in the repository.

Since #156 (2026-12-15), `main` is protected: every change goes through a pull request and three
required checks. The first tool, semantic-release, committed the version bump **straight to `main`**
from CI; the protection rejected that push, so every deploy failed at its first job and nothing
shipped for two weeks. The versioning tool has to change the version **through a pull request**,
like any other change.

## Current Decision

Adopt **release-please** (Google) as the `release` job at the head of the deploy pipeline
(`release → build-{api,web,statics,worker,migrate} → deploy`), acting through a dedicated
**fine-grained personal access token**.

- **The release PR.** On each push to `main` that passed CI, release-please reads the conventional
  commits since the last release (`feat` → minor, `fix` → patch, `!`/`BREAKING CHANGE` → major) and
  opens or updates one pull request, `chore(main): release x.y.z`, which bumps the **root
  `package.json`** and `.release-please-manifest.json` and prepends the notes to `CHANGELOG.md`.
- **Automatic merge.** The job enables auto-merge on that PR (`gh pr merge --auto --squash`): it
  merges itself once its required checks pass, under branch protection like any PR. A normal merge
  therefore builds nothing; it only grows the pending release.
- **The release.** When the release PR lands, release-please creates the **git tag** (`vX.Y.Z`) and
  the **GitHub Release**, and the job sets `ship=true`: the build jobs tag the images with the
  version (alongside the SHA) and bake it in (`APP_VERSION` → `GET /api/version`, `VITE_APP_VERSION`
  → the web footer). The deploy still pins the tested **SHA** (`IMAGE_TAG`). A manual
  `workflow_dispatch` redeploys the latest release.
- **A personal token, not `GITHUB_TOKEN`.** GitHub starts no workflow for what `GITHUB_TOKEN`
  creates: a release PR opened with it would never get its required checks, and its merge would
  never reach the deploy. A fine-grained personal access token (`RELEASE_TOKEN` secret) acts like
  its owner, so its PR and merge trigger workflows. The job itself has no `GITHUB_TOKEN` permission.
- **Ship the tagged commit.** Build and deploy check out the commit the release is tagged at
  (release-please's `sha`; on a manual dispatch, the latest tag's commit), never `main`'s HEAD, so
  the tag, the images and `/api/version` always describe the same code.
- **One-off setup.** Create a fine-grained personal access token limited to this repository, with
  **Contents**, **Pull requests** and **Issues** read and write (Issues because release-please
  creates its `autorelease: pending/tagged` labels, and without them it never finds the merged PR to
  tag); store it as the `RELEASE_TOKEN` secret; enable **Allow auto-merge** in the repository
  settings.
- **Root only.** Workspace packages are `private`, never published: their `version` stays `0.0.0`.

## Rationale

- **The protection is never bypassed** — not even by a bot. The version changes through a PR that
  passes the same checks as code; the workflow never pushes to `main`.
- **Deterministic behavior** — the version is a pure function of the commit history; the deploy
  still pins the exact tested SHA.
- **One readable version, in the repo** — root `package.json`, `CHANGELOG.md`, tag and GitHub
  Release all agree, and the release PR shows what will ship before it ships.

## Trade-offs

**Benefits:**

- `package.json` and a generated `CHANGELOG.md` follow the releases, with branch protection intact.
- A deploy is a release: every production version has a tag, notes and a changelog entry.
- No `[skip ci]` commit and no loop: the release PR is a PR, its merge is a normal push.

**Costs:**

- A personal token to create and renew at its expiry (a secret, to revoke if it leaks). The release
  PRs appear under its owner's name.
- Shipping takes one more CI round: merge → release PR updated → its checks → auto-merge → deploy.
- One more third-party action (`googleapis/release-please-action`), SHA-pinned per the supply-chain
  policy.

**Risks:**

- A mis-labelled commit mis-classifies a bump. Mitigation: the release PR shows the version before
  it ships, and can be edited (`Release-As: x.y.z` in a commit body).
- If the release PR's checks fail (flaky e2e), nothing ships until they are re-run.
- The token carries its owner's rights: an admin, and `main`'s protection does not apply to admins,
  so a leaked token could push to `main`. Mitigation: scoped to this one repository and three
  permissions, stored only as an Actions secret, used by one job.

## Alternatives Considered

- **Keep semantic-release, let its bot bypass the protection** (a PAT or an App on the bypass list).
  Rejected: a powerful secret and a back door in the protection, for a commit nobody reviews.
- **semantic-release tag-only** (no `package.json` write). Works under protection, but the version
  lives only in the tag list; Jérémie wants `package.json` to follow the releases.
- **release-please with `GITHUB_TOKEN`.** No secret to create, but the release PR never gets its
  checks and its merge never deploys (see above).
- **release-please with a GitHub App.** Not tied to a person, short-lived tokens: the cleanest
  identity, but an App to create, install and keep, heavy for a one-person project. The swap is two
  steps in the workflow if the project grows a team.
- **Manual tagging / CalVer.** Manual bookkeeping and drift.

## Evolution History

### 2026-12-30: release-please replaces semantic-release

- semantic-release pushed `chore(release)` to `main`; since #156 the protection rejected it and
  every deploy since 2026-12-15 failed at its `release` job (the "Risks" entry below had foreseen
  it).
- release-please opens a release PR (root `package.json`, manifest, `CHANGELOG.md`) that merges
  itself once green; its merge creates the tag + GitHub Release and ships. Acts through a
  fine-grained personal token so its PR and merge trigger workflows. `.releaserc.json` removed.
- A normal merge no longer deploys on its own: production moves at each release.

### 2026-07-29: Bump the root `package.json`

- Before merging: added the root `package.json` version bump. semantic-release now also runs
  `@semantic-release/exec` (`pnpm pkg set version`) + `@semantic-release/git` to commit the bump as
  `chore(release): x.y.z [skip ci]`. The `[skip ci]` marker keeps CI (and therefore the deploy) from
  re-firing on the release commit.
- **Reason:** the version should be visible in the repo, not only in the tag list. Only the root is
  bumped — workspace packages are `private`/unpublished, so their `version` is left at `0.0.0`.
- `main` has no branch protection, so the default `GITHUB_TOKEN` pushes the commit directly.

### 2026-07-29: Initial decision

- semantic-release as a `release` job at the head of the deploy pipeline; tag + GitHub Release only,
  no repo commit (no CI loop). Version baked into images via build-args and exposed at
  `/api/version` + the web footer; deployment still pins the SHA.
- Plugins: commit-analyzer, release-notes-generator, github (with PR/issue comments kept on).
- **Alternatives rejected:** SHA-only (no readable version), `@semantic-release/git` (CI-loop
  footgun), manual/CalVer (drift).

## References

- ADR-0026: Reverse Proxy & Deployment Topology (the CI → deploy pipeline this extends)
- `release-please-config.json` + `.release-please-manifest.json` — release-please configuration
- `.github/workflows/deploy.yml` — the `release` job + version propagation
- `apps/api/src/plugins/version.ts` — the `/api/version` endpoint
- Conventional Commits — the commit convention releases are derived from
