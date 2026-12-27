# railyard

The factory that drives the struct-family forges. railyard composes [coreforge](https://github.com/dhaupin/coreforge) (the site shell) and [monoforge](https://github.com/dhaupin/monoforge) (the fleet factory) into one service: mint, cut, create, update, push, track, download.

Status: the orchestrator is live. `mounts/{public,private,local}` holds the registry; `lib/` is the one door (CLI / MCP / headless); and both forge legs drive real work - `railyard stamp` mints a fleet repo through monoforge, `railyard create` stamps the site shell through coreforge. The site shell and docs lane land at [railyard.creadev.org](https://railyard.creadev.org) and [docs.creadev.org/railyard](https://docs.creadev.org/railyard).

Built and maintained by [Creadev.org](https://creadev.org), the shop and the reference deployment. The forges it drives are open source too, and each one publishes its own battery.

## Layout

    factory.json        the product identity (name, species, pitch, version)
    mounts/             the mount registry: public/private/local tiers + state.json
                        + npm.json (the fleet publish ledger) lib/                the orchestrator: the one door (lib/verbs.js -> lib/api.js) bin/                the faces: railyard.js (dispatcher) + one script per verb packs/public/       the canonical family pack (roster + rules + compliance) scripts/            the battery (check-railyard.cjs + its self-test) + family tools tests/              the orchestrator battery (node:test, zero deps) web/                the site shell (coreforge), served at railyard.creadev.org docs/               operational guides (ci-runners, oss-publish, publishing) labs/               the rolling work log + the PRD horcrux/            the engineering brain, encrypted in an SVG

## The battery

The package is `railyard-core`. It has no runtime dependencies; the one dev dependency is `coreforge`, pinned exactly, whose `sync` generates the docs identity from `site.config.js`. So the battery starts with `npm ci` and then runs the checks, which are themselves dependency-free:

    node scripts/check-railyard.cjs          # validate identity + registry + prose
    node scripts/check-railyard.test.cjs     # prove the validator bites
    node scripts/check-action-pins.cjs       # pins, never floats (workflow Action refs)
    node scripts/check-action-pins.test.cjs  # prove the pin guard bites
    node scripts/check-npm-tracking.cjs      # the published-version ledger (offline)
    node scripts/check-npm-tracking.test.cjs # prove the ledger guard bites
    node scripts/check-dependabot.cjs        # the dependabot config shape
    npm test                                 # the battery (orchestrator + guard self-tests)

`.github/workflows/test.yml` runs them on every push to `main`, on pull requests to `main` or `staging`, and on demand.

The family canon railyard adopts: the pins-never-float guard (the `packstruct#69` rule) and the flowing-prose convention (`scripts/unwrap-prose.cjs`, house rule 6 in [AGENTS.md](./AGENTS.md)). railyard ships one package, `railyard-core`, so the OIDC publish / release lane is the family shape too: a `v*` tag drives `.github/workflows/publish.yml`, which is rendered from the `release` declaration in `site.config.js`. [docs/PUBLISHING.md](./docs/PUBLISHING.md) is the operator side.

## The mounts registry

See [mounts/README.md](./mounts/README.md). Three tiers: `public/` ships upstream, `private/` is ecosystem-internal, `local/` never pushes. One `state.json` is the truth; `ledger.json` is the runtime audit chain. The private and local tiers are per-install and ignored, so nothing in them can be committed by accident.

## Docs

The trifecta: [README.md](./README.md) is the lander, [AGENTS.md](./AGENTS.md) is the agent contract, [DEPLOY.md](./DEPLOY.md) is the operator runbook.

- [CONTRIBUTING.md](./CONTRIBUTING.md) - the battery, the verb contract, and where a fix belongs
- [SECURITY.md](./SECURITY.md) - what is in scope, and what is not a vulnerability
- [GOVERNANCE.md](./GOVERNANCE.md) - maintainers, decisions, and releases
- [LEGAL.md](./LEGAL.md) - license, naming, and disclosures
- [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) - Contributor Covenant 2.1
- [CHANGELOG.md](./CHANGELOG.md) - release history
- [labs/prd-railyard.md](./labs/prd-railyard.md) - what railyard is and how it relates to the forges
- [labs/TASKS.md](./labs/TASKS.md) - the work log
- [docs/ci-runners.md](./docs/ci-runners.md) - keeping private repos off the paid meter
- [docs/oss-publish.md](./docs/oss-publish.md) - the fresh-history flip runbook
- [docs/PUBLISHING.md](./docs/PUBLISHING.md) - the npm lane, when railyard becomes a package

## License

MIT. See [LICENSE](./LICENSE).
