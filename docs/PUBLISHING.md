# Publishing: the npm lane, when railyard becomes a package

railyard ships no npm package today. That is a design decision, not an oversight: the product is a service, the components (coreforge, monoforge, the engines) are the packages, and the yard drives them. This page is the plan of record for the day that changes, so the decision is a checklist rather than an afternoon of discovery.

## The name

The bare name is gone. `railyard` on npm is an unrelated package - "A generic railyard parser", last published 2022-05-14, 8 versions - so it cannot be claimed and a dispute would fail on their prior use.

An unscoped `railyard-*` name is the better home than a scope, and most are free (checked 2026-12-13): `railyard-core`, `railyard-cli`, `railyard-service`, `railyard-driver`, `railyard-yard`, `railyard-forge`, `railyard-factory`, `railyard-oss`. `railyard-mcp` is taken (0.2.1), so do not plan satellites around it. The recommendation is **`railyard-core`**: it is the orchestrator core, it leaves the plain `-cli` and `-service` suffixes free for faces, and it does not claim to be an OS (that is vant) or a forge (that is coreforge and monoforge). `@creadev.org/railyard` stays the fallback, and is the right answer if the scope is the only place the family wants its names.

## What a solid release needs

**A `package.json` that agrees with the repo.** `version` mirrors `factory.json` exactly, because `scripts/check-railyard.cjs` already refuses when `factory.json` and the newest `CHANGELOG.md` heading disagree, and a third surface that drifts silently would undo that. Add the same assertion to the gate on the day the file lands.

**An allowlist, not a denylist.** `files` names what ships: `bin/`, `lib/`, `scripts/`, `packs/`, `factory.json`, `README.md`, `LICENSE`, `CHANGELOG.md`. That keeps `labs/`, `horcrux/`, `models/`, `mounts/private/`, and `mounts/local/` out of the tarball by construction rather than by remembering. A tarball that carries the work log and an encrypted brain is not a bug you find in review; it is a bug you find after publishing.

**A bin that is the door.** `bin` maps the CLI face, and the MCP and HTTP faces stay reachable from the same install. A published CLI makes `bin/railyard.js` a compatibility contract, so the verb names and the `railyard_*` refusal codes become semver surface: adding a verb is a minor, changing one is a major.

**Provenance, not a token.** Publish through OIDC trusted publishing (`id-token: write`, `npm publish --provenance`), the same lane the family trees use. No `NPM_TOKEN` in a secret, no long-lived credential in a workflow.

**The ladder.** `staging` -> PR -> `main` -> tag `v*`, and the tag drives publish, the GitHub release object, and a verify step against the served tarball. Never tag a branch, and never publish from a dirty tree.

**The changelog fold.** `[Unreleased]` folds under a dated `## [x.y.z] - date` heading with a fresh empty `[Unreleased]` on top. A fix that changes what a consumer's build does is not a silent patch: it is the version's reason to exist and it belongs in the body as an action item.

**The verify step.** Install the served tarball into a scratch directory and run `npx @creadev.org/railyard doctor`. A publish that nobody installed is a publish that nobody knows is broken.

## What stays out

The ledger, the private and local mounts, and the brain. A published package is the door and its shapes; a deployment's state is the deployment's. If a future hosted offering needs to ship state, it ships it as a service, not as tarball contents.
