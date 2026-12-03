## [Unreleased]

### Added

- **railyard is the family's canonical source; govstruct is the frame.** The roster, the rules, and the frame config live in the `family` pack under `packs/public/` (`pack.json` + `index.js` + `members/` + `compliance/` + `family.json`), so the family follows the shared `/packs` spec and `packstruct lint packs --deep` proves the manifest and the entry. Seven verbs ride the one door: `family.list` and `family.status` read the roster, `family.doctor` and `family.render` materialize a workspace and delegate to the installed govstruct binary, and `family.add`, `family.update`, and `family.sync` are confirm-gated writes. `family.sync` writes a `family.generated.json` sidecar (checksum, member and compliance counts) so the frame's battery can refuse a hand edit. The validator gains the family truth check (kebab id, filename match, https url, order, aliases, a compliance block per member), with four new self-test cases proving it bites. govstruct keeps the grammar and the renderer; it ships no family facts.

# Changelog

All notable changes to railyard. Keep a Changelog format; the version lives in `factory.json`.

### The Dependabot group filter reaches the yard (2026-12-02)

railyard was the one config the family sweep left out, and the bug was live in the queue: PR #88 asked to move `actions/checkout` 4.4.0 to 7.0.1 and `actions/setup-node` 4 to 7.1.0 in one group PR, which is exactly the shape every family config's header forbids. The config now filters the `github-actions` group to `minor` and `patch`, so majors arrive alone, and every update targets `staging`, so a dependabot merge cannot leave the integration branch behind `main` and refuse the ff-sync.

The guard was blind to both laws, which is why the battery stayed green. `scripts/check-dependabot.cjs` now refuses an unfiltered group, a group that admits `major`, a missing `target-branch`, and a `target-branch` that is not `staging`. Five new fixtures drive those refusals (12 cases total), each asserted to bite by name. PR #88 is superseded; Dependabot reads the config from the default branch, so the new shape takes effect when this lands on `main`.

No version bump (0.13.0).

### The dependabot filter reaches the whole family (2026-11-30)

The bug the previous sweep named and left open - "all 14 configs say majors come alone, then group `github-actions` with no `update-types`" - is closed. prestruct and freestruct were fixed then; the remaining 13 are fixed now, so **15/15** configs carry the filter. Verified by parsing each file with `js-yaml` rather than grepping near it, after a first grep gave a false negative on prestruct. The npm groups in the same files were already correct and untouched.

- **coreforge's template gate bit.** Editing the root `.github/dependabot.yml` made `template:check` fail on the copy under `templates/site/`. `npm run template` rewrote 43 files; the diff was exactly those two dependabot files. The gate did its job.
- **Branch hygiene first.** Nine of the ten `chore/packstruct-1.1.3` rollout branches were already merged into `staging`; the fix was moved to `staging` before committing so it did not land on a dead lane. gistory's chore branch held an unpushed packstruct 1.1.3 pin, cherry-picked onto `staging` so pin and filter land together.
- **The ledger drifted again.** `mounts/npm.json` said packstruct 1.1.2 / 6 versions / 2026-11-13 against a registry serving 1.1.3 / 7 / 2026-11-29. `check-npm-tracking.cjs --live` reported exactly 3 issues, all packstruct; corrected, now PASS 13/13 live and offline.
- **Gates.** Every touched repo's own gate was run and passes: `npm run check` on packstruct, crashtest, eyestruct, poststruct, govstruct, monoforge, memstruct, gamestruct, coreforge, tresridge, vant; `lint` + `test` on gistory; `npm test` on stegoframe (no `check` script). No repo left dirty.

No version bump (0.13.0).

### The packstruct walk: ledger closed, two PRs vetted, three defects found (2026-11-29)

The repo sweep starts at packstruct. The ledger drift is fixed; everything else is triage with receipts, and three findings want a decision before they can close.

- **The tresridge row is true again.** `mounts/npm.json` recorded 1.1.0 / 4 versions / 2026-11-27 against a registry serving 1.2.0 / 5 / 2026-11-29. Corrected; `check-npm-tracking.cjs --live` went from 3 issues to PASS 13/13, and the offline CI validate still passes.
- **Both dependabot PRs are vetted and left open.** #117 (npm minor/patch) and #115 (github-actions: checkout v4->v7.0.1, setup-node v4->v7.1.0) are based on current `main` and green on the full battery. The two v7 majors looked risky and are not: no workflow uses `pull_request_target`/`workflow_run` (checkout v7's only breaking change), and `publish.yml` authenticates by OIDC with no `NPM_TOKEN`, so setup-node v7 dropping the dummy `NODE_AUTH_TOKEN` export is a no-op.
- **A family-wide dependabot bug.** All 14 configs say "majors come alone" in their header and then group `github-actions` with no `update-types` filter. #115 is the bug in the wild: three majors in one PR. The npm group in the same files gets it right. Needs one shape decided once and propagated.
- **`lint --deep` is cwd-dependent.** The entry probe inherits the caller's cwd, so six vant packs that call `resolve('lib/...')` at module scope false-fail when linted from another repo (`entry-import` on `lib/traveler.js`), and pass from their own tree. No other host trips it.
- **The showcase counts drift with no guard.** `web/src/hosts.js` claims 9 hosts / 69 packs; measured, poststruct is 13 (total 70), and tresridge and gamestruct ship `packs/` dirs the page's own comment promises to list but does not.
- **Issues #84 and #71 are already satisfied** (memstruct + `profiles/memory.md`; crashtest's two-directional `env.routes` dogfood test naming #71). Both stay open with the evidence recorded - closing is the owner's call.

No version bump (0.13.0).

### The stranded work lands on staging across the family (2026-11-27)

The push held at the end of the audit session was released. All fifteen repos moved their stranded work into `staging` through a green PR, and the family is level again.

