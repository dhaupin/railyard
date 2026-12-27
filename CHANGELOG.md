# Changelog

All notable changes to railyard. [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format, and the version lives in `factory.json` (the battery refuses when the two disagree). This file is the terse record of what changed for a consumer; the session-by-session record, with the reasoning and the receipts behind each entry, is [labs/TASKS.md](./labs/TASKS.md).

## [Unreleased]

### Changed

- **railyard runs on coreforge 1.11.0, and its release lane is the shell's** (2026-12-27). The pin moved 1.9.0 -> 1.11.0 and `coreforge update` took the shell's half across a six-minor gap: the docs layout, the theme pack, the web styles, the shell's CLI page (moved to `shell-cli/`, because `cli/` is the path every adopter's own CLI page wants), and four new docs pages (`apps`, `connectors`, `packages`, `release-lanes`), all linked from the nav. The three conflicts were merged rather than kept: `docs-deploy.yml` is the shell's newer caller (a `sync-check` job, `site.config.js` in the paths filter, the freestruct 1.7.0 lane SHA and version), with railyard's Pages operator note preserved. `site.config.js` now declares the shape the shell reads instead of leaving it implied: `release: { publishers: ['npm'], refuseZero: true, tagTrigger: true }`, `robots`, `profile`, `layout`, `web.mode`, the `build` hook list, and a `performance` budget. What a consumer sees is the lane: `.github/workflows/publish.yml` is no longer hand-written, it is rendered by `coreforge publish declare` from that declaration, with the 0.x refusal and the tag-versus-version gate read back from the config. Receipts: `coreforge doctor` 50 gates over the tree, 4 skipped, 0 fail; `coreforge check --all` clean; `sync:check` PASS; `npm run build` 5/5 pages with HEAD, SHIPPED, and the SEO audit green; `npm test` 100/100.

### Fixed

- **The gates 1.11.0 switched on found three real defects** (2026-12-27). `docs/index.md` linked five pages through `{{ site.baseurl }}`, which the docs-links gate reads as a page-relative link and which is wrong at a root mount; they use `{{ '/x/' | relative_url }}` like the rest of the shell now, so the same nav works at any deploy path. The theme pack declared no type families, and the shell's layout reads `--font-sans`, `--font-display`, `--font-mono`, and `--leading-display` by name now, so `web/src/themes/default.css` carries them (with the docs' own Inter Variable as the first family). And six guard self-tests were reached only by their own CI steps, which is a runner the test-reach gate cannot parse and a contributor cannot run: `npm test` is the battery now (`node --test tests/*.test.js scripts/*.test.cjs`, 100 tests), CI calls that one command, and the six individual self-test steps are gone. The same pass moved every living doc that named the old battery command (README, AGENTS, CONTRIBUTING, DEPLOY, `lib/README.md`, `docs/oss-publish.md`) and retired the README's claim that railyard mints no npm tarball.

### Added

- **`pipestruct` is reserved, and the `flowforge` ghost is retired** (2026-12-17). The roster's `names.reserved` gains `pipestruct`, a host that sits above the family rather than in it, and drops `flowforge`, which stopped being a name of its own when it was renamed `coreforge`: coreforge carries `aliases: ["flowforge"]`, so the old name still resolves and nothing is left unguarded. `govstruct names` proves both halves: before the edit it reads `reserved: not reserved` for pipestruct, after it reads `reserved: id is reserved`, and for flowforge it reads `roster: id is a retired alias` with the reserved check no longer needed.

- **The PRD counts the arms from the roster** (2026-12-17). `labs/prd-railyard.md` said five arms and listed five, while the roster has carried six since tresridge joined at 1.6.0. A hand-copied count on a status line is the exact class of drift the family's version census exists to catch, so the line now says six, names tresridge, and states the derivation: an arm is a member whose `role` is `arm`.

