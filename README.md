# railyard

The factory that drives the struct-family forges. railyard composes [coreforge](https://github.com/dhaupin/coreforge) (the site shell) and [monoforge](https://github.com/dhaupin/monoforge) (the fleet factory) into one service: mint, cut, create, update, push, track, download.

Status: the orchestrator is live. `mounts/{public,private,local}` holds the registry; `lib/` is the one door (CLI / MCP / headless); and both forge legs drive real work - `railyard stamp` mints a fleet repo through monoforge, `railyard create` stamps the site shell through coreforge. A web interface comes later.

## Layout

    factory.json        the product identity (name, species, pitch, version)
    mounts/             the mount registry: public/private/local tiers + state.json
                        + npm.json (the fleet publish ledger, G13) lib/                the orchestrator: the one door (lib/verbs.js -> lib/api.js) bin/                the faces: railyard.js (dispatcher) + one script per verb tests/              the orchestrator battery (node:test, zero deps) scripts/            the battery (check-railyard.cjs + its self-test) + the family tools labs/               the rolling work log + the PRD

## The battery

railyard is a service, not an npm package, so the battery is zero-dependency and needs no install step:

    node scripts/check-railyard.cjs          # validate identity + registry + prose
    node scripts/check-railyard.test.cjs     # prove the validator bites
    node scripts/check-action-pins.cjs       # pins, never floats (workflow Action refs)
    node scripts/check-action-pins.test.cjs  # prove the pin guard bites
    node scripts/check-npm-tracking.cjs      # the published-version ledger (offline)
    node scripts/check-npm-tracking.test.cjs # prove the ledger guard bites

`.github/workflows/test.yml` runs all six on `main` and `staging`.

The family canon railyard adopts: the pins-never-float guard (the `packstruct#69` rule) and the flowing-prose convention (`scripts/unwrap-prose.cjs`, house rule 6 in [AGENTS.md](./AGENTS.md)). The OIDC publish / release / phone-ship lane does not apply here - railyard mints no npm tarball; its release surface is `factory.json` + `CHANGELOG.md`.

## The mounts registry

See [mounts/README.md](./mounts/README.md). Three tiers (public ships upstream, private is ecosystem-internal, local never pushes), one `state.json`. All three tiers are visible while the spec is young; the `private/` and `local/` gitignore lines are written and commented.

## Docs

- [labs/prd-railyard.md](./labs/prd-railyard.md) - what railyard is and how it relates to the forges
- [labs/TASKS.md](./labs/TASKS.md) - the work log
- [AGENTS.md](./AGENTS.md) - the agent cheat sheet
