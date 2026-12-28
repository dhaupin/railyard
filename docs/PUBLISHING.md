---
title: Publishing the package
description: "How railyard-core reaches npm: the trusted-publish lane, the tag, and the verification that follows."
layout: default
permalink: publishing/
---

# Publishing: the railyard-core lane

railyard ships one npm package, **`railyard-core`**. The product is a service and the components it drives (coreforge, monoforge, the engines) are the forges' packages; `railyard-core` is the door that dispatches them, and it is the only thing this repo publishes. This page is the lane: what the tarball carries, what it must never carry, and how a cut moves.

The state of it (2026-12-13): the package surface exists (`package.json`, 110 files, 63 kB packed), the gate enforces the version and the allowlist, and `.github/workflows/publish.yml` is the tag-driven ladder. Nothing has been published to the registry yet, and nothing will be until the owner cuts a tag.

## The name

The bare name is gone. `railyard` on npm is an unrelated package - "A generic railyard parser", last published 2022-05-14, 8 versions - so it cannot be claimed and a dispute would fail on their prior use.

An unscoped `railyard-*` name is the better home than a scope, and most are free (checked 2026-12-13): `railyard-core`, `railyard-cli`, `railyard-service`, `railyard-driver`, `railyard-yard`, `railyard-forge`, `railyard-factory`, `railyard-oss`. `railyard-mcp` is taken (0.2.1), so do not plan satellites around it. The recommendation is **`railyard-core`**: it is the orchestrator core, it leaves the plain `-cli` and `-service` suffixes free for faces, and it does not claim to be an OS (that is vant) or a forge (that is coreforge and monoforge). `@creadev.org/railyard` stays the fallback, and is the right answer if the scope is the only place the family wants its names.

## What a solid release needs

**A `package.json` that agrees with the repo.** Done: `version` mirrors `factory.json` exactly, and `scripts/check-railyard.cjs` refuses when any of the three surfaces (`package.json`, `factory.json`, the newest `CHANGELOG.md` heading) disagrees. The self-test proves the refusal bites.

**An allowlist, not a denylist.** `files` names what ships: `bin/`, `lib/`, `scripts/`, `packs/`, `mounts/state.json`, `mounts/npm.json`, `factory.json`, `README.md`, `DEPLOY.md`, `LICENSE`, `CHANGELOG.md`. That keeps `labs/`, `horcrux/`, `models/`, `web/`, `docs/`, `tests/`, `mounts/private/`, `mounts/local/`, and the runtime ledger out of the tarball by construction rather than by remembering. The gate refuses a `files` entry that names one of those, and refuses an absent list entirely, because an absent list ships the whole tree. A tarball that carries the work log and an encrypted brain is not a bug you find in review; it is a bug you find after publishing.

The registry files that DO ship are the truth surfaces the verbs answer from (`mounts/state.json`, `mounts/npm.json`), which is why a fresh install can run `railyard doctor` and `railyard family` with no checkout. Verified on 2026-12-13 by installing the packed tarball into an empty directory: `doctor` answers with `problems: []`, `mounts` and `family` answer from the registry inside the package.

**A bin that is the door.** `bin` maps the CLI face, and the MCP and HTTP faces stay reachable from the same install. A published CLI makes `bin/railyard.js` a compatibility contract, so the verb names and the `railyard_*` refusal codes become semver surface: adding a verb is a minor, changing one is a major.

**Provenance, not a token.** Publish through OIDC trusted publishing (`id-token: write`, `npm publish --provenance`), the same lane the family trees use. No `NPM_TOKEN` in a secret, no long-lived credential in a workflow.

**The ladder.** `staging` -> PR -> `main` -> tag `v*`, and the tag drives publish, the GitHub release object, and a verify step against the served tarball. Never tag a branch, and never publish from a dirty tree.

**The changelog fold.** `[Unreleased]` folds under a dated `## [x.y.z] - date` heading with a fresh empty `[Unreleased]` on top. A fix that changes what a consumer's build does is not a silent patch: it is the version's reason to exist and it belongs in the body as an action item.

**The verify step.** Install the served tarball into a scratch directory and run `npx railyard-core doctor`. A publish that nobody installed is a publish that nobody knows is broken. The workflow's `verify` job runs the registry half of this (version served, integrity served, provenance attested, release asset attached); the install half is the one to do by hand before the first cut, and it was done in scratch on 2026-12-13.

**0.x cuts like any other.** The lane refuses a 0.x only when the tree declares `release.refuseZero`, which is off, so a `v0.14.0` tag publishes exactly the way a `v1.0.0` tag will: OIDC, provenance, the release object, the verify leg. The trees that live below 1.0 (railyard at 0.13.0, mycelium, synmergia, vant) ship that way until they cross, and crossing is a version decision, not a gate. What the lane does refuse is a tag that disagrees with the packaged version, because that publishes something nobody asked for.

## What stays out

The ledger, the private and local mounts, and the brain. A published package is the door and its shapes; a deployment's state is the deployment's. If a future hosted offering needs to ship state, it ships it as a service, not as tarball contents.