- **Mycelium joins the roster, and the adopter set is derived now** (2026-12-14, pack 1.0.6). The family gains a 29th member: `mycelium` (order 28, role product, status Beta, open-source), a 4D-geometry vector store published as `mycelium-db` on npm, PyPI, and crates.io, with its compliance block, its reserved name, its row in the publish ledger (0.3.0 was live on the registry and absent from `mounts/npm.json`, which is the drift `--live` exists to catch), and its entry on both suite-launcher surfaces. The blurb and the identity come from the tree's own `site.config.js`, not from memory. The same session found that tresridge, a member since 1.6.0, had never been on a sweep list: the adopter set is every directory under the family root that carries `.coreforge/`, which is eleven trees today, and it is derived, never hand-copied.

- **The docs-shell census on the yard page** (2026-12-14, railyard#188). `railyard doctor` now answers the question coreforge 1.5.0 made askable: which mounted trees still fork the shell's docs layout. `lib/shells.js` finds each mount's checkout (the family root you name, or a payload that carries a `site.config.js`), runs coreforge's own `shell-fork` gate against it, and records `template`, `forked` with the line delta, or `absent`. A tree the yard cannot see - not landed, or no coreforge install - reports `unknown` with the reason and the paths it tried, because a census that guessed would be worse than none. `--family <dir>` and `--coreforge <dir>` name the roots; the MCP and HTTP faces get the same section through the one door. Against this workspace it already reads: coreforge `template`, monoforge and tresridge `forked`, the two unmounted trees `unknown`.

### Fixed

- **The roster's tresridge rows told two falsehoods** (2026-12-14). `members/tresridge.json` annotated npm as a pending resource - "declared but not yet published" - while the publish ledger records tresridge 1.2.0 live since 2026-11-29, and `compliance/tresridge.json` pinned `version.repo` at 0.9.0 against a tree at 1.2.0. Both are hand-copied numbers with no gate behind them. The same census found the other eight compliance blocks stale by one to six minors; that batch refresh and a `--live` leg are recorded in `labs/TASKS.md` rather than done in passing.

- **The prestruct blurb named a file in shipped prose** (2026-12-14, eyestruct#156, pack 1.0.5). `one index.html per route` is a filename in a sentence, and poststruct's voice pack refuses that on every surface the apps menu renders - which is all nineteen. A blurb is a plain string, so it cannot be wrapped in `<code>`; it now reads `one baked page per route`. The finding came from eyestruct, whose shipped leg finally had a workflow pointed at it, and the pack version moves because a member's content changed.

### Changed

- **railyard runs on the shell it ships** (2026-12-14, railyard#181). The pin moved 1.4.1 -> 1.5.0 and `coreforge update` took the shell's half: the docs layout is the template's now, so the shell-fork census reports `template` instead of a 384-line fork, and `web/src/site.js`, `web/src/theme.js`, `web/ssr.config.js`, and `web/vite.config.js` are current. The update also delivered the shell's `cli` and `theme` docs pages, listed under "The shell" in the nav. What changed is not that the site gained a rig - `docsOnly` was already false and `npm run build` already produced `web/dist` - but that the site is no longer a fork of the shell's layout, so the next shell fix reaches it through the pin instead of a hand merge. Receipts: `coreforge doctor` 0 fails over 26 gates, `sync:check` PASS, `npm run build` renders 4/4 with the SEO audit clean, `npm test` 51/51.

### Added

- **The package surface: `railyard-core`** (2026-12-13). The repo now ships one npm package - the door (bin, lib, the batteries, the registry) under a name that is free on the public registry, since the bare `railyard` belongs to a dormant unrelated package. `package.json` pins `bin.railyard`, an explicit `files` allowlist (110 files, 63 kB packed), and `publishConfig.provenance`. Three version surfaces must agree (`package.json`, `factory.json`, the newest changelog heading) and the battery refuses a `files` entry that would ship the stone, the log, the live brain, the web/docs halves, or the runtime ledger. Installed from the packed tarball into an empty directory, `railyard doctor` answers with no problems and `mounts`/`family` read the registry inside the package.
- **The tag-driven publish ladder** (2026-12-13). `.github/workflows/publish.yml` is the family shape: a `v*` tag drives OIDC publish with provenance, the GH release object with notes extracted from this file, and a verify leg that refuses unless the registry serves the version, its integrity, its attestation, and the release asset. The 0.x refusal is the family law, so the first tag-driven cut is v1.0.0.

- **railyard is the family's canonical source; govstruct is the frame.** The roster, the rules, and the frame config live in the `family` pack under `packs/public/` (`pack.json` + `index.js` + `members/` + `compliance/` + `family.json`), so the family follows the shared `/packs` spec and `packstruct lint packs --deep` proves the manifest and the entry. Seven verbs ride the one door: `family.list` and `family.status` read the roster, `family.doctor` and `family.render` materialize a workspace and delegate to the installed govstruct binary, and `family.add`, `family.update`, and `family.sync` are confirm-gated writes. `family.sync` writes a `family.generated.json` sidecar (checksum, member and compliance counts) so the frame's battery can refuse a hand edit.
- **A live brain seat** (2026-11-27). `models/private/flint/` is the maintainer seat, carried in the repo as an encrypted stone (`horcrux/flint-p_sparkstone-2026.svg`, password in the filename by design). The battery learned a scope ruling it did not have so the stone stays out of the prose and pin scans.
- **The npm link is a surface on every repo** (2026-11-14). Every struct-family project publishes to npm but did not always say so; the link is now on the project's own surfaces, held by a biting test, and railyard's publish ledger refreshed with it.
- **The staging-ff-sync workflow** (2026-11-10). Merge-commit promotion puts a commit on `main` that `staging` lacks, so every merge-commit promoter in the family drifts by design; the workflow mirrors `main` into `staging` with a fast-forward-only push that refuses rather than force-pushes.
- **The Dependabot flow family-wide** (2026-11-12, railyard#31). The shape `dhaupin/creadev` proved (PR #38, `fca49c6`): weekly, grouped minor/patch, majors alone, a `github-actions` ecosystem, and every update targeted at `staging` so a dependabot merge cannot leave the integration branch behind `main`.
- **The publish ledger** (2026-11-04). `mounts/npm.json` records each package's tree version beside its registry latest, and `scripts/check-npm-tracking.cjs` keeps it honest - offline in CI, `--live` against the registry.
- **The ff-sync rollout finishes, and the gistory lander gets its burger** (2026-11-13). Two carried-over workstreams landed on their repos.

### Changed

- **prestruct 1.7.0 and coreforge 1.4.0 cut** (2026-12-12). prestruct's static build mode shipped as a real version; coreforge's pin moved 1.6.0 -> 1.7.0 in `web` and `templates/site/web` so the static profile builds what it claims. The ledger records both. The consumer issue closed with a build against the published tarball rather than a local pack.
- **Actions moved to checkout 7.0.1 and setup-node 7.2.0** (2026-12-13, dependabot #143 and #170). Both pins are SHAs verified against the tag refs, and neither v7 breaking change reaches this tree: no workflow uses `pull_request_target` or `workflow_run`, and the publish lane authenticates by OIDC rather than a token.
- **CI: one battery per ref** (2026-12-12). `test.yml` fired four runs per change (push `main`, push `staging`, PR to each) with no concurrency block; push now triggers on `main` only, PRs on both branches, `workflow_dispatch` on demand, and a newer run cancels the one it superseded.
- **The packstruct walk** (2026-11-29). The ledger drift is fixed; two dependabot PRs are vetted and left open; three defects are recorded for a decision (the family-wide dependabot group bug, `lint --deep`'s cwd dependence, and drifting showcase counts).
- **The stranded work lands on staging across the family** (2026-11-27). All fifteen repos moved their stranded work into `staging` through a green PR.
- **coreforge's landing becomes a real pitch** (2026-11-14): a hero, a thesis band, four audience cards, a why-it-is-needed table, the five CLI verbs, a four-step on-ramp, six adoption reasons, and an ecosystem band.
- **The family-wide /web majors train** (2026-11-13). Nine repos move to React 19 + Vite 8 once the ceiling proof lands.
- **The ceiling proof lands** (2026-11-13). `prestruct 1.5.0` unblocks the `/web` majors by proof rather than by request; `eyestruct 1.3.0` is recut.
- **eyestruct 1.2.0 cut** (2026-11-13): the `--serve` self-serve capture surface on `ratify`/`walk`, plus a live `serve` await fix.
- **The release-readiness pass** (2026-11-12). The three remaining standard repos are cut and the fleet ledger refreshed after eleven packages were measured against their own batteries and the live registry.
- **The adopter sweep reaches the yard** (2026-11-10). The docs-preview ignore block lands here even though railyard has no docs Jekyll rig, so a scratch preview cannot taint the tree.
- **The fleet ledger catches up to the current cuts** (2026-11-06). Nine `published` + one `held`, replacing a mixed ledger with three `pending` rows.

### Fixed

- **The Dependabot group filter reaches the yard** (2026-12-02). railyard was the one config the family sweep left out and the bug was live in the queue (PR #88 asked for two majors in one group); the config now filters the `github-actions` group to minor and patch. `scripts/check-dependabot.cjs` refuses an unfiltered group, a group that admits `major`, a missing `target-branch`, and a `target-branch` that is not `staging` - twelve fixtures, each asserted to bite.
- **The dependabot filter reaches the whole family** (2026-11-30). Fifteen of fifteen configs carry the filter, verified by parsing each file rather than grepping near it.
- **The release-post permalink fix lands family-wide** (2026-11-13). A dotted, slashless post permalink made Jekyll emit an extensionless file that freestruct's scanner never sees; swept across the affected repos, each with its own biting test.
- **The serve SIGINT race, fixed at the source** (eyestruct 1.3.2, 2026-11-13). `serve` armed its `SIGINT`/`SIGTERM` handlers after writing the banner, so a fast interrupt exited non-zero.
- **The family ships its default /packs/public includes** (poststruct#79, 2026-11-13). A committed pack is only as useful as its delivery: a pack tree that `package.json` `files` excludes is invisible to `npm i`.
- **The staging branch self-heals if deleted** (2026-11-13). `gh pr merge --delete-branch` deletes the PR's head, which is the permanent integration branch; the workflow restores it.
- **The family-plumbing round** (2026-11-12): the ff-sync census and the status-grid CSP root cause, run through the full feature -> staging -> main flow across eight component repos.
- **The mount name is a law now** (2026-11-04). The registry row's KEY is a directory key and a repo id, so a name that carries a typo is a broken mount; the battery checks it.
- **The docs lanes go green** (2026-11-04). The strict link gate finally saw what the old `linkCheck: false` workaround hid; two were real bugs in the forges.

## [0.13.0] - 2026-11-09

### Added

- **The orchestrator layer** (2026-11-07). railyard gets a runtime: the door the PRD sketched (sections 6 and 9) turns `mounts/state.json` from a truth surface no code could act through into a registry with one API, projected onto the CLI, MCP, and headless faces.
- **The forge leg, the gate flow, and durable paid gates** (2026-11-07). `railyard stamp` runs a real mint through monoforge 1.1.0's headless harness; every write gates before it writes, and a grant spend is durable in `mounts/ledger.json`.
- **The site-shell leg** (2026-11-09). `railyard create` stamps the site shell through coreforge, so both forge legs drive real work through the one door.
- **The identity surface rides an answer file** (2026-11-09). `create` reads coreforge's `site.json` (docsHost, docsBaseurl, org, author, makerLabel) rather than growing a flag per field.
- **tresridge joins the family** (2026-11-03). The 13th repo was the one published member with no npm-link law; surveyed and onboarded.
- **The family canon railyard can carry**, now in parity with the nine struct-family repos: `scripts/check-action-pins.cjs` (pins, never floats - every workflow `uses:` names a 40-hex commit SHA) with its own self-test, and `scripts/unwrap-prose.cjs` for the flowing-prose convention.
- **The skeleton**: `factory.json`, the `mounts/{public,private,local}` registry with `state.json`, and the PRD stub. flowforge and monoforge register as the first two public mounts.

### Changed

- **The rename lands** (2026-11-03, flowforge -> coreforge). The mount id, its tree, and its repo all move; `labs/prd-railyard.md` section 2.1 records the two forges, and dhaupin/creadev is the pub marketing forge that stays where it is.