- **15 branches pushed, 14 PRs opened, 15 PRs merged.** Work went `feat/npm-parity-links` -> `staging` everywhere, stegoframe from `fix/family-pin-advance` (its PR #11 was already open, so it was merged rather than duplicated). railyard's own work landed as #122.
- **Every PR was green before merge, and every staging run after.** The test job passed on all fifteen heads, and the post-merge staging runs read `completed/success`. stegoframe is the one exception with no CI workflow at all, so its gate is the local battery alone; that gap is pre-existing and is now written down rather than assumed.
- **Three tooling traps, plus one real bug.** A stale remote-tracking ref made three merges look force-pushed away (`git ls-remote` proved they were present); an unfetched commit made a merged tree look empty (`git cat-file -t` proved the object was absent, so the read was not evidence); and the check-runs API reported zero checks on a PR whose workflow run had completed with all fifteen job steps green. The rules that came out of them are in `labs/TASKS.md`.
- **The one real bug the audit found: a duplicate ledger key.** The tresridge
  merge kept both sides of one row in `mounts/npm.json`, the corrected
  `1.1.0 / published` entry above and the stale `0.9.0 / held` entry below.
  `JSON.parse` keeps the last, so the ledger silently read as held while the
  registry serves 1.1.0, and no shape check could see it. The stale row is
  deleted and `check-npm-tracking.cjs` now scans the raw text for repeated
  package keys, with a fixture that is mutation-checked (removing the scan reds
  it). `--live` is green across all 13 packages.
- **Nothing promoted to `main`.** Every repo sits `staging` ahead of `main` by its merge commit(s), which is the intended shape after a feature merge. Promotion is a separate owner call.

No version bump (0.13.0).

### The brain seat opens, and the battery learns to leave it alone (2026-11-27)

railyard now has a live brain: `models/private/flint/`, the maintainer seat. Getting there meant teaching the battery a scope ruling it did not have, and clearing two traps that would have made the seat unusable.

- **`models/` is out of the battery's prose scope.** The dash law walks the filesystem, not git, so it scanned a directory that was not even tracked. A vant brain is vant's output, written by the agent that wakes in it, and its stock files carry em dashes vant authored. Policing them reds the battery for prose railyard does not own. `models` joins `horcrux` in `OUT_OF_SCOPE`. The ruling is a hole in a house law, so it ships with two fixtures: 5c proves the exemption holds, 5d proves railyard's own prose still bites beside a scoped brain. Mutation-checked: reverting the scope reds the self-test naming `models/private/flint/lessons.md`.
- **`models/` is gitignored, on vant's convention.** `models/private/`, `models/state.json`, `models/**/.*.json` and the lock/tmp/snapshot shapes. The stone in `horcrux/` is the portable copy and stays committed; the working brain is agent-local.
- **The stone was valid and hollow.** `horcrux/flint-p_sparkstone-2026.svg` restores 187 files, but only 4 were flint and 174 were the stock vant template, which is why the census read `Real: 0 / Carcass: 1`. A whole-install backup is not a brain stone; `vant horcrux create --brains <names>` is what scopes one. The brain is reseeded scoped, and the stone is not refreshed until the brain is worth carrying.
- **The seat holds real vant org data.** org `Railyard` -> dept `Yard` -> team `Keepers` -> role `yard-keeper`, with agent `flint` assigned and persisted through `lib/teams`, so the orgchart is vant's own format rather than a hand-written file.
- **The ledger caught real drift.** `check-npm-tracking.cjs --live` failed on tresridge (ledger 1.0.0 / 3 versions against a registry serving 1.1.0 / 4). The repo was not at fault: `origin/main` carries release `a6ce3b3` at 1.1.0 and the local clone was 13 commits stale. `mounts/npm.json` corrected; the live check is green across all thirteen packages.
- **The family audited from one spot.** The brain carries `lanes.md` (roster derived from govstruct, publish state verified against the registry) and `stranded.md` (the unpushed-work audit). Findings: two members have no publish lane (vant, stegoframe), one govstruct row is stale (monoforge), and sixteen clones hold 33 commits that exist on no remote ref. The push is held per the owner's hold on cross-repo edits.

No version bump (0.13.0).

### tresridge joins the family: the parity pass reaches the 13th repo (2026-11-03)

`dhaupin/tresridge` was added to the family after the 12-repo parity pass, so it was the one published member with no npm-link law. Surveyed and onboarded.

- **What it is.** The `.tres` relation standard: one edge grammar and one resolution contract over a tree of Godot records, with a zero-dependency lint that refuses an undeclared or dangling reference at author time. Published on npm (1.0.0, three versions, live 2026-11-27). Two halves, the coreforge shape: the tool (`bin/`, `src/`, `spec/`, `packs/`) is the package, and the site (`web/`, `docs/`, `site.config.js`) is a coreforge rig. It is a struct-family **member** by roster fact and a **synmergia project** by deployment fact - it deliberately holds no govstruct roster entry and no family-domain site, which is its own stated position, not an omission.
- **The gap found.** `site.config.js` carried `npm` and the web nav rendered it, but the docs header offered GitHub and search only - no `npm install` path on the page a search visitor lands on.
- **The fix, and the law it had to respect.** The memstruct shape (a footer literal) is refused here: `docs/_layouts/default.html` is a brand-census structural surface, and a brand literal there reds the gate. The header button builds the URL from `{{ site.title }}`, the docs title `site:sync` generates from `site.config.js` - one source, no literal, census clean. The published-coreforge limit is recorded: coreforge 1.0.0's `sync` has no `npm_url` fan-out (verified against the registry tarball), so `{{ site.npm_url }}` would render empty here.
- **The teeth.** `test/npm-parity.mjs` proves the web nav, the docs header, and the docs-title-equals-package-name equality the templated URL rests on; mutation-checked on real bytes (a stale package name reds two legs, a dropped surface reds its leg). Wired into the battery as `[7/7]`.
- **The ledger.** `mounts/npm.json` gains a `tresridge` row (1.0.0 / 1.0.0 / 3 versions / 2026-11-27 / published), verified against the live registry. The offline battery is 13 packages, 13 published.
- **Receipts.** tresridge `npm test` 7/7 sections clean, `npm run check` exit 0, BRAND-CENSUS PASS; railyard `check-railyard.cjs` PASS. Found in passing: the local `gamestruct` clone is behind the registry (tree 1.3.0 vs 1.5.1), which reds `check-npm-tracking --live` - a stale-clone artifact, flagged not fixed here.

### The npm link parity pass family-wide, and the fleet ledger catches up (2026-11-14)

Every struct-family project publishes to npm, but the project's own surfaces did not always say so. This pass makes the npm link a surface on every repo, holds it with a biting test, and refreshes railyard's own publish ledger to the registry.

- **The parity pass (12 repos).** The docs footer, the docs nav, and the landing nav now link the published package wherever they did not: coreforge, crashtest, eyestruct, freestruct, gamestruct, gistory, govstruct, memstruct, monoforge, packstruct, poststruct, prestruct. Where the shell derives its docs identity from `site.config.js` (coreforge, govstruct), the npm URL is authored once there and fanned into the generated `docs/_config.yml` (`npm_url`) - the brand census gate stays happy. Where the shell is the published coreforge tool (memstruct), the footer takes the literal.
- **A new law ships with a test.** Each repo gains an npm-parity test (node:test CJS/ESM, vitest for prestruct) proving the shipped surfaces link the `package.json` name, so a rename or a dropped surface reds. coreforge's leg was proven to bite (removing the footer line reds it).
- **stegoframe + vant are flagged, not faked.** Neither name is on the registry (`stegoframe`, `vant-os` both 404), so neither gets an npm link - inventing one would break "receipts, not invention."
- **The fleet ledger catches up.** `mounts/npm.json` had drifted from the registry: prestruct 1.5.0->1.5.1, freestruct 1.4.0->1.4.1, packstruct 1.1.1->1.1.2, eyestruct 1.3.0->1.3.2, monoforge 1.1.1->1.2.0. Refreshed from the registry; `check-npm-tracking --live` now passes 12/12.
- **Receipts.** Each repo's battery + docs gates green; the parity tests run in each battery.

### The coreforge landing becomes a real pitch (2026-11-14)

coreforge's landing was a hero-only placeholder; it is now a full marketing lander (hero, thesis band, four audience cards, a why-it-is-needed table, the five CLI verbs, a four-step on-ramp, six adoption reasons, an ecosystem band) - the shape the family's richer landers carry, transcribed. The dogfood keeps coreforge's copy; the generated template keeps its NEUTRAL placeholder landing (`web/src/pages/Home.jsx` joins the hand-kept set, the same pattern as the brand art), so no adopter is handed a site that sells coreforge. The work surfaced and fixed a latent parity-pass bug: `site.npm` tokenized to `package__DOCS_BASEURL__`, coupling the published package name to the docs baseurl (invisible in the dogfood, where both are `/coreforge`). Receipts: 137/137 tests, `check` green, `lint:docs` green, web build 3/3 prerender.

### The release-post permalink fix lands family-wide, and the discussions index becomes a release trail (2026-11-13)

The eyestruct permalink bug (a dotted, slashless post permalink makes Jekyll emit an extensionless file freestruct's scanner never sees) is swept across the affected repos, each with its own biting test per house law. And eyestruct's discussions index is reworked from a bare-filename census into a release-announcements index.

- **crashtest (5 posts, #125).** Permalinks trailing-slashed; the index's stale "staged for the tag" markers on 1.3.0/1.4.0 (both on npm) corrected and rows ordered newest first. `test/docs-post-permalinks.test.js` (2 legs) wired into the battery.
- **gistory (4 posts, #88; root cause fixed in #90).** Same permalink fix, `/discussions/...` slash form (the repo's permalinks are absolute), markers on 1.1.0/1.1.1 corrected. **But the permalink was not why its posts were missing from the sitemap.** gistory's layout carried an unconditional noindex for every `/discussions/` page (`docs/_layouts/default.html`, "a copy source, not a docs destination"), and freestruct honors a noindex meta - so all four posts were excluded from sitemap/feed/search regardless of URL shape. The owner retired that design: #90 drops the noindex and adds `test/check-docs-discussions-indexable.test.cjs` (bites), so the four posts join the sitemap.
- **poststruct (4 posts, #131).** Same fix; markers on 1.1.0/1.2.0 corrected. `test/post-permalinks-run.mjs` wired into `npm test`.
- **packstruct (5 posts, #113).** Same fix; markers on 1.1.0/1.1.1/1.1.2 corrected. `tests/post-permalinks.test.cjs` wired into `npm test`.
- **eyestruct index rework (#109).** `docs/discussions/index.md` read `## The index` over bare filenames with a `yes` column - a directory listing. It is now `## The announcements`: one row per published release, newest first, each linking the announcement by its title with the npm publish date (from `npm view eyestruct time`) and a one-line "what it carried". Page title, frontmatter, and nav label are "Release announcements"; the `docs/index.md` blurb follows. The claim-inventory table is untouched (its counts are the census's). A new biting test keeps the index and the tree in lockstep.
- **A census caveat, learned the hard way.** "No post in the sitemap" is necessary but not sufficient to call the permalink bug: a `noindex` layout produces the same symptom, and so does an intentionally noindexed subtree. gistory is the case in point - its posts were excluded by an explicit layout noindex, not by URL shape. crashtest (5), poststruct (4), and packstruct (5) were the genuine permalink cases and now ride their sitemaps live; eyestruct (7) was the origin.
- **The census was incomplete - five more repos had the same live bug.** The first sweep checked the five repos the eyestruct trail touched. A full pass over every repo with a `docs/discussions/` tree found the same dotted, slashless permalink live in five more: coreforge (#71), govstruct (#77), memstruct (#31), monoforge (#86), gamestruct (#26). Every one's post was absent from the live sitemap. Each gets the trailing-slash fix, an index rebuilt (rows link the slash form, newest first, stale markers corrected against the registry), a biting post-permalinks test, and a CHANGELOG + labs entry. prestruct, crashtest, eyestruct, freestruct, poststruct, packstruct, gistory were already clean.
- **Every leg's test was proven to bite** (revert a permalink or drop an index row -> red), and each repo's full battery + docs gates stayed green.



The `docs/discussions/` release-post system had lapsed after v1.1.1, so 1.2.0, 1.3.0, 1.3.1, and 1.3.2 shipped with no `announcing-vX.Y.Z.md` - the one-indexed-page-per-release SEO surface went dark. Filling it exposed a second, older bug: every post carried a dotted, slashless permalink (`permalink: discussions/announcing-v1.3.2`), and Jekyll reads the `.2` as a file extension, so it emitted the page EXTENSIONLESS on disk. freestruct's page scanner matches only `.html`/`.htm`, so the post was invisible to the entire post-build layer - no sitemap `<loc>`, no og/canonical/JSON-LD - even though it served 200. The four pre-backfill posts (v0.9.0-v1.1.1) were never in the sitemap either. The trailing-slash form emits `<slug>/index.html` and is seen. eyestruct is fixed, with two biting tests, and all seven posts now ride the live sitemap with canonical + og:url injected. **Family-wide finding:** the same slashless shape sits on crashtest (5 posts), gistory (4), poststruct (4), and packstruct (5) - none has a post in its sitemap. prestruct is the worked example (7/7 in its sitemap); freestruct's posts ride its own domain.

### The serve SIGINT race, fixed at the source (eyestruct 1.3.2, 2026-11-13)

The eyestruct `floors-node18` leg flaked a `serve` test on the release pass and blocked the first `v1.3.1` publish attempt. It was a real race, not a test artifact: `serve` armed its `SIGINT`/`SIGTERM` handlers AFTER writing the banner, and the banner is the only way a caller learns the port - so a consumer that signals on reading it could beat the handler, the signal fell to the OS default disposition, and the process died non-zero. Measured pre-fix: **59/60** banner-triggered SIGINTs killed the process. The fix arms the handlers BEFORE the banner write (re-measured 60/60), a regression test signals in the same tick the first stdout byte arrives and was proven to bite (3/3 red under the pre-fix ordering), and a patch cut **1.3.2** shipped it: publish/release/verify green, npm live, the published `lib/serve.js` showing the handler armed before the banner. Issue eyestruct#102 closed with the receipts.

### The family ships its default /packs/public includes (poststruct#79, 2026-11-13)

poststruct#79 named the law: a committed pack is only as useful as its DELIVERY, and the family arms every verdict by an EXACT npm pin - so a pack tree that `package.json` `files` excludes is invisible to `npm i <pkg>` even though it is committed and green. A family census found four publishing repos whose `files` whitelist dropped `packs/`, each with a live pack on disk: **eyestruct** (6 packs), **freestruct** (1), **packstruct** (1), **prestruct** (1). All four are fixed, one repo each, pack shipping by construction.

- **The fix, four times.** `packs/` joins the `files` whitelist; a `tests/distribution.test.*` leg pins both halves (the whitelist carries `packs/`, every committed pack dir is delivered); the publish lane's verify job and the offline `verify-release` ladder pass `--allowed "packs/"` (the family default forbids `packs/` in the served-tarball scan by prefix). Each repo takes a patch cut because a fixed `files` only reaches npm through a new version: **eyestruct 1.3.1** (#100), **freestruct 1.4.1** (#86), **packstruct 1.1.2** (#111), **prestruct 1.5.1** (#132). prestruct's README even documented the gap as intentional ("the pack travels with the checkout, not the npm tarball"); that claim is retired, and a cherry-picker can now point `crashtest.config.js` at `node_modules/prestruct/packs`.
- **The factory grows the law.** monoforge already ships its own packs, but its doctor - the battery every STAMPED repo runs - carried only the INVERSE check (`files-path`: a `files` entry must exist). A new check `packs-undelivered` (`E_PACKS_UNDELIVERED`) refuses a committed `packs/public/<name>/` that `files` would drop, canon-free (a tree with no `packs/public/` stays silent). **monoforge 1.2.0** (#84), minor.
- **The deliberate exceptions, confirmed not gaps.** Two repos carry packs yet exclude them ON PURPOSE, each documented and pinned: **crashtest** ships its eight *reusable* packs per-directory and keeps `crashtest-site` out of the tarball - it is bound to the OSS checkout's own `web/` tree, and vendoring it would blind it (`test/packaging.test.js` pins the tarball contents); **vant** is deploy-only (it publishes `vant-os`, and `release.yml` asserts `--forbidden 'packs/'`) - its 24 packs grade the repo's own surfaces and were never claimed to ship.
- **The rest already comply.** gistory, govstruct, monoforge, poststruct ship `packs/`; coreforge, gamestruct, memstruct, stegoframe, railyard carry no `packs/public/`. A `npm pack --dry-run` census over all fourteen trees confirms every committed pack rides its tarball, or is excluded by a documented, test-pinned decision.
- **Landed and published (2026-11-13).** The four fix PRs merged to `staging` and promoted to `main` (`main == staging` on all six trees); tags cut: **eyestruct v1.3.1**, **freestruct v1.4.1**, **packstruct v1.1.2**, **prestruct v1.5.1**, **monoforge v1.2.0**. Every publish lane green, and each version verified live on npm AND its tarball opened to confirm the packs ride: eyestruct 14 `packs/` entries, freestruct 3, packstruct 2, prestruct 3, monoforge 29. A `serve` SIGINT test flaked the node18 floor on eyestruct's first publish attempt (same tree passed it on the push event) - re-run green; filed as eyestruct#102.
### The ff-sync rollout finishes, and the gistory lander gets its burger (2026-11-13)

Two workstreams carried over from an interrupted session, both landed on their repos.

- **The family plumbing closes out.** `staging-ff-sync.yml` (the one file that fast-forwards `staging` on every `main` push and recreates it after a `--delete-branch` promote) was already in thirteen repos plus railyard and both templates; the last two holdouts take it byte-identical (sha `30d68965d3e4e95885aec5475a766050`): **stegoframe** (`fix/family-pin-advance`, folded into the recovered prior-session plumbing, PR #11 -> staging) and **vant** (`chore/staging-ff-sync`, PR #378 -> staging).
- **The Dependabot flow closes out too.** Two repos still carried no `.github/dependabot.yml` (the guard `scripts/check-dependabot.cjs` named them): **freestruct** (recovered `chore/dependabot-flow`, rebased onto current staging and the 1.4.0 prose reconciled - it had claimed the flow landed while the artifact was missing; PR #85) and **vant** (folded into the same `chore/staging-ff-sync` PR #378, npm over its five packages). Every repo now passes the guard (`npm/` + `github-actions`, plus `/web` where a site lives).
- **vant's ledger gate caught its own note.** The vant TASKS entry shifted every line-pinned open item +3, so `npm run ledger:gate` refused the drift; `npm run ledger:snapshot` restamped `labs/open-items.snapshot.json` in the same commit (pure line-number drift, count 14), and the full vant local gate set re-ran green.
- **gistory's public nav grows a phone burger.** The lander and its five path pages each hand-rolled the same six-link header that overflowed a 390px phone. One shared `SiteNav.tsx` now renders all six, with the family's mobile shape (coreforge's `Nav.jsx` canon): the row collapses behind a burger at `max-width: 640px`, the burger opens a right-side drawer over a dimming overlay, Escape and the overlay dismiss it, and the closed drawer's links stay out of the tab order via `visibility`. SSR-safe; links are plain `<a href>` because each page is its own prerendered document. New `tests/ui/mobile-nav.mjs` (23 checks) guards it and was proved to bite by breaking the media query. PR #87 -> staging, checks green.

No version bump (0.13.0).

### The family-wide /web majors train: nine repos move to React 19 + Vite 8 (2026-11-13)

With the ceiling proof landed, the per-repo `/web` majors land as one train. Each of the eight `/web` sites (memstruct, gamestruct, coreforge, govstruct, poststruct, crashtest, monoforge, packstruct) moves onto prestruct 1.5.0: react/react-dom `^19.3.1`, vite `^8.3.7`, `@vitejs/plugin-react` `^6.3.0`, `prestruct` `^1.5.0`, `react-router-dom` `^7.18.5` where present; `web/package.json` declares `engines.node >=20.19`; `web/vite.config.js` carries the function `manualChunks` and drops `minify: 'esbuild'`.

- **The non-uniform cases.** crashtest pinned vite `^6.4.5` (the router `ssr.noExternal` seam) and govstruct carried an extra plugin; both took the same transform. monoforge's `web/scripts/build-canary.mjs` and gistory's three build scripts import `esbuild` directly - they rode vite's transitive tree, which vite 8 unbundles - so `esbuild ^0.28.2` is a declared devDependency in both now.
- **coreforge templates.** The transform touched `web/`, so `npm run template` regenerated `templates/site/` (the freshness + determinism tests demanded it).
- **gistory.** A root-level Vite app (no `/web` subdir), already on React 19; it takes vite 8, plugin-react 6, prestruct `^1.5.0`, and the esbuild declaration. Its `vite.config.ts` router guard is unchanged.
- **Proof, per repo.** Site bakes: memstruct 8/8, gamestruct 8/8, coreforge 3/3, govstruct 8/8, poststruct 8/8, crashtest 10/10, monoforge 8/8, packstruct 14/14, gistory 6/6 - all audit 0 failures. Every repo's battery + `check` green; every PR's CI green (including the Cloudflare Pages check the Dependabot majors failed).
- **Landed.** Each repo: PR `feat/web-family-matrix` -> `staging`, then promote `staging` -> `main`; `main == staging` restored on all nine (memstruct, packstruct, and gistory needed the staging fast-forward after the promote merge). The 36 superseded Dependabot `/web` PRs are closed with a pointer to the train.
- **packstruct lockfile follow-up.** `web/package-lock.json` kept a stale root version `1.1.0` against `web/package.json` `1.1.1`; a plain `npm install` in `web/` refreshed the field (no dependency change), shipped as its own PR -> promote (14/14 bake, `check` green).

No version bump (0.13.0).

### The ceiling proof lands: prestruct 1.5.0 unblocks the /web majors; eyestruct 1.3.0 recut (2026-11-13)

**The engine ceiling moved by proof, not by request.** The prior session left the four eyestruct `/web` majors (react 19, react-dom 19, vite 8, plugin-react 6) open as an upstream block: `prestruct@1.4.0` peers `react >=18 <19` and `vite >=5 <8`, so `npm ci` in `/web` refused `ERESOLVE` before anything built. prestruct's roadmap had pre-declared the move and its proof vehicle - "a matrix run in the example lane, graded by the 8/8 bake plus the real audit; the ceilings move when the proof lands." The proof landed.

**prestruct 1.5.0 (minor).** Peer ceilings `react`/`react-dom` `>=18 <19` -> `>=18 <20`, `vite` `>=5 <8` -> `>=5 <9`; `react-router-dom >=6 <8` unchanged. Graded on the example lane: it bakes 10/10 pages under vite 8.3.7 + react 19.3.1 + react-router-dom 7 + @vitejs/plugin-react 6, audit clean (0 failures). The engine source needed no change (`renderToString` + the `StaticRouter` seam hold on React 19; `ssrLoadModule` resolves on vite 8). The one consumer-side break is vite 8's rolldown build options: `manualChunks` must be a FUNCTION (the object form is removed) and `minify: 'esbuild'` fails (esbuild unbundled; oxc is the default) - the example config and the guide snippets now show the function form. Node floor `>=20` -> `>=20.19` (vite 8's engine floor). PR #130 -> promote #131 -> tag `v1.5.0`; ladder green, `npm latest` 1.5.0 with provenance.

**eyestruct 1.3.0 (minor).** The `/web` landing site moves onto the proof: react/react-dom `^19.3.1`, vite `^8.3.7`, `@vitejs/plugin-react` `^6.3.0`, `prestruct` `^1.5.0`; `web/vite.config.js` carries the function `manualChunks` and drops the esbuild minify; `web/package.json` declares `engines.node >=20.19`. The site bakes 9/9 pages, audit 0 failures; the Cloudflare Pages check (the only check the four Dependabot PRs failed) passes. PR #98 -> promote #99 -> tag `v1.3.0`; ladder green, `npm latest` 1.3.0 with provenance. The four superseded Dependabot PRs (#90-#93) are closed with a pointer to #98.

**Ledger.** `mounts/npm.json` rows prestruct `1.4.0 -> 1.5.0` (8 versions) and eyestruct `1.2.0 -> 1.3.0` (6 versions), both `published`; `check-npm-tracking.cjs --live` passes (12 packages, all published).

No version bump (0.13.0).

## [0.13.0] - 2026-11-09

### The staging branch self-heals if deleted (2026-11-13, the --delete-branch trap)

A promote PR (`staging -> main`) is the family's only promotion path, and its HEAD branch is `staging`. `gh pr merge --delete-branch` deletes the PR's head, so the tidy housekeeping command deletes the permanent integration branch - which is how `staging` went missing across eleven repos plus railyard, surfacing as `staging-ff-sync` failing red on `fatal: couldn't find remote ref staging`.

**The fix rides the shared plumbing (`staging-ff-sync.yml`).** The job already fast-forwards `staging` to `main` on every `main` push with a fast-forward-only refspec (never a merge, never a force-push, and it fails loudly on a real divergence). It gains an `on: delete` trigger (and keeps the `push: main` pass): when `staging` is missing, it recreates the branch at `main` - the same commit the fast-forward would set, so both invariants (`staging == main`; `staging` never a second line of history) hold. A delete event for any other ref is ignored. Folded into the one canonical file so the family stays one shape.

**Rolled out to all thirteen staging-flow repos plus railyard, and both templates** (`coreforge/templates/site`, `monoforge/templates/monoforge-headless`), so a stamped repo inherits it from birth. Proven live: deleting `staging` on memstruct tripped the `delete` event and the guard recreated it (`* [new branch] origin/main -> staging`) within seconds.

**What the job cannot do, and the real prevention.** A workflow cannot prevent a delete; it only heals one. The true prevention is restricting deletion of `staging` (a repository ruleset or branch protection), which is a repo-admin action - the CI token here is refused it (`403 Resource not accessible by integration`, on both `/branches/staging/protection` and `/rulesets`). The self-heal is the in-repo belt for that missing suspender.

### eyestruct 1.2.0 cut; the /web majors are upstream-blocked (2026-11-13)

**The cut.** eyestruct's open PR #94 (`1.2.0`: the `--serve` self-serve capture surface on `ratify`/`walk`, plus a live 1.1.0 `serve` await fix - the banner printed a real port and SIGINT now exits 0) was green and mergeable but sat on `main`. Retargeted to `staging`, merged, promoted to `main` (the family flow); `staging == main`. The `v1.2.0` tag is owner-gated, so the ledger row moves to `pending` (tree 1.2.0 vs registry 1.1.1).

**The `/web` majors are blocked upstream, not mergeable (measured).** Dependabot opened four `/web` major bumps (react 19, react-dom 19, vite 8, plugin-react 6). Each fails only the Cloudflare Pages `/web` build; the `test` suite passes. Root cause, reproduced locally: the `/web` site is built by `prestruct build`, and `prestruct@1.4.0` peers `react >=18 <19`, `react-dom >=18 <19`, `vite >=5 <8`. So all four are refused at install (`ERESOLVE`) by the prerender engine's deliberate compatibility ranges. They are coupled pairs (react+react-dom; vite+plugin-react, since plugin-react 4.7.0 peers vite <=7), and unblocking needs a `prestruct` cut that widens its peer ranges - a separate, deliberate engine-compatibility change. Each PR carries the diagnosis; the dependency-clean `github-actions` bump (#89) merged.

No version bump (0.13.0).

### The Dependabot flow goes family-wide (2026-11-12, railyard#31)

railyard#31: adopt the Dependabot flow across the struct family, the shape `dhaupin/creadev` proved (PR #38, `fca49c6`). The issue's three questions get answers, and the answers are the code.

**The shared shape is a copied file, and a guard keeps it honest.** railyard is the parent but not an npm package (no `package.json`), so the shared shape cannot live in railyard's toolchain the way a lint config would. The convention is the file per repo, and railyard holds the shape as a guard: `scripts/check-dependabot.cjs` reads any repo's `.github/dependabot.yml` and refuses a missing config, a non-2 schemaVersion, an empty update list, a relative directory, a floating schedule interval, a duplicate (ecosystem, directory) pair, and - the family rule - a config with no `github-actions` ecosystem (without it the SHA-pinned refs, packstruct#69, would never move). Its battery (`scripts/check-dependabot.test.cjs`) drives all eight refusals plus the honest pass, per the house rule.

**The npm directories are derived, not guessed.** Each config lists one npm update per directory that carries real dependencies. Fixtures and templates are excluded: govstruct's `test/fixtures/**` and monoforge's `packs/**/test/fixtures/**` are test data, and coreforge's `templates/**` carry placeholder versions (`__COREFORGE_VERSION__`) and the deliberate template floors - feeding them to Dependabot would be a mistake, not a service. vant is the widest: five npm directories (`/`, `/docs`, `/web/dashboard`, `/web/home`, `/web/relay`).

**The rollout, executed.** `.github/dependabot.yml` deployed to all fourteen family repos plus railyard: `eyestruct`, `prestruct`, `crashtest`, `packstruct`, `freestruct`, `govstruct`, `poststruct`, `monoforge`, `coreforge`, `gamestruct`, `memstruct`, `gistory`, `vant`, `stegoframe`. `stegoframe` and railyard carry no npm dependencies, so they take the `github-actions` ecosystem alone (the issue's own note for railyard). Every config parses as YAML and passes the guard.

**The three answers.** (1) The shape is a per-repo file; railyard documents it in the config's own header comment and enforces it with a guard, so a copy is checked, not trusted. (2) `open-pull-requests-limit` and the grouping keys are uniform (`5`, `npm-minor-patch` / `github-actions`): the whole point is one reviewable cadence, and a per-repo divergence would be the drift the guard would then have to model. (3) The published-version ledger stays a manual `--live` pass. Dependabot moves the consumers' dependency specs; the ledger records what the forges published, and only the forge's own cut changes that. Conflating the two would let a bump PR silently rewrite the ledger.

No version bump (0.13.0).

### The identity surface rides an answer file, not more flags (2026-11-09)

`create` could drive only the three required answers (`name`/`url`/`repo`). coreforge's own `create` reads a `site.json` answer file carrying the FULL identity - `docsHost`, `docsBaseurl`, `org`, `author`, `makerLabel`, `orgName`, `wordmarkAccent`, `wordmarkRest` - so every field coreforge learns tomorrow was already undrivable from railyard today. Widening railyard's flag set to mirror it would make railyard the second owner of a shape the forge already owns, and it would drift the day coreforge adds a field. The clean move is the forge's own answer file, passed through.

**The connector stages the answers (`lib/connectors/cli.js`).** `forge.create` accepts an `answers` object or a `site` path. The connector writes it to `<dir>/site.json` - coreforge's native answer-file location - then runs `coreforge create <dir>`. A `site.json` already living at the target is read as-is (the forge's own flow: `cd acme && cat > site.json && coreforge create .`); staging only happens when the answers arrive from elsewhere, and a staged clobber refuses without `force`. The connector never re-validates the file's fields - that contract belongs to coreforge, which refuses a missing answer by name.

**The gate is identity-agnostic (`lib/gates.js`).** `requireIdentity` replaces the three `requireField` gates on `create`: the identity passes if the flags, an `answers` object, or a `site` path is present; an empty create still refuses before the spend, naming the missing flags. `create`'s gate order is otherwise unchanged (confirm, dir, identity, grant present, grant in scope, forge reachable, spend).

**The CLI face carries it (`bin/create.js`).** `--site <file.json>` passes a path through to the connector; `--answers <file.json>` reads one here and hands it over as an object; `--force` permits a staged overwrite. The three flags stay for a quick stamp.

Proof through the door: `railyard create --dir /tmp/ry-full --answers site.json --grant g --confirm` landed the full identity in `site.config.js`, `doctor` read clean, and an empty identity refused `railyard_input_invalid` with nothing spent. Orchestrator suite **40/40** (was 37, +3: the answers-object round trip, the empty-identity refusal, and the staged-clobber refusal). `CONTRACT.md` follows the verb row and the gate-order prose; `contract: 1` stays (the record shape is unchanged and the answer file is additive).

### The adopter sweep reaches the yard: the docs-preview ignore block (2026-11-10)

The coreforge adopter sweep (`dhaupin/coreforge#52`, issues #48/#49/#35) propagated the template fixes across the family. railyard is the yard, not a stamped site: it has no `docs/` Jekyll rig, no docs caller, and no `.eyes` manifest, so of the three only **#48** applies here. The `.gitignore` docs-preview block now carries `docs/.jekyll-cache/`, `docs/.jekyll-metadata`, `docs/pagefind/`, and `docs/pagefind*` (byte-identical to the coreforge template block), so a future in-tree `npm run docs` taints nothing. #49 and #35 are no-ops by construction. No version bump (0.13.0).

### The family-plumbing round: the ff-sync census and the status-grid CSP (2026-11-12)

Two family defects, one census and one measured root cause, run through the full feature -> staging -> main flow across eight component repos. railyard is the parent, so the receipts land here.

**The ff-sync census.** `staging` is a permanent mirror of `main`; a merge-commit promotion drifts the two by one every time. The fast-forward job (`.github/workflows/staging-ff-sync.yml`, the 44-line coreforge canon) was present in six repos and absent in six. Deployed it to the six that lacked it (`crashtest`, `govstruct`, `poststruct`, `eyestruct`, `freestruct`, `prestruct`) and normalized `gamestruct` (a 31-line variant) to the canon. The coreforge site template already ships the canon byte-identical, so a stamped repo inherits it from birth.

**The status-grid root cause.** memstruct's and gamestruct's `/status` family grids rendered "not serving the dialect (Failed to fetch)" for every sibling. The server half was correct - each sibling's `/status.json` answered `200` with `access-control-allow-origin: *` - but the page's own CSP `connect-src` was `'self'` plus Cloudflare Insights only. `connect-src` governs `fetch()` **before** any CORS header is consulted, so the browser refused every cross-origin read. Fixed by listing the family member origins the island fetches (self excluded) in `web/public/_headers`, and pinned with a guard (`tests/status.test.mjs`) that reads the island's `origin:` rows and the served CSP and fails by name for any omitted sibling.

**Receipts.** Rebuilt dist served with its own CSP; headless chromium on the live `memstruct.creadev.org/status` and `gamestruct.creadev.org/status` lights all eight rows with real legs and zero CSP refusals. Every feature branch promoted through `staging` to `main` with CI green (feature PRs: crashtest#111, govstruct#62, poststruct#117, eyestruct#85, freestruct#79, prestruct#108, memstruct#19, gamestruct#12; promotions: crashtest#112, govstruct#63, poststruct#118, eyestruct#86, freestruct#80, prestruct#109, memstruct#20, gamestruct#13). The new ff-sync job then self-aligned every repo - final census: **all eight `main == staging` (0/0)**. No version bump (0.13.0).

### The release-readiness pass: the fleet ledger catches two drifts, and the islands see each other (2026-11-12)

The owner asked for a bug/gap/edge/vuln pass and an interop ("work together") verification before the family ships. Eleven packages were measured against their own batteries and the live registry; two real drifts fell out, both fixed here.

**The fleet ledger drifted twice (the `npm.json` fix).** `mounts/npm.json` is the one view of what the family has published, validated offline in CI and against the registry with `--live`. Two rows disagreed with what npm actually serves: `coreforge` was marked `held`/null though it is live (0.9.0, 2 versions, published 2026-11-10 - the rename release), and `gamestruct` was **absent from the ledger entirely** though it is live (1.2.1, 7 versions, published 2026-11-10). Both rows now read `published` with the registry's numbers, and `check-npm-tracking.cjs --live` agrees across all twelve packages. The stale "Never published" note on `coreforge` is corrected to name the rename release and the still-held v1.0.0.

**The islands could not see the two newest members (the interop fix).** Every member's `/status` page renders a `FamilyStatusIsland` that fetches each sibling's `/status.json`, and the sibling set is **hand-typed in the component** (the govstruct PRD names this: a `registry.json` feed should remove the hand-typing, `prd-govstruct.md` section 7.1, line 310). The set had drifted into three shapes: `memstruct` listed all eight, `gamestruct` listed seven (self, no memstruct), and the six older sites (`eyestruct`, `crashtest`, `poststruct`, `packstruct`, `govstruct`, `monoforge`) listed five or six - all of them **missing `gamestruct` and `memstruct`**. So six of eight islands could not render the two newest members at all. Each island now lists every other family member (self handled per each site's own convention - `crashtest`/`govstruct`/`monoforge` exclude self, the rest include it), and each `web/public/_headers` `connect-src` gained the two origins, so the reader half (the CSP clause that governs `fetch()` before CORS) covers them. The reader-clause guards (`tests/status.test.js`, `test/status.test.cjs`, `tests/status.test.mjs`) all stay green.

**The roster gap (recorded, not fixed here).** `govstruct/members/` (the suite roster) is also missing `memstruct` and `gamestruct`; it is a separate membership decision (role, order, status, npm field), so it is filed rather than assumed.

**The vuln/edge pass (clean).** `npm audit --omit=dev` across all eleven packages: **0 vulnerabilities**. `npm pack --dry-run`: every tarball builds. Every package's CHANGELOG carries its current `## [x.y.z]` heading. Actions are 40-hex pinned family-wide. All eleven suites pass (eyestruct's lone failure was the stale-dist killer firing on a gitignored local `web/dist/status.json` built at an old sha - rebuilt, green; CI always builds fresh). `coreforge`'s `package.json` gained the `repository`/`homepage`/`bugs` it was published without.

No version bump (0.13.0).

## [0.12.0] - 2026-11-09

### The site-shell leg, and the fleet ledger catches up (2026-11-09)

Both forge legs now drive real work through the one door. `railyard stamp` already minted a fleet repo through monoforge; this session adds `railyard create`, which stamps the **site shell** through coreforge.

**The coreforge leg (`create`).** `lib/connectors/cli.js` gains two verbs - `forge.create` (`coreforge create <dir> --name --url --repo`) and `forge.siteDoctor` (`coreforge doctor <dir>`) - both reading coreforge's own stdout for the verdict, never reimplementing it. `lib/verbs.js` adds the `create` write verb: the same gate flow as `stamp`, with the shell's identity between `dir` and the grant (confirm, dir, name, url, repo, grant present, grant in scope, forge reachable, spend). The forge-reachable gate sits before the spend, so a create that never ran cannot burn the grant, and the spend is durable in `mounts/ledger.json` exactly like `stamp`'s. `bin/create.js` is the CLI face; the dispatcher and help know it.

Proof through the door: `railyard create --dir /tmp/ry-create --name widgetco --url https://widgetco.example --repo https://github.com/widgetco/widgetco --grant g-create-1 --confirm` stamped **52 files**, wrote a chained ledger receipt, and the result doctors clean (`coreforge doctor: 0 fail(s) - PASS`). Replaying the same grant in a later process answers `railyard_grant_spent` - the paid gate holds.

**coreforge is npm-ready.** Verified the manual ship lane end to end: `npm pack` tarball is clean (151 files, no `horcrux/`, no `.env`, no `node_modules`), `prepublishOnly` (test + check + lint:docs + lint:pins) is green, the name is unclaimed on the registry, and the packed tarball installs and runs `create` + `doctor` from a scratch project. `coreforge` 0.9.0 is the manual lane (the family `publish.yml` refuses 0.x by design), held for the owner's push.

**The fleet ledger gains memstruct.** memstruct 0.9.0 is live on the registry (2 versions, published 2026-11-09); `mounts/npm.json` now carries its row, so the publish ledger reads 11 packages (10 published, 1 held). `--live` confirms every row against the registry.

`create` ships with its fixtures: confirm/dir/identity ordering, grant-missing and wrong-scope (spending nothing), forge-absent (never burns the grant), and a real end-to-end stamp when coreforge is present (else a typed honest absence). Orchestrator suite **37/37** (was 32, +5). The full battery stays green.

## [0.11.0] - 2026-11-07

### The forge leg, the gate flow, and durable paid gates (2026-11-07)

The orchestrator's write verbs stop being honest absences and start driving the real forge. monoforge 1.1.0 is installed and its headless harness answers, so `railyard stamp` now runs the mint: the scratch factory `sparktest` minted 34 files through the door, no shell in railyard's core.

Three changes carry that.

**The gates are a flow now (`lib/gates.js`).** A write verb was a function with its gates inlined. The gates are now named, composable pieces - `confirm`, `requireField`, `requireGrant`, `grantScope`, `connectorTool`, `spendGrant` - and `gates.flow([...])` runs them in order, first refusal wins, so nothing after a refusal runs. The order still lives with the verb in `lib/verbs.js`; only the mechanics moved out. `stamp`'s order is the worked example: confirm, dir, grant present, grant in scope, forge reachable, spend.

**The grant is a real paid gate.** The spend was in-memory, so a grant could be replayed by re-invoking the CLI - which is not a paid gate at all. The spend is now durable: it lands in `mounts/ledger.json` at the spend, and the chain is re-read before every spend, so a grant spent in one process is refused in every later one. Verified across two separate processes: the second `railyard stamp --grant g-e2e` answers `railyard_grant_spent`. `mounts/ledger.json` is runtime state (gitignored); the registry and the publish ledger stay the committed truth surfaces.

**The forge-reachable gate sits before the spend.** A grant is single-use, so a stamp that never ran must not burn it. The gate checks the `cli` connector can see monoforge before the spend, and refuses `railyard_connector_unavailable` if it cannot - no spend, no ledger row. The write (the mint) is the only thing after the spend.

Also: `stamp` and `ferry` get CLI faces (`bin/stamp.js`, `bin/ferry.js`), so the write verbs are reachable from the command line, not only from the door. `ferry` still refuses typed - the tar-to-mount leg is monoforge's and is not in monoforge yet; the face exists so the refusal is reachable. Tests: 32 pass / 0 fail, including a durable-ledger cross-process case and a gate-order case.

## [0.10.0] - 2026-11-07

### The orchestrator layer (2026-11-07)

railyard gets a runtime. Until now the yard was a registry and a battery: `mounts/state.json` was a truth surface no code could act through. This adds the door the PRD sketched (sections 6 and 9) and gives the yard one.

The model is vant's, deliberately. `lib/` modules, a `connectors/` registry over a base class, an `adapters/` set for shape conversion, and one verb table projected onto three faces: CLI, MCP, and headless. The core law is the same as vant's `lib/api.js` ("the same interface for CLI, MCP, or headless"): a verb is declared once in `lib/verbs.js` and never re-implemented per face, so the MCP tool list, the CLI commands, and the HTTP routes cannot drift from the door. A test holds all three to the same table.

The door is `lib/api.js`: `execute(verb, input)` returns one record shape, success or refusal. It never throws. A refusal is `{ ok: false, error: { code, message, details } }` with a registered, namespaced `railyard_*` code (PRD 8.5, G10), so a caller reports it portably and govstruct's doctor can read it. An unexpected error is wrapped, so a raw stack never leaks as a code.

Verbs in this cut:

| verb | class | does |
|------|-------|------|
| `mount.list` | read | the roster a UI or agent renders verbatim |
| `mount.status` | read | one mount: tier, tree, repo, boot contents, landed state, stones |
| `connector.list` | read | every connector and whether its tool is present |
| `ledger.list` / `ledger.verify` | read | the audit chain, and a walk that confirms every link |
| `doctor.fleet` | read | the yard page: registry, mounts, boot inventory (G13) |
| `mount.add` | write | register a mount, land its boot carry space (needs `confirm`) |
| `stamp` | write | mint -> doctor -> register, refused typed at every gate (needs `confirm` + `grant`) |
| `ferry` | write | declared; the tar-to-mount delegation lands next (refuses typed today) |

Three faces over the one door. The CLI (`bin/railyard.js`) is a dispatcher in vant's `bin/vant.js` shape: it routes to a face and carries no verb logic. The MCP face (`bin/mcp.js`) is stdio JSON-RPC; every verb becomes a tool named `railyard_<verb>`, derived from the catalog. The headless face (`bin/server.js`) is HTTP on loopback by default: a health canary, the catalog, the mounts, and one `POST /api/execute` that speaks the same door. No sockets in the core.

The connectors are transports, not reimplementations (railyard's core law: the forges do the work). `cli` runs monoforge / coreforge / gh; `github` speaks `repo.view`, `pr.list`, `pr.create`, `pr.merge` over `gh`. A missing tool is a reported state (`railyard_connector_unavailable`), never a crash. The `adapters/vant.js` is the railyard end of the vant connector the PRD leans toward (section 9: the yard owns the verbs, vant owns the connector that speaks them).

Two truths land with it. The audit chain (`lib/ledger.js`, G14): every write appends a chained entry and a scoped, single-use grant is spent exactly once, recorded in the same chain (G5). And the mount-brain tier: `lib/mounts.js` discovers a project's contained brain in a mount's `boot/stone/` (`<agent>-p_<password>.svg`), and `mount.add` lands the boot carry space (`tars/`, `handoff/`, `stone/`) so a stone has a home the moment a mount is registered. This is the second tier of the brain model: root `horcrux/` carries the project architects and builders; a mount carries the contained brain for the thing that is built.

The battery grows a suite (`tests/orchestrator.test.js`, `node:test`, zero dependencies): 27 cases, one per refusal path, plus the door-parity law. Two real bugs fell out of writing it: the headless server treated port `0` (any free port) as falsy and fell back to 3477, and the tests had to stop closing servers mid-file (an ephemeral-port reuse race in the client pool, not a door bug). Both fixed.

Still honest about what is not wired: `stamp` and `ferry` delegate to monoforge's harness, which is not installed in this environment, so a real stamp refuses typed at the forge leg rather than pretending. The gate order, the grant spend, and the receipt are in place; the forge's own harness is the missing piece.

## [Unreleased]

### The release-readiness pass: prestruct, memstruct, and coreforge (2026-11-12)

The family release-readiness pass (owner-driven) cuts the three remaining standard repos and refreshes the fleet ledger.

- **prestruct 1.4.0** - a minor on the 1.3.0 line: engine-level auto breadcrumbs (`breadcrumb: true`) emit a schema.org `BreadcrumbList` per route, the counterpart to freestruct's flag. Bumped across all seven pinned surfaces and cut `[Unreleased]` to `[1.4.0] - 2026-11-12`. Published: `npm latest` 1.4.0 with provenance.
- **memstruct 1.0.0** and **coreforge 1.0.0** - the first stable cut for each. memstruct freezes the record envelope and the four merge properties for v1 and ships the self-check battery + the `check`/`doctor` verbs; coreforge lands the shell's identity phase (one `site.config.js`, the sync verb, the brand census). Both cuts are dated `2026-11-12`, both trees are tagged `v1.0.0`, and both are **published: `npm latest` 1.0.0 with provenance**. The first publish attempts failed `ENEEDAUTH` (the npm Trusted Publisher entry had been revoked for inactivity); once the owner re-registered it, the tag-driven OIDC ladder ran clean end to end (publish/release/verify) and the release objects carry the served tarballs.

- **The ledger is refreshed to live truth.** `mounts/npm.json` was a cut behind the fleet (it still read prestruct 1.3.0, crashtest 1.3.0, and the rest at 2026-11-06). Every row now carries the registry's current latest/versions/published stamp; `check-npm-tracking.cjs --live` passes (12 packages: 12 published, 0 pending).

- **freestruct 1.4.0 is unlocked and published.** The repo only *looked* frozen: the sole `VERSION POLICY` block in its log is the 0.6.0-era one (long superseded), and what pinned the tree was a hardcoded battery assertion whose message points at that dead block - no issue, PR, or note held it. `main` was 13 commits past the `v1.3.0` tag, all "no version bump" housekeeping. Cut as 1.4.0 (the light-first + family-plumbing round; no engine-surface change, battery 192), promoted `staging -> main`, tagged `v1.4.0`, and the OIDC ladder ran clean (publish/release/verify). `npm latest` = 1.4.0 with provenance; GH release carries the tarball. The ledger row moves 1.3.0 -> 1.4.0 (7 versions).
- **The permanent `staging` branch is restored family-wide.** Merging a `staging -> main` promote PR with `--delete-branch` deletes `staging` itself - it is the PR's head, not a feature branch. Eleven repos plus railyard had lost it; each was recreated at `main` (exactly the fast-forward `staging-ff-sync` would set). The `staging-ff-sync` job had been failing red on `couldn't find remote ref staging` as the visible symptom. Promote PRs are never merged with `--delete-branch`.

### The staging-ff-sync workflow lands (2026-11-10)

railyard promotes by merge commit, which by design puts a commit on `main` that `staging` lacks - so the two drift on every promotion even when the flow is followed exactly. Every merge-commit promoter in the family carries `.github/workflows/staging-ff-sync.yml` (the required sync step, monoforge#20) except railyard. Vendored byte-identical from the coreforge canon: a fast-forward-only refspec (`git push origin origin/main:refs/heads/staging`), so a real divergence fails the job loudly instead of rewriting history, and a non-destructive promotion keeps `main == staging` automatically.

### The fleet ledger catches up to the current cuts (2026-11-06)

Every package in the family is now published at its tree version, so `mounts/npm.json` moves from a mixed ledger (three `pending`, six `published`, one `held`) to nine `published` + one `held`. The five stale rows are the whole story: `prestruct` and `freestruct` (1.2.0 -> 1.3.0), `crashtest` (1.2.0 -> 1.3.0), `packstruct` and `eyestruct` (1.0.0 -> 1.1.0) were all dated in-tree but never cut when the ledger was last written; the nine tags cut on 2026-11-06 closed them. `govstruct`, `monoforge`, `poststruct`, and `gistory-sync` each move `1.0.0 -> 1.1.0` on both sides. `coreforge` stays `held` (0.9.0 in-tree, the 1.0.0 cut still an owner call, name unclaimed).

The statuses are derived, not asserted: every row now has `latest === tree`, so the guard reads them all `published` with no note required. `node scripts/check-npm-tracking.cjs --live` confirms all ten against the registry.

### The mount name is a law now (2026-11-04)

The registry row's KEY - the mount name - was the one field the battery never checked. It is not decoration: it is a directory key (`mounts/<tier>/<name>/boot/README.md`) and a repo id (`dhaupin/<name>`), so a name carrying a separator, a dot, or a capital can escape its tier dir or drift from the repo the row claims. `factory.json`'s name already carries the kebab law; the mount name now carries it too, refused by name. Two breaking fixtures ship with it (a `Weird_Name` and an `a/b`), and both fail the self-test when the law is disabled.

### The docs lanes go green - and the strict gate earns its keep (2026-11-04)

The docs-lane consolidation left three repos red. All three are green now, and the failures were the strict link gate finally seeing what the old `linkCheck: false` workaround had hidden. Two were real bugs in the forges, fixed at the source (the fix belongs in the forge, never in railyard).

- **coreforge** - the generated `docs/freestruct.config.yml` baked the deploy path into `site.url` and omitted `basePath` (non-canon; only coreforge and govstruct diverged). With the canon config, the strict gate then named a REAL 404 the workaround had masked: `nav.yml` links `/cli/` (a directory route) but `docs/cli.md` declared `permalink: cli`, which Jekyll resolves to `cli.html`. Fixed to `permalink: cli/` (builds `cli/index.html`), proven against a real Jekyll build; a new law holds every nav url to its page's route shape. Pushed `e709322`; docs lane green.
- **govstruct** - the same canon config fix. Pushed `487abb3`; docs lane green.
- **eyestruct** - re-enabling `linkCheck` (the freestruct#32 workaround's lift condition is met at 1.2.0) named a real 404: `docs/cli.md` carried `[ci](ci)`, a bare page-relative link that resolves from `cli/index.html` to `/eyestruct/cli/ci`. Fixed to `[ci](/eyestruct/ci)`; a new law refuses any bare relative docs link. Pushed `fcbead2`; docs lane green.
- **monoforge** - the same `linkCheck` re-enable; lane green.

### The publish ledger lands (follow-up: track the npms, 2026-11-04)

The meter's published-version read is the first G13 surface to land: `mounts/npm.json` records each package's tree version beside its registry latest, and `scripts/check-npm-tracking.cjs` keeps it honest - offline in CI, `--live` against the registry. A row's status is DERIVED from its versions (never asserted): `published` when `latest == tree`, `pending` for a dated cut that never shipped, `held` for an unclaimed name - and a `pending`/`held` row must carry a note saying why. Its self-test proves each way the ledger can lie fails. Wired into `.github/workflows/test.yml` beside the battery.

- The first sweep found the family's true publish state: seven packages published at their tree version (prestruct, freestruct, crashtest, govstruct, monoforge, poststruct, gistory-sync), two with a dated in-tree version never cut (packstruct 1.1.0, eyestruct 1.1.0 - both owner calls), and coreforge never published (the v1.0.0 hold).

### The rename lands (flowforge -> coreforge, 2026-11-03)

The member `flowforge` is renamed **coreforge** (govstruct PRD section 16.5). railyard's registry is where the operational half of the rename lands: the mount id, its tree, and its repo all move.

- `mounts/state.json` - the `flowforge` mount becomes `coreforge` (`"tree": "coreforge-staging/"`, `"repo": "dhaupin/coreforge"`); `updated` -> 2026-11-03.
- `mounts/public/flowforge/` -> `mounts/public/coreforge/` (the boot README follows: `# boot - coreforge`).
- `factory.json`, `README.md`, `AGENTS.md`, `mounts/README.md` - living prose updated to coreforge.
- `scripts/check-railyard.cjs` - a new law (PRD section 8): the old and new id of a known rename must not both be registered (a `flowforge`/`coreforge` split is a rename in progress, refused). `scripts/check-railyard.test.cjs` gains the fixture that breaks it.
- Frozen receipts kept as written: `labs/TASKS.md`, `labs/prd-railyard.md`, and code comments citing `flowforge#28`.
- No version bump (0.9.0 = 0.9.0); the registry shape is unchanged, only the id it carries.

### Added
- The family canon railyard can carry, now in parity with the nine struct-family repos: `scripts/check-action-pins.cjs` (the pins-never-float guard, packstruct#69 - every workflow `uses:` must name a 40-hex commit SHA) with its self-test, wired into `.github/workflows/test.yml`; and `scripts/unwrap-prose.cjs` (the flowing-prose tool) with the prose-flow house rule in `AGENTS.md`. Living prose across README/AGENTS/CHANGELOG/labs/mounts is flowed.
- railyard is a service, not an npm package, so it carries no `package.json`: the family OIDC publish / release / phone-ship lane (which mints an npm tarball) does not apply. railyard's release surface stays `factory.json` + `CHANGELOG.md`; what it adopts from the canon is the prose convention and the pin guard.

### Changed
- `labs/prd-railyard.md` section 2.1 records the **two forges**: dhaupin/creadev is the pub marketing forge and stays where it is; the retired gistory factory (dhaupin/gistory#37) is the one that moves here. The PRD already marked gistory's factory row superseded; this names the distinction so the two are never conflated.

## [0.9.0] - 2026-10-29

### Added
- The skeleton: `factory.json`, the `mounts/{public,private,local}` registry with `state.json`, and the PRD stub. flowforge and monoforge register as the first two public mounts.
- `scripts/check-railyard.cjs` - the zero-dependency battery: it validates the two machine-readable truth surfaces (`factory.json`, `mounts/state.json`) plus the prose tree, and enforces the family's version-truth rule (`factory.json` version == the newest CHANGELOG heading) and the dash law. railyard is a service, not an npm package, so the battery needs no install step.
- `scripts/check-railyard.test.cjs` - the validator's self-test (the family law: the negative test is the product). It drives the validator against broken fixture trees and asserts every law bites.
- `.github/workflows/test.yml` - the battery on `main` and `staging` (the permanent integration branch), receipt `dhaupin/eyestruct@4e2b552`.
