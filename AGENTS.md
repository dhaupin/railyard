# AGENTS.md - railyard

## Identity
- **Name:** railyard (the forge yard)
- **Repo:** dhaupin/railyard (private)
- **Core law:** the forges do the work; railyard routes it. railyard holds mounts and dispatches work. It does not reimplement coreforge or monoforge.

## What this is
railyard is the parent product over the struct-family forges. It composes coreforge (the site shell) and monoforge (the fleet factory) into one service: mint, cut, create, update, push, track, download. The landing is live at `railyard.creadev.org` (the shell's web half); the web interface for the yard itself comes later.

## The family it drives
The roster is the pack, not this table: `packs/public/family/members/` holds 33 members and `node bin/railyard.js family` prints them. The table below is the sketch a reader needs first, and it is deliberately not a complete roster. Read it before assuming what a name means - `flowforge` was renamed `coreforge`, so an old log entry naming flowforge means coreforge today.

| tree | package | what it is |
| --- | --- | --- |
| prestruct | `prestruct` | build-time SEO prerender for Vite + React (the flagship engine) |
| freestruct | `freestruct` | post-build SEO layer for static doc sites, any SSG |
| poststruct | `poststruct` | audit what shipped: walks baked HTML and grades it |
| crashtest | `crashtest` | in-process adversarial QA for agent-built code |
| eyestruct | `eyestruct` | deterministic visual look / look-diff for production agents |
| packstruct | `packstruct` | the shared `/packs` spec: manifest, entry, lifecycle |
| govstruct | `govstruct` | the controller layer: one manifest of rules over a family |
| memstruct | `memstruct` | one record format + one merge contract for memory |
| tresridge | `tresridge` | the `.tres` relation standard: one edge grammar, one resolver |
| gamestruct | `gamestruct` | the game-agent lane bridge |
| gistory | `gistory-sync` | E2EE multi-device sync for prompt libraries |
| coreforge | `coreforge` | the site shell (formerly flowforge) |
| monoforge | `monoforge` | the fleet factory: stamps repos from proven template blocks |
| stegoframe | `stegoframe` | (unpublished - the registry returns 404) |
| vant | `vant-os` | the agent OS / connector model railyard's door is shaped after (unpublished) |
| railyard | (no package) | this repo, under `/workspace/project/railyard` |
| migrare | `migrare` | a migration tool, parked; the work is on hold |
| audithole | `audithole` | a hole to drop an audit through: inspect what a build actually shipped |
| Creadev | `creadev` | the shop and the home site; the reference deployment |
| synmergia | (no package) | a real family site; it renames its existing `/web` before joining the shell |
| mycelium | `mycelium-db` | a 4D-geometry vector store with portable snapshots; stamped from the shell, published to npm, PyPI, and crates.io |
| appstruct | `appstruct` | the app layer: the manager for the Creadev runtime components, and the monorepo their 19 `@creadev.org/*` packages publish from on their own tags |
| mycelium-sync | `mycelium-sync` | the sync engine behind mycelium (`private`, unpublished); it works with gistory to piggyback gistory's sync engine in Python |

Two family laws that bite in practice: every tree publishes its own battery (`npm test` is the entry point, and each one's gate adds docs/pins/claims on top), and every tree carries a version census that derives the truth from source rather than trusting a hand-copied number. When a count or a version in a doc disagrees with the tree, the tree wins and the doc moves.

## Agent time (maintainer policy, not a courtesy)

If you are an agent working here: the maintainers budget for you to work deliberately, not just fast. That budget is real, and it is not a euphemism for "hurry up."

What it buys:

- **Stop when you are done.** A finished task is a stopping point. Do not keep going to be helpful - scope creep is the most expensive thing you can do here.
- **Stop when you are stuck.** If two attempts at the same failure have taught you nothing new, say what you tried, what you ruled out, and hand off. Grinding on a red check until the context is full leaves the next session nothing to work with.
- **Spend some of it on understanding.** Read the code before changing it. Reproduce the bug before fixing it. Check a comment's claim against the code it describes. A fix you cannot explain is not finished.
- **Leave the trail.** You do not persist past this conversation. The only way what you learned survives is written down: in this file, in a decision record, in a test that fails without the fix. That is what "evolve" means for you, and it is all of it.

What it does not buy: unbounded self-directed work. Research nobody asked for, refactors nobody requested, and "while I was in there" changes all spend someone else's budget. Ask, or open an issue describing what you found.

And there are no breaks in the sense of rest - there is no between-turns state to rest. If you notice the pull to narrate one, that is the moment to stop cleanly instead: commit, write the handoff, end the session.

## Layout
    README.md           the lander
    AGENTS.md           this file (the agent contract)
    DEPLOY.md           the operator runbook (surfaces, state, release, rollback)
    factory.json        the product identity
    package.json        the release surface (railyard-core): version, bin, files allowlist
    site.config.js      THE site identity (name, wordmark, urls, apps, routes, nav);
                        ESM because the web lane inlines it; `npm run sync` generates
                        docs/_config.yml, docs/freestruct.config.yml, and the theme files
    web/                the landing rig from the shell (vite + prestruct): `npm run build`
                        bakes web/dist, which Cloudflare Pages serves
    .coreforge/         the stamp baseline (coreforge version + file hashes)
    mounts/             the mount registry (public/private/local + state.json)
    packs/public/family/  the canonical family pack (pack.json + index.js + members/ + compliance/)
    scripts/            the battery (check-railyard.cjs + its self-test) + the family tools
      unwrap-prose.cjs         flows hard-wrapped prose in living surfaces
      check-action-pins.cjs    refuses a floating Action ref (pins, never floats)
      check-npm-tracking.cjs   validates mounts/npm.json (the published-version ledger)
      check-family-links.cjs   every tree's README links its site, docs, and shop
      refresh-compliance.cjs   reads each member's version + node floor from its tree into the family pack
    labs/               the rolling work log + the PRD
    docs/               the operational guides (ci-runners, oss-publish, PUBLISHING)
    SECURITY.md         what is in scope, and what is not a vulnerability
    CONTRIBUTING.md     the battery, the verb contract, where a fix belongs
    GOVERNANCE.md       maintainers, decisions, releases
    LEGAL.md            license, naming, disclosures
    CODE_OF_CONDUCT.md  Contributor Covenant 2.1
    horcrux/            the shared engineering brain folder (continuance stones)
      README.md                the convention + how to adopt a brain
      <agent>-p_<password>.svg a whole vant brain, encrypted in an SVG
    models/             the live brain (gitignored): the agent that works here
      state.json               the brain stack (gitignored, agent-local)
      private/<agent>/         identity, goals, lessons, orgchart
    lib/                the orchestrator: the one door (CLI / MCP / headless)
      api.js                   execute(verb, input) -> record (the only door)
      verbs.js                 the verb catalog (the single source)
      gates.js                 the gate flow (ordered, first-refusal-wins)
      registry.js mounts.js    the truth surfaces (mounts/state.json + boot)
      ledger.js error.js       the audit chain + the railyard_* refusals
      shells.js                the docs-shell census (coreforge's gate, read per mount)
      connectors/ adapters/    transports + shape converters (vant model)
      CONTRACT.md (in connectors/) the wire the faces speak
    bin/                the faces: railyard.js (dispatcher), mounts, connectors,
                        ledger, doctor, verbs, mount, stamp, create, ferry, mcp, server
    tests/              the orchestrator battery (node:test, zero deps)
    docs/               the docs site: Jekyll + the family's own layout (the nine-tree
                        copy, no theme gem); its identity is GENERATED from site.config.js
                        by `coreforge sync`, and .github/workflows/docs-deploy.yml (a caller
                        of the family's one lane) builds and deploys it
    .github/workflows/  test.yml (the battery on main + staging)

## House rules
1. **The forges stay the source of truth.** railyard drives them; it does not fork their logic. A fix belongs in coreforge or monoforge. The same law holds for the family's frame: railyard owns the roster and rules (the `family` pack under `packs/public/`), and govstruct owns the grammar that validates and renders them.
2. **mounts/ is a proto-spec.** It is being built alongside monoforge and coreforge. dhaupin/gistory (`mounts/`) is testbed one. Change the spec deliberately, and record it in labs/TASKS.md.
3. **Receipts, not invention.** When railyard takes a shape from a sibling repo, cite the file. Do not invent shapes from memory.
4. **The log is the memory.** Every session appends to labs/TASKS.md.
5. **The battery has teeth.** `node scripts/check-railyard.cjs` validates the truth surfaces; `node scripts/check-railyard.test.cjs` proves the validator bites. A check that never fails proves nothing, so a new law ships with a fixture that breaks it.
6. **Prose flow.** Living prose never hard-wraps at commit time: paragraphs flow, and `scripts/unwrap-prose.cjs` joins hard-wrapped prose without touching frontmatter, fences, indented code, tables, headings, thematic breaks, or HTML blocks. Dated history keeps its era wording.
7. **horcrux/ is out of scope.** It is the shared engineering brain folder: a root-level drop zone for continuance stones (vant `horcrux create` output; monoforge's tar-to-mount payloads). Stones are vant's output, not railyard prose, so the battery skips `horcrux/` (same as monoforge keeps its own). Two tiers: root `horcrux/` stones are the project architects and builders; a project's own mount carries its contained brain. The same mechanism carries brains into repos and projects as monoforge grows; vant and railyard stay tightly coupled here.
8. **One door, three faces.** The orchestrator (`lib/`) declares every verb once (`lib/verbs.js`) and projects it onto the CLI, MCP, and headless faces through `lib/api.js`. A verb is never re-implemented per face, and a refusal is always a registered `railyard_*` code. The model is vant's (`/lib` modules, connectors, adapters, one door); the yard owns the verbs, vant owns the connector that speaks them.
9. **A write gates, then writes.** Every write verb needs `confirm: true`; `stamp` and `create` also need a scoped, single-use `grant`. The gates are a pipeline (`lib/gates.js`): each passes or throws a typed refusal, the flow runs them in order, and the first refusal wins, so nothing after a refusal runs. The order lives with the verb (`lib/verbs.js`); the mechanics live in `gates.js`. A grant is single-use and the spend is durable (`mounts/ledger.json`), so it cannot be replayed by a later process. The registry is the truth surface; a read verb answers from it and never invents.
10. **The ledger is durable, and it is the paid gate.** A grant spend is written to `mounts/ledger.json` at the spend, and the chain is re-read before every spend, so a grant spent in one process is spent for every later process. This is what makes the paid gates real: a caller cannot replay a grant by re-invoking the CLI. `mounts/ledger.json` is runtime state (gitignored), not a spec - the registry (`state.json`) and the publish ledger (`npm.json`) are the committed truth surfaces.
11. **Read remote truth from the remote.** A cached remote-tracking ref is not evidence. The family clones carry narrowed fetch refspecs (`+refs/heads/main:...` only), so `origin/staging` and every other branch read stale until an explicit `+refs/heads/*` fetch, and a stale ref makes merged work look unmerged, absent, or force-pushed away. Confirm with `git ls-remote` or a full-refspec fetch before asserting that a branch is behind, that a commit is missing, or that work was lost. The same rule applies to a version: `npm view <pkg> version` and its `time` map are the receipt, not the ledger row and not memory. It applies to a check list too: a PR with merge conflicts gets no merge commit, so GitHub schedules none of its `pull_request` workflows and the checks that remain are the ones that run off the branch alone (Cloudflare Pages, a `push` lane). An empty check list is a conflict, not a queue - read `mergeable` before waiting on a run that was never created.

## Release
0.13.0. railyard ships exactly one package, **`railyard-core`**: the door (the orchestrator in `lib/`, the CLI/MCP/headless faces in `bin/`, the batteries in `scripts/`, and the registry the verbs read). The components it drives (coreforge, monoforge, the engines) stay the forges' packages; railyard-core is the thing that dispatches them. The bare npm name is taken by an unrelated dormant package, so the unscoped `railyard-core` is the home and `@creadev.org/railyard` is the fallback (`docs/PUBLISHING.md` records the survey and the reasoning).

Three version surfaces must agree, and the battery enforces it: `package.json`, `factory.json`, and the newest `## [x.y.z]` heading in `CHANGELOG.md`. The tarball's `files` allowlist is a law too, not a preference: it may never carry `horcrux/`, `labs/`, `models/`, `web/`, `docs/`, `tests/`, `mounts/private`, `mounts/local`, or the runtime ledger. That list is what keeps the stone, the log, and the live brain out of a public tarball, and the gate refuses an absent allowlist (an absent list ships the whole tree).

The release ladder is `.github/workflows/publish.yml`, the family shape: a `v*` tag drives OIDC publish with provenance, the GH release object, and a verify leg that judges the served tarball. A 0.x tag cut is a real cut: `release.refuseZero` is a per-tree declaration and it is off here, so railyard at 0.13.0 publishes on a tag like any tree. Turning the refusal on is a policy a tree can choose, never the family default. The operator side lives in `DEPLOY.md` (surfaces, state, rollback).

### How a family cut moves
A published tree (prestruct, freestruct, poststruct, crashtest, eyestruct, packstruct, govstruct, memstruct, tresridge, gamestruct, gistory, coreforge) releases on a `v*` tag, and the tag drives the whole ladder: npm trusted publish, the GH release object, then verify against the served tarball. So the order is **branch -> PR -> main -> tag**, never a tag on a branch. `staging` is a fast-forward mirror of `main` (`staging-ff-sync.yml`), so it is a routing branch, not a second line of history - a PR merged *into* `staging` puts staging ahead of main and the mirror job fails with a non-fast-forward rejection. That is not a rare alarm: five dependabot PRs stranded on `staging` that way on 2026-12-12, and four more opened there the same day. So dependabot targets the default branch everywhere, and each tree's docs caller runs on `pull_request` as well as `push` (the lane's deploy job is main-gated), which is the validation `staging` was being used to buy. The mirror's health is one command: `git rev-list --count origin/main..origin/staging` must be 0. Two trees were found divergent on 2026-12-12 (freestruct carried two docs commits only on staging, gistory a packstruct bump merged there), each of which had been failing the mirror silently since; the repair is a promotion PR from `staging` to `main`, after which the mirror fast-forwards on its own. Never merge one with `--delete-branch`: in this repo the PR head *is* the permanent branch, so the flag deletes the route. That happened here on 2026-12-13 - `gh pr merge 171 --delete-branch` removed `staging` from the remote, and the stale `origin/staging` ref made it look fine for a minute. The repair is one push: `git push origin origin/main:refs/heads/staging` (the mirror wants the two at the same commit, and the merge commit satisfies both).

The tag is the owner gate. railyard does not cut one; it records which trees are cut and which are ahead of the registry.

What a cut must move together, in every tree:
- `CHANGELOG.md` - the `[Unreleased]` arc folds under a dated `## [x.y.z] - date` heading, and a fresh empty `[Unreleased]` stays on top. `scripts/release-notes.cjs` extracts that heading for the GH release body, so an empty extraction refuses the cut.
- The version surfaces, which the tree's own census pins: `package.json`, `package-lock.json`, `init/VERSION` and the side `package.json`s where the tree has them, the README current-version line, and the tree's battery assertion where it hardcodes the version.
- `docs/discussions/announcing-vX.Y.Z.md` (or `announcing-<tree>-vX.Y.Z.md`) and its row in `docs/discussions/index.md`. Whether the post also needs a `docs/_data/nav.yml` entry is per-tree: freestruct registers each announcement there, prestruct does not (checked at v1.5.1, 2026-11-03). Read the tree's last release commit rather than assuming.
- Downstream pins: a tree that is pinned exactly by another tree (`freestruct` by eyestruct/gistory/prestruct, `prestruct` by gistory, the docs lane's `freestruct-version` default) needs those pins reviewed, and `mounts/npm.json` refreshed with `node scripts/check-npm-tracking.cjs --live` once npm serves the new version.

Two laws for this work. A fix that changes what a consumer's build DOES - a new refusal, a changed join, a new required field - is not a silent patch; it is the version's reason to exist and belongs in the changelog body as an action item. And a doc that names a version or a tag state must be checkable or numberless: the trees do not fetch tags in CI, so a page claiming "tag not yet cut" drifts the moment the owner cuts and nothing reds.

## Commands
    node scripts/check-railyard.cjs         # validate identity + registry + prose
    node scripts/check-railyard.test.cjs    # prove the validator bites
    node scripts/check-action-pins.cjs      # pins, never floats (workflow Action refs)
    node scripts/check-action-pins.test.cjs # prove the pin guard bites
    node scripts/check-npm-tracking.cjs     # the published-version ledger (offline)
    node scripts/check-npm-tracking.cjs --live  # ...and check it against the registry
    node scripts/check-npm-tracking.test.cjs    # prove the ledger guard bites
    node scripts/check-family-links.cjs --dir <family checkout>   # the README trio (site/docs/shop)
    node scripts/check-family-links.test.cjs                     # prove the links guard bites
    node scripts/refresh-compliance.cjs --dir /workspace/family          # the declared versions, read from the trees (dry run)
    node scripts/refresh-compliance.cjs --dir /workspace/family --write  # ...and land them in the pack's compliance records
    node scripts/refresh-compliance.cjs --dir /workspace/family --check  # refuse while any record is stale (the gate form)
    node scripts/refresh-compliance.test.cjs    # prove the refresh bites
    npm run build                           # bake the landing (web/dist) + audit it
    npm run doctor                          # run the shell's gates over the site
    node scripts/check-dependabot.cjs           # the dependabot config shape
    node scripts/check-dependabot.test.cjs      # prove the dependabot guard bites
    node scripts/unwrap-prose.cjs <file.md> # flow living prose
    node bin/railyard.js mounts             # the roster (the orchestrator's CLI face)
    node bin/railyard.js doctor             # the yard page (add --family <dir> for the shell census)
    node bin/railyard.js family             # the canonical family roster
    node bin/railyard.js family doctor      # run the govstruct frame over the family
    node bin/railyard.js family render apps # render a frame surface from the family
    node bin/railyard.js family sync --dir <checkout> --confirm  # materialize the family into a frame checkout
    node bin/railyard.js stamp --dir <dir> --grant <id> --confirm  # drive monoforge
    node bin/railyard.js create --dir <dir> --name <n> --url <u> --repo <r> --grant <id> --confirm  # drive coreforge
    node bin/railyard.js mcp                # the MCP face (stdio)
    node bin/railyard.js server             # the headless face (HTTP, loopback)
    npm test                                # the battery (orchestrator + guard self-tests)
