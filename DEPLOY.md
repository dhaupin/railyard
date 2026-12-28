# DEPLOY.md - deploy, Pages, and the release lane

The operator runbook. The [README](README.md) is the lander, [AGENTS.md](AGENTS.md) is the agent contract, and this is what to run when you are deploying or cutting. Related: [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [docs/ci-runners.md](docs/ci-runners.md), [docs/oss-publish.md](docs/oss-publish.md), [docs/PUBLISHING.md](docs/PUBLISHING.md), and the work log at [labs/TASKS.md](labs/TASKS.md).

## What runs where

Three surfaces, one door. The door is `lib/api.js`: the CLI, the MCP face, and the headless HTTP face are projections of the same verb catalog, so a behavior question is answered in `lib/`, never per face.

- **The door** - `node bin/railyard.js` (CLI), `node bin/railyard.js mcp` (stdio), `node bin/railyard.js server` (HTTP, loopback only). There is no backend service, no database, and no daemon to keep alive: the state is files, and the door is a process you start when you want it.
- **The site** - `railyard.creadev.org`, a coreforge site shell. Static output, served by Cloudflare Pages from the `web` project root.
- **The docs** - `docs.creadev.org/railyard`, the family docs lane (the same shape prestruct and freestruct ship to every adopter).

## Requirements

Node 20 or newer, and `npm ci` for the pinned dev dependencies: the shell (`coreforge`), the pack linter (`packstruct`), and the relation linter (`tresridge`). The package ships no runtime dependencies, and every guard in `scripts/` runs on a fresh clone with no install - the dev dependencies are what the build and the CI legs use. Ruby and the Jekyll toolchain are needed only to preview the docs lane locally, and that is the family's convention rather than railyard's requirement.

## Run the door

```bash
node bin/railyard.js doctor        # the yard page: what is mounted, what is served
node bin/railyard.js mounts        # the roster from mounts/state.json
node bin/railyard.js family        # the canonical family roster (the `family` pack)
node bin/railyard.js server        # HTTP face on loopback
node bin/railyard.js mcp           # MCP face on stdio
```

A write gates before it writes: `confirm: true` on every write verb, plus a scoped single-use grant for `stamp` and `create`. A grant spend is written to `mounts/ledger.json` at the spend and the chain is re-read before every spend, so a grant spent in one process is spent for every later process. Do not hand-edit the ledger; a broken chain is a refusal, not a repair.

## State, and what must never be committed

`mounts/state.json` and `mounts/npm.json` are the committed truth surfaces. Everything else under `mounts/` is per-install: `ledger.json` is the audit chain, and `private/` and `local/` are tiers that stop at this install. `models/` is the live brain. All three are ignored, and they are ignored because publishing them would be publishing someone's working state.

## The site and the docs lane

Both are coreforge's, not railyard's. The shell is stamped, not hand-built: `node bin/railyard.js create --dir <dir> --name <n> --url <u> --repo <r> --grant <id> --confirm` drives coreforge, and a defect in the shell is fixed in coreforge and then re-stamped here. The same rule covers the docs lane: a docs defect is fixed in the engine, not patched in `web/docs`.

The shell is stamped: the version is the one in `.coreforge/stamp.json`, the build is the shell's own (`web/package.json`), the Pages project root is `web`, and the domain is `railyard.creadev.org` with docs at `docs.creadev.org/railyard`. Read the stamp and the stamped `package.json` rather than trusting this page, because the template owns both and this page ages.

## Release

railyard releases on `factory.json` plus `CHANGELOG.md`: the version lives in `factory.json`, the `[Unreleased]` arc folds under a dated `## [x.y.z] - date` heading, and `node scripts/check-railyard.cjs` refuses when the two disagree. There is no npm tarball today and no tag ladder, because railyard is a service rather than a package; `docs/PUBLISHING.md` is the plan of record for the day that changes.

Before a cut:

```bash
node scripts/check-railyard.cjs
node scripts/check-railyard.test.cjs
node scripts/check-action-pins.cjs
node scripts/check-npm-tracking.cjs --live
node scripts/check-dependabot.cjs
npm test
```

The `--live` pass is the one that reads the registry instead of the ledger, and it is the only one that can catch a row that is confidently wrong.

## Rollback

The ledger is append-only and grants are single-use, so a bad write is corrected forward: spend a fresh grant and write the correction, which leaves both the mistake and the repair in the chain. Code rolls back with `git revert` on `main`. Never rewrite the ledger to hide a spend, and never force-push `main` on a live install without saying so in the log first.
