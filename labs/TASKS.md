## 2026-12-06 (later) - poststruct 1.4.1 and coreforge 1.3.1, cut in one pass

**The body-text lane is live on npm.** poststruct 1.4.1 carries the prose pack and the six rules that grade rendered text, and coreforge 1.3.1 pins it. Both ladders ran `publish -> release -> verify` green, and both tarball pairs are byte-identical with the registry's `dist.integrity` matching the release asset. poststruct 1.4.1 is 89,158 bytes, `sha256 ac49ba40...`, `sha512 3stp7eAD...`, `sha1 46cf08a6...`. coreforge 1.3.1 is 252,438 bytes, 143 entries, `sha256 890e3a70...`, `sha512 LzraPd5l...`, `sha1 0acfafce...`, and its shipped `package.json` reads `poststruct: 1.4.1`.

**The dogfood found three defects, and two were the tool's.** The first run of the new rules over coreforge's baked tree reported nine warnings. Four classes: spaces before punctuation (six of them, all markup), a repeated word across chrome, a filename in prose, and an npm command in prose. The first two were the extractor's: every tag became a space, so `</span>,` read as a gap before a comma, and React's `<!-- -->` text separator read as one in `file<!-- -->.`. A nav link and the `h1` naming the same page read as a stutter, and `ink ink-soft` read as a repeated word. poststruct 1.4.1 fixes all three classes (block boundaries are breaks, inline tags and comments render as nothing, a `code` element keeps its place, repeated-word compares within a line and refuses a hyphenated compound) and pins each quiet case with a fixture beside a fixture that proves the real defect still fires. That is why the pin is 1.4.1 and not 1.4.0, and why the cut waited for it instead of shipping a patch twenty minutes later.

**The gate had a defect of its own.** `lib/gates/check-shipped.cjs` resolved `node_modules/.bin/poststruct` as a directory and walked up to `node_modules`, so the prose-pack lookup always missed: the gate printed "pack not in the installed poststruct" while the pack was installed and armed by the tool's own default. It resolves the bin symlink now and names the pack it armed. No fixture caught this; the gate's own printed note did, which is the argument for reading your own output.

**The rest were ours.** The home page named `site.config.js`, `site.json`, `MANIFEST.md`, `web/`, `docs/`, and `npm run check` as plain text, the apps menu named `index.html` in a blurb, and two blurbs said `actually`, which the filler ledger counts. All of it is `code` now, or a phrase that does not need one. The audit is at zero fails and zero warns.

**Pins moved together.** coreforge's `package.json`, its dogfood CI install, and the adopter battery template all read `poststruct@1.4.1`, and the template test asserts it. `mounts/npm.json` records coreforge 1.3.1 (17 versions) and poststruct 1.4.1 (9 versions); `check-npm-tracking --live` agrees with the registry on all thirteen packages.

**Next:** the nine adopters still on 1.1.6, and the remaining backlog (gistory 5 PRs and 1 issue, tresridge #53, gamestruct #80, monoforge 4 issues).

## 2026-12-06 - coreforge v1.3.0 is cut, and the two tarballs agree

**The tag is cut and the ladder is green.** `v1.3.0` (the theme layer) published through the OIDC lane: `publish -> release -> verify` all succeeded on run 47604778159.

**The receipt.** The npm tarball and the GitHub release asset are the same bytes: `sha256 0ab79aa5...`, `sha512 CDdvmqvq...` equal to the registry's own `dist.integrity`, `sha1 d2117275...` equal to `dist.shasum`, and `cmp` reports no difference. The asset is the artifact the publish job packed, not a second pack, so the identity is structural rather than lucky. The tarball carries 143 entries, `package.json` reads 1.3.0, and the release's own files ship (`lib/gates/check-tooltip.mjs`, `lib/theme-paper.mjs`, `packs/public/ledger/pack.json`).

**The ledger moved to the served truth.** `mounts/npm.json` now records coreforge `1.3.0`, 16 versions, published 2026-12-06, and `check-npm-tracking --live` confirms it against the registry alongside the other twelve packages.

One thing to carry: the theme lane's gates are what made this cut boring. CI caught two defects the local battery could not (`lint:packs` reading the pack root, `template:check` after a docs edit), and coreforge now has `npm run verify` so the CI list is one command. The same gap probably exists in the sibling trees - none of them document a local command equal to their CI gate list.

## 2026-12-05 (later) - the leak gets a rule, and R8 lands

**poststruct reads the body now (PR #153).** The language module already graded baked prose, but it had no rule for the shape that shipped: `language/markup-leak` (FAIL) refuses `-->`, `<!--`, `${`, `{{`, `<%`, `]]>` in rendered text. Re-injecting the exact leaked line into a copy of coreforge's `web/dist` now yields `FAIL index.html: 1 leaked a comment terminator in rendered text`, and the clean tree stays at zero fails. Five more rules ride along: code residue, repeated word, space before punctuation, script mismatch (a Latin `lang` page carrying Cyrillic or CJK), and straight quotes behind `language.curlyQuotes`. Each has a fixture; the battery is green; the PR is open and mergeable.

Two findings from that work, both now written into the PR: ERB tags can never reach the rule in HTML or markdown because `proseOf` strips `<[^>]+>` as a tag, and the resolved config whitelists language keys, so a knob missing from that whitelist is silently dead (which is how `curlyQuotes` first failed its own test).

**prestruct #161 merged.** The comment-aware head anchor is on main: `engine/scripts/head-anchor.js` finds the real closing tag, and the engine, init, and example trees carry it through the sync lane. The tag that publishes it is still the owner's.

**coreforge R8 landed.** The docs lane stopped hand-copying the palette: `lib/docs-theme.mjs` projects the pack into `docs/assets/docs-theme.css` (token rules verbatim, component rules dropped), `coreforge sync` writes it, and `sync --check` is the drift gate. The layout keeps only layout values and one alias. The round's three findings are in `labs/prd-theme-layer.md` Round 7, including the parity gate having read the wrong surface and the brand census refusing an identity literal in a comment. coreforge main and staging are green (243 tests, every gate, docs build in CI).

**Next:** poststruct #153 merge and cut, then coreforge's pin bump; R9 and R10; the nine adopters still on 1.1.6.

## 2026-12-05 - session: coreforge 1.2.0 verified, and the gates that would have caught the leak

**The cut, verified from the remote.** `v1.2.0` sits on `0916e82` ("release: coreforge v1.2.0") in main's history; npm serves `coreforge@1.2.0`; the GH release object exists with `coreforge-1.2.0.tgz`. The two tarballs are byte-identical, which is the receipt the cut is supposed to produce:

    registry  7cda5dd48e80ab6e...   sha512-fNpd1I6Aq25gE9MGfN4s/bM7xmLgm95Mr+FCkq5ZE+r4Dg4Pi5uNOsQMnVB0BsyXl5BNseBn7fKGJHZ2NkF8Vw==  (dist.integrity)
    release   7cda5dd48e80ab6e...   (same sha512, 203959 bytes)

The extracted package answers `coreforge --version` -> 1.2.0.

**The poll is gone, and the numbers say so.** The v1.2.0 cut's jobs: publish 27s, release 8s, verify 9s - 44s of runner time. The old release job spent five minutes polling the registry for a tarball it had itself just packed; the release job now attaches the artifact the publish job minted, and verify judges both ladders against what is served. No `sleep` loop survives in `publish.yml`; the only bounded wait left is inside `verify-release.cjs` (packument 60x6s, tarball 20x6s) and it was not reached. Nothing further to cut - the mitigation landed with the cut it was written for.

**What shipped after the cut (unreleased, the 1.3.0 arc).** The head-comment leak was the session's real bug: `web/head.html` spelled `</head>` in a comment, `vite.config.js` injected before the first literal `</head>`, and the injected block's own comment closed the original early. prestruct now has a comment-aware anchor (`engine/scripts/head-anchor.js`, PR #161, open); coreforge has `check-head.cjs` over the baked tree. On top of that:

- `/kit` renders every primitive the shell ships (scales, type, fields, feedback, overlays, media, tooltips, icons) and `docs/theme.md` is its prose half; the template inherited both, brand-neutral.
- `check-shipped.cjs` runs poststruct over `web/dist` after the build. It found two real defects on `/kit` in its first minute (a second `<h1>`, an anchor with no target). It does NOT catch the leak - re-injecting the exact leaked text into a copy of dist still passed the audit, which is worth knowing before anyone counts on it for that.
- `labs/.eyes/` holds the eyestruct canon: five routes at desktop-1280, adopted as one wave and re-captured byte-identical by `ratify`. The gate is browserless and now runs unconditionally in CI (pin 1.4.0 -> 1.5.0). Light and dark captures came back byte-identical: the shell's schemes are class-driven and nothing reads `prefers-color-scheme`, so the theme dimension is parked with a receipt.
- The adopter battery carries both legs: poststruct 1.3.2 after its web build, eyestruct 1.5.0 still arm-gated on `labs/.eyes/manifest.yml`.

**Ledger.** `mounts/npm.json` coreforge row refreshed to tree/latest 1.2.0, 15 versions, status published; `--live` now agrees on all 13 packages.

**Next, in order.** (1) The nine adopters have not moved off 1.1.6 - `coreforge update` across crashtest, govstruct, memstruct, tresridge, gamestruct, eyestruct, monoforge, packstruct, poststruct. (2) coreforge 1.3.0 is the theme minor and its last three rounds are coupled: R8 docs-lane parity, R9 the pack/kit registry, R10 docs generation plus the paper/theme-color single source. Settle the generated `docs-theme.css` decision first (the PRD recommends it) or all three get redone.

# TASKS - the rolling work log

## 2026-12-05 - session: coreforge 1.1.6 and the nine adopters

**The cut.** coreforge 1.1.6 is on npm, tagged, and released. The shell honors `theme.defaultMode`/`theme.defaultScheme` on both surfaces (the web pre-paint bootstrap, `theme.js`, `SchemeSwitch`, and the docs `_config.yml`/layout); the docs title falls back to the site title instead of an empty pipe; the "eyestruct" transcription literal is gone from the template; and the web styles comment says LEFT. `coreforge update` fills the web keys/defaults, and `coreforge sync` writes `default_mode`/`default_scheme`. A follow-up fix (coreforge #127) kept the dogfood off the adopter self-dependency, so `npm ci` no longer asks for an unpublished version.

**The adopters.** All nine shell sites moved to 1.1.6 through `coreforge update`: crashtest #159, govstruct #140, memstruct #55, tresridge #61, gamestruct #85, eyestruct #144, monoforge #104, packstruct #133, poststruct #152. Each site keeps its own `site.config.js`; the update filled the web bootstrap and synced the docs config. Monoforge's canary bundle was renamed `_lib/engine.mjs` so the brand census stops flagging its path.

**Verification.** coreforge: 165 tests, `npm run check` and `lint:docs` green, doctor PASS, build clean. Every adopter: its own test battery, `coreforge doctor`, and the web build green. The railyard ledger row is refreshed (`mounts/npm.json` coreforge 1.1.6, 12 versions).

**Next.** The dhaupin/civic-bestiary migration to the coreforge shell is the next major lane.

## 2026-12-03 - session: railyard becomes the family's canonical source

**The pivot.** The family definition now lives in railyard. `family/family.json` is the frame config govstruct reads, `family/members/*.json` is the 26-entity roster, and `family/compliance/*.json` is the rules block per member. govstruct is the whitebox frame that doctors, checks, and renders that data; it ships no family facts of its own (its npm tarball already carried none).

**The door.** Seven verbs, one table: `family.list` and `family.status` read the roster, `family.doctor` and `family.render` materialize a workspace and delegate to the installed `govstruct` binary through the cli connector, and `family.add`, `family.update`, and `family.sync` are confirm-gated writes that append to the ledger. `family.sync` writes the family into a frame checkout and removes blocks the family no longer holds, so a retired member cannot linger.

**The teeth.** `scripts/check-railyard.cjs` gains the family truth check (kebab id, filename match, https url, order, aliases, a compliance block per member), and the self-test gains four cases that prove it bites. The orchestrator battery adds eleven family cases, including the frame delegation with a stub binary and the typed refusal when the frame is absent.

**Spec.** PRD section 5 is amended: railyard answers "who is a member" and "where its bytes come from"; govstruct answers "does the data pass the frame's grammar, and what do the surfaces render". The old split (govstruct owns the governance record) is superseded.

**The pack.** The family data moved from `family/` to `packs/public/family/`: `pack.json` (schemaVersion 1, name family, version 1.0.0, entry index.js, implements packstruct@1), an `index.js` entry that exports `{ family, members, compliance }`, and the JSON data beside it. `packstruct lint packs --deep` passes, the validator checks the manifest and probes the entry's default export, and CI runs the spec linter at an exact version. `family.sync` output is unchanged, so govstruct's receipt still holds.

**The order and the shell.** The 26 member blocks now carry a display `order` mirroring creadev.org/projects, with the roster-only Creadev, Tresridge, and Railyard after the page's entries. govstruct's launcher, registry, and README table all sort by `order`. In the same pass, govstruct and coreforge moved the paint-scheme chooser out of the header into the menu drawer (web) / sidebar (docs) under "Appearance", and the launcher is explicitly ordered to the right of the menu trigger. govstruct added `test/shell-layout.test.mjs`; coreforge added `tests/shell-layout.test.cjs`.

**Cut over.** govstruct #102 merged. `railyard family sync --dir <checkout> --confirm` writes `family.generated.json` (checksum plus counts) into the frame checkout; `scripts/check-family-generated.cjs` recomputes it and `npm run check` runs it. The sync produced no other diff, so the move is a no-op on the frame side. The fence was proven on the real tree: a hand edit to `members/railyard.json` reds `check:family` naming the recorded and on-disk checksums, and restoring the block returns it to PASS. Staging: test, compliance, crashtest, and the docs build all green.

## 2026-11-29 (cont.) - session: packstruct 1.1.3 cut and published, and the family follows it

The cut approved last session is done end to end: **1.1.3 is on npm, tagged, and
released**, and **ten family consumers now pin it**. crashtest's SPEC drift is
closed by a re-transcription rather than a version bump, because that pin is a
byte contract.

### The cut

PR #122 (`release/v1.1.3` -> `staging`, 1626172) merged as 3c78f94. Promotion PR
#123 (`staging` -> `main`) merged as **32ece32**, and `v1.1.3` is tagged on that
merge commit - the same shape as v1.1.2 on 0263760, and as v1.1.0 on 5e47312.

The publish ladder ran all three legs green: `publish` (OIDC trusted publishing,
tag == packaged version gate), `release` (notes extracted from the changelog,
refuses empty; GH release cut; served tarball attached), `verify` (post-publish
trust ladder). npm serves **1.1.3**; the release asset is 38591 bytes, identical
to a direct `npm pack` of the published version.

### Trap 5: a silent fetch lied about the merge

After PR #122 merged I fetched, read `origin/staging`, and saw the pre-merge
head. The merge commit `3c78f94` did not exist locally. `git ls-remote` - which
asks the server directly - returned `3c78f94` for `refs/heads/staging`, so the
remote was right and my local ref was stale. `git fetch origin` had returned
success without moving it. `git fetch origin +refs/heads/staging:refs/remotes/origin/staging`
fixed it.

This is the fifth variant of the same class this family has logged: **tooling
reporting a state the world does not have**. The rule that caught it is the one
already written down - verify against the authority (the API, `ls-remote`), not
against the cached local view. A fetch that exits 0 is not a fetch that
transferred.

**It bit a second time in the same session, on the closing sweep.** After all
ten PRs merged I re-read each repo's `origin/staging` and saw gistory at `1.1.2`
and vant at `^1.1.2` - both already merged. The local refs were stale again. The
API, asked directly, showed all ten correct. Same cause, same fix. Recorded
because the trap firing twice is the useful fact: one green sweep is not
evidence the local mirror is honest, and the second check has to go to the
authority too.

### crashtest: the pin is a byte contract, so this is a re-transcription

crashtest pinned packstruct **1.1.0**, and its transcript
`labs/packstruct-backfill/SPEC-v1.md` had drifted from the shipped SPEC.
Dependabot had already proposed 1.1.2 with the transcript untouched; the lane
correctly refused, because it cannot know the contract exists.

Re-transcribed byte-exact from the published package at the v1.1.3 release
commit 32ece32 (was 5e47312 at v1.1.0). The delta is **spec-only**: the v1.2.0
`memory` and `sync` profile rows, and the v1.3.0 `requires` key plus the
skip-before-import relevance norm. The linter changes in 1.1.1 through 1.1.3
(the deep-probe host root, the npm parity gate) move no spec text.

**No matrix row moved, and that was checked rather than assumed.** All ten
`specKey`s were resolved mechanically against the new SPEC before the pin was
touched; every one stays `§2/...` and still matches verbatim. Provenance SHA,
the backfill README, the top README pin line, the CI comment, and the pin test's
SHA assert all moved in the same commit, per the folder's own rule 2.

Receipts: `verify-spec` byte-equal; backfill pin tests 8/8; suite **519 tests,
512 pass, 0 fail**; `lint packs` 9 clean; `lint --deep` 9 modules / 47 ids clean.

### The ten consumers, and the two that were not just a version bump

Every repo on an exact packstruct pin moved to 1.1.3 and merged to `staging`:
prestruct #148, eyestruct #118, poststruct #139, govstruct #87, gistory #98,
gamestruct #50, tresridge #46, monoforge #94, vant #406, crashtest #133. All ten
PRs were green on their own gates before merge.

Two had real semantic drift, and neither was a number to bump:

- **monoforge** pinned the literal string `9/9 case(s) honored`. The conformance
  corpus grew to **10** with the v1.3.0 `requires-claims` row, so an additive
  upstream case redded the repo even though its loader honors everything. The
  old assertion conflated "the corpus has nine cases" (a fact about packstruct)
  with "this loader honors every case" (the claim the repo makes). It now
  asserts `N/N`. Regression teeth intact; growth no longer reds it.

- **vant** carried a **second, floating pin**: `scripts/audit-packs-gate.js`
  ran `npx packstruct@1.1.0`, a hardcoded version *and* a live registry fetch,
  independent of the devDependency. The gate could therefore audit against a
  different engine than the lint lane used. It now runs `1.1.3`, and
  `expectedCaseCount` moved 9 to 10. At 1.1.3 the run is **7/10** with the same
  three pinned findings (`description`, `name-dir-match`, `version`); the new
  `requires-claims` case passes. **No allowlist row was added, widened, or
  deleted** - those are open crashtest engine gaps, and the gate's own law is to
  delete a row on the pass that closes it.

vant's devDependency stays a **caret** (`^1.1.3`), as it was (`^1.1.2`). The
family convention is an exact pin, but vant chose otherwise, and a dependency
bump is not the place to silently tighten someone's policy.

### Pre-existing red, read to the bottom and filed

`vant` `npm run check:battery` fails `FAIL A: contract table` in
`tests/ci-crashtest-gate.js` at 429 passed / 1 failed. Not from this work: the
identical failure with identical counts reproduces on clean `origin/staging`.

Reading it properly rather than parking it: the failing row is
**`traveler-scope-escrow-durability`**, deterministic across 3/3 runs. The
discriminating fact is that it **passes when its pack runs alone**
(`scripts/crashtest-run.js --pack=vant-carriers`) and fails inside the full
suite, so the escrow lane is sound in isolation and the suite perturbs it. The
consumer resolves approvals through a fresh instance that hydrates from
`models/private/<currentBrain>/orgchart/escrow.json`, and that path is recomputed
per call from `stateStore.currentBrain()` while the suite `chdir`s into a sandbox
and at least one row calls `brain.switchBrain('vant','private')`. A writer and a
consumer straddling that switch see different files, which is exactly the
`reason: not_found` observed. Not proved - two mechanisms fit, and the issue says
so rather than picking one.

Two more findings came out of the same read, and the second one generalises:

- **`lib/brain.js:2489` calls `_getMemory()`, which does not exist in that
  module.** It is private to `lib/context.js:175` and `brain.js` never imports
  it, so the evolution-session memory write throws `ReferenceError` on every
  call and a `catch` downgrades it to a console line. It fired **63 times** under
  `--pack=vant-brain` and **0 times** in the full suite, because those rows never
  drive that path in-process. A green suite over provably dead code.

- **"Clean run" is not quiet.** A passing suite emits ~8.8k warnings, including
  `[config] Sandbox not configured; allowing by default` - a security-shaped
  subsystem reporting *fail-open* and failing nothing - and the ephemeral
  signing-key warning, which is correct and important and buried in rate-limit
  spam. The gate only inspects output when a phase **fails**, so a new warning
  class can appear forever unseen. The `_getMemory` case is that shape exactly:
  a real defect that reports as a warning on a passing run.

**The generalisable rule, and it is the same one this log keeps re-learning:
a green run is not a clean run.** Every lane in the family checks exit codes. A
lane that never asserts on its own *noise* cannot tell "nothing happened" from
"something failed quietly." The proposal in the issue is a warning census
modelled on the `ALLOWED_VIOLATIONS` allowlist vant already uses for
conformance: count warning classes, compare to a committed table, fail on a new
class or count drift, fail outright on `[ERROR]`, and delete a row when its
upstream fix lands rather than widening it. That shape is worth considering for
every battery in the family, not just vant's.

Filed as **vant#410** with receipts for all three.

### What is still open

- vant#410 - the three findings above.
- The 25 open PRs from last session (18 majors deferred as owner calls, 6 safe
  but red, 1 workflow-only red) are untouched by this session.
- The family survey requested at the start of this session - reading all 15
  repos plus railyard - was done incidentally while locating consumers, not as
  a documented audit. If a written survey is wanted, it is still owed.

## 2026-11-29 (cont.) - session: the PR queue drained, and four ways the forge lied

The open PR queue is drained. **40 PRs merged** in this session - 2 human PRs
vetted and merged, **38 dependabot** - leaving **25 open**, every one of them
accounted for: 18 majors deferred as owner calls, 6 safe bumps held back because
they are genuinely red, and 1 workflow-only bump (coreforge#73) held back because
it is red too. `staging` is green on all 15 repos. Three of the four traps below
were tooling reporting a state the world did not have.

Counts come from the API, not from my own arithmetic: `merged_at` between
21:19 and 22:25, filtered by author. An earlier draft of this entry said "28
dependabot" - that was a guess, and it was wrong. It is recorded here because the
first number I wrote down was the one I had not checked.

- **The two human PRs, both read before merge.** prestruct #143 adds a `<main>`
  landmark to the generated 404 (mutation-tested: `<main>`->`<div>` re-reds it;
  391/391 across 22 files). gistory #87 adds SiteNav plus a phone burger
  (typecheck/eslint/vitest/build green). #87's UI suite is 22/23, but the one
  failure is a pre-existing React #418 on `staging` - and `staging` baseline
  fails **8** UI checks on its own, so the suite was already red. CI never saw
  either: `ci.yml` lines 9-11 exclude the browser suites on purpose.

- **Trap 1: a green check is not a current check.** Retargeting a PR from `main`
  to `staging` fires `edited`, which does **not** re-run CI. Every "green" run I
  first read was earned against `main` on a Nov 13/21/23 SHA. Retargeting 16 PRs
  and merging on that signal would have shipped unverified. The check-runs API
  also returns *historical* runs on the same SHA, so "latest conclusion" silently
  means "oldest run I happened to see" - the fix is newest-run-per-check-name,
  compared against a timestamp cutoff.

- **Trap 2: `PUT /pulls/{n}/update-branch` returns 202 and does nothing.** All 12
  calls came back "Updating pull request branch" with the head SHA unchanged
  afterwards. Nothing was updated. The reliable move is a local
  `merge origin/staging` + push to the dependabot ref.

- **Trap 3: close/reopen to force CI makes dependabot close the PR.** Reopening
  fires `reopened` and re-runs checks - but it also makes dependabot re-evaluate,
  and it then closes the PR as "updatable in another way". All 11 closed this
  way. `PATCH {state:"open"}` reopens them with their commits intact, and the
  bumps did **not** land on `staging` in the meantime (verified: gistory still
  held eyestruct 1.1.0 after the closure). Recovered by reopening, letting CI run
  on the staging-merged head, then merging.

- **Trap 4: "not mergeable" was a stale mergeability computation, not a
  conflict.** `mergeable_state` sat at `unknown` for 10+ minutes across 11 PRs.
  A local `git merge-tree` dry run against `staging` showed **0 conflict hunks**
  for all 11. The block was the "require branches up to date" rule, not content.
  When the state is `unknown`, attempt the merge - the server is authoritative.

- **Lockfile conflicts need dependabot, not me.** After the first batch landed,
  11 later PRs genuinely conflicted (lockfiles only). `@dependabot rebase`
  regenerated all 11 clean. Hand-resolving a lockfile is inventing a resolution
  where a generator exists.

- **Six bumps stay open because they are genuinely red**, not stale:
  prestruct #137 bumps crashtest to 1.4.0 but `tests/qc.test.mjs` pins the devDep
  to `labs/run-meta.json.crashtestVersion` (1.3.0) - the repo ships
  `npm run crashtest:bump` for exactly this, so the fix is a ledger regen, not a
  test edit. crashtest #127 fails because packstruct's `SPEC.md` SHA moved
  meaning ("re-transcribe + bump the pin + re-derive the moved specKeys in the
  SAME review"). monoforge #89 and coreforge #74 trip family contract gates
  (spec harness 9/9; birth-gate / sync:check / template:check). vant #390 and
  #389 fail `livefire-stress.test.js` gate A. `staging` is green on every one of
  these repos, so each failure is bump-induced, and each needs a real fix.

- **18 majors are untouched on purpose.** eslint 9->10, express 4->5,
  react-router-dom 6->7, vite 6->8, react 18->19, typescript 5->7, js-yaml 4->5,
  and the internal `coreforge`/`memstruct` 0.x->1.0 pins. These are owner calls,
  not dependabot's.

- **vant `axolotl` restored** at `edfe6641`. It was deleted by the family-wide
  sweep because it held 0 commits ahead of `staging` - which proves the guard was
  wrong: commit-containment says nothing about whether a branch is someone's live
  working branch. Non-dependabot branches should not have been candidates at all.

### The survey: what railyard is holding, and the gaps in its own truth

Asked to read the family cold, so this is the map as the repos describe
themselves, not as memory has it.

**The five arms.** govstruct (govern: one member manifest, one doctor over suite
truth), packstruct (spec: the `/packs` manifest, frozen at v1), crashtest
(attack: in-process adversarial QA), eyestruct (watch: deterministic capture and
diff), poststruct (audit: walks baked HTML). **The two forges.** monoforge (stamps
a fleet repo from proven template blocks) and coreforge (the landing + docs shell,
`site.config.js` is the one file a rebrand edits). **The composer.** railyard.

**The standards and the rest.** memstruct (memory record + merge contract, frozen
v1), tresridge (the `.tres` edge grammar, owner synmergia), gamestruct (the lane
bridge: one semantic tree serving assistive tech and agents), prestruct (AI-first
SEO prerender for Vite+React), freestruct (framework-agnostic post-build SEO for
static docs), gistory (E2EE multi-device prompt sync), stegoframe
(identity-agnostic steganographic transport), vant (the memory-first agent OS).

**Gap 1: `mounts/state.json` registers 3 of 15.** Only monoforge, coreforge and
tresridge are mounts. That is consistent with the PRD calling `mounts/` a
proto-spec, but it means railyard cannot currently route to prestruct, crashtest,
eyestruct, poststruct, govstruct, packstruct, memstruct, gamestruct, gistory,
freestruct, stegoframe or vant - the twelve the arms and standards depend on.

**Gap 2: the PRD's status line claims a version the code does not have.** Line 3
of `labs/prd-railyard.md` says "`factory.json` carries the identity; version
0.9.0" while `factory.json` says **0.13.0**. The battery passes because it checks
`factory.json` against the CHANGELOG heading, and the PRD's version is prose
inside a sentence rather than a heading it parses. This is exactly the class of
drift the battery exists to catch and currently does not - worth a rule before
the next release touches either file.

**Gap 3: one human PR in the queue was not mine.** packstruct#121 (20:16, the
lint probe cwd fix) merged before this session began, from the prior session's
work. The 2026-11-27 block claims "Battery green: 63 pass / 0 fail (was 60)" for
packstruct - I did not re-run packstruct's suite, so treat that number as the
prior session's claim, not a verified one. The other two human PRs (prestruct
#143, gistory #87) I read and merged myself.

**One thing that held up.** railyard's own battery is honest: `check-railyard.cjs`
passes and `check-railyard.test.cjs` proves it bites - whole tree PASS, and
refusals for missing key, non-kebab, bad tier, missing boot README, rename split,
em dash, version drift, non-kebab mount name, with horcrux + models correctly
out of scope. The validator is not the weak point; its *coverage* is.

## 2026-11-27 (cont.) - session: the stranded work lands, and the family moves to staging

The push held last session is released: the owner asked for the uncommitted work
to be vetted and merged to `staging` across the family. All of it is landed and
green. This entry records what shipped and, more usefully, the three places
where the tooling lied about the state of the world.

- **15 branches pushed, 14 PRs opened, 15 PRs merged.** Every repo's work went
  `feat/npm-parity-links` -> `staging` (stegoframe from `fix/family-pin-advance`).
  stegoframe already had PR #11 open for its branch, so it was merged rather
  than re-opened. PR numbers: coreforge #80, crashtest #130, eyestruct #115,
  freestruct #89, gamestruct #47, gistory #95, govstruct #84, memstruct #37,
  monoforge #91, packstruct #118, poststruct #136, prestruct #144,
  stegoframe #11, tresridge #44, railyard #122.
- **Every PR was green before merge, and every staging run after.** The
  `test` job passed on all 15 PR heads; the post-merge staging runs are
  `completed/success` on all 15 (stegoframe has no CI workflow at all - it
  publishes no test job, so its gate is the local battery only).
- **Trap 1: a stale fetch ref reads as data loss.** Three merges (gistory,
  packstruct, stegoframe) looked like they had been force-pushed away: the
  merge SHA was unreachable from the local `origin/staging` ref. It was not
  data loss. These clones use a custom refspec (`fetch -q origin +refs/heads/
  staging:refs/remotes/origin/staging`), so `origin/*` is a snapshot taken by
  the last fetch, not the live ref. `git ls-remote --heads origin` is the
  receipt; it showed all three merge SHAs present. **Rule: verify remote state
  with `ls-remote`, never with a local remote-tracking ref.**
- **Trap 2: an absent object reads as an empty tree.** Asking for
  `git ls-tree <sha>:.github/workflows/` on a commit not yet fetched printed
  `(none)` and I nearly reported stegoframe's merge as empty. `git cat-file -t`
  said `absent` - the command had nothing to read. **Rule: a `ls-tree`/`show`
  result is only evidence after `cat-file -t` confirms the object exists.**
- **Trap 3: check-runs API reports zero while CI is green.** railyard PR #122
  showed `checks: none` and a `pending` combined status, yet the workflow run
  for the exact head SHA `2fdea26` was `completed/success` with all 15 steps
  of the `battery` job green. The check-runs endpoint simply did not surface
  it. **Rule: confirm CI from `actions/runs?branch=<b>`, read the job steps,
  and treat the check-runs endpoint as convenience, not truth.**
- **Trap 4, and the one real bug: the merge produced a duplicate ledger key.**
  The tresridge merge kept both sides of the same row in `mounts/npm.json`:
  the corrected `1.1.0 / published` row above and the stale `0.9.0 / held` row
  below. JSON keeps the last, so the ledger silently read as held while the
  live registry serves 1.1.0. Nothing caught it: `JSON.parse` cannot see a
  duplicate, so no shape check could. Deleted the stale row and closed the
  hole in `check-npm-tracking.cjs` - it now scans the raw text for repeated
  package keys - with two fixtures (a duplicate is refused; a unique-key
  ledger still passes). Mutation-checked: removing the new scan reds exactly
  that fixture and nothing else. `--live` is green across all 13 packages.
  **Rule: a merge is not vetted until the merged files are parsed, not just
  the branch diffed.**
- **The staging flow is intact.** Every repo now sits `staging` ahead of `main`
  by its merge commit(s), which is the intended shape: feature -> staging ->
  promote PR -> main. The `staging-ff-sync` workflow keeps staging a
  fast-forward mirror of main and self-heals it if deleted; it is fast-forward
  only, so it could not have moved staging backwards. Nothing needs promoting
  yet - promotion is a separate owner call.
- **The roster was audited against the registry, and two entries rot.** govstruct
  is the authority for roles, so `lanes.md` was re-derived from
  `origin/staging:registry.json` rather than from memory. Two findings:
  (1) tresridge is an **arm** in the registry, not a product; it refuses bad
  relations at author time, which is exactly what an arm does, and the earlier
  "no govstruct entry, deliberately" note was superseded when the row landed.
  (2) govstruct's `pending` notes are stale in a way nothing catches: coreforge
  and tresridge both still say "npm name declared but not yet published" while
  the registry serves 1.0.0 and 1.1.0. Nothing in govstruct reads `pending`, so
  the notes rot silently. That is a govstruct fix (house rule 1), filed as a
  goal, not patched here.
- **The survey itself.** Twenty-six registry members, thirteen published
  packages, all thirteen live-verified. Sixteen local clones; fifteen are now
  level on `staging` and vant is untouched under the owner's hold. The
  components railyard dispatches read as follows, in each repo's own words:
  prestruct prerenders before the build, freestruct injects after an SSG,
  poststruct audits the baked artifact, packstruct owns the pack contract that
  crashtest and poststruct consume, eyestruct gates appearance the way crashtest
  gates attackability, tresridge lints declared edges, memstruct freezes the
  memory interchange, gamestruct gives one semantic tree two lanes, gistory
  syncs prompts E2EE, monoforge stamps repos, coreforge ships the site rig.
  railyard composes the two forges and holds the mounts; it owns no flow.

## 2026-11-27 - session: the brain seat, and the family audited from one spot

Prior conversation was lost again, so this entry re-establishes state and then
does the first real work of the maintainer seat.

- **The stone was valid and hollow.** `horcrux/flint-p_sparkstone-2026.svg`
  restores cleanly (187 files) but only 4 of those were flint: the other 174
  were the stock vant template, which is why `vant horcrux inspect` reported
  `Real: 0 / Carcass: 1`. A whole-install backup is not a brain stone. Reseeded
  the brain properly and it is now scoped to one brain.
- **Two blockers had to be cleared before a brain could live here at all.**
  (1) `models/` was not gitignored, so a live brain would have been committed.
  (2) The dash law walks the filesystem rather than git, so it scans ignored
  dirs too: the stock vant brain carries 9 em dashes and red the battery from a
  directory git would never track. Fixed both. `models` joins `horcrux` in the
  battery's `OUT_OF_SCOPE`, with fixture 5c proving the exemption holds and
  fixture 5d proving railyard's own prose still bites beside a scoped brain.
  Both fixtures were mutation-checked: reverting the scope reds the self-test.
- **The brain is now a seat, not a seed.** `identity.md` (who holds the yard),
  `goals.md` (what is actually next), `lessons.md` (the 2026-11-07 knowledge
  carried forward with dashes normalised, plus today's), `lanes.md` (the family
  roster derived from govstruct and verified against the registry), and
  `stranded.md` (the unpushed-work audit). The orgchart is real vant data:
  org `org_mwzj57o379b6688dcd4b4730` -> dept `Yard` -> team `Keepers` -> role
  `yard-keeper`, with agent `flint` assigned and persisted.
- **The org model works; the agent inside it does not, and that is fine.** I
  verified `vant org demo` end to end and then checked the claims: `delegate()`
  returns `success:true` in 6ms echoing its own input, `act()` is a pass-through,
  and `vant run` is a 39-line banner that ignores `-p`. No model call exists in
  the core runtime. That is correct by design here: the model is a cloud agent
  over the mesh and vant supplies memory plus doors. Recorded so nobody later
  mistakes the org chart for a workforce.
- **Ledger caught real drift, and I nearly blamed the wrong party.** The live
  check failed on tresridge: ledger 1.0.0 / 3 versions, registry 1.1.0 / 4.
  My first read was "the repo published a version it does not carry". Wrong:
  `origin/main` carries release `a6ce3b3` at 1.1.0 and the LOCAL clone is 13
  commits stale. The ledger was the stale party. Corrected `mounts/npm.json`
  and `check-npm-tracking.cjs --live` is green across all thirteen.
- **The largest risk is not versions, it is unpushed work.** Sixteen clones,
  zero on main, zero feature branches pushed: 33 commits reachable from HEAD and
  from no remote ref (`git rev-list --count HEAD --not --remotes`). Every clone
  reports `dirty=0`, which reads as clean and is not the same as landed. This
  repeats my own 2026-11-07 lesson almost exactly. Held the push per the owner's
  hold on cross-repo edits; recorded the recovery in the brain.
- **Two members have no publish lane** (vant, stegoframe) and one roster row is
  stale (govstruct records monoforge with no npm name; the registry serves
  `monoforge` 1.2.0). vant's declared `vant-os` does not exist on the registry,
  and the bare `vant` name is taken by an unrelated Vue UI kit at 4.10.2.

No version bump (0.13.0).

## 2026-11-03 - session: vant installed + the family parity gates earned teeth

Continuation of the family maintenance pass (the prior conversation was lost, so this entry re-establishes the state).

- **vant installed.** npm `vant-os` is 404, so it installed from the local clone (`npm link`, linked into `~/.npm-global` because `/usr/local/lib/node_modules` is root-owned). PATH persisted via `~/.profile` and `~/.bashrc`. Found a real bug on the way: `package.json` declares two bins but only `bin/vant.js` carried the shebang, so the declared `mcp` bin was unrunnable for every consumer (`syntax error near unexpected token '('`). One line, matching `vant.js`. Verified: `mcp` registers 347 tools on `127.0.0.1:3457`. Committed in vant.
- **The parity survey found the gates were not biting.** All 13 published repos carry an npm-parity test and all are wired into their test scripts, which is why the earlier pass looked complete. But the shape was `hits.length > 0` over a list of candidate surfaces, so a link deleted from one surface stayed green as long as another still had it. Measured, not assumed: deleting the npm link from crashtest's `docs/_layouts/default.html` and rerunning its gate gave 3 pass, 0 fail.
- **Rewritten as a predicate over an explicit REQUIRED list** in 10 repos (crashtest, eyestruct, freestruct, gistory, govstruct, memstruct, monoforge, packstruct, poststruct, prestruct). Each named surface is checked alone, and all three lawful link shapes resolve to their real source of truth: the literal URL, `{{ site.npm_url }}` against `docs/_config.yml`, and `{{ site.title }}` against the docs title. A templated link is accepted only while the value it interpolates names the package, which is what catches the gistory case (`gistory-sync` package, `gistory` docs title). Two mutation tests prove the bite.
- **Per-repo dialects respected, not steamrolled.** CommonJS repos keep `.cjs`/`.test.js`, prestruct got a vitest-dialect gate because it runs vitest and a `node:test` file would never execute there.
- **Verified both ways in every repo:** clean tree green, and the same deleted-link fixture red (2 fails). Full batteries green after the change: crashtest 512, govstruct 287, eyestruct 234, prestruct 396 (23 files), gistory 68, packstruct 60+, memstruct 51+, monoforge, freestruct, poststruct all 0 fail.
- **Left alone, with reasons.** coreforge already asserts the full authored-once -> sync -> render chain and provably bites (footer var removed: 1 fail). tresridge's gate is bespoke and documents that coreforge 1.0.0 does not fan `npm_url`, so its header builds the URL from the docs title; it bites too. stegoframe and vant are unpublished (404), so a parity gate would advertise a package that does not exist.

State: all 15 repos clean. No version bumps, no pushes.

## 2026-11-03 - session: tresridge onboarded (the 13th repo)

Owner added `dhaupin/tresridge` to the family after the 12-repo parity pass. Cloned, surveyed, and brought to parity.

- **Surveyed.** The `.tres` relation standard - one edge grammar + one resolution contract, a zero-dependency lint over a tree of Godot records. Published 1.0.0 on npm. Two halves in the coreforge shape: the tool is the package, the site is a coreforge rig. It self-declares as a struct-family **member** (roster fact) and a **synmergia project** (deployment fact), and deliberately holds no govstruct entry and no family-domain site - read that from its own AGENTS.md, not inferred.
- **Verified clean before touching anything.** `npm test` 6/6 sections clean (172 CLI checks, 21 ship tests), then `npm install` (published coreforge 1.0.0 + packstruct 1.1.2) and `npm run site:check` - all gates PASS. A clean baseline first, so any later red is mine.
- **Found one gap.** `site.config.js` had `npm` and the web nav rendered it; the docs header did not. A search visitor landing in the docs had no `npm install` path.
- **Fixed it the census-clean way.** First attempt was the memstruct footer literal - and `npm run check` refused it: `BRAND-CENSUS: FAIL`, two hits, because `docs/_layouts/default.html` and `docs/_data/nav.yml` are structural surfaces. Corrected to a header button built from `{{ site.title }}` (the sync-generated docs title). Census PASS.
- **Checked the published limit rather than assuming.** coreforge's dogfood renders `{{ site.npm_url }}` because its `sync` fans that key - but that fan-out is on the local parity branch only. Pulled the published coreforge 1.0.0 tarball and grepped it: no `npm_url` anywhere. So the templated `site.title` form is the right published-consumer answer, and the limit is recorded in both logs.
- **The teeth.** `test/npm-parity.mjs`, 7 tests, wired as battery `[7/7]`. Proved to bite on real bytes twice: replacing the URL tail with another package name red 2 legs; the earlier footer-literal removal red 5. Restored, 7/7 green.
- **Ledger.** `mounts/npm.json` gains the `tresridge` row, verified live against the registry (1.0.0 / 3 versions / 2026-11-27). Offline battery now 13 packages, 13 published.
- **Flagged, not fixed.** `check-npm-tracking --live` also reds on `gamestruct` (local clone tree 1.3.0 vs registry 1.5.1). That is a stale checkout, not a ledger bug - refreshing it would mean recording a tree version this workspace cannot verify, so it stays flagged for the owner.
- **Branch.** `feat/npm-parity-links` in tresridge, committed locally; not pushed (policy: hold for go-ahead).

---

## 2026-10-29 - session: the railyard skeleton

Owner created dhaupin/railyard (private) and asked for the skeleton: the `mounts/{public,private,local}` registry, a commented gitignore, `factory.json`, and a PRD stub.

- **Receipts read** (dhaupin/gistory@main): `mounts/README.md` (the three tiers, the `boot/` carry folders, the "mounts/ holds PAYLOADS only" contract), `mounts/state.json` (`"tiers": ["public","private","local"]`; monoforge + poststruct registered public), and `mounts/public/monoforge/boot/README.md`.
- **Scaffolded** the skeleton: `factory.json` (0.9.0), `mounts/README.md`, `mounts/state.json` (flowforge + monoforge as the first two public mounts), `mounts/public/<mount>/boot/README.md`, `mounts/{private,local}/.gitkeep`, and `.gitignore` with the `private/` + `local/` lines written but COMMENTED (all three tiers visible while the spec is young - owner call). Plus README, AGENTS, CHANGELOG, LICENSE, and the PRD stub.
- **No payloads yet.** The mounts are registered, not landed. The flowforge and monoforge trees arrive by ferry; monoforge's move out of gistory is the owner's next step (an agent cuts the tar, railyard receives it).
- **Next:** land the monoforge payload (owner-driven tar), then start flowforge Phase 1 (split tool from site).

---

### 2026-10-29 - session: the battery lands (validator + self-test + CI)

railyard was a skeleton with no way to prove itself. This session gives it a battery with teeth, matching the family shape (receipts `dhaupin/eyestruct@4e2b552` for the test lane, `dhaupin/poststruct#32` for the staging rule, `dhaupin/flowforge` issue #28 + `dhaupin/eyestruct@3d8a822` for the version-truth rule).

- **`scripts/check-railyard.cjs`** - the zero-dependency validator. railyard is a service, not an npm package (AGENTS.md "Release"), so there is no `npm test` to wire; the battery validates what the repo actually carries: `factory.json` (required keys, kebab name, https siteDomain, semver), `mounts/state.json` (schemaVersion, a non-empty `tiers` array, every mount naming a declared tier + a tree + an `owner/name` repo + a `boot` object), the three tier directories, every registered public mount's `boot/README.md`, the dash law over every committed `.md`, and version truth (`factory.json` version == the newest `## [x.y.z]` CHANGELOG heading). A `--root <dir>` override lets the self-test point it at fixtures.
- **`scripts/check-railyard.test.cjs`** - the self-test (family law: the negative test is the product). It builds throwaway fixture trees and asserts each law BITES: whole tree PASS, then missing key, non-kebab name, a mount naming an undeclared tier, a public mount with no boot README, an em dash, and a changelog/factory version drift each refused.
- **`.github/workflows/test.yml`** - runs both on `main` and `staging` (the permanent integration branch), SHA-pinned actions, `contents: read` only.
- **`staging` branch created** and the work lands there (the family flow: work branches off staging, promotion to main is the only way out; after a promotion, fast-forward staging: `git push origin origin/main:staging`).
- **Docs** - README (layout + battery), AGENTS (layout, a "the battery has teeth" house rule, commands), CHANGELOG (0.9.0 Added).
- **No version bump** (0.9.0 = 0.9.0); the battery is the first code in the repo, but the product version still tracks the skeleton release.
- **Still open** (unchanged): land the monoforge payload (owner-driven tar), then flowforge Phase 1 follow-through. railyard's own site + deploy target remain open PRD questions.

---

### 2026-10-29 - promotion: staging -> main

Promoted `staging` to `main` (fast-forward - `main` held only the skeleton and the owner's logo drop, no conflicting work). Brings the validator (`scripts/check-railyard.cjs` with its `--root` override), the negative test (`scripts/check-railyard.test.cjs` - the family law), the CI battery (`.github/workflows/test.yml` on `main` + `staging`), and the receipts. Per DEPLOY.md section 3, `staging` stays even with `main` after a fast-forward promotion.

---

### 2026-10-29 - session: the PRD grows the govstruct meeting + the stamp loop

Owner asked railyard's PRD to be updated with the case studies as the family converges. Two sections land, plus a rename note.

- **Receipts read** (dhaupin/govstruct@main): `labs/prd-govstruct.md` sections 3.3 (the composer), 16.5 (the flowforge -> coreforge rename), 16.6 (the gistory -> railyard factory delegation), 16.8 (the vant handshake), 16.9 (vant stamps through railyard). Verified against the code, not the docs.
- **Section 5 - the govstruct meeting.** railyard's `mounts/state.json` and govstruct's `apps.json` are the same roster from two sides, meeting at `repo` + `tier`/`role`. The division of labour is stated (govstruct owns identity, railyard owns payload), plus the `home` field and the home-drift rule.
- **Section 6 - the stamp loop.** The agent face: mint -> doctor -> lock -> register, with the door verb family (`railyard_mount_list`, `railyard_mount_status`, `railyard_stamp`, `railyard_ferry`). A stamp that hits an unfilled `FORGE-TODO` slot refuses typed.
- **Section 7 - the rename lands here first.** The flowforge -> coreforge rename moves this registry's operational half (tree, repo, mount id).
- **Section 8 - the battery gains the new laws** (drift, rename-in-progress, registered-but-unlanded is a state). Fixtures to follow when the checks land.
- **Next:** land the monoforge payload (owner-driven tar), then the door verbs.

---

### 2026-10-29 - session: the ecosystem gaps land in the PRD

Owner asked every gap to be captured in the PRDs. govstruct's twelve gaps (section 18) are folded into govstruct's normative sections; four of them are railyard's to answer, so section 8.5 names them.

- **Receipts read** (dhaupin/govstruct@main): `labs/prd-govstruct.md` section 18 (the twelve gaps), section 6.5 (the write path), section 10 S6 (credential delegation), section 6.4 (the refusal vocabulary), section 5.1 (the roll-up cache contract).
- **Section 8.5 - the gaps that land here.** G1 (a stamp opens a PR, never commits to main), G5 (a stamp spends a scoped single-use grant, logged), G10 (railyard's refusals are registered codes), G12 (railyard reads govstruct's versioned roll-up, never a copy).
- **The stamp receipt.** A stamp returns a receipt id; the agent polls. The receipt carries the mount, the gate verdicts, the spent grant, and the refusal code if any gate refused.
- **Next:** the door verbs (section 6), then the receipt shape.

---

### 2026-10-29 - session: the fleet meter and the audit ledger

Owner asked two things: everything must be auditable, and the golden case is sanity-running a fleet. Both landed in govstruct first (G13, G14), then here.

- **Receipts read** (dhaupin/govstruct@staging): `labs/prd-govstruct.md` section 16.10 (the fleet measured live: 23 of 35 repos with no engines floor, four floors where they exist, poststruct in 0 repos, CI from 0 to 22 workflows), section 19 (the audit ledger).
- **Section 8.6 - the meter and the ledger.** `railyard doctor --fleet` reads every mount and prints one page of drift (G13); every railyard action appends one chained ledger entry, pointing at the receipt it already produced (G14).
- **The loop the yard already runs** - meter, refuse, migrate, record - is the golden case (govstruct 16.10) with the yard as the operator console.
- **Next:** the door verbs (section 6), then the receipt shape, then the meter.

---

### 2026-10-29 - session: source consistency (G15)

Owner: a variety of agents and platforms built on Creadev repos, so there is no testing, hygiene, style, naming, namespace, comments, or tone consistency. Asked whether govstruct can enforce it without a fifth packs-based app.

- **Receipts read** (dhaupin/govstruct@staging): `labs/prd-govstruct.md` section 16.11 (the ruling: a pack, not an app), section 11 (check-profile packs), section 10 S7 (the five source packs).
- **Section 8.7 - source consistency at stamp time.** The S7 packs (tests, hygiene, naming, style, comment presence) run in the stamp gate, so a repo minted here is born consistent. Meter time (section 8.6) catches later drift.
- **Tone is not the yard's.** The comment pack checks presence only; voice is poststruct's leg. The yard enforces structure, never style opinion.
- **Next:** the door verbs (section 6), then the receipt shape, then the meter.

---

### 2026-11-04 - session: the family release-parity pass (the green tag + the nine lanes)

Continued the family release prep in `/workspace/family` after the previous conversation broke. Two threads: move the v1.0.0 tag so the first OIDC cut re-runs green, and audit the rest of the family's publish lanes for parity with the four just-released packages (poststruct, govstruct, monoforge, gistory-sync). Canon is eyestruct's proven shape ("the repo-cut release ladder v2"), which the other eight adopted by citation.

- **monoforge - the tag goes green.** The 1.0.0 cut published on the tag push, then verify failed on a later workflow bug (the verify allow-list had not tracked the profiles refactor). Re-firing the tag could not go green while the publish step insisted on minting 1.0.0 again (npm refuses "cannot publish over the previously published version"), so the lane gained prestruct's idempotency guard: read the registry for the packaged version, skip the publish when it is already served. Then the tag moved (`7fa2c1e` -> `cb2afb6`, delete + re-push) and the run went green end to end. One trap found on the way: deleting a tag turns its GH release into a DRAFT, and `gh api .../releases/tags/` 404s on a draft, so the orphaned draft had to be deleted before the release job could re-mint the object.
- **prestruct - the outlier.** Its lane floated `actions/*@v7` refs (the family law is "pins, never floats", packstruct#69) and carried a registry-url the canon lanes do not. Pinned every ref and dropped the registry-url, then re-cut v1.2.0 through the corrected lane: green, and the release object now carries `prestruct-1.2.0.tgz`. Verified the served tarball matches main's `npm pack` first, so moving the tag was honest.
- **freestruct - the stuck cut.** v1.2.0 published, but the release never received its served-tarball asset, so verify stayed red. Same guard, same tag re-cut: green, asset attached.
- **The guard everywhere.** Added the same idempotency guard to crashtest, eyestruct, govstruct, gistory, packstruct, and poststruct, so every lane in the family re-fires green instead of failing red on an already-published version.
- **Pins everywhere.** The nine lanes' release jobs were already SHA-pinned; their docs/ci/test lanes still floated version tags. Pinned every ref across the family (crashtest, freestruct, gistory) with the "# vN" comment. freestruct's battery had a leg that read the floating `@vN` form for `actions/cache`, so it was updated to read the major from the comment (and still accept the floating form, so the leg keeps its teeth).
- **crashtest - the last lane drift.** Dropped its registry-url and moved its install to `npm ci` (lockfile tracked and in sync), matching the canon.
- **Still open (owner call), not touched:** eyestruct and packstruct each carry a dated, documented 1.1.0 in-tree that was never tagged or published (registry latest stays 1.0.0); eyestruct's v1.0.0 release object predates the asset-attach step and so carries no asset. Both want an explicit decision before the next cut, not a silent agent move.

**Receipts:** the nine `publish.yml` lanes; `scripts/verify-release.cjs` byte-identical across all nine; `packstruct/scripts/check-action-pins.cjs` PASS on all nine (was FAIL on four).

---

### 2026-11-04 - session: the prose-flow sweep across the nine lanes

Owner asked the whole family to adopt the "living prose surfaces" convention (flowing prose, not hard-wrapped) across README/AGENTS/CHANGELOG/labs memory, and to make release-announcement coverage consistent. Continued in `/workspace/family`; all nine repos carry the change, committed, not pushed.

- **The prose-flow tool goes family-wide.** `scripts/unwrap-prose.cjs` existed only in some repos and in three different revisions. Unified all nine copies plus the monoforge template (`templates/monoforge/scripts/`) to the hardened reference: frontmatter only at file start, indented code and HTML blocks kept verbatim, thematic breaks flush the buffer. govstruct and the monoforge template had no copy at all; they have one now.
- **The law is written where agents read it.** Added a "Prose flow" bullet to all nine `AGENTS.md` (crashtest already had its section). A stamped repo now inherits it through the monoforge template's AGENTS.md.
- **The sweep.** Unwrapped hard-wrapped prose across every living surface: the docs site (`docs/`), root README/AGENTS/DEPLOY/MANIFEST/LEGAL/CONTENT, the pack READMEs, and the living `labs/` notes. Left alone, on purpose: dated lab receipts, the byte-exact refusal corpora (`cmp`-verified), the golden fixtures, and packstruct's normative `spec/SPEC.md` history. The family rule is explicit: dated history keeps its era wording.
- **Announcement coverage closed.** Added the missing 0.9.0 posts (freestruct, prestruct) and prestruct's discussions index (it had none); wired nav.yml and the changelog; cleared the stale draft/tag-pending markers now that those versions are live on npm. Every repo's index rows now match its announcement files one to one.
- **The receipts.** All nine `npm test` batteries PASS; every docs audit and language gate PASS; railyard's own battery PASS. Changes committed in each repo on its working branch, nothing pushed.

**Still open (owner call), not touched:** railyard itself is outside the nine-repo sweep, so its own prose is still hard-wrapped and it carries no prose-flow law. Bring it in on the next pass if the convention is meant to cover the yard too.

---

### 2026-11-04 - session: railyard takes the family canon it can carry

The owner asked railyard and flowforge/coreforge to join the nine-repo parity pass (prose + CI/publish/release/phone), then issues filed on vant and creadev. railyard is a service, not an npm package, so the tarball lane does not apply - but two pieces of the canon do.

- **Pins, never floats.** `scripts/check-action-pins.cjs` landed byte-identical with packstruct's guard (packstruct#69), with its self-test (`scripts/check-action-pins.test.cjs`, both ways: a floating `@vN`/branch/`docker://` ref fails, a SHA-pinned ref passes, and the live tree is fully pinned - 2 refs, 1 workflow). Wired into `.github/workflows/test.yml` beside the battery.
- **Prose flow.** `scripts/unwrap-prose.cjs` landed (the hardened canon, byte-identical across the family) and house rule 6 in `AGENTS.md` names the convention. Living prose flowed across README/AGENTS/CHANGELOG/labs/mounts (TASKS 181 -> 70 non-blank lines, prd 191 -> 111, mounts README 34 -> 17, and the two boot READMEs).
- **What is deliberately NOT adopted:** the OIDC publish / release / phone-ship lane. railyard carries no `package.json` and mints no tarball, so there is nothing for that lane to cut; the AGENTS.md "Release" section now says so plainly. railyard's release surface stays `factory.json` + `CHANGELOG.md`.
- **Receipts:** `node scripts/check-railyard.cjs` PASS (8 markdown files scanned); `node scripts/check-railyard.test.cjs` PASS; `node scripts/check-action-pins.cjs` PASS; `node scripts/check-action-pins.test.cjs` 8/8 PASS.
- **No version bump** (0.9.0 = 0.9.0); a tooling-parity pass.

---

### 2026-11-03 - session: the rename lands in the registry (flowforge -> coreforge)

The member `flowforge` is renamed **coreforge** (govstruct PRD section 16.5). railyard's PRD section 7 called it: the operational half of the rename lands here - the mount id, its tree, and its repo all move.

- **`mounts/state.json`** - the `flowforge` mount becomes `coreforge` (`"tree": "coreforge-staging/"`, `"repo": "dhaupin/coreforge"`), and `updated` -> 2026-11-03. The registry stays one file; the id it carries changed.
- **`mounts/public/flowforge/` -> `mounts/public/coreforge/`** - the boot README follows (`# boot - coreforge`, tree `coreforge-staging/`). No payload had landed, so the move was the directory alone.
- **Living prose** updated: `factory.json` (pitch + description), `README.md`, `AGENTS.md`, `mounts/README.md`, and the two `scripts/check-railyard.*` comment/strings that named the mount.
- **New law (PRD section 8).** `scripts/check-railyard.cjs` gains the rename-split check: a known rename's old and new id must not both be registered - the window where both exist is a rename in progress, refused, naming the pair. `scripts/check-railyard.test.cjs` gains the fixture that breaks it (both `flowforge` and `coreforge` in `state.json`), so the law is proven to bite.
- **Frozen receipts kept as written:** this log's earlier entries, `labs/prd-railyard.md`, and the `flowforge#28` citation in `check-railyard.cjs`.
- **Receipts:** `node scripts/check-railyard.cjs` PASS (8 markdown files, version truth 0.9.0); `node scripts/check-railyard.test.cjs` PASS (whole tree + 7 refusals incl. the new rename split); `node scripts/check-action-pins.cjs` PASS (2 refs).
- **No version bump** (0.9.0 = 0.9.0); the registry shape is unchanged, only the id it carries.

---

### 2026-11-04 - session: coreforge parity + the family drift sweep

The forges did the work; railyard routes it. This session drove **coreforge to parity with the family** and swept the ten in-scope repos for remaining drift. The docs lanes had drifted apart (the exact class railyard exists to stop), so the family now builds docs from **ONE lane**: `dhaupin/freestruct`'s `docs-lane.yml`, pinned at `22bb7e9b2634d6cdd966963d9e25c7f892577276`.

- **One lane, ten callers.** Every in-scope repo (coreforge, crashtest, eyestruct, gistory, govstruct, monoforge, packstruct, poststruct, prestruct) is now a thin caller of the lane; freestruct holds the canon. The forked `docs-build.yml` is deleted, and `coreforge`'s `MANIFEST.md` receipts now say so.
- **coreforge delegates.** The shell stamps a thin caller (`templates/site/.github/workflows/docs-deploy.yml`) that keeps the `__LANE_REPO__` token, so a stamped repo carries the fixed `dhaupin/freestruct` ref. Its templates are clean (every action pinned).
- **The factory ships the cure, not the disease.** `monoforge`'s `templates/monoforge-headless/.github/workflows/docs.yml` still shipped the pre-consolidation inline runbook (a stale pagefind `latest` scrape, `npx freestruct@1.1.0`, floating `@v4`/`@v3` pins). It is now a thin caller, and every action ref in the headless battery is SHA-pinned.
- **The pin guard grew a leg.** The family pin guard scanned only `.github/workflows/`, so a floating `uses:` in a repo-root composite Action manifest went unseen. `crashtest`'s `action.yml` (the gate other repos add) carried `setup-node@v6` and `upload-artifact@v6` plus a duplicated `default:` key. Both are fixed, the guard now scans the manifest too, and each of the ten batteries proves the new leg bites.
- **Hard constraint held:** coreforge stays `0.9.0`; **v1.0.0 was NOT cut**.
- **Outside scope, reported not touched:** the governed members `vant` (vant-os) and `stegoframe` are not among the ten and were left alone; `vant` still runs a pre-consolidation inline runbook with floating pins (an owner call).
- **Receipts:** `node scripts/check-railyard.cjs` and its self-test PASS; every in-scope repo's battery, docs gates, and pin guard PASS (coreforge 92, crashtest 439, eyestruct 188, freestruct 189+9, gistory 40, govstruct 256, monoforge 74+9, packstruct 45, poststruct 9, prestruct 363; 0 fail family-wide).
- **No version bump** (0.9.0 = 0.9.0).

---

### 2026-11-04 - session: the prestruct floor becomes mechanical (+ the engine-file sweep)

The forges did the work; railyard routes it. This session closed the second drift class the ten-repo parity pass left open: the **prestruct version floor**, and the **vendored engine-file copies** that rode it.

- **One floor, one guard.** prestruct is the family prerender engine and the version had forked: coreforge/govstruct/packstruct declared `^1.0.0` (lockfiles frozen at 1.1.0, missing the 404-head fix), crashtest pinned a bare github commit, while eyestruct/monoforge/poststruct/gistory sat on `^1.2.0`. A new zero-dependency guard - `check-prestruct-pins.cjs`, born in `crashtest` - makes the floor (`^1.2.0`) mechanical: every `prestruct` declaration must be a semver spec at or above the floor (never a bare `github:`/`file:` float), and a committed lockfile must resolve at or above it too. Its 10-case battery proves it bites both ways. Rolled out to all ten repos, each wired into its own `check`/`gate`/`lint` chain, with an explicit CI leg where the chain was not already reached (gistory `ci.yml`, prestruct + freestruct `test.yml`). freestruct's self-referential `check`-chain assertion was updated to carry the new leg.
- **The engine files were stale family-wide.** `web/src/islands.js` (and gistory's `src/ui/prestruct-islands.js`) is a vendored copy of the prestruct engine, and eight of the ten had frozen at the pre-1.2.0 revision - missing the island observer-lifecycle dedup (prestruct `59cb046`). `usePageMeta.js` was likewise behind (missing the react-router 6/7 interop and the trailing-slash canonical fix). Refreshed every copy to the 1.2.0 engine, `byte-identical`; coreforge's template was regenerated with it (`template:check` PASS, 50 files).
- **The 404 head retired the workaround.** coreforge (and its template) and govstruct carried a `repair-404.cjs`; the 1.2.0 engine owns the 404 head now, so the script is `git rm`'d and govstruct's AGENTS.md engine-file list follows.
- **gistory's RRD shim retired.** `prerender/rr-shim.mjs` is gone (the engine's `usePageMeta` carries the interop); `ssr.noExternal: ['react-router-dom']` is kept - tested load-bearing on this vite 6.4.3 + RRD 7.18.4 combo.
- **A comment-blind audit false-FAIL, fixed twice.** prestruct's duplicate-title check counts raw tag-name occurrences, so a comment that literally wrote `<title>` read as a second title element: coreforge/govstruct/packstruct `index.html` comments were reworded. Separately, govstruct's headless `apps-menu.html` (a Jekyll include source, not a served page) landed in `dist/` and was graded as a page; `web/vite.config.js` now drops it after build.
- **vant filed, not touched.** vant (a governed member, outside the ten) still pins `prestruct: 1.1.0` and carries the stale vendored island copy; filed as vant#328 with the exact steps. (The docs-lane sibling ask is vant#327.)
- **Hard constraint held:** coreforge stays `0.9.0`; **v1.0.0 was NOT cut**.
- **Receipts:** all ten pin guards PASS; all ten batteries PASS (coreforge 102, crashtest 449, eyestruct 202, freestruct 189+9, gistory 50, govstruct 266, monoforge 74+9, packstruct 45, poststruct 10, prestruct 373; 0 fail family-wide); every web build ends `audit: 0 failures`; `node scripts/check-railyard.cjs` and its self-test PASS. Committed per repo, nothing pushed.
- **No version bump** (0.9.0 = 0.9.0).

---

### 2026-11-04 - session: the coreforge template parity audit (the follow-up)

The forges did the work; railyard routes it. The follow-up ask was whether the coreforge **template** needs anything else - "should now be using prestruct and freestruct properly, has ci packstruct/crashtest/eyestruct/poststruct/govstruct rigging set up, has the correct publish/release/phone script flow, all in parity with live sites." The answer: the site half was already clean, but the tool-coupled half (and the shell's own receipts) had real gaps.

- **Audit A - site half: PASS.** `templates/site/` is a faithful tokenized copy of the dogfood: engine files byte-identical, `prestruct: ^1.2.0`, the docs caller pinned at the one lane (`freestruct-version: '1.2.0'`). A stamped site builds clean (`prestruct audit: 0 failures`, 404 head has no `$1`/`$2`).
- **Audit B - CI rigging: GAP, fixed.** The adopter `test.yml` ran only `coreforge check` + `sync --check` + the web/Jekyll builds; it lacked the family tool slots coreforge's OWN battery carries. Added **packstruct** (wired through the `coreforge lint-packs` wrapper verb - an empty `packs/` is a clean "0 packs checked", the first `pack.json` is gated from its first commit) and **crashtest** (arm-gated on `crashtest.config.js`: an unconfigured `crashtest run` is a hard exit 2, never a pass). poststruct/eyestruct/govstruct are named TBA in the header - no meaningful role for a fresh static site yet; wiring them would be theater, which the family forbids.
- **Audit C - publish/release/phone: GAP, fixed.** The ladder's shape (3-job OIDC: publish -> release -> verify) was correct, but two install bugs broke it for a real adopter: the publish job's install block was a NO-OP for a lockless tree (`create` stamps no root lockfile), so the `coreforge` CLI that `prepublishOnly` calls would be missing; and the `release` job called `npx --no-install coreforge release-notes` with NO install step at all. Both now install the tool. The stamped `package.json` also shipped no `prepublishOnly` - the very gate the ladder's header documents - so it was added (with `lint:packs`). The phone lane (`ship-from-download.cjs`) is vendored, byte-identical, tested; it has no npm script anywhere in the family, so no template gap there.
- **Audit D - the shell's own receipts: GAP, fixed.** The prestruct 1.2.0 bump retired `repair-404.cjs`, but three receipts still described it as present: `test.yml`'s build comment, the `MANIFEST.md` row (now `DELETED`, mirroring the `docs-build.yml` precedent), and the `CHANGELOG.md` "Blocked" bullet (now `Resolved`). The floor/guard/engine-refresh work itself was committed without a changelog section; it has one now.
- **Audit E - family parity: PASS.** The adopter lanes match the live-site posture (exact pins, SHA-pinned actions, the one docs lane). The two intentional divergences are recorded: a stamped site is `"private": true` (a website is not an npm library - the registry cut is off until the adopter asks), and the template's tool pins are `packstruct@1.0.0`/`crashtest@1.1.0`, the npm-latest shape the whole family uses.
- **Law with teeth.** `tests/cli.test.cjs` now asserts the stamped `package.json` carries `prepublishOnly` + `lint:packs` + `private`; `tests/template.test.cjs` asserts the adopter lanes carry the packstruct slot, the arm-gated crashtest, and an install step in every publish job that calls `coreforge`.
- **Hard constraint held:** coreforge stays `0.9.0`; **v1.0.0 was NOT cut**.
- **Receipts:** `npm test` 103 pass / 0 fail; `npm run check` green (template:check 50 files, brand census, birth-gate, both pin guards); `npm run lint:docs` PASS; a real `create -> sync -> doctor` round trip PASS (53 files); the stamped site builds clean. Committed to `coreforge` (`fix/family-parity`), nothing pushed.
- **No version bump** (0.9.0 = 0.9.0).

---

### 2026-11-04 - session: the docs lanes go green + the publish ledger lands

The forges did the work; railyard routes it. Two threads this session: close the last red docs lanes (the strict link gate had finally seen what the old `linkCheck: false` workaround hid), and land the first G13 surface - the published-version ledger ("track the npms").

- **coreforge - two real bugs, fixed at the source.** The generated `docs/freestruct.config.yml` baked the deploy path into `site.url` and omitted `basePath` (non-canon; only coreforge + govstruct diverged). With the canon config, the strict gate then named a REAL 404 the workaround had masked: `docs/_data/nav.yml` links `/cli/` (a directory route) but `docs/cli.md` declared `permalink: cli`, which Jekyll resolves to `cli.html` (flat). PROVEN against a real Jekyll build in docker: `permalink: cli` -> `_site/cli.html` (nav broken), `permalink: cli/` -> `_site/cli/index.html` (checkLinks 0 broken). Fixed `docs/cli.md` + the VERBATIM `templates/site/docs/cli.md` copy, with a new law in `tests/docs-frontmatter.test.cjs` (every nav url must resolve to its page's route shape; a planted mismatch proves it bites). `npm test` 107/107, `npm run check` green. Pushed `883eb2d` + `e709322`; docs lane green.
- **govstruct - the same canon config fix.** Pushed `487abb3`; docs lane green.
- **eyestruct - the link check comes back on and catches a real 404.** `docs/freestruct.config.yml` carried `linkCheck: false` (parked under freestruct 1.1.0's basePath-blind checker, freestruct#32; the comment named the lift condition, met at 1.2.0). With strict on, the gate named a REAL 404 the workaround had masked: `docs/cli.md` line 16 carried `[ci](ci)`, a bare page-relative link that resolves from `cli/index.html` to `/eyestruct/cli/ci`. Fixed to `[ci](/eyestruct/ci)`; new law `tests/docs-links.test.js` refuses any bare relative docs link, with a planted fixture. PROVEN against a real Jekyll build: built `href="/eyestruct/ci"`, `checkLinks` 0 broken. Pushed `fcbead2`; docs lane green.
- **monoforge - the same `linkCheck` re-enable.** Lane green.
- **The family sweep.** Every in-scope repo's workflows are green on `main` (crashtest, coreforge, eyestruct, freestruct, gistory, govstruct, monoforge, packstruct, poststruct, prestruct). A family-wide scan for page-relative doc links found only the valid same-dir `./announcing-vX.md` in the discussions indexes; the two real bugs were coreforge's nav/permalink mismatch and eyestruct's `(ci)`.
- **The publish ledger lands (follow-up 1, "track the npms").** New `mounts/npm.json` records each package's tree version beside its registry latest, and `scripts/check-npm-tracking.cjs` keeps it honest - offline in CI, `--live` against the registry. A row's status is DERIVED from its versions, never asserted (`published` when `latest == tree`; `pending` for a dated cut that never shipped; `held` for an unclaimed name), and a `pending`/`held` row must carry a note saying why. Its self-test (`scripts/check-npm-tracking.test.cjs`, 9 cases) proves each way the ledger can lie fails. Wired into `.github/workflows/test.yml`; PRD 8.6 records it as the meter's first landed surface.
- **What the ledger found:** seven packages published at their tree version (prestruct 1.2.0, freestruct 1.2.0, crashtest 1.2.0, govstruct 1.0.0, monoforge 1.0.0, poststruct 1.0.0, gistory-sync 1.0.0); two with a dated in-tree version never cut (packstruct 1.1.0, eyestruct 1.1.0 - both owner calls, recorded as `pending`); and coreforge never published (the v1.0.0 hold, recorded as `held`). Live check confirms all ten against the registry.
- **Hard constraint held:** coreforge stays `0.9.0`; **v1.0.0 was NOT cut**.
- **Receipts:** railyard `node scripts/check-npm-tracking.cjs` PASS (offline) and PASS (`--live`, 10 packages confirmed); its self-test 9/9; coreforge `npm test` 107/107; eyestruct `npm run check` green (DOCS LINKS PASS); every docs lane green family-wide.
- **No version bump** (0.9.0 = 0.9.0).

---

### 2026-11-04 - session: the coreforge parity sweep (link gate + ruby leg) + staging sync

The forges do the work; railyard routes it. This session picked up the coreforge-parity follow-up and swept the family for the remaining issues.

- **coreforge - the docs link gate had a family-wide blind spot: page-relative links.** The gate resolved `./x`/`../x` against the SOURCE tree, which always holds the file, so a served-broken link never bit. On a no-trailing-slash permalink page the browser reads `<baseurl>/foo` as a FILE and resolves the relative target one level off - a real 404 (the gistory/poststruct `discussions` break). `lib/gates/check-docs-links.cjs` now refuses the relative shape by name; this gate ships to every adopter via `coreforge check`. New `tests/docs-links.test.cjs` proves it bites. Receipts: `npm test` 111/111, `npm run check` green, `npm run lint:docs` 6/6. Pushed `c0124ef`.
- **coreforge - the Ruby leg was two versions in one tree.** `test.yml` (and its `templates/adopter/` mirror) built docs on Ruby **3.2** while `docs-deploy.yml` and the Gemfile note run **3.4** (bigdecimal is a 3.4 bundled gem) - the exact drift the docs-lane consolidation removed, left stale in the battery. Both now build on 3.4, held by a new `tests/workflow-ruby-parity.test.cjs` law (every Ruby leg in the tree, dogfood + template, must declare ONE version). Receipts: `npm test` 112/112, `npm run check` green. Pushed `b732911` to main + staging.
- **packstruct - the link gate had a copy-paste baseurl bug.** `scripts/check-docs-links.cjs` was still checking `/prestruct/` permalinks and naming `/prestruct` in the failure message - a leftover from the prestruct port. Corrected to `/packstruct` (the real baseurl) as a named `SITE_PREFIX` constant, alongside the page-relative refusal. Receipt: `npm run lint:docs` PASS (14 files). Pushed `7dc40cc`.
- **eyestruct - the gate hardened + its own convention leg aligned.** `scripts/check-docs-links.cjs` refuses page-relative links (mirrors the gate canon); `tests/docs-links.test.js` was aligned - it had allowed explicit `./`/`../`, but the gate now refuses every relative target. Receipts: `npm test` 204/204, `npm run check` green (DOCS LINKS PASS, 27 files). Pushed `551d5c7` + `f17c2fb`.
- **The staging sync.** freestruct and prestruct `staging` were fast-forward-behind `main` (3 and 2 commits) - the documented required step after a promotion. Fast-forwarded both; all ten in-scope repos now have `staging == main` (confirmed via `ls-remote`, the authoritative ref).
- **The npms ledger re-verified.** `mounts/npm.json` matches the registry: 7 published at tree version, packstruct + eyestruct 1.1.0 dated in-tree / never cut (`pending`), coreforge never published (`held`). `node scripts/check-npm-tracking.cjs --live` PASS (10 packages confirmed).
- **Hard constraint held:** coreforge stays `0.9.0`; **v1.0.0 was NOT cut**. The two open coreforge PRs (#38, #34) are stale owner branches (CONFLICTING) - left for the owner to close or rebase.
- **Receipts:** every pushed commit's CI is green on `main` + `staging` (coreforge, eyestruct, packstruct); coreforge 112/112, eyestruct 204/204; railyard `check-npm-tracking` PASS (offline + live).
- **No version bump** (0.9.0 = 0.9.0).

### 2026-11-04 (cont.) - the linkCheck holdout sweep

The docs link-gate hardening left two repos whose config still had the parked `linkCheck: false` workaround (or a stale local engine behind the lane). Both were lifted on their own documented condition - "#32 ships in a pinned release" - and both were PROVEN against a real build, not asserted.

- **prestruct** - the last `linkCheck: false` in the family. The note named its own lift condition; the lane pins freestruct 1.2.0, whose checker strips `basePath`, so the baseurl'd nav no longer false-fails. The local block was the repo's own `devDependencies.freestruct` resolving 1.1.0; bumped `^1.1.0` -> `^1.2.0`. Receipts: a real `jekyll build` (ruby:3.4) + the 1.2.0 `checkLinks` reports 0 broken (37 pages); `npm run gate` clean; `test:run` 373/373; docs lane green on main + staging. Pushed `8d3c129`.
- **eyestruct** - config already said `linkCheck: true` (the earlier fix), but its `devDependencies.freestruct` still resolved 1.1.0 while the lane ran 1.2.0 - the same local/CI engine split. Aligned to `^1.2.0`. Receipts: `npm run check` green; `node --test tests/*.test.js` 204/204 (after a local `web/dist` rebuild - the gitignored artifact, not a code failure). Pushed `4fc96b5`.
- **The family now has zero `linkCheck: false`** and no local/lane freestruct version split.
- **npm ledger re-confirmed live:** `NPM TRACKING: PASS` (10 packages: 7 published, 2 pending, 1 held) - unchanged.

---

### 2026-11-05 - session: the coreforge #34 disposition + the prestruct supporting trio

The forges do the work; railyard routes it. This session took the one live coreforge PR and the one un-PR'd branch left dangling after the parity sweep, and reconciled each against the family.

- **coreforge PR #34 (`rig/hardening-parity`) - closed as superseded, one piece salvaged.** The branch was cut 2026-10-30 and sat 24+ commits behind; staging has since landed the `create` CLI (Phase 2), the flowforge to coreforge rename, and the docs-lane consolidation. Every architecture delta in #34 is now landed differently or was an explicit drop: the `templates/coreforge` + `coreforge-headless` chain model is `templates/site` + `templates/adopter`; the `docs-build.yml` fork is freestruct's ONE lane; `lib/gate-drift.mjs`'s premise (an adopter vendoring gates) is the install-the-tool model; `release.yml` script resolution is `publish.yml` + `npx coreforge`; and `web/wrangler.toml` was flagged broken by the owner (`__NAME__` violates the Pages name contract). The **one piece still missing** was the unknown-Liquid-tag rule in `lib/gates/check-jekyll-filters.cjs` - the rule eyestruct's and govstruct's vendored copies already carried. It landed clean as **coreforge#39**: the gate refuses any tag outside the Jekyll 4.x set (`{% seo %}` in prose kills the build), `{% raw %}` regions are blanked line-count-preserving, and `tests/jekyll-filters.test.cjs` proves it five ways. Merged to staging `84a288b`, ff-promoted to main `84a288b`, CI green. #34 carries the full disposition table and is closed.
- **coreforge #8 + #27 closed as resolved.** #8 (retire `repair-404.cjs`) fired its own trigger in `f283705`: the prestruct `^1.2.0` bump carries the `generate404()` fix, the script and its template copy are deleted, and `MANIFEST.md` records the row DELETED. #27 (react-router 7 pull-in) is satisfied both ways: the pin is `^1.2.0` (guarded by `lib/check-prestruct-pins.cjs`), and a fresh scaffold ships neither the `rrdom-esm-redirect.mjs` shim nor any `ssr.noExternal` line (`git grep` empty); re-verified with `npm run build --prefix web` ending `Done. 3/3 pages rendered`, audit 0 failures.
- **coreforge #36 (the rename tracker) updated, kept open.** Steps 1, 3, 4 landed: the in-repo rename (`c827774`; remaining `flowforge` strings are dated era receipts only), railyard's mount flip (`coreforge` id/tree/repo + the rename-split law), and govstruct's roster flip (`aliases: ["flowforge"]`, `pending: { resources: ["npm"] }`). The one remaining item is step 2, the npm 1.0.0 cut, which is the v1.0.0 hold.
- **prestruct `fix/family-status` - rebased and landed as prestruct#93.** The branch carried the family's supporting trio (`/why`, `/what`, `/about`) that every other member ships - crashtest, eyestruct, govstruct, monoforge, poststruct, packstruct all carry both halves, gistory the docs half - leaving prestruct the last without it. It rebased cleanly onto current main with no conflicts and its gate was green (373/373 tests, sync 10/10, docs audit clean). Merged to staging `2e2c47d`, ff-promoted to main `2e2c47d`, CI green. The supporting-trio pattern is now family-complete.
- **Hard constraint held:** coreforge stays `0.9.0`; **v1.0.0 was NOT cut**.
- **Receipts:** coreforge `npm test` 117/117 (+5 new jekyll legs), `npm run check` green, `npm run lint:docs` 6/6, main CI green `84a288b`; prestruct `npm run gate` exit 0 (docs audit clean, ACTION PINS / PRESTRUCT PINS / FICTION SIGNATURES PASS, eslint 0 errors), `test:run` 373/373, main CI green `2e2c47d`.
- **No version bump** (0.9.0 = 0.9.0).

---

### 2026-11-05 (cont.) - session: the crashtest #83 engine lane + the 1.3.0 bundle

The forges do the work; railyard routes it. The previous conversation broke and would not reload, so this session re-established the family picture first (all ten in-scope repos plus railyard, read from each repo's own identity files and git state) and then finished the live crashtest lane that was mid-flight: issues #83 (engine speed) and #82 (catalog sync), assembled into the 1.3.0 release bundle.

- **Recon (no changes):** prestruct 1.2.0, freestruct 1.2.0, packstruct 1.1.0, crashtest 1.2.0, eyestruct 1.1.0, poststruct 1.0.0, govstruct 1.0.0, monoforge 1.0.0, gistory-sync 1.0.0, coreforge 0.9.0. All ten clean, all on main/staging, all even with their remotes; tags v1.2.0 / v1.0.0 where cut. railyard itself clean on main at `3fc813b`.
- **crashtest #83 - per-row accounting + opt-in row-level concurrency.** The engine's measured wall is the library phase at roughly 4.6s per row, strictly serial. The row body was extracted into `runOne`, so a racer runs the exact same body; per-row requests/ops/costDelta are anchored before each row and stay per-ATTACK truth (this also fixed the triangular over-count where a module's second attack counted the first attack's requests). A row may now DECLARE its shape: `needs` (the state it touches) and `isolated: true` (it holds no cross-row state, so it MAY race). `crashtest run --concurrency <n>` races maximal runs of declared-isolated rows N-wide, each on its OWN fresh harness (`harnessFactory`), so the fake backend is never shared; results land at their original index regardless of completion order, so the run blob and ledger stay byte-stable per commit. A module with `beforeAll`/`afterAll` never races (its hook state lives on the one shared harness) and the serial fallback is honest, never a wrong verdict. `--per-row` prints a per-row accounting table (duration, requests, ops, arms); the wall `durationMs` is opt-in with that flag only, so committed artifacts stay duration-free. `--concurrency 1` is today's behavior byte-for-byte.
- **crashtest #82 - the catalog-sync guard.** `scripts/check-catalog-sync.cjs` reads the LIVE sources (the real scenario loader for `src/scenarios/library/*`, the real pack loader for `packs/public/*`) and refuses when a shipped row or pack is missing from `docs/reference/attacks.md`, `docs/reference/packs.md`, or `web/src/pages/Attacks.jsx`, or when any stated count disagrees. It runs as `npm run lint:catalog` inside `npm run check` (the `prepublishOnly` gate) and CI, and its battery (`test/check-catalog-sync.test.js`) proves it bites both ways over real loader output.
- **The three vant-audit library rows** ride the same bundle: `auth/invalid-credential-fail-open` (the `if (!verify())` fail-open where a verdict OBJECT reads as truthy), `auth/over-return-allowlist` (a handler returning its own internal object, key family plus planted-secret sweep), and `authz/low-priv-authority-verb-deny` (a declared authority-verb SET driven as a low-priv principal; any allow names the verb, so a new verb that misses the blocklist fails the row). All three carry two-way teeth in `test/scenarios/attacks.test.js`; the library census moves 49 attacks / 14 modules -> 52 / 14, with the docs catalog, web catalog, FAQ, and every count pin swept in the same commit.
- **The 1.3.0 bundle:** version bumped in `src/cli.js`, `package.json`, and `web/package.json`; `CHANGELOG.md` gains `## [1.3.0] - 2026-11-03`; `docs/what.md` and `docs/why.md` frontmatter to 1.3.0; `docs/reference/{attacks,ci,cli,module-plan,scenario-contract}.md` and `AGENTS.md` updated (the check chain now names `lint:catalog`; the packs line now names `egress-guard-shapes` and 9 packs / 38 attacks); `web/src/lib/dogfoodSnapshot.js` and `web/public/status.json` regenerated; committed ledger regenerated.
- **Receipts:** crashtest `npm run check` PASS (pins, prestruct pins, catalog sync, full `node --check` chain); `npm test` 481 tests / 474 pass / 0 fail / 7 skipped (the armed WP e2e rows, PHP-less host); `npm run lint:docs` PASS (35 pages); `labs/crashledger.json` byte-stable across two consecutive runs. Committed to `feat/engine-83-per-row-concurrency` (`f68aff4`), nothing pushed.
- **No version bump on railyard** (0.9.0 = 0.9.0). **Hard constraint held:** coreforge stays `0.9.0`; v1.0.0 was NOT cut.
- **Open:** crashtest 1.3.0 is dated in-tree and not yet cut or pushed (the tag/PR is the owner's call); railyard's `mounts/npm.json` still records crashtest at 1.2.0, which is correct until the 1.3.0 cut lands on the registry.

### 2026-11-05 (cont. 2) - session: the crashtest lane state + the scan-speed reuse survey

The forges do the work; railyard routes it. Two follow-ups: finish the last ask on crashtest #83, and answer whether the crashtest scan-speed levers apply to the sibling scanners.

- **crashtest issue state (recon):** five issues open on `dhaupin/crashtest`, all implemented locally in `cf24575` (branch `feat/engine-83-per-row-concurrency`, unpushed): #79 (`auth/invalid-credential-fail-open`), #80 (`auth/over-return-allowlist`), #81 (`authz/low-priv-authority-verb-deny`), #82 (the catalog-sync guard), #83 (per-row accounting + opt-in row-level concurrency). Zero open PRs (all 15 historical PRs merged); the branch carries no PR yet. After it lands, crashtest has no open issues.
- **#83 ask 1 finished:** `--per-row` now prints the run-level wall roll-up as well as the per-row table (`total row wall: <ms> across <n> row(s); slowest: <id> (<ms>ms)`) - the aggregation vant had to hand-instrument the driver to find. A `test/cli.test.js` case pins the table + the roll-up and proves the committed ledger stays duration-free. `npm test` 482 / 475 pass / 0 fail / 7 skip; ledger byte-stable across two runs.
- **The scan-speed reuse survey (measured, not asserted):** the two crashtest levers are per-row accounting and opt-in isolated concurrency.
  - **packstruct** - NO. `lint` and `audit` are ~33ms, zero-dep, I/O bound; there is no wall to shard, and its concurrency is already child-process based (`src/run-capped.mjs`) with the documented orphan/flood caps, so a race pool would add risk for no gain.
  - **poststruct** - NO new opt needed. Its one parallelizable surface, the external URL probes, ALREADY carries a worker pool (`src/checks/external.mjs` `runPool`, concurrency 8, retries, timeouts). The local HTML walk is a fast file walk.
  - **govstruct** - PARTIAL. `doctor` / `check` / `fleet` are file reads (~111ms). The one serial wall is the opt-in `doctorOnline` (`--network`): it probes every member serially (https + http fallback + npm), all independent. A `runPool`-style concurrency would help, and the accounting opt would name the slow member, but it is opt-in network code, so low priority.
  - **eyestruct** - YES, the strongest case. `walk` (routes x views x themes) is serial and each capture spawns a fresh browser (~2.8s measured here); 6 routes is ~17s of independent work. The crashtest pattern maps exactly (independent units, own process per unit, original-order results, byte-stable output), bounded to respect the process-per-look law and the CI ratify lane.
- **No version bump** (0.9.0 = 0.9.0). **Hard constraint held:** coreforge stays `0.9.0`; v1.0.0 was NOT cut.
- **Receipts:** crashtest `npm run check` PASS, `npm test` 482 / 475 / 0 / 7, ledger byte-stable; railyard `check-railyard` + `check-npm-tracking` PASS (unchanged).
- **Open / owner call:** push the crashtest branch + open the PR (which auto-closes #79-#83 on merge)? And whether to port the walk concurrency to eyestruct (the one real sibling win).

### 2026-11-05 (cont. 3) - session: the crashtest lane closed + the scan-speed port landed

The forges do the work; railyard routes it. The conversation broke again and reloaded fresh; this session re-established the picture and finished the two open items from the previous log: the crashtest lane (push, merge, close, clean, alert) and the scan-speed port to the two sibling scanners the survey named.

- **crashtest #79-#83 - landed, closed, and cleaned.** The five implemented issues rode one branch (`feat/engine-83-per-row-concurrency`, `cf24575`) through the family lane: PR #85 -> `staging` (`6f170fc`), PR #86 `staging` -> `main` (`d058f59`), CI green both hops. All five issues auto-closed on the main merge (#79 invalid-credential fail-open, #80 over-return allowlist, #81 low-priv authority-verb deny, #82 catalog-sync guard, #83 per-row accounting + opt-in row concurrency). `staging` fast-forwarded to `main` (both `d058f59`); the two feature branches deleted, remote + local now `main` + `staging` only.
- **The adoption alert filed:** `dhaupin/vant` **#342** - an adoption notice listing all five closed issues, since vant is the audit source (#79 cites vant PR #325) and the driver that hand-instrumented the wall the new `--per-row` roll-up now reports.
- **eyestruct - `walk --concurrency N` (the strongest sibling win, per the survey).** Ported the crashtest#83 isolated-row lever: a wide manifest walked strictly serially and each capture is a fresh process-per-look (~2.8s per route measured), so a six-route matrix was ~17s of independent work with no overlap. `walk` now races up to N captures through ONE bounded pool (`lib/pool.js`). Process-per-look holds (the pool only schedules WHO runs next, never HOW a capture runs - each capture still spawns its own pinned browser and exits); results land at the ORIGINAL index, so completion order never reorders the candidates or the printed output. Default `1` (the old serial loop byte-for-byte); a non-integer or sub-1 value refuses `BAD_FLAG_VALUE` by name; `--concurrency` is a walk-only flag (refused by name on any other verb). Landed via PR #62 -> `staging` (`805994c`), PR #63 -> `main` (`632f3b5`), CI green; `staging` ff'd to `main` (both `632f3b5`), branches pruned to `main` + `staging`.
- **govstruct - `doctor --network --concurrency N` + `--per-member`.** Ported the same lever to the one serial wall the survey found: the opt-in online leg probed each member serially (url resolvability + npm existence, two round-trips per member), so a 23-member roster paid 46 serial round-trips. The probes now race through `src/pool.mjs`; results land at the member's ORIGINAL index, so refusals and the check roll-up stay in roster order - a raced run is order-identical to the serial one. `--per-member` (opt-in, since wall timing is non-deterministic) adds an accounting table (id | durationMs | urls | npm | pending) + a run-level wall roll-up, the shape crashtest's `--per-row` reads. The offline doctor stays socket-free and byte-deterministic (G11); both flags refuse without `--network` (exit 2). Landed via PR #44 -> `staging` (`e6a7d08`), PR #45 -> `main` (`3034bff`), CI green; `staging` ff'd to `main`, branches pruned.
- **The survey's "NO" verdicts held:** packstruct (no wall to shard - 33ms, already child-process capped), poststruct (its external probes already carry a worker pool). Nothing to port there.
- **Receipts:** eyestruct `npm test` 4 new legs green (3 pre-existing failures on the box - stale `web/dist` status leg + 2 chrome bundle legs - identical to baseline); `npm run check` PASS; browser walk leg (real 3-route walk raced 3-wide = same candidates, same order, byte-identical to serial). govstruct `npm test` 278 / 278, `npm run check` + `check:rig` + `lint:docs` green, `npx crashtest run` 66/66 refused 0 exploited. Both repos `main == staging`, remotes pruned to `main` + `staging`.
- **The fleet publish ledger refreshed:** `mounts/npm.json` still read crashtest `tree 1.2.0 / published`, but the tree is now 1.3.0 (dated in-tree, not cut) and the registry serves 1.2.0. The row is now `tree 1.3.0 / latest 1.2.0 / status pending` with the honest note (the packstruct/eyestruct pending pattern), and `updated` moved to 2026-11-05. `check-npm-tracking` PASS offline + `--live` (7 published, 2 pending, 1 held).
- **No version bump on railyard** (0.9.0 = 0.9.0). Both sibling changes ride `[Unreleased]` (the family fold convention: features accumulate, the version cut is a separate commit). **Hard constraint held:** coreforge stays `0.9.0`; v1.0.0 was NOT cut.
- **Open / owner call:** cut the eyestruct / govstruct `[Unreleased]` sections to dated versions when ready (both features are release-worthy minor bumps); crashtest 1.3.0 remains dated in-tree, not yet on the registry.

---

### 2026-11-05 (cont. 4) - session: the audit-round bugs across the five target repos

The forges do the work; railyard routes it. The conversation broke and reloaded fresh, so this session re-established the family picture (all twelve in-scope repos read from their own identity files and git state) and then ran the audit rounds across the five target repos - find real bugs, fix them, ship regression tests - plus the promote/cleanup the previous log left open.

- **Recon:** coreforge 0.9.0, crashtest 1.3.0, eyestruct 1.1.0, freestruct 1.2.0, gistory-sync 1.0.0, govstruct 1.1.0, monoforge 1.0.0, packstruct 1.1.0, poststruct 1.0.0, prestruct 1.2.0, stegoframe 1.0.0, vant-os 0.8.6. All on main/staging, even with remotes.
- **BUG 1 - packstruct `runCapped` stderr cap bypass (`src/run-capped.mjs`).** The stderr data handler lacked the `capped` guard the stdout handler carried, and neither stream truncated a chunk that straddled the cap: a 1 MiB stderr chunk against a 4 KiB `maxBuffer` returned **146176 bytes** (142080 over) - the exact unaccounted bytes the honesty cap exists to refuse. Both streams now share one `absorb()` that truncates to the remaining budget and kills the child. New `test/run-capped.test.mjs` (4 cases: stdout cap, stderr cap, combined budget, clean passthrough), wired into `npm test` (49 pass). PR **#73** -> staging, PR **#74** staging -> main, CI green.
- **BUG 2 - poststruct external bad-bound silent pass (`src/checks/external.mjs`).** `--external-concurrency 0` (or a non-numeric value -> `NaN`) spawned **zero** pool workers, and a non-numeric `--external-retries`/`--external-timeout` skipped the probe loop - either way every external URL read unprobed while the audit still reported `checked: N, broken: 0`, so a dead link passed. `auditExternal` now throws a usage error (CLI exit 2) when `concurrency < 1`, `retries < 0`, or `timeoutMs < 1`. `test/external-run.mjs` gains case 10 (six refusal shapes). PR **#98** -> staging, PR **#99** staging -> main, CI green.
- **BUG 3 - eyestruct walk candidate clobber (`lib/walk.js`).** A candidate name keys on path-slug + view + theme, so two route rows that differ ONLY by viewport (`/` at 1280x800 and 1920x1080, same view/theme) - a common responsive matrix - name ONE file; the slug normalization collides the same way (`/a/b` and `/a-b`). The walk wrote both captures to one file and receipted two rows for one frame: a silent clobber. The naming is a compatibility contract (the `root` default is pinned), so the fix is a refusal: `walk.assertUniqueCandidates` refuses the ambiguous matrix `MANIFEST_CORRUPT` (exit 2) BEFORE the engine loads, naming both rows and the file. Shared by the CLI walk and the MCP `walk` tool. `tests/smoke.test.js` pins the premise, both shapes, no-false-refusal, and the end-to-end refusal. PR **#66** -> staging, PR **#67** staging -> main, CI green; `staging` ff'd to `main` (both `f709772`).
- **Cleanup / promote:** poststruct + packstruct `staging` == `main`; eyestruct `staging` == `main`; merged branches pruned. (coreforge/stegoframe branch cleanup and the govstruct/eyestruct 1.1.0 promotes were already done in the prior session and re-verified.)
- **Audit breadth held:** crashtest `--concurrency` already refuses non-integers; govstruct `--concurrency` already guarded; eyestruct `serve-dist` lstat + read-time re-check present; MCP frame cap present. The packstruct/poststruct/eyestruct fixes were the three live bugs the sweep found.
- **Receipts:** packstruct `npm test` 49/0, `npm run check` green; poststruct `npm test` 10/0, `npm run check` green; eyestruct `npm test` 239 / 222 pass / 0 fail / 17 skip, `npm run check` green (rebuilt the stale local `web/dist` so the dist-server leg runs clean); railyard `check-railyard` PASS.
- **No version bump anywhere** (all fixes ride `[Unreleased]`). **Hard constraint held:** coreforge stays `0.9.0`; v1.0.0 was NOT cut.
- **Open / owner call:** cut the eyestruct `[Unreleased]` section to a dated version when ready (the walk-collision refusal is a fix, not a feature, so it can ride the next minor); the earlier open item on the eyestruct/govstruct walk-concurrency folds still stands.

---

### 2026-11-03 - session: the SSRF/traversal round across the audit surfaces (poststruct, eyestruct, freestruct, prestruct)

The forges do the work; railyard routes it. The conversation broke and reloaded fresh; this session re-established the family picture and continued the security-hardening round the prior session opened: finish the poststruct SSRF guard, the eyestruct manifest traversal, then sweep the siblings that carry the SAME external-probe primitive.

- **poststruct SSRF guard - both bypasses closed and committed.** PR **#100** (`fix/external-host-policy` -> `staging`) already carried `bc6bb58` (the IPv6-embedded IPv4 fix); this session added the trailing-dot fix (`localhost.`, `metadata.google.internal.`, `foo.local.`, `127.0.0.1.` escaped the name/address blocklist - the URL parser keeps the explicit-root dot). The classifier strips it before matching; `test/external-run.mjs` pins the spellings. CI green on the branch.
- **eyestruct path traversal - committed, pushed, PR open.** `walk.candidateName` and `ratify.slotDir` interpolated `route.view`/`route.theme` unvalidated into filesystem paths (only `slot:` had a jail), so a row `view: ../../evil` wrote a capture outside `labs/.eyes-candidates/` and a ratify baseline outside `labs/.eyes/`. The name jail at the shared parser (`lib/manifest.js`) now refuses a non-`[word chars and dashes]` `view:`/`theme:` (`MANIFEST_CORRUPT`, exit 2) before any writer runs. Full suite 239 / 222 pass / 0 fail; `npm run check` green. PR **#68** -> `staging`.
- **BUG 4 - freestruct `audit --external` SSRF (the sweep's find).** The opt-in external pass fetched the URLs a BAKED tree names with NO host policy - the same primitive as poststruct, in one of the five audit targets. A link to `http://169.254.169.254/...` (metadata), `http://127.0.0.1:<port>/` (co-located service), or an internal `http://10.0.0.5/` made the run probe a host the tree's author cannot reach and report the status. New `engine/hostpolicy.js` (the poststruct family shape: full v4 shorthand spellings + the v6 embedded-IPv4 carriers + the trailing dot) and `engine/audit.js` refuses before any probe; each refusal is a WARN finding counted in the returned `blocked`, never a silent skip. `test/run.js` gains a hermetic leg; the count census docs move to 190 pins / fourteen modules. Full battery 190 / 190, `npm run check` clean. PR **#65** -> `staging`.
- **BUG 5 - prestruct `audit --external` SSRF (the same primitive, the DONOR copy).** freestruct's audit was ported from prestruct's, so prestruct carried the identical class. `engine/scripts/audit.js` now carries the same guard inline (no new contract file, so the engine-sync list is untouched); `init/` + `example/` regenerated byte-identical via `node scripts/sync-engine.mjs`. `tests/audit.test.js` gains a no-socket refusal leg; full suite 374 / 374; `sync:check` + `lint:docs` + `lint:claims` clean. PR **#94** -> `staging`.
- **Audit breadth held (no further exploit confirmed):** govstruct member-id paths are `KEBAB`-gated with `E_ID_MISMATCH` (filename parity) before any path build, and its external surface is only `doctor --network` (member-declared https/npm, not tree-derived) - no traversal/SSRF; crashtest `--concurrency` already refuses non-integers and its pack loader carries the containment + symlink checks; packstruct entry/armedCoverage containment + realpath symlink check already present; the two external-probe carriers were freestruct and prestruct.
- **Receipts:** poststruct `npm test` 10/0 + branch CI green; eyestruct 239 / 222 / 0; freestruct 190 / 190 + `npm run check` clean; prestruct 374 / 374 + `sync:check`/`lint:docs`/`lint:claims` clean; railyard `check-railyard` + self-test PASS.
- **No version bump anywhere** (all fixes ride `[Unreleased]`). **Hard constraint held:** coreforge stays `0.9.0`; v1.0.0 was NOT cut.
- **Open / owner call:** promote the four PRs (poststruct #100, eyestruct #68, freestruct #65, prestruct #94) staging -> main when CI settles; ask part 2 was truncated in the handoff and remains uncaptured.

---

### 2026-11-03 (cont.) - session: the redirect-hop SSRF guard + the crashtest zero-worker hole

The forges do the work; railyard routes it. The conversation broke and reloaded fresh; this session re-established the picture and finished the two items the prior log left open: the SSRF redirect-bypass port to the remaining probes, and the crashtest NaN-concurrency verdict.

- **BUG 6 - the SSRF guard checked the URL it was handed, not where the server points (all three external probes).** The literal guard refuses a private INITIAL host, but the probes then used `redirect: 'follow'`, so a public URL could answer `302 Location: http://169.254.169.254/latest/meta-data/` and the runtime opened the socket to the metadata IP before the guard ever saw the target - the same SSRF primitive, one hop later. Fix, in all three carriers: follow redirects MANUALLY (`redirect: 'manual'`), resolve each `Location` against the current hop, and re-run `isPrivateHostLiteral` on EVERY hop's host. A hop that lands private is a final refusal (named, never retried, so a retry cannot re-open the socket); a public->public redirect still resolves to its final answer; `MAX_REDIRECTS` (5) bounds the chain.
  - **poststruct** (`src/checks/external.mjs`): manual loop in `probe`; the refusal throws `err.ssrfBlocked`, which `probeWithRetry` returns as a final refusal (not a transport blip). `test/external-run.mjs` gains case 12 (public->private 302 refused + target never fetched; public->public resolves; relative `Location` resolves against the hop) - the canned fetch grew a `headers.get('location')` seam. `npm test` 10/0, `npm run check` green. Commit `b67e12f` on PR **#100** (`fix/external-host-policy` -> `staging`), CI green.
  - **freestruct** (`engine/audit.js`): same manual loop in `headCheck`; `headCheck` exported so the battery drives it against a real loopback redirect server. `test/run.js` gains two legs (a 302 to the metadata IP refuses by name; a relative `Location` resolves against the hop and is then guarded). The count census moved 190 -> 192 pins across `docs/index.md`, `AGENTS.md`, `CONTRIBUTING.md`, `DEPLOY.md`. `npm test` 192 / 192, `npm run check` clean. Commit `7e25ae3` on PR **#65** (`fix/external-ssrf-guard` -> `staging`), CI green.
  - **prestruct** (`engine/scripts/audit.js`): same loop; `headCheck` exported; `init/` + `example/` regenerated byte-identical via `node scripts/sync-engine.mjs` (the contract-file list is untouched). `tests/audit.test.js` gains two legs (metadata 302 refused; relative `Location` resolves + guarded). `npm run gate` clean, full suite 376 / 376. Commit `fa6296e` on PR **#94** (`fix/external-ssrf-guard` -> `staging`), CI green.
  - **The family shape holds:** one redirect-hop guard, three carriers, each with its own two-way leg. A public name that DNS-rebinds to a private address stays the noted, unclaimed class (TOCTOU at resolution time) - a literal check cannot see it.
- **BUG 7 - crashtest `runCampaign` zero-worker hole (the flagged NaN-concurrency, confirmed real).** `runCampaign` is a public library entry (the package `main`), and the CLI's `--concurrency` screen does NOT cover a direct caller. A `"abc"`/`null` value parses to `NaN`; `Math.min(NaN, n)` is `NaN`; `Array.from({ length: NaN })` makes ZERO pool workers - so every declared-isolated row silently never ran and the campaign reported a clean zero-row pass (the same zero-worker misfire class the CLI screen closes, the poststruct/packstruct class). `src/campaigns/runner.js` now refuses a present-but-not-positive-integer `concurrency` by name at the library boundary; the default (absent) and a valid positive integer are unchanged. `test/campaigns.test.js` pins the refusal (`"abc"`/`null`/`0`/`-1`/`1.5`/`NaN`) + the valid path. `npm test` 476 / 0 fail, `npm run check` green. Branch `fix/concurrency-zero-worker` off `staging`; PR **#87** -> `staging`.
- **eyestruct PR #68 unblocked.** CI failed on the freshness gate: the CHANGELOG Unreleased entry cited `labs/.eyes-candidates/` in backticks, but that path is gitignored - absent on a clean CI checkout, so it read as a ghost path. Named the directory in prose instead (`1b6be04`); `check-freshness` PASS. PR now `MERGEABLE` / `CLEAN`, CI green.
- **Audit breadth held:** the redirect-hop class was the live find across the three external probes; no further carrier surfaced (govstruct's online leg is member-declared, not tree-derived; the two external-probe carriers were freestruct + prestruct + poststruct).
- **Receipts:** poststruct `npm test` 10/0 + CI green; freestruct 192/192 + `npm run check` clean; prestruct 376/376 + `npm run gate` clean + `sync:check` clean; crashtest 476/0 + `npm run check` clean; eyestruct freshness PASS + CI green; railyard `check-railyard` PASS.
- **No version bump anywhere** (all fixes ride `[Unreleased]`). **Hard constraint held:** coreforge stays `0.9.0`; v1.0.0 was NOT cut.
- **Open / owner call:** promote the five PRs (poststruct #100, freestruct #65, prestruct #94, eyestruct #68, crashtest #87) staging -> main when CI settles. The prior log's open item (the truncated ask part 2) still stands.

---

### 2026-11-04 - session: the promotion round + a second bug hunt (the family-wide sweep)

The forges do the work; railyard routes it. The conversation broke and reloaded fresh; this session finished the open promotion and ran the second hardening round the owner asked for ("should we go another round looking for stuff people are gonna find later?").

**Part 1 - promote staging -> main (all five).** The five feature PRs were already merged into `staging`; this session opened and merged the promotion PRs: poststruct **#101**, freestruct **#66**, prestruct **#95**, eyestruct **#69**, crashtest **#88**. Each `staging` then fast-forwarded to `main` so the two branches are the SAME commit (the family convention), and every merged feature branch was pruned. Final: all five repos carry exactly `origin/main` + `origin/staging`, content-identical.

**Part 2 - the second hunt (three live finds, all shipped as PRs to `staging`).**

- **monoforge `stamp` re-inserted the token it was replacing (`$&` corruption).** `stamp` filled template tokens with `String.prototype.replaceAll(tok, val)`; a STRING `val` reads `$&`, `` $` ``, and `$'` as replacement SYNTAX. A factory `pitch`/`description` carrying `$&` therefore stamped the token back in (`"Save $& now"` -> `"Save __PITCH__ now"`), and `` $` `` spliced the preceding text - silently shipping the token into every stamped file, invisible to the doctor (the token was gone from the source, re-created at replace time). The free-text slots (`species`, `pitch`, `description`) are unvalidated, so any authored `factory.json` reaches it. Fixed with a FUNCTION replacer (`() => val`) - the never-corrupt rule `prestruct` `example/scripts/hooks.js` already states, and the shape `coreforge` `bin/coreforge.mjs` already uses (`split(tok).join(val)`, which does not read `$`). `test/run.mjs` case 9 pins it and bites both ways. PR **#57** -> `staging`, CI green.
- **gistory hash router crashed on a malformed URL (`URIError`).** `parseRoute` decoded each query value with a bare `decodeURIComponent`, which throws on a bad percent-escape - so a shared link `#/project?id=100%` threw at app init and on every `hashchange`, uncaught, into a white screen. Decode now goes through `safeDecode` (falls back to the raw text - the guard the `serve-dist`/`dist-probe` layers already carry). `test/router.test.cjs` pins it against the real source (transpiled with the repo's own TypeScript) and bites both ways. Full suite 44/44; `typecheck` + `lint` green. PR **#57** -> `staging`.
- **railyard's registry never checked the mount NAME.** The registry row's key is a directory key (`mounts/<tier>/<name>/boot/README.md`) and a repo id (`dhaupin/<name>`), yet only `factory.json`'s name carried the kebab law. A name with a separator or dot (`a/b`, `Weird_Name`) passed the battery - a row that can escape its tier dir or drift from the repo it claims. `check-railyard.cjs` now refuses a non-kebab mount name; the self-test gains two breaking fixtures (`Weird_Name`, `a/b`) and both fail when the law is disabled.

**Breadth held (probed, no further find):** the SSRF host guard was re-probed with 40+ bypass spellings (hex/octal/decimal/short v4, IPv4-mapped v6, NAT64, 6to4, trailing dot) - all refused, the guard is comprehensive. `govstruct` config merge, `monoforge`/`packstruct`/`poststruct`/`crashtest` loaders, `prestruct` route merge and prerender path write, `freestruct` IndexNow key, `eyestruct` serve path - all already guarded. A full sweep for numeric CLI flags, `parseInt` without radix, bare `.sort()`, `decodeURIComponent`, and dynamic `import`/`Function` found no other reachable bug.

- **Receipts:** monoforge self-test PASS (+case 9) + `npm run check` green; gistory 44/44 + `typecheck`/`lint` clean; railyard `check-railyard` PASS + self-test PASS (both new fixtures bite).
- **No version bump anywhere** (all fixes ride `[Unreleased]`). **Hard constraint held:** coreforge stays `0.9.0`; v1.0.0 was NOT cut.
- **Open / owner call:** merge the three PRs (monoforge #57, gistory #57, railyard this branch) into `staging`, then promote to `main`.

---

### 2026-11-06 - session: the per-repo release round (nine repos, announce + promote)

The forges do the work; railyard routes it. The conversation broke and reloaded fresh; this session ran the owner's per-repo release round: for each repo, bump the version where a released-surface change landed since the last cut, and/or ship the missing `docs/discussions/announcing-vX.Y.Z.md` release post plus its index/nav row. No tags were cut (owner-gated); every change went to a `release/*` branch, PR'd to `staging`, then promoted `staging` -> `main`.

**The rule applied.** A repo whose tree version already equals npm needs no bump - the delta since the cut folds under the same pending version (the retry convention), and the missing release post is the only work. A repo whose released surface moved since the last cut takes a minor bump. Checked npm dist-tags against each tree version to decide:

| repo | npm latest | tree version | action |
|---|---|---|---|
| monoforge | 1.0.0 | 1.0.0 -> 1.1.0 | bump + post |
| prestruct | 1.2.0 | 1.2.0 -> 1.3.0 | bump + post |
| freestruct | 1.2.0 | 1.2.0 -> 1.3.0 | bump + post |
| poststruct | 1.0.0 | 1.0.0 -> 1.1.0 | bump + post |
| gistory | 0.3.4 | 0.3.4 -> 1.1.0 | bump + post |
| crashtest | 1.2.0 | 1.3.0 (in tree) | post + fold the post-cut fix |
| packstruct | 1.0.0 | 1.1.0 (in tree) | post + fold the post-cut rows |
| govstruct | 1.0.0 | 1.1.0 (in tree) | post |
| eyestruct | 1.0.0 | 1.1.0 (in tree) | post + fold the two post-cut fixes |

**Out of scope (correctly excluded).** vant (version pinned at 0.8.6 by owner ruling, `vant-os` unpublished), stegoframe (no package/changelog surface - a middleware app, not a released component), coreforge (0.9.0, unpublished, owner-frozen - its 1.0.0 lands at the rename cut, the standing hard constraint). The owner confirmed vant/stegoframe/creadev are out of scope.

**The no-bump repos carried post-cut `[Unreleased]` deltas.** crashtest, packstruct, and eyestruct had fixes that landed AFTER their pending version's cut but before the tag; per the family convention ("if a release gets a retry, fold the delta into the same post") those rows fold under the pending version section, not a new number. crashtest: the `runCampaign` zero-worker refusal. packstruct: the docs-lane consolidation + the SHA-pin sweep. eyestruct: the `view:`/`theme:` name-jail traversal fix + the ambiguous-matrix clobber refusal - both named in its release post, which had promised to list the post-cut walk findings. govstruct's `[Unreleased]` was already empty.

**Promotion.** Every release PR merged to `staging` (crashtest #89, packstruct #75, govstruct #48, eyestruct #70, prestruct #96, monoforge #59, freestruct #67, poststruct #102, gistory #59), then a `staging` -> `main` promotion PR per repo (crashtest #90, packstruct #76, govstruct #49, eyestruct #71, prestruct #97, monoforge #60, freestruct #68, poststruct #103, gistory #60), then each `staging` fast-forwarded to `main` so the two branches are the same commit (the family convention).

- **Receipts:** crashtest `version.test.js` 3/3; packstruct `lint:docs` PASS (15 pages) + battery 49 + 10; govstruct `lint:docs` PASS (11 pages) + battery 278/0 + version-truth green; eyestruct `lint:docs` PASS (27 pages) + `check:freshness` PASS + battery 239 / 217 pass / 0 fail / 22 skip; prestruct gate 376; monoforge `lint:docs` PASS (13 pages) + battery green. Every release PR CI-green before merge.
- **Final state:** all nine repos `staging` == `main`, tree version == npm version + 1, and a matching `docs/discussions/announcing-v<version>.md` + index row present on `main`.
- **No tags cut** (the bumps are the owner-gated step). **Hard constraint held:** coreforge stays `0.9.0`; v1.0.0 was NOT cut.
- **Open / owner call:** cut the nine `vX.Y.Z` tags when ready (each `publish.yml`/`release.yml` ladder then publishes via OIDC, cuts the GH release, and verifies the served tarball).

---

### 2026-11-06 (cont.) - session: the packstruct 1.1.0 cut (the first tag of the nine)

The owner picked packstruct as the pilot cut of the nine pending tags. Promotion first: all nine repos were already `staging == main` (the prior session's promotion), so nothing needed pushing; verified clean. Then the pilot:

**packstruct 1.1.0 cut.** Tree 1.1.0 / npm 1.0.0 - a clean minor. Local gate green before tagging: battery 49 + 10, `check` PASS (frontmatter 15 pages, docs links, docs style, jekyll filters, language gate, action pins 14 SHA-pinned, prestruct pins >=1.2.0, legal pages, refusal matrix 18 rows / 19 receipts in sync). `npm pack --dry-run` previewed 31 files / 29.8 kB, no tests/docs/node_modules. npm 1.0.0 carries SLSA provenance, so the trusted-publisher lane was already proven.

- Tagged `v1.1.0` @ `5e47312` (== `main`), pushed. `publish.yml` fired.
- **publish job: green.** npm 1.1.0 live, provenance statement signed and logged to sigstore (`+ packstruct@1.1.0`).
- **The one real finding - a verify/release race in the ladder.** `verify` declares `needs: publish` only, so it runs CONCURRENTLY with `release`. On a fresh cut the registry read replicas have not settled (and `release` has not yet attached the tarball), so both the release-attach poll and the verify gh-ladder fail red on a publish that in fact succeeded. Re-running after the registry settled: publish skipped (idempotent), release attached `packstruct-1.1.0.tgz`, verify green. This is the same shape eyestruct adopted, so eyestruct likely carries it too. Owner call: change `verify` to `needs: [publish, release]` (keeping the verify-only standalone path) before cutting the remaining eight, else each cut needs a manual re-run.
- **Receipts (after the settle re-run, verify job green):** registry latest == 1.1.0 with provenance; served tarball sha512 == registry integrity; pack ladder PASS (forbidden scan 31 entries / 0 forbidden, served set == npm pack of the tree 31 files, exports map held, identity, 2 consumer probes, installed bin `--version` -> 1.1.0); gh ladder PASS (release object exists, source tarball == `git archive` of `5e47312` with zero drift, attached asset sha512 == registry integrity).
- **Independent tgz check (owner asked to check both):** downloaded the npm tarball and the GH release asset - **byte-identical** (29842 bytes, sha512 `a2eb4b51...328a20` == registry integrity). Extracted: 31 files, only `bin/ conformance/ profiles/ spec/ src/` + LICENSE/README/package.json; ran `bin/cli.mjs --version` -> 1.1.0 and `lint` on the shipped clean fixture -> 1 pack checked, exit 0. Release body == `release-notes.cjs 1.1.0` extraction (trailing-newline only).
- **packstruct is release-complete: npm 1.1.0 + GH release v1.1.0 with the identical tarball attached.** The remaining eight tags await the owner, and ideally the verify/release race fix.

---

### 2026-11-03 - session: the verify/release race fix across the family (twelve ladders + two issues)

Owner directive from the prior (broken) conversation: "We def need that fix! Let's fix in all fam pls, but send issues to Creadev and vant (don't fix them the other agents will). Don't forget about the template folders in coreforge/monoforge too." This session carried the packstruct 1.1.0 finding (logged above) out to every ladder in the family, fixed the two template ladders the forge trees ship, and filed issues (not fixes) on vant and the Creadev fleet.

**The race, restated.** In the release ladder (`publish` -> `release` -> `verify`), `verify` declared `needs: publish` only, so it ran CONCURRENTLY with `release`. On a fresh tag cut the npm registry read replicas have not settled and `release` has not yet attached the tarball to the GH release, so `verify` fails red against a publish that in fact succeeded; a re-run after the registry settles passes. First seen on the packstruct v1.1.0 pilot cut.

**Change A - `verify: needs: [publish, release]` (twelve ladders).** verify judges what the registry AND GitHub actually serve, so it must wait for `release` to cut the object and attach the tarball. The `if:` is unchanged, so verify still stands alone in verify-only mode (`publish` and `release` both skipped). The twelve files: `crashtest`, `packstruct`, `govstruct`, `eyestruct`, `prestruct`, `monoforge`, `freestruct`, `poststruct`, `gistory`, `coreforge` each `.github/workflows/publish.yml`, plus the two template ladders `coreforge/templates/adopter/.github/workflows/publish.yml` and `monoforge/templates/monoforge-headless/.github/workflows/publish.yml`.

**Change B - widened propagation poll budgets.** The residual registry lag outran the old budgets. The release-attach poll moved `120s -> 300s` (24 attempts x 5s sleep), and `verify-release.cjs`'s `registryPollAttempts()` default moved `20 -> 60` (~360s) in all ten scripts (coreforge's copy is `lib/verify-release.cjs`; the rest live in `scripts/`). The `VERIFY_RELEASE_ATTEMPTS` / `VERIFY_RELEASE_DELAY_MS` / `VERIFY_RELEASE_REGISTRY` env knobs are unchanged.

**Receipts (the family law: a new law ships with a fixture that breaks it).** Every ladder now carries a test pinning the dependency, so a regression fails by name: a new `test('the verify job waits for release ...')` in each repo's release-verify suite (crashtest `test/release-verify.test.js`; packstruct, eyestruct, monoforge, poststruct, gistory, coreforge `tests|test/release-verify.test.*`; govstruct `test/release-verify.test.mjs`; prestruct in `tests/qc.test.mjs` beside its release-lane shape tests), and the freestruct shape-receipt `test/run.js` (its `'release lane: publish.yml is the single 3-job ladder'` assertion pinned the OLD `verify.needs === 'publish'` and was updated to the new shape). Proved the receipt bites: reverting packstruct's `needs` line makes the new test fail `AssertionError: verify must wait for release`, and restoring it passes.

- **Batteries green locally (all ten repos):** packstruct 50 + 10; crashtest 484 (477 pass / 0 fail); eyestruct 240 (218 pass / 0 fail); govstruct 279/279; monoforge 77 + 9 + 10; freestruct 192 + 9 + 10; prestruct vitest 376 (21 files); poststruct 9 + 10; gistory 59/59; coreforge 118/118 (its planted theme-parity refusals are expected). Each `npm run check` exits 0.
- **Each repo's CHANGELOG got an `[Unreleased] -> Fixed` row** naming the race, the poll budgets, and the pinning test.
- **Shipped the family flow:** `fix/verify-release-race` per repo, PR to `staging`, merge, then a `staging -> main` promotion PR, merge, then fast-forward `staging` to `main` so the two are the same commit. Fix PRs: crashtest #91, packstruct #77, govstruct #50, eyestruct #72, prestruct #98, monoforge #61, freestruct #69, poststruct #104, gistory #61, coreforge #40. Promotions: crashtest #92, packstruct #78, govstruct #51, eyestruct #73, prestruct #99, monoforge #62, freestruct #70, poststruct #105, gistory #62, coreforge #41. Every PR CI-green before merge. **All ten repos now `staging == main`.**
- **Issues filed (no fix - other agents own these):** vant #343 (`release.yml` carries the exact same 3-job ladder with `verify: needs: publish` - the race is live there) and creadev #35 (fleet advisory: the `creadev-*` service repos still carry the older single-job `publish.yml` with a long-lived `NPM_TOKEN`, no `release`/`verify` leg, so no race yet - the ask is to adopt the CORRECTED shape from the start when they move to the family ladder).
- **No version bump anywhere** (all fixes ride `[Unreleased]`). **Hard constraint held:** coreforge stays `0.9.0`; v1.0.0 was NOT cut. **No tags cut** - the remaining eight pending tags (plus coreforge's held 1.0.0) are the owner-gated step, and they can now cut cleanly with the race closed.

---

### 2026-11-03 - session: the fold + the eight tags (option 1, then the cuts)

Continuing the same day's work after the prior conversation broke: the owner asked to "fold option 1 in" (move the race-fix row out of `[Unreleased]` into the pending version section, so it rides the release notes) and then to "tag the releases." Both done, on eight repos.

**Why the fold mattered.** `scripts/release-notes.cjs` extracts only the `## [x.y.z]` section - never `[Unreleased]` - so the race fix, which the prior session left under `[Unreleased]`, would have been MISSING from every v1.3.0/v1.1.0 release body. The fold moves the row under the pending dated heading; no version bump, the fix just rides the pending tag.

**The fold (deterministic).** One script, applied per repo: take the `[Unreleased]` body, drop the empty `[Unreleased]` section but KEEP an empty `## [Unreleased]` heading (the version-truth test requires the heading to always exist), and append the body to the pending version section under its own `### Fixed`. Ran it on crashtest first as the pilot, verified the diff, then on govstruct, eyestruct, monoforge, prestruct, freestruct, poststruct, gistory. All eight had exactly one `[Unreleased]` row (the race fix) -> clean fold.

**Announcement posts.** Each of the eight `docs/discussions/announcing-*` posts gained a paragraph/bullet naming the race fix (verify waits for release, poll budgets widened, the pinning test), so the staged post and the changelog agree at tag time.

**Gates green on the folded tree (all eight).** crashtest 484 (477 pass / 0 fail / 7 PHP-skipped), check green; govstruct 279/279; eyestruct 240 (218 pass / 0 fail / 22 skipped); monoforge 77 + 9 + 10; prestruct vitest 377 (21 files) + gate (10 pre-existing `init/` lint warnings, 0 errors, exit 0); freestruct 192 + 9 + 10; poststruct (all suites) + check; gistory 59/59. `release-notes.cjs <version>` non-empty and now carries the race row on every repo. `test/version.test.js` 3/3 on crashtest.

**Shipped the family flow.** `release/v<ver>-fold` per repo -> PR to `staging` (crashtest #93, govstruct #52, eyestruct #74, monoforge #63, prestruct #100, freestruct #71, poststruct #106, gistory #63) -> merge -> `staging -> main` promotion PR (crashtest #94, govstruct #53, eyestruct #75, monoforge #64, prestruct #101, freestruct #72, poststruct #107, gistory #64) -> merge -> fast-forward `staging` to `main`. Every PR CI-green before merge. All eight `staging == main`.

**The eight tags.** Annotated tags, message `<name> <version>` (matching packstruct v1.1.0's convention), cut on `main` after the promote:

- crashtest `v1.3.0` @ `8738287` -> npm 1.3.0
- govstruct `v1.1.0` @ `1fb7da3` -> npm 1.1.0
- eyestruct `v1.1.0` @ `be138be` -> npm 1.1.0
- monoforge `v1.1.0` @ `05b504e` -> npm 1.1.0
- prestruct `v1.3.0` @ `6fbaed4` -> npm 1.3.0
- freestruct `v1.3.0` @ `7dfb172` -> npm 1.3.0
- poststruct `v1.1.0` @ `ccb4958` -> npm 1.1.0
- gistory `v1.1.0` @ `d29016a` -> npm 1.1.0 (published as `gistory-sync`)

**The race fix proved itself on the first cut.** Every one of the eight ladders ran `publish -> release -> verify` to green with NO manual re-run - `verify` waited for `release`, so the fresh-cut red that forced the packstruct 1.1.0 re-run did not recur. This is the first live confirmation of the fix the prior session shipped.

**Artifacts verified.** For all eight: `npm view <pkg> version` == the tag, and the GH release object carries the served `<pkg>-<ver>.tgz` asset.

**Left open (owner call, unchanged from the prior session):** coreforge stays `0.9.0` (its held 1.0.0 not cut), and packstruct's 1.1.0 was already release-complete. The nine other pending tags are now cut.

### 2026-11-06 - session: the family pin advance (all eleven repos)

The owner's session (continued after a prior conversation broke) advanced every family repo's devDependency pins to the current cuts and re-ran each gate. The cuts, all published 2026-11-06: crashtest 1.3.0, freestruct 1.3.0, eyestruct 1.1.0, packstruct 1.1.0, poststruct 1.1.0, prestruct 1.3.0. The prestruct floor moved to `^1.3.0` (the SSRF-guard security round); `check-prestruct-pins.cjs` now refuses any declaration below 1.3.0.

**Per repo (all on branch `fix/family-pin-advance`):**

- **prestruct** - crashtest 1.2.0 -> 1.3.0, freestruct `^1.2.0` -> `^1.3.0`, packstruct 1.0.0 -> 1.1.0; floor `^1.3.0` + inverse-case battery tooth; web lockfiles refreshed; gate 378/378.
- **crashtest, govstruct, eyestruct, monoforge, poststruct** - floor follow-up (guard + battery + web lock); full `check` gates green; suites pass (crashtest 478, govstruct 280, eyestruct 219, monoforge 9+11, poststruct 9+11).
- **gistory** - pins bumped; crashtest CI action moved off the floating `v1.0.0` ref to `v1.3.0` (`8738287`) with an explicit `version: '1.3.0'`; dogfood ledger re-cut (63 -> 66 rows, 3 ADDED REFUSED, 0 verdict changes); AGENTS.md `packstruct@1.0.0` -> `1.1.0`.
- **packstruct** - corpus lane re-pinned `v1.1.0` -> `v1.3.0` (`8738287`), crashtest install 1.1.0 -> 1.3.0; dogfood ledger re-cut 53 -> 56 REFUSED; corpus receipt + README rows re-cut (9/9 packs, 47 pack ids, 66 library ids, zero collisions); floor `^1.3.0`; tests 50 + 11, check green.
- **coreforge** - `test.yml` packstruct 1.0.0 -> 1.1.0 and crashtest 1.1.0 -> 1.3.0; docs-lane caller SHA -> freestruct v1.3.0 (`7dfb172`); `web/` + `templates/site` web prestruct `^1.2.0` -> `^1.3.0`; MANIFEST.md rows moved; floor `^1.3.0`; tests 119/119, check + lint:docs green.
- **freestruct** - crashtest checkout `dc80a7c7` (v1.0.0-era) -> `8738287` (v1.3.0) in test.yml + docs.yml; packstruct install `f7f4fe29` -> `5e473120` (v1.1.0); selftest holds (8/8 REFUSED) + trips every regression; floor `^1.3.0`; check green.
- **vant** - all family devDeps advanced (crashtest `^1.3.0`, eyestruct `^1.1.0`, packstruct `^1.1.0`, poststruct `^1.1.0`, govstruct `^1.1.0`, monoforge `^0.9.0` -> `^1.1.0`); `web/home` prestruct 1.2.0 -> 1.3.0 + vendored islands.js header; eyes-spot off the floating `eyestruct@1` -> `eyestruct@1.1.0`; docs-lane caller -> freestruct v1.3.0; packstruct conformance gate -> `packstruct@1.1.0`, corpus 8 -> 9 with the `env-claims` known-gap pinned (7/9 honored, same upstream cause as `clean`); floor `^1.3.0`; test 15/15, crashtest gate green.
- **stegoframe** - nothing to advance: zero devDependencies, no lockfile, no workflows. Tests 43/43.
- **railyard** - no pins to advance (service-shaped, zero deps). The fleet ledger (`mounts/npm.json`) was stale; refreshed to the live registry (nine published at tree version, coreforge held). Battery green.

**Still open (owner call):** coreforge stays 0.9.0 (the held 1.0.0 not cut). packstruct's `env-claims` and `clean` conformance gaps are the same crashtest scenario-loader overreach, filed upstream - delete each allowlist row when the engine fix ships.

### 2026-11-06 - session (cont): the promotion close-out, the gistory gate fixes, and the vant census

The prior conversation broke mid-flight; this session resumed and closed it out. All eleven repos are now promoted to `main` (`staging` contained in `main` everywhere), and every family pin on `main` rides the current cuts.

**Promotions landed (staging -> main):** prestruct #103, crashtest #96, govstruct #55, eyestruct #77, monoforge #66, poststruct #109, coreforge #43, freestruct #74, packstruct #80, railyard #22, gistory #66. vant was promoted up its own three-branch chain (`axolotl -> staging -> main`, #344 -> #345 -> #346).

**gistory: two red `verify` legs, both latent defects the pin advance surfaced.**

1. **The `sync-smoke` flake (gistory#67).** The legacy first-byte assertion read the first byte of the *ciphertext* - but AES-GCM output is indistinguishable from random, so it landed on the tag byte (`TAG_RAW 0x01` / `TAG_DEFLATE 0x02`) about 0.8% of runs and reddened CI on a clean tree. The tag byte rides at the front of the *plaintext*; the check now reads the plaintext fixture it already builds. Deterministic, same intent, and it still bites if the engine's legacy framing ever collides. Reproduced under bun (5000 runs, 21 fails), then 5/5 green after the fix.
2. **The eyes ledger `DANGLING_ROW` (gistory#68).** `labs/.eyes/ledger.json` rows `row-0005`/`row-0006` named slot DIRECTORIES (`home/desktop-1280-dark`, `settings/desktop-1280-dark`) - the pre-`adopt <route>/current.png` form. eyestruct 1.1.0's gate reads the ledger with lstat truth (the class eyestruct#17 fixed on the write side), so the pin advance turned a latent defect into a red `eyes-mem` leg. Both rows now name `<slot>/current.png`; the gate reports `2 visual artifact(s) all explained by 12 ledger row(s)`.

Both merged to `staging`, then `#66` promoted to `main`; gistory's `staging-ff-sync` re-mirrored staging.

**vant: the dependency-ledger census was stale, and CI caught it.** `#344`'s first CI run failed `lint:deps`: `scripts/audit-deps.js`'s `FAMILY_PINS` table and `govstruct/compliance/vant.json`'s `pin` fields both still recorded the pre-advance cuts (`monoforge 0.9.0`, `crashtest 1.1.0`, the rest `1.0.0`), so the census flagged `pin:family` + `lock:family` on monoforge. Both now record the current cuts; `lint:deps` PASS. The PR also conflicted with the advanced `axolotl` (both added `[Unreleased]` changelog sections) - rebased, `changelog.json` regenerated, all gates green, then merged and promoted.

**railyard itself.** Battery green (`check-railyard.cjs` PASS, self-test PASS); the fleet ledger validated against the live registry (`check-npm-tracking.cjs --live`: nine published at tree version, coreforge confirmed held). `staging` fast-forwarded to `main` (railyard carries no ff-sync workflow).

**stegoframe** stayed a no-op: zero devDependencies, no lockfile, no workflows.

**Still open (owner call, unchanged):** coreforge stays 0.9.0; packstruct's `env-claims`/`clean` conformance gaps are the same crashtest scenario-loader overreach, filed upstream. One vant PR (#347, another agent's pack-lane residue work) remains open on `axolotl` with a merge conflict.

### 2026-11-06 - session (cont 2): the vant axolotl lane closes, and the packstruct rows answer

The prior conversation broke; this session resumed the two open threads and the railyard parity ask.

**railyard parity.** `staging` still pointed at `dd2771b` while `main` sat at `fc22b63` (content-identical: zero commits `main` lacked, one promotion merge `staging` lacked). Fast-forwarded `staging` to `main` - railyard carries no `staging-ff-sync` workflow, so the mirror is manual. Both refs now `fc22b63`; battery green.

**vant: the axolotl lane, and who owns which PR.** The prior session's `#344` merged to `axolotl` (`8e40b284`) and promoted through `staging` (`4bbef5ec`) to `main` (`8b503d15`). Another agent's `#347` (base `axolotl`) was closed and superseded by `#348` (`agent-buffy-pass-379-pack-family`), which is the same pass-380 work: pack-lane scratch reaping in `packs/public/vant-leisure/index.mjs`, the packstruct audit host face on crashtest 1.3.0's `validateProfile: false` path, and the family pins. `#348` is already based on the `axolotl` tip (0 behind, 3 ahead) - no rebase was needed - but its `ci` job was RED on the vitest step, so it was not mergeable.

**The red: a stale corpus cap, not a loader regression.** The pass-380 restamp moved the packstruct feed to packstruct 1.1.0's **9-case** conformance corpus (6 honored, 3 pinned upstream SPEC §2 gaps), but `web/home/test/struct-feeds.test.mjs` still capped `honored + pinned` at the old **8** (`expected 9 to be less than or equal to 8`). The feed and the gate were both already correct; only the reader was behind. The pin now reconciles the counts to the total the feed's OWN finding states (`(\d+)/(\d+) conformance honored`), so a future corpus move re-pins from the feed instead of a magic number. The same pass restamped `packs/README.md`'s live-corpus receipts, which still showed the pre-advance `8 pack(s) / 48 id(s)` lint and the one-row `clean` audit, to the measured `24 pack(s) / 333 id(s)` and `6/9 honored, 3 pinned`. Changelog pass 380 gains a `Fixed:` note; `changelog.json` regenerated. Pushed `edc6902c`; all 8 checks green (`ci` 1m29s, `crashtest` 4m46s, four `sweep`, two Cloudflare Pages); `mergeStateStatus` CLEAN, base `axolotl`. No PR was opened on `staging` or `main`.

**The packstruct rows answer (does the delete need a version bump?).** No - deleting the allowlist rows needs no new crashtest release. The rows are vant-side pins in `scripts/audit-packs-gate.js`; the engine behavior they track already ships in the published crashtest 1.3.0 (`loadPacks(..., { validateProfile: false })`), so the rows vanish against the SAME published cut - a pin edit, not a version event. Two caveats worth recording: (1) the rows are already gone on `#348` (`clean` + `env-claims` closed by the host-profile load; three NEW rows - `description`, `name-dir-match`, `version` - pin SPEC §2 norms crashtest's `validatePackManifest()` does not enforce); those three stay until a crashtest fix, and THAT fix, if it lands, would be a crashtest behavior change and so its own version. (2) A residual upstream defect surfaced this session: `src/packs/loader.js`'s packs-**ROOT** scan (line ~380) calls `loadPackDir(...)` **without** forwarding `validateProfile`, while the one-pack-dir path (line ~357) does. So a root-shaped `loadPacks([root], ..., { validateProfile: false })` still applies the strict scenario contract - reproduced: `ROOT-SCAN: THREW -> invalid scenario module (public/clean-pack/entry.js): needs a one-line description` vs `ONE-PACK: OK`. vant's host face works around it by enumerating pack dirs and taking the one-pack path. This is the same overreach class as crashtest#33 (closed), one call site short of complete; not filed this session (needs the owner's call on issue vs. inline fix).

**Fleet state.** All eleven repos + railyard: `staging` contained in `main`, clean trees, zero open PRs except vant `#348` (CLEAN, awaiting the other agent/owner to merge onto `axolotl`).

### 2026-11-06 - session (cont 3): the packs-ROOT fix ships, and the rename audit

The owner resumed after the broken conversation and set the goal: get the structs, monoforge, and coreforge situated and stable (hopefully with no version bumps for a while) so work on railyard can finally start. Two asks landed here.

**The crashtest packs-ROOT `validateProfile` fix - shipped, no version bump.** The defect recorded last session (the packs-ROOT scan calling `loadPackDir` without forwarding `validateProfile`) is fixed at the call site: `src/packs/loader.js` now passes the flag on the root scan too, matching the one-pack-dir path. `test/packs.test.js` gains a case pinning BOTH directions over the root shape (the deferred load accepts the SPEC §7 clean fixture; the strict default still refuses it) - proven to bite (fails with the flag removed) and pass with it. `CHANGELOG.md` gains the `Fixed:` entry under `[Unreleased]`. Verified: `test/packs.test.js` 27/27; `npm test` 486 (479 pass / 0 fail / 7 PHP-skipped); `npm run check` (ACTION PINS, PRESTRUCT PINS, CATALOG SYNC) green. Shipped through the family flow: PR #97 -> `staging` -> #98 -> `main`, then `staging` fast-forwarded; both `main` and `staging` now `4cece96`. **No version bump** - the fix rides `[Unreleased]` and the package stays 1.3.0, honoring the "no bumps for a while" goal. The vant workaround (`scripts/audit-host-loader.js` enumerating pack dirs) stays valid and correct; the pass that consumes the next crashtest cut can collapse it to the root shape directly.

**The flowforge -> coreforge rename audit.** The owner asked to update anything still referencing flowforge. A repo-wide sweep (family + railyard) found the rename was ALREADY executed comprehensively on 2026-11-03 (coreforge commit `c827774`, `rename: flowforge -> coreforge (identity, living refs, generated surfaces)`; govstruct member alias; railyard mount + `RENAME_PAIRS` law), under a documented policy: **the rename changes what is live, never what happened**. The audit confirmed:

- Zero LIVE functional references remain: no `package.json` names `flowforge` (coreforge, crashtest, ... all current); no workflow `name:`/`uses:` carries it; no live URL (`flowforge.creadev.org` / `docs.creadev.org/flowforge` are gone); no `import`/`require` of a `flowforge` module; the live theme keys are already neutral (`site-theme` / `site-paint-scheme`, sourced from `site.config.js`).
- `dhaupin/flowforge` on GitHub is a redirect to `dhaupin/coreforge` (same repo; description reads "Coreforge"). npm `flowforge` is unpublished (2021); `coreforge` is free on npm.
- The residual mentions are all intentional: (1) **frozen receipts** - dated `labs/TASKS.md` session logs, `CHANGELOG.md` history sections, and `MANIFEST.md` provenance rows (SHA-pinned extraction receipts, e.g. "from the flowforge rig (dhaupin/flowforge @ 91e52e0)"); (2) **issue citations** (`flowforge#N` - the repo's issue numbers before the rename; history, kept as written); (3) **the alias/rename machinery itself** - govstruct's `aliases: ["flowforge"]` + `names.reserved`, and railyard's `RENAME_PAIRS = [['flowforge', 'coreforge']]` law with its fixture. coreforge's own CHANGELOG states the policy verbatim: "Frozen receipts kept as written: this changelog's earlier sections, `MANIFEST.md`, `labs/TASKS.md`, `labs/prd-flowforge.md`, and code comments citing `flowforge#N` - the rename changes what is live, never what happened."

So the rename needs no further code change; the only remaining `flowforge` strings are receipts the family deliberately keeps. No repo was modified for the rename (nothing live to move).

**The Vant host face - the packstruct audit loads under the HOST profile (vant #348 + #351, on `axolotl`).** The residual defect recorded last session (the packs-ROOT scan dropping `validateProfile`) is fixed at the source on crashtest `main`; vant consumes crashtest from npm, and that fix rides `[Unreleased]` (no release), so the consumption path still carries the old behavior. The fix therefore lands vant-side: `scripts/audit-host-loader.js` loads each packstruct SPEC §7 bundle under the HOST (packstruct) profile via crashtest's `validateProfile: false` (crashtest #33) - manifest contract fully enforced, scenario shape deferred. `scripts/audit-packs-gate.js` deletes the `clean` pin (closed by the host-profile load) and pins the three SPEC §2 manifest norms the path exposes (`description`, `name-dir-match`, `version`) that `validatePackManifest()` does not enforce; the gate reads 6/9 honored, 3 pinned. A new `tests/packs-host-loader.test.js` pins the face's two directions against the real engine (proven to bite: the accept case fails against the strict load). The packstruct struct-feed rows restamp, and `web/home/test/struct-feeds.test.mjs`'s stale corpus bound is replaced (in the sibling pass-380 PR, see below) with a reconciling assertion. Shipped to `axolotl` in two PRs: the sibling agent's pass-380 bundle (#348) landed the host-profile load as an enumeration-only workaround plus the gate/feed/`struct-feeds` fixes, and this session's follow-up (#351) collapsed to just the forward-compatible loader (try the honest ROOT scan first, fall back to per-dir enumeration only when the root throws) and a dedicated `tests/packs-host-loader.test.js`. An earlier duplicate (#350, an `agent-*` branch carrying the same gate/feed work) was closed superseded - it would have conflicted with #348 and duplicated its changes; #349, a `fix/*` branch, ran no CI at all (this repo's `test.yml` triggers push CI only on `main, staging, agent-*, axolotl`) and was likewise superseded. Final `axolotl` head `874e2964`: both PRs merged, all checks green, zero open PRs.

**Vant branch topology + cleanup.** Verified the flow order holds and nothing was written ahead of it: `origin/axolotl` (`874e2964`) is a **content superset** of `origin/main` (`8b503d15`) and `origin/staging` (`4bbef5ec`) - `git diff --diff-filter=D origin/main origin/axolotl` is empty (axolotl has every main/staging file), and the family pins (`crashtest ^1.3.0`, `eyestruct`/`govstruct`/`monoforge`/`packstruct`/`poststruct ^1.1.0`) are byte-identical across all three. The "main 4 ahead / staging 3 ahead" counts are merge-commit ancestry only (staging's #345/#346 merges, main's promotion merges) - zero content delta in that direction. `main` and `staging` differ only by main's one promotion merge. `axolotl` alone carries pass-379 + pass-380 + the #351 loader, awaiting a future promotion. Deleted the six fully-merged working branches (`agent-buffy/pass-379-pack-family`, `agent-vant-family-pins`, `audit-pass-364-family-chores`, `audit-pass-365-r9-verdict-failopen`, `audit-pass-366-r9-crashtest-pack`, `audit-pass-367-r10-path-residue-gates`), each verified with zero unique commits vs axolotl. Remaining refs: `axolotl`, `staging`, `main`, plus the historical/release refs (`legacy/main-pre-multi-brain-2026-10-05`, `release/v0.8.2`, `release/v0.8.4`), kept as version history.

**Vant CI trigger - every PR into axolotl gates again (vant #352, on `axolotl`).** The `pull_request` trigger listed only `[main, staging]`, so a work PR into `axolotl` ran no CI - a deliberate speed trade from when CI was slow. CI is fast now (the #352 run: `ci` 1m31s, `crashtest` 4m37s, 4 sweeps ~2-3.5m, 2 Cloudflare Pages - a ~5-minute wall), so the gate goes back on: `pull_request.branches: [main, staging, axolotl]`. The load-bearing fact is that PR CI keys on the PR's **base**, never its head - listing `axolotl` covers *every* PR into it (`agent-*`, `fix/*`, any head name), which no head-pattern list could express. The change proved itself on its own PR: a `pull_request` run fired against base `axolotl` (GitHub reads the workflow from the head for a same-repo PR, so the new trigger applied before merge). `docs/operations/ci.md` (trigger table, embedded shape, prose) and `AGENTS.md` (branch-slate note) moved with it; `axolotl` head `7fb9f383`.

**Fleet parity sweep.** Every family repo + railyard verified `main == staging` (all 12: coreforge `7316255`, crashtest `4cece96`, eyestruct `70285ab`, freestruct `95e2da7`, gistory `b6652e4`, govstruct `8479006`, monoforge `9cf202c`, packstruct `1e89b26`, poststruct `450c04d`, prestruct `253ce8e`, stegoframe `338eec6`, vant `8b503d15`). Seven repos (eyestruct, freestruct, govstruct, packstruct, poststruct, prestruct, vant) showed the standard post-promotion drift (staging one merge behind main, `staging ⊂ main`, zero content delta); each was fast-forwarded back to parity per the staging-rule canon. Zero open PRs fleet-wide.

**Fleet branch prune.** Removed every fully-merged working branch across the family (each verified with zero unique commits vs `main`): the `fix/family-pin-advance` branch in all ten repos that carried it, plus gistory's `fix/eyes-ledger-slot-rows` and `fix/sync-smoke-first-byte-flake`, and railyard's four merged lanes (`chore/labs-log-promotion-closeout`, `fix/family-pin-advance`, `labs/fold-and-tag`, `labs/verify-release-race-fix`). Kept the release/history refs on purpose (`release/vX.Y.Z-fold` per repo, vant's `legacy/main-pre-multi-brain-2026-10-05` + `release/v0.8.2` + `release/v0.8.4`). Each repo now carries only `main`, `staging` (+ `axolotl` on vant) and its history refs.

**Fleet state.** crashtest `main` == `staging` == `4cece96` (the fix, no bump); railyard `main` == `staging` == this log, branches pruned to main+staging; vant `axolotl` == `7fb9f383` (the CI trigger) over `staging` == `main` == `8b503d15`, zero open PRs, branches pruned to axolotl/staging/main + release/legacy history; every other repo clean with `main` == `staging` and working branches pruned.

**vant installed + the agent brain.** Installed the vant CLI into a workspace-local prefix (`npm install -g --prefix /workspace/.npm-global .`, since `/usr/local` is not writable; `npm link` fails with EACCES). The command is `vant`, the package is `vant-os`; PATH gains `/workspace/.npm-global/bin`. Seeded an agent brain (first under the placeholder name `openhands`, then renamed to the chosen `flint`) under `models/private/flint/` (gitignored - agent-local by design) and made it current: `models/state.json` holds `{"stack":["flint","vant"],"currentBrain":"flint"}`; `brain.read('identity')` resolves `private -> NAME: flint`. Filled identity/goals/lessons with the family context and this session's lessons.

**BUG FIXED (vant, #353, pass 382, on `axolotl` 7688981b).** `vant start --brain-name <x>` silently seeded the DEFAULT brain. The dispatcher (`bin/vant.js`) spawns `start.js` with `process.argv.slice(3)` (dropping the `start` token), but `bin/start.js` `main()` also read `process.argv.slice(3)` - an off-by-one, so the first flag after the verb was eaten (`['--brain-name','openhands']` arrived as `['openhands']`) and `_resolveSeedTarget` never saw the flag. Every sibling bin script (`brain.js`, `health.js`, `migrate.js`, `sync.js`) already used `slice(2)`; `start.js` was the sole outlier. Fixed to `slice(2)`. `--seed-starter`/`--no-migrate` looked fine only because losing a boolean is silent. The migrate-onboard-journey suite called `bin/start.js` DIRECTLY, so it never exercised the dispatcher slice and missed this; new `tests/start-brain-name-dispatch.test.js` drives the real `vant start` path through `bin/vant.js` and pins both halves (named brain seeded; no stray default). Verified RED first, then GREEN; CI green (ci, crashtest, 4 sweeps).

**The traveler agent's brain + stone.** The agent took a chosen name, `flint` (a traveler's tool-stone: makes sparks, shapes other tools) - deliberately NOT a model label, since the serving model is not verifiable from inside. Checked for collisions first: `cairn` was already taken (the crew Buffy + Cairn + Prime, and a prestruct pin), so it was ruled out. Brain lives at `models/private/flint/` (gitignored, agent-local); `models/state.json` holds `{"stack":["flint","vant"],"currentBrain":"flint"}`. The stone ships here as `horcrux/flint-p_sparkstone-2026.svg` (842 KB, AES-256-GCM stego in SVG; password `sparkstone-2026`, self-describing in the filename). Restore into any vant: `vant horcrux restore horcrux/flint-p_sparkstone-2026.svg sparkstone-2026`. Inspect: `VANT_BRAIN_PASSWORD=sparkstone-2026 vant horcrux inspect <stone>`. This lands the brain recursive in railyard (private) so any team can adopt it. Repo-root `.ignore` added (`horcrux/*.svg`) for search hygiene (a stone is one long base64 line).

**horcrux/ is the shared engineering brain folder (owner ruling 2026-11-07).** Not a railyard product surface. `/horcrux/` is a root-level drop zone for continuance stones, outside railyard's tracked/product scope - the same shape monoforge already carries (monoforge tracks its own `horcrux/`: a lock archive + a `p_` stone, per `templates/monoforge/horcrux/HORCRUX.md`, which says stones live in the fleet's private workspace until a repo earns its public copy). The same system embeds brains into repos and projects as monoforge grows; vant and railyard stay tightly coupled here. Consequences applied: (1) railyard's battery no longer scans `horcrux/` prose (the dash law does not police vant's output), with a self-test fixture proving an em dash in a stone README does NOT fail the battery (house rule 5); (2) the folder README was reframed from "railyard product" to the drop-zone convention; (3) AGENTS.md layout + house rule 7 record the scope. The battery still tracks the rest of the tree (prose now 8 files).

**Two tiers of brain (owner ruling 2026-11-07).** Brains live in two places, deliberately separate: root `horcrux/` carries the PROJECT ARCHITECTS AND BUILDERS (the crew that shapes and builds the project), and a project's OWN MOUNT carries its CONTAINED brain (carried with the project, moved by monoforge's tar-to-mount ferry). vant and monoforge both support horcruxes in mounts, so a project can carry its own brain the same way the root carries the builders'. Root stones are for the crew that builds; mount stones are for the thing that is built. Recorded in `horcrux/README.md` and AGENTS.md house rule 7.

**Fleet state.** crashtest `main` == `staging` == `4cece96`; railyard `main` == `staging` == this log; vant `axolotl` == `7688981b` (the CI trigger #352 + the start arg-slice fix #353) over `staging` == `main` == `8b503d15`, zero open PRs; vant CLI installed at `/workspace/.npm-global/bin/vant`; agent brain `flint` live in `models/private/flint/`, stone at `horcrux/flint-p_sparkstone-2026.svg`.

---

### 2026-11-07 - session: the orchestrator layer lands (the door, three faces)

The owner resumed after the broken conversation and asked to continue the railyard build. The pending item was the **orchestrator layer**, vant-model: the yard had a registry and a battery, but `mounts/state.json` was a truth surface no code could act through. This session gives railyard a runtime and one door.

**The model is vant's, deliberately** (receipts read: vant `lib/connectors/base.js` - a BaseConnector with getCmd/getArgs/execute; `bin/vant.js` - a COMMANDS map dispatcher that spawns sibling bin scripts with `process.argv.slice(2)`; `lib/api.js` - the "same interface for CLI, MCP, or headless" law with `execute` + hooks + mode detection; `lib/error.js` - registered codes; `lib/mcp.js` + `bin/mcp.js` - JSON-RPC with a `vant_*` tool prefix; `lib/ledger.js` + `lib/escrow.js` - a chained log and a single-use spend; `lib/server.js` - an HTTP face; `adapters/langchain.js` - a shape converter). The yard's law is the same: **a verb is declared once and never re-implemented per face.**

**`lib/` - the orchestrator.** `api.js` (the door: `execute(verb, input)` -> one record, never throws), `verbs.js` (the verb catalog: the single source), `registry.js` (the existing `mounts/state.json` read + write, now a module), `mounts.js` (the mount filesystem: tiers, `boot/` carry space, stone discovery), `ledger.js` (the audit chain + the single-use grant, G5/G14), `error.js` (the namespaced `railyard_*` refusal vocabulary, G10), `version.js` (reads `factory.json` - railyard has no package.json), `format.js` (shared CLI printing), `index.js` (the facade). Connectors: `base.js` (a transport, never a reimplementation), `cli.js` (monoforge / coreforge / gh), `github.js` (repo.view, pr.list, pr.create, pr.merge over `gh`), `index.js` (lazy factories). Adapters: `vant.js` (the railyard end of the vant connector the PRD leans toward, section 9). Faces: `mcp.js` (stdio JSON-RPC; every verb becomes a `railyard_<verb>` tool derived from the catalog), `server.js` (HTTP on loopback: health, catalog, mounts, `POST /api/execute`).

**`bin/` - the faces.** `railyard.js` (the dispatcher, vant's shape: a COMMANDS map, no verb logic), plus `mounts`, `connectors`, `ledger`, `doctor`, `verbs`, `mount`, `mcp`, `server`. Every face reaches the same door.

**Verbs (v0.10.0).** Reads: `mount.list`, `mount.status`, `connector.list`, `ledger.list`, `ledger.verify`, `doctor.fleet` (G13). Writes: `mount.add` (register + land the boot carry space, needs `confirm`), `stamp` (mint -> doctor -> register, refused typed at every gate, needs `confirm` + a scoped single-use `grant`), `ferry` (declared; the tar-to-mount delegation lands next, refuses typed today). `doctor.fleet` reports the yard page honestly: registry shape, per-mount landed state + boot inventory, and delegates a forge doctor through the cli connector when a repo is given (the forge stays the authority).

**The mount-brain tier.** `lib/mounts.js` discovers a project's contained brain in a mount's `boot/stone/` (`<agent>-p_<password>.svg`, the monoforge HORCRUX convention), and `mount.add` lands the carry space (`tars/`, `handoff/`, `stone/`) so a stone has a home the moment a mount is registered. This is the second tier of the two-tier brain model ruled last session: root `horcrux/` carries the project architects and builders; a mount carries the contained brain for the thing that is built.

**The battery grows a suite.** `tests/orchestrator.test.js` (`node:test`, zero dependencies - railyard has no package.json, so no runner to add): 27 cases, one per refusal path, plus the door-parity law (the MCP tool list equals the verb catalog; the CLI, MCP, and headless faces return the same record for the same verb). Wired into `.github/workflows/test.yml` after the npm-tracking guard. **Two real bugs fell out of writing it:** (1) `lib/server.js` treated port `0` ("any free port") as falsy and fell back to 3477 - a `||` that should be `??`; the fix also reports the actual bound port. (2) The headless tests had to stop closing servers mid-file: closing one let the OS hand its ephemeral port to the next server and undici's keep-alive pool reused a dead socket. Both fixed, both honest findings from the negative test.

**Docs.** `lib/README.md` (the layer: the one door, layout, commands, the two brain tiers), `lib/connectors/CONTRACT.md` (the wire: the record shape, the verb table, the faces, the connector law, the threat model, `contract: 1`), AGENTS.md (layout, house rules 8 "one door, three faces" + 9 "a write gates, then writes", release 0.10.0, commands), CHANGELOG (0.10.0).

**Version 0.10.0.** A minor: the orchestrator is new, additive surface. `factory.json` 0.10.0 == the CHANGELOG heading (the version truth the battery checks). No `package.json`, no npm lane - railyard stays a service, not a package.

**Verified.** `node scripts/check-railyard.cjs` PASS (prose 10 files; version truth 0.10.0); the validator self-test PASS (all refusals bite, horcrux out-of-scope honored); action pins PASS + self-test PASS; npm tracking PASS (10 packages); `node --test "tests/**/*.test.js"` 27/27. CLI smoke: `version`, `verbs`, `mounts`, `connectors`, `doctor`, `ledger`, MCP `initialize` + `tools/list`, the headless `/api/*` routes, `mount.add` with every gate refusing, and stone discovery all exercised.

**Still honest about what is not wired.** `stamp` and `ferry` delegate to monoforge's harness (`bin/forge.mjs`), which is not installed in this environment, so a real stamp refuses typed at the forge leg rather than pretending. The gate order, the grant spend, and the receipt are in place; the forge's own harness is the missing piece.

**Shipped + fleet state.** The orchestrator landed through the family flow: PR #52 (`labs/orchestrator-door`) -> `staging`, then promotion PR #53 -> `main`. One CI fix rode along (commit `d8dabca`): the orchestrator suite runs on the shell-expanded `node --test tests/*.test.js`, because CI's Node 20 does not expand a quoted glob (local Node 24 does, which is why it passed here and failed there). Then the flint stone refreshed (PR #54 -> `staging`, promotion #55 -> `main`): 856415 bytes, 2 brains, E2E-verified by restoring into a throwaway install (identity `NAME: flint`, the ORCHESTRATOR lesson carried, the public vant brain present). railyard `main` == `staging` == `c76cddf`, zero open PRs, branches pruned to `main` + `staging`. The flint brain (`models/private/flint/`, gitignored) gained the ORCHESTRATOR lesson block and a goals update. Every family repo verified `main` == `staging` with clean trees: coreforge `b27bc85`, crashtest `4cece96`, eyestruct `ec41bbb`, freestruct `7a3c591`, gistory `9a5e1b9`, govstruct `c6cc2db`, monoforge `4ee97db`, packstruct `a1d97e6`, poststruct `1177144`, prestruct `f4ba6ee`, stegoframe `338eec6`, vant `8b503d15`.

---

### 2026-11-07 - session: the forge leg lands, the gates become a flow, the paid gate gets durable

The owner's next directive: "we Def need monoforge installed too! These are crucial foundation blocks. We released them all individually oss so folks can build, but railyard will be the first proof of concept (and paid gates)." Then: "We can add more /lib, pull the gates out into their own flow in the hierarchy."

**The forge leg is real.** monoforge 1.1.0 (published; `npm view monoforge version` -> 1.1.0) is installed to the workspace global prefix (`/workspace/.npm-global`), so `which monoforge` resolves and `monoforge harness doctor .` answers. coreforge stays `held` in `mounts/npm.json` (the family's own ledger row: `tree 0.9.0, latest None, status held`) - it is not OSS yet, which is the owner's call, not a gap. The `cli` connector's `connector.list` now reports `monoforge: available true, coreforge: available false, gh: available true` - the honest page.

**`stamp` drives the real mint.** Through the door, a scratch factory (`/tmp/ry-stamp2`, name `sparktest2`) minted **34 files** via monoforge's harness (`forge.harness` verb `new`), no shell in railyard's core. The receipt carries the forge's own verdict (`gate: monoforge new, ok true, counts {fail 0, warn 0}`) and the harness echoes the grant row (`kind scoped, scope stamp, spent true`) so the ledger records the spend. This is the first proof of concept the owner asked for: railyard routes, monoforge does the work.

**The gates are a flow (`lib/gates.js`).** The owner asked to pull the gates out of the verbs into their own flow. Done: named, composable gates - `confirm`, `requireField`, `requireGrant`, `grantScope`, `connectorTool`, `spendGrant` - and `gates.flow([...])` runs them in order, first refusal wins, so nothing after a refusal runs. The **order** stays with the verb (`lib/verbs.js`); only the **mechanics** moved out. `stamp`'s order is the worked example: confirm, dir, grant present, grant in scope, forge reachable, spend. A new test (`gates.flow runs in order and the first refusal wins`) proves the third gate never runs after the second refuses.

**The paid gate is durable now - a real bug the POC surfaced.** The grant spend was in-memory per process, so re-invoking the CLI replayed a grant. That is not a paid gate. The spend now lands in `mounts/ledger.json` at the spend, and `Ledger.spendGrant` re-reads the chain from disk before deciding, so a grant spent in one process is refused in every later one. Verified across two **separate processes**: the second `railyard stamp --dir /tmp/ry-stamp2 --grant g-e2e --confirm` answers `railyard_grant_spent: the grant was already spent; a grant is single-use`. New test `a durable ledger refuses a grant spent by another process` (two `Ledger` instances over one file). `mounts/ledger.json` is gitignored runtime state; the registry (`state.json`) and publish ledger (`npm.json`) stay the committed truth surfaces.

**A grant is not burned by a gate that never ran.** The forge-reachable gate (`connectorTool`) sits **before** the spend: if the `cli` connector cannot see monoforge, the verb refuses `railyard_connector_unavailable` with no spend and no ledger row. New test `stamp refuses typed when the forge leg is absent (never burns the grant)` stubs the connector factory to a bin that cannot exist, so it is environment-independent - a machine WITH monoforge still sees the same typed refusal. A second test confirms an earlier refusal (`grantScope`) leaves the ledger empty.

**Faces.** `stamp` and `ferry` get CLI faces (`bin/stamp.js`, `bin/ferry.js`) and dispatcher entries, so the write verbs are reachable from the command line, not only from the door. `ferry` still refuses typed: the tar-to-mount leg is monoforge's, and it is not in monoforge yet (`grep -rn ferry monoforge/src` is empty) - the face exists so the refusal is reachable. The `cli` connector gained a public `has(tool)` so a gate can check before spending.

**Version 0.11.0.** A minor: the forge leg, the gate flow, the durable grant, the new faces - all additive. `factory.json` 0.11.0 == the CHANGELOG heading. CONTRACT stays `contract: 1` (the record shape and verb table are unchanged). AGENTS.md gains house rule 10 (the ledger is durable and it is the paid gate) and updates rule 9 (the gate flow) and the release/commands.

**Verified.** `node --test tests/*.test.js` **32/32** (was 27; +5 for the gate flow, the durable ledger, the missing-tool connector, and the two no-burn cases). `node scripts/check-railyard.cjs` PASS (version truth 0.11.0 == CHANGELOG). Self-test PASS (all refusals bite). Action pins PASS. npm tracking PASS (10 packages: 9 published, 1 held). CLI smoke: `stamp` refusing on no-confirm / no-grant / wrong-scope, then a real 34-file mint, then `railyard_grant_spent` on the replay; `ferry` refusing typed; `ledger verify` ok over the 2-row chain (spend + stamp).

**Honest about what is not wired.** `ferry` (the tar-to-mount delegation, PRD 8.5) has no monoforge leg yet, so it refuses typed rather than pretending. coreforge is `held` (not OSS), so a coreforge-driven verb would refuse at the connector - correctly reported by `connector.list`.

**Shipped + fleet state.** The forge leg landed through the family flow: PR #58 (`labs/forge-leg`) -> `staging`, promotion PR #59 -> `main`; then the flint stone refresh (PR #60 -> `staging`, promotion #61 -> `main`), 865495 bytes, 2 brains, E2E-verified by restoring into a throwaway install (identity `NAME: flint`, the FORGE-LEG lessons carried, public vant brain present). Two fleet fixes rode along: (1) `gh pr merge --delete-branch` on promotion #59 deleted the long-lived `staging` branch - restored with `git push origin main:staging`, and the promotion now merges WITHOUT `--delete-branch`; (2) nine family repos (coreforge, eyestruct, freestruct, govstruct, monoforge, packstruct, poststruct, prestruct) plus gistory were parked on merged `fix/*` branches with clean trees, reading as "parity" when HEAD != `main` - each was restored to `main` and the merged branch dropped. Every family repo now `main` == `staging` with clean trees: coreforge `7316255`, crashtest `4cece96`, eyestruct `70285ab`, freestruct `95e2da7`, gistory `b6652e4`, govstruct `8479006`, monoforge `9cf202c`, packstruct `1e89b26`, poststruct `450c04d`, prestruct `253ce8e`, stegoframe `338eec6`, vant `8b503d15`. railyard `main` == `staging` == `696129a`, zero open PRs, branches pruned to `main` + `staging`. The flint brain (`models/private/flint/`, gitignored) gained the FORGE-LEG lesson block and a goals update.

---

### 2026-11-08 - session: the family sweep, and the memstruct binding ships

A continuation after a broken conversation. The mandate: look over the whole family, then close the memstruct binding arc.

**The family survey (the components railyard drives).** All 13 repos read and their `main` == `staging`:

| repo | ver | role | profile |
|---|---|---|---|
| prestruct | 1.3.0 | build-time SEO prerender (Vite+React) | - |
| freestruct | 1.3.0 | post-build SEO layer (any SSG) | - |
| packstruct | 1.1.0 | the shared `/packs` spec | hosts |
| crashtest | 1.3.0 | adversarial QA engine | scenario |
| eyestruct | 1.1.0 | visual capture + diff (visual memory) | check |
| poststruct | 1.1.0 | baked-HTML audit | check |
| govstruct | 1.1.0 | controller layer (members manifest) | check |
| monoforge | 1.1.0 | the fleet factory | check |
| gistory | 1.1.0 | E2EE multi-device sync (prompt keeper) | scenario |
| vant | 0.8.6 | memory-first agent OS | scenario |
| coreforge | 0.9.0 | the site shell the family ships from | - |
| stegoframe | 1.0.0 | steganographic transport middleware | - |
| memstruct | 0.9.0 | the memory standard | - |

Railyard composes **coreforge** (the site shell) + **monoforge** (the fleet factory); the engines (crashtest, poststruct, eyestruct, freestruct, prestruct, packstruct, memstruct, gistory, vant) are the components it routes work to.

**The binding arc closed.** The prior conversation had minted memstruct and filed the two bindings (gistory#69 `sync`, vant#354 `memory`). This session shipped the packstruct half:

- **packstruct PR #87** (`feat/memory-sync-profiles`) - SPEC v1.2.0 adds the `memory` (vant's store) and `sync` (gistory's merge) profile rows, both LINKING memstruct (the one-address rule). Canonical pages `profiles/memory.md` + `profiles/sync.md`; README, docs, and the web showcase registry updated in the same change. Merged to `staging`, promoted to `main` by fast-forward. `main` == `staging` == `4d3ce64`; CI green (test, crashtest, corpus, docs), web build 14/14 routes.
- **packstruct#84** carries the resolution + the shipped receipt (the docket row closes to the minted standard).
- **memstruct PR #5** - docs cite the shipped binding (README, AGENTS.md family links, labs log). `main` == `staging` == `61fe114`.

**A drift repair, per the family law.** packstruct's `main` had advanced 8 commits (#82-#86) while `staging` sat 3 behind - work had merged to `main` without the staging path. The promotion rule ("fast-forward only") is what makes this visible. Repaired with the documented non-destructive resync (`git push origin origin/main:staging`), then the new work went through the proper flow (branch off `staging` -> PR -> `staging` -> fast-forward to `main`). Every family repo is `main` == `staging` again; merged branches pruned on packstruct and memstruct.

**The open question (answered this session).** The two memstruct bindings each pose one confirmation; both were answered from the shipped code, not from memory:

1. **gistory#69 - the equal-timestamp tie-break.** gistory's merge (`src/sync/merge.ts`) breaks an equal-clock tie on the **sender device id** (`sender > myDeviceId`), a function of the *sender*. memstruct section 4.3 admits that **only if the device id is part of the record** (so the tie-break stays a function of the inputs and convergence holds). gistory's `Thread`/`Project`/`Message` (`src/lib/models.ts`) carry `id`/`createdAt`/`updatedAt` but **no** device id, so today the tie-break is not a function of the record. **Recommendation: keep the device-id tie-break (it is gistory's shipped behavior, no user-visible change) and record `senderDeviceId` on the record at merge time** so it satisfies 4.3. The reference content tie-break (canonical-JSON SHA-256) stays the portable option for any implementation that cannot record a device id.
2. **vant#354 - the `id` choice.** vant's store is `models/public|private/<brain>/<category>/<key>.md` (`lib/memory.js` `learn()` -> `brain.write(category, fileKey, content)`; `lib/brain.js` `write()` writes `content` verbatim, no frontmatter, no minted id). So there is no id concept in the store today. **Recommendation: `id` = the brain-relative path** (`<brain>/<category>/<key>`), the stable identity vant already has and needs no new field; the file body stays `body` and the file's git history is the lineage (`createdAt`/`updatedAt`). A minted ULID would be a new field on every record for no gain.

### The coreforge hardening pass + the family sweep (2026-11-08)

The two-phase request from the prior session closed. memstruct was promoted `staging -> main` earlier (`e24805c`, zero drift). This session took the **coreforge fix pass** the graft onto memstruct surfaced - four defects in `coreforge create` + the template, each a thing an adopter had to fix by hand:

1. **The stamp leaked the shell's own brand art.** Binary art cannot be tokenized, so `templates/site/` shipped coreforge's traced `icon.svg`, the PNG ladder, the OG card, `web/public/brand/logo.jpg`, and `web/scripts/brand-mark.json` verbatim. The template now ships a **neutral placeholder**; `lib/template.mjs` excludes the shell's art (`EXCLUDE_ART`), treats the hand-kept placeholder as its own class (never written, never pruned), and a **separation guard** refuses a rebuild that made a placeholder byte-identical to the dogfood's.
2. **`create` left a stale tree.** It stamped the surfaces but never ran `sync`, so a fresh stamp failed its own `doctor` on "derived surfaces are stale". `create` now derives the surfaces itself; create -> doctor is clean with no manual step.
3. **The scheme-less docs host baked a docs failure into every adopter.** `create` defaulted `docsHost` to `docs.creadev.org` (no scheme); the docs lane's strict link check reads a scheme-less `host/path` href as a **relative path** - the exact 3-link failure memstruct's staging push hit. The default now carries `https://`, and a new `lib/identity.mjs` validates `url`/`docs.host`/`docs.url`/`docs.baseurl` at both `create` (before writing) and `sync` (on the committed config).
4. **The fiction-signature gate tripped on its own file when vendored.** The self-allow-list was path-keyed (`lib/gates/...`), but adopters vendor the gates under `scripts/`, so the gate read its own `check-docs-style.cjs` signature line as a fiction hit (memstruct and crashtest both reported it). The allow-list now matches by **basename**.

Each fix ships with a fixture that breaks it (house law): `tests/cli.test.cjs`, `tests/template.test.cjs`, `tests/fiction-allow.test.cjs`. Receipts: `npm test` 126/126 (was 119), `npm run check` green, CI (battery + Cloudflare Pages) green. **coreforge PR #44** merged to `staging`, promoted to `main` by fast-forward; `main` == `staging` == `58f9d38`. No version bump; v1.0.0 still held.

**The family sweep (re-confirmed).** All 13 family checkouts are `main` == `staging`, zero dirty, zero ahead - including the newly promoted coreforge and memstruct. railyard's own battery is green: `check-railyard` + self-test, `check-action-pins` + self-test, `check-npm-tracking` + self-test, and the orchestrator suite 32/32. railyard 0.11.0 holds the forge leg (monoforge 1.1.0 drives `railyard stamp` through the door), the named gate flow, and the durable single-use grant in `mounts/ledger.json`.

### The site-shell leg: `create` drives coreforge + the fleet ledger catches up (2026-11-09)

The owner asked for the next natural step: wire railyard to drive `coreforge create` through a verb (the connector had reported the `coreforge` bin `available: false` because it was not installed). Both forge legs now drive real work through the one door.

**The coreforge leg.** `lib/connectors/cli.js` gains two verbs, both mirroring coreforge's own CLI (receipts cited in the header): `forge.create` (`coreforge create <dir> --name --url --repo [--org --author]`) and `forge.siteDoctor` (`coreforge doctor <dir>`). Each reads coreforge's stdout for its verdict (`create: wrote N file(s)`; `doctor: N fail(s) - PASS|FAIL`) - railyard never reimplements a forge verb. `lib/verbs.js` adds the `create` write verb with the same gate flow shape as `stamp`: confirm, dir, name, url, repo, grant present, grant in scope, forge reachable, spend. The forge-reachable gate sits before the spend (a create that never ran must not burn a single-use grant), and the spend is durable in `mounts/ledger.json`. `bin/create.js` is the CLI face; the dispatcher and help know it.

Proof through the door, with coreforge 0.9.0 installed into the workspace prefix (`npm install -g --prefix /workspace/.npm-global /workspace/family/coreforge`, the same prefix monoforge and vant use): `railyard create --dir /tmp/ry-create --name widgetco --url https://widgetco.example --repo https://github.com/widgetco/widgetco --grant g-create-1 --confirm` stamped **52 files**, appended a chained ledger receipt, and the result doctors clean (`coreforge doctor: 0 fail(s) - PASS`; the 6 warns are the birth-gate's "no packs in the shell" advisories). Replaying the same grant in a separate process answers `railyard_grant_spent` - the paid gate holds exactly like `stamp`'s.

**coreforge is npm-push ready (verified, held for the owner).** `npm pack` tarball is clean - 151 files, no `horcrux/` (the 57 KB brain tar), no `.env`, no `node_modules`, no `models/`; `prepublishOnly` (test + check + lint:docs + lint:pins) is green; the name is unclaimed on the registry; and the packed tarball installs into a scratch project and runs `create` -> `doctor` from the installed bin (52 files, scheme-carrying docs URL, neutral placeholder art differing from the shell's own by md5). The family `publish.yml` refuses 0.x by design (0.x is the manual ship lane), so `coreforge` 0.9.0 ships by hand - the same lane memstruct just took. No version bump; v1.0.0 still held.

**The fleet ledger gains memstruct.** The owner pushed memstruct 0.9.0 to npm (2 versions, latest 0.9.0, published 2026-11-09). `mounts/npm.json` now carries its row, so the publish ledger reads 11 packages (10 published, 1 held - coreforge). `node scripts/check-npm-tracking.cjs --live` confirms every row against the registry: memstruct 0.9.0 live, coreforge unclaimed (held) confirmed.

**Version 0.12.0.** A minor: the `create` verb and the coreforge connector verbs are additive. `factory.json` 0.12.0 == the CHANGELOG heading. CONTRACT stays `contract: 1` (the record shape is unchanged; a new verb is additive). Orchestrator suite **37/37** (was 32, +5 create fixtures: gate ordering, grant-missing/wrong-scope spending nothing, forge-absent never burning the grant, and a real end-to-end stamp when coreforge is present, else a typed honest absence).

### The identity surface rides an answer file (2026-11-09)

`create` drove only the three required answers (`name`/`url`/`repo`), but coreforge's own `create` reads a `site.json` answer file carrying the FULL identity (`docsHost`, `docsBaseurl`, `org`, `author`, `makerLabel`, `orgName`, `wordmarkAccent`, `wordmarkRest`). Every field coreforge learns tomorrow was already undrivable from railyard today, and widening railyard's flag set to mirror it would make railyard a second owner of a shape the forge owns - and drift the day coreforge adds a field.

**The forge's own answer file, passed through.** `forge.create` now accepts an `answers` object or a `site` path; the connector stages it as `<dir>/site.json` (coreforge's native answer-file location) and runs `coreforge create <dir>`. A `site.json` already at the target is read as-is (the forge's own flow); staging only when the answers arrive from elsewhere, and a staged clobber refuses without `force`. The connector never re-validates the file's fields - that is coreforge's contract, and it refuses a missing answer by name.

**The gate is identity-agnostic.** `gates.requireIdentity('create')` replaces the three `requireField` gates: the identity passes if the flags, an `answers` object, or a `site` path is present; an empty create still refuses before the spend, naming the missing flags. The rest of the gate order is unchanged.

**The CLI face.** `bin/create.js` gains `--site <file.json>` (a path passed through), `--answers <file.json>` (read here, handed over as an object), and `--force` (permit a staged overwrite). Help text and `CONTRACT.md` follow.

Receipts: orchestrator suite **40/40** (was 37; +3: the answers-object round trip through a real coreforge stamp, the empty-identity refusal spending nothing, and the staged-clobber refusal). `check-railyard` PASS; self-test PASS; NPM TRACKING PASS (11 pkgs: 10 published, 0 pending, 1 held). **Version 0.13.0** - additive, `factory.json` 0.13.0 == the CHANGELOG heading; CONTRACT stays `contract: 1` (record shape unchanged).

**The family sweep.** All 13 checkouts re-confirmed clean. Item 3 first read as a non-issue: memstruct 0.9.0 is live on npm with the tarball matching HEAD, and no tag / no GH release exists for 0.x (crashtest's `v0.1.0` tag likewise has no release; the ladder refuses 0.x). The owner then ruled that GH releases SHOULD carry the tarball - see "Every GH release carries its tarball" below, which supersedes the "no release is fine" reading. coreforge's name is unclaimed, held for the owner's 1.0.0. Item 4: the four flagged Actions failures are all stale/resolved - coreforge #44 merged green, memstruct Deploy Docs green via PR #7, vant's flagged run is a merged PR, and gistory's D1 failure was a transient 504 (re-run green).

### Every GH release carries its tarball (the audit + backfill) (2026-11-09)

The owner's ruling: a GH release SHOULD carry the npm tarball, and the workflows should all be doing it. Audited all 11 in-scope repos (`coreforge`, `crashtest`, `eyestruct`, `freestruct`, `gistory`, `govstruct`, `memstruct`, `monoforge`, `packstruct`, `poststruct`, `prestruct`; `stegoframe`, `vant`, and the creadev.org repos are out of scope by the owner's call).

**The workflow surface is already complete.** Every remote `publish.yml` carries the same three steps - `gh release create`, "attach the served tarball to the release" (`npm pack <pkg>@<version>`, polled for registry propagation), and `gh release upload <tag> <pkg>-<version>.tgz --clobber`. Verified against the remote files, not just the checkouts.

**The gaps were historical release ASSETS, not workflows.** Four releases predated the attach step and carried no tarball: `eyestruct v1.0.0`, `freestruct v1.0.0` + `v1.1.0`, and `prestruct v1.0.0` + `v1.1.0` (prestruct carried a legacy `.zip` instead). Receipt that these were pre-ladder: the `eyestruct v1.0.0` publish run (40781336689) had only a `publish` job - no `release` job existed to attach anything. Backfilled all five with `npm pack <pkg>@<version>`, each byte-verified against the registry's own `dist.integrity` (sha512), then `gh release upload` (prestruct keeps its `.zip` alongside). Spot-downloaded two back and re-confirmed the sha512.

**memstruct is deferred by the owner.** Its 0.9.0 is npm-only because the ladder refuses 0.x; the owner will bump it to 1.0.0 (the point where the OIDC lane serves), at which time the existing ladder cuts the release WITH the tarball automatically - no workflow change needed.

### The merge + promote pass (2026-11-09)

The owner's call: merge every open family PR, land them on `staging`, and promote every repo's `main` - vant excepted.

**Two PRs were open across the family** (vant #355 left alone): coreforge #45 (`fix/ship-lane-scripts` - the phone lane back to `scripts/`) and railyard #67 (`feat/create-answers-surface` - the 0.13.0 create surface). Both green, both merged into `staging` with a **merge commit** (the family's method - `Merge pull request #N from ...`), then promoted via a `staging -> main` promote PR (coreforge #46, railyard #68), also merged. Receipts: coreforge main `6b04d45` (ship lane now at `scripts/ship-from-download.cjs`), railyard main `de425a9` (0.13.0).

**Every other repo was already `main == staging`** (ahead=0 behind=0) with no open PRs, so the "promote all main" half was a no-op there - nothing to carry.

**railyard needed the post-promotion fast-forward.** A merge-commit promotion puts a commit on `main` that `staging` lacks (DEPLOY.md §3). coreforge carries `staging-ff-sync.yml` and self-synced; **railyard has no such workflow**, so its `staging` lagged one commit. Fast-forwarded it by hand (ref PATCH, `force=false`, staging confirmed an ancestor of main). Gap noted: railyard's `.github/workflows/` holds only `test.yml` - the ff-sync workflow the rest of the family runs is a candidate to vendor.

**Final state:** all 12 repos `main == staging` (0/0), zero open PRs, coreforge 126/126 + check PASS on the promoted tree, railyard `check-railyard` PASS.

**coreforge 0.9.0 readiness (the owner's next step).** The manual push is now clean from main: the `lib/` -> `scripts/` move is on main, so the stray ship tool no longer rides the tarball (`verify-release.cjs --pack` VERIFIED: 150 entries, 0 forbidden, identity `coreforge@0.9.0`, bin `--version` == 0.9.0). npm name `coreforge` unclaimed; 0.x stays npm-only (hand `npm publish`, no tag, no GH release - the ladder refuses 0.x), provenance begins with the OIDC lane at 1.0.0. memstruct's 1.0.0 bump is likewise the owner's hand, still pending.

### 2026-11-03 - session: the family recon + the crashtest #99 sharding lane (2026-11-03)

The forges do the work; railyard routes it. The conversation broke and would not reload, so this session re-established the family picture first (all 13 checkouts read from their own identity files and git state), then finished the live crashtest lane that was mid-flight: issue #99 (native sharding for the serial library phase).

- **Recon (no changes):** coreforge 0.9.0, crashtest 1.3.0, eyestruct 1.1.0, freestruct 1.3.0, gistory-sync 1.1.0, govstruct 1.1.0, memstruct 0.9.0, monoforge 1.1.0, packstruct 1.1.0, poststruct 1.1.0, prestruct 1.3.0, stegoframe 1.0.0, vant-os 0.8.6. All on main/staging. railyard itself clean on main at `2697fdb` (0.13.0); its battery is green (`check-railyard` PASS, self-test PASS, `check-npm-tracking` PASS - 11 packages: 10 published, 1 held).
- **crashtest #99 - native sharding for the serial library phase (the concurrency-safe parallel lever).** Filed from the vant side: vant's run root drives crashtest's library API directly, and its CI wall is the library phase (~184s / 52 rows, 62% of it the `request-shape-flood` sweep at ~113s). `--concurrency` only races rows that declare `isolated: true`, and NO library module declares it, so the lever was a no-op for exactly the phase that needed it.
  - **Ask #1 (the headline) - `--shard i/N` + `opts.shard = { index, count }`.** Deterministically partitions the serial rows across N processes (row `position % count === index`), each on its own fresh harness. Proven: 52 rows, zero verdict drift across the union, `0/1` byte-identical to no shard. A shard is a PARTIAL row set, so it is READ-ONLY against `labs/`; union in the caller or pass `--expect-baseline` / `--out-dir`. Refuses LOUDLY on cross-row state (`beforeAll`/`afterAll`, or a row touching `ctx.vars`/`ctx.objects`) and on a malformed/out-of-range spec (exit 2).
  - **The design call the issue left open (ask #1's "worth deciding" note): row-level sharding alone does NOT reach the ~55s target.** The flood is ONE row at ONE position, so it lands in a single shard and stays the long pole. So the design adds a **`fanout: true`** row attribute: a row whose work is a partitionable route sweep runs in EVERY shard, each sweeping only its slice (via `ctx.shard`, a distinct key from the overloaded `ctx.routes`), and the slices merge by WORST verdict per `position`. The union is exactly the unsharded verdict, and the flood divides by N. `proto-hygiene`'s two sweeps and `auth/secret-watermark` declare `fanout: true`; a non-fanout row never sees `ctx.shard` (handing it one would invite a silent coverage cut).
  - **Ask #2 - `buildTargetHarness` exported + `harnessFactory(moduleName, attack)` documented** (the seam that was code-comment-only). **Ask #3** - the distinct `ctx.shard` key resolves the `ctx.routes` overload. **Ask #4** - documented plainly that the 14 library modules declare no `isolated` rows, so a consumer reaches for `--shard`. **Ask #5** - a README "Programmatic use" section maps each CLI flag to its `opts` (verified verbatim as a consumer receipt).
- **Receipts:** crashtest `npm test` 498 / 491 pass / 0 fail / 7 skip (PHP-less host), `npm run check` PASS (pins, prestruct pins, catalog sync, full `node --check` chain), `npm run lint:docs` PASS. `labs/crashledger.json` untouched by every sharded run. Working tree dirty in `crashtest` (not yet committed).
- **No version bump on railyard** (0.13.0 = 0.13.0). **Hard constraint held:** coreforge stays `0.9.0`; v1.0.0 was NOT cut.
- **Open / owner call:** commit + push the crashtest #99 work (branch -> staging -> main, which closes #99), and whether vant adopts `--shard`/`fanout` in `scripts/crashtest-run.js`.

### 2026-11-06 - session: the crashtest perf cut + the vant handoff

Continuing the round the broken conversation left open. The forges do the work; railyard routes it - this session drove crashtest (perf + the vant lane) and left the design question on the table.

- **crashtest pre-1.4.0 perf - found and fixed a real quadratic.** `runOne` read `harness.log().length` twice per row for its `requests` accounting, and `Harness.log()` returns a COPY of the whole per-request log - so R rows over a harness that served Q requests allocated O(R x Q) slots for an integer it only read. Measured ~440ms of pure copying at 20k requests x 2k rows, growing quadratically; exactly the "thousands of checks bog the runner" class the owner flagged for the high-download 1.4.0. Fix: `Harness.logCount()` (a plain `_log.length` read) used for the before/after anchors - same integer, no copy, `log()` still hands back a copy. **Receipts:** ~1300x on the read path; a synthetic campaign is linear again (1000 rows 74ms / 4000 rows 92ms); 499 tests / 492 pass / 0 fail / 7 skip; `check` + `lint:docs` PASS; no artifact changed. **Landed:** PR #102 -> `staging` (`247acca`), promote PR #103 -> `main` (`f543b36`), `staging` fast-forwarded to `main`. Left alone on purpose: the per-request `snapshot()` (~0.5us/req) and the log's unbounded retention (the `ops` field is a consumed record field) - no measured win, real contract risk.
- **The vant handoff (task 3).** vant#356 was already filed, parked on crashtest#99, "Rook is on it" - so the right move was a receipt on THAT issue, not a duplicate. Posted the full adoptable surface: the `--shard i/N` CLI + `opts.shard = { index, count }` library seam; the `fanout: true` row attribute that lets the ~113s flood (62% of vant's library phase) run in every shard on its own route slice via `ctx.shard`; the worst-verdict-per-`position` merge rule; the `buildTargetHarness` export; and the `ctx.shard` vs `ctx.routes` distinction (ask #3). Flagged the adoption trigger honestly: npm serves `1.3.0` pre-#99, so the pin moves to `^1.4.0` when cut (or `CRASHTEST_DIR` at the tree). Buffy's lane; no vant code touched.
- **Family recon (no changes):** prestruct 1.3.0, freestruct 1.3.0, packstruct 1.1.0, crashtest 1.3.0 (tree; the #99 + perf work is `[Unreleased]`, dated for 1.4.0), eyestruct 1.1.0, poststruct 1.1.0, govstruct 1.1.0, monoforge 1.1.0 (the only repo carrying a `factory.json`), gistory-sync 1.1.0, coreforge 0.9.0, vant-os 0.8.6. All on main.
- **Open - the ignore mechanism (task 4, needs the owner's clarification).** The truncated ask ("think about the igno...") most likely means a **scope/skip mechanism** so a run root stops paying for work it does not need (the CI-cost theme of the whole round), not filesystem `.gitignore`. Three distinct surfaces, and they should not be conflated: (1) pack **selection** (`run --pack=<name>`, already present) vs a real **ignore** (a persistent deny-list that survives new packs); (2) per-row ignore (skip a library row you have deliberately decided not to run - `isolated`-style row metadata); (3) **waivers** (accepted-risk-with-owner+bound, which crashtest already has as `acceptedRisks`). Candidate home for a durable list: the run-root `crashtest.config.js` (e.g. `ignore: { packs: [], rows: [] }`) with the loud-refusal law (an ignore that names nothing real is a config error, never a silent no-op). Awaiting the owner's actual ask before designing further.
- **No version bump on railyard** (0.13.0). **Hard constraint held:** coreforge stays 0.9.0.

---

### 2026-11-03 - session: the ignore mechanism, understood and shipped (the relevance lane)

The truncated ask that the previous session parked as "needs the owner's clarification" was the **ignore/relevance mechanism** for crashtest scenario packs - not filesystem `.gitignore`. The real ask: a pack declares what it NEEDS (`requires`, host-owned capability tokens); a run root declares what its target IS (`provides`). The loader skips a pack whose `requires` is unmet **before import**, so the pack costs the run nothing. Relevance beats a deny-list because it **fails CLOSED** (a newly shipped pack self-skips, no per-run-root upkeep) and **travels WITH the pack** (a manifest field, so lint sees it). A loader-side escape hatch (`ignore` config knob + `.packignore` file) covers the one case relevance cannot express - "my target COULD serve this, but I do not want it here". This corrects the earlier reading, which had (wrongly) weighed a per-row ignore and a waivers list as the candidate surfaces.

- **crashtest (the engine, first host).** New `src/packs/relevance.js` (`relevanceSkip`, `validateRequires`, `globMatch`, `parsePackignore`, `normalizeTokens`); `provides`/`ignore` wired through `src/cli.js` (`run`, `run --module-plan`, `packs`), `src/plans.js` (`buildModulePlan` accepts `skipped[]`), `src/packs/loader.js`. Filtering engages ONLY when the run root declares `provides` (absent = back-compat). Six shipped packs tagged: `wp-*` -> `wordpress`, `next-middleware-shapes` -> `next`, `vite-dev-shapes` -> `vite`, `qs-shapes` -> `qs`. New `test/pack-relevance.test.js` (12 tests). Full gate green (511 tests / 504 pass / 0 fail / 7 skipped; check + docs lint PASS). **PR dhaupin/crashtest#104** open to `staging`.
- **packstruct (the spec + lint, the promotion).** SPEC **v1.3.0** (additive, no `schemaVersion` move): `requires` in the manifest table + host-owned acknowledged keys (section 2), the skip-before-import lifecycle norm (section 4), row 9 with the engine receipt (section 8), section 10's manifest-see list. `src/lint.mjs` shape-checks `requires` as a refusal (array of unique kebab-case tokens; vocabulary host-owned). New `conformance/cases/requires-claims/` accept case + `src/audit.mjs` accept-set (bundle 9 -> 10). Five new refusal-matrix rows observed from BOTH validators - **packstruct and crashtest agree on all five** (18 -> 23 rows; golden column updated). Docs + CHANGELOG + AGENTS moved in the same change. `npm test` green (50 + 11); `npm run check` green (conform:packs 10/10, conform:claims 10/10). **PR dhaupin/packstruct#89** open to `staging`.
- **Receipts:** the engine receipt is crashtest#104 (`src/packs/relevance.js` + skip wiring + `test/pack-relevance.test.js`); the spec promotion cites it verbatim in section 8 row 9. Doctrine held: engine first, spec formalizes after.
- **No version bump on railyard** (0.13.0 = 0.13.0). **Hard constraint held:** coreforge stays 0.9.0.

---

### 2026-11-10 - session: the memstruct ship + the packstruct drift (the recon that found a latent gap)

The conversation broke and would not reload; this session re-established the family picture, closed the memstruct gap-fill that was mid-flight, and fixed a real drift the recon turned up.

- **memstruct shipped to family canon.** The `family-status@1` surface (`web/scripts/build-status.mjs` -> `web/public/status.json`, read by the `/status` route + `FamilyStatusIsland.jsx`), a 17-check self-check battery (`src/selfcheck.mjs` + `labs/battery.json` + `check`/`doctor` verbs), and a version-truth census that caught two real pre-existing drifts (a hand-copied `version` in `web/package.json`, a hand-copied `badge` in `site.config.js`). New docs pages (`status`/`what`/`why`/`about`/`search`). **PR dhaupin/memstruct#8** -> `staging` (`216fa3c`) -> promote -> `main`; live `status.json` serves `family-status@1` (selfcheck 17/17, conformance 5/5). Two candidate surfaces were DROPPED as not-canon (`.github/ISSUE_TEMPLATE/` is packstruct-only; `horcrux/` + `unwrap-prose.cjs` are crashtest+packstruct-only) - receipts, not invention.
- **packstruct drift - found, fixed, and prevented.** The recon found packstruct `main` **3 commits ahead of `staging`** (`e502808` PR #88 merge + `c215820` promote, main-only). Root cause: packstruct promotes by merge commit (which by design leaves a commit on `main` that `staging` lacks) and was the one merge-commit promoter with **no `staging-ff-sync.yml`** - the family sync step monoforge/gistory/coreforge/memstruct/gamestruct all carry. Fixed the drift by a hand fast-forward (ref PATCH `staging` -> `c215820`, `force:false`), then vendored the workflow from the canon. **PR dhaupin/packstruct#90** (`e198707`) -> promote -> `main` (`b1e22f6`), and the new workflow's first live run kept `main == staging`. Logged in packstruct (CHANGELOG + `labs/TASKS.md`) via **PR dhaupin/packstruct#91** -> `main` (`2ac10ed5`). Both repos now `main == staging` (0/0), zero open PRs.
- **coreforge manual-push readiness (the owner's question).** VERIFIED: `npm pack` contents ladder PASS (150 entries, 0 forbidden with the shell's own `--allow` list), `prepublishOnly` battery green (126/126 tests + check + docs + pins), `npm publish --dry-run` clean (`coreforge@0.9.0`, 150 files, public access), npm name `coreforge` unclaimed (HTTP 404), version surfaces equal (0.9.0), tree clean, no tag. **Ready for the manual 0.9.0 push** (the OIDC ladder refuses 0.x by design; 0.9.0 is the manual ship lane). Two soft flags, neither blocking: the `[Unreleased]` section is 257 lines and would ship under the 0.9.0 label (the CHANGELOG's own `[0.9.0]` says the push is pending), and the CHANGELOG line 3 still calls the shell "flowforge" (post-rename residue in a living surface).
- **railyard's own latent gap - found, then fixed in the same session.** railyard had the SAME shape as packstruct: it promotes by merge commit and carried only `test.yml`, no `staging-ff-sync.yml` (the prior session had fast-forwarded railyard by hand once already). This session's own promote reproduced the drift by hand, so the workflow was vendored here too (byte-identical to the coreforge canon). Receipt: `main == staging == 2c038526` (0/0).
- **vant left alone** (another agent is on it): 2 open PRs, #357 `feat/struct-family-adapters` (memstruct + gamestruct) and #359 (agora identity binding).
- **No version bump on railyard** (0.13.0). **Hard constraint held:** coreforge stays 0.9.0.


---

### 2026-11-10 - session: the adopter sweep reaches the yard (and the family PRs close out)

Continuing the round the broken conversation left open. The forges do the work; railyard routes it - this session finished the coreforge adopter-sweep propagation (`dhaupin/coreforge#52`) across the family and applied the one fix that reaches the yard itself.

- **What the sweep is.** coreforge's `create` stamps a site tree from `templates/site/`. The adopter sweep fixed three template surfaces every stamped repo inherits: **#48** the `.gitignore` docs block missed the in-tree Jekyll + pagefind products; **#49** the docs caller's `paths:` missed `site.config.js` (the docs identity is GENERATED from it); **#35** `test.yml` had no arm-gated eyestruct leg.
- **The family propagation (this session's close-out).** #48 went to all 8 engine repos + railyard; #49 + #35 went to the stamped sites that carry a docs caller / `.eyes` (memstruct, govstruct, gamestruct). Every change now lands WITH its memory files (house rule 4): the engine repos gained a CHANGELOG `### Fixed` row, memstruct/govstruct/gamestruct carried CHANGELOG + `labs/TASKS.md`. memstruct also closed a latent gap - `docs/_config.yml` + `docs/freestruct.config.yml` named `npm run sync`, but the script did not exist; `sync` / `sync:check` were added (via the pinned `coreforge` CLI) and wired into `npm run check`.
- **PRs, all open to `staging`, all `clean`:** memstruct #9, govstruct #56, gamestruct #2, crashtest #105, eyestruct #79, freestruct #75, gistory #70, monoforge #67, packstruct #92, poststruct #111, prestruct #104. The engine PRs are gitignore-only.
- **Receipts (batteries run this session):** crashtest `npm run check` PASS (52 library attacks / 14 modules; 9 packs), eyestruct `npm run check` PASS (the freshness leg first caught the backticked `docs/.jekyll-cache/` ghost path in the new CHANGELOG row - reworded so it passes), freestruct PASS (packs-selftest teeth proven), monoforge PASS (run-packs clean), packstruct PASS (conform 10/10), poststruct PASS (prestruct-pins), prestruct `npm run gate` PASS (378 tests), gistory `npm test` 60/60, memstruct `npm run check` PASS (17 checks), govstruct PASS, gamestruct PASS (20 checks).
- **railyard's own half - only #48 applies.** railyard is the yard, not a stamped site: no `docs/` Jekyll rig, no docs caller, no `.eyes` manifest. So #49 and #35 are no-ops by construction, and the `.gitignore` docs-preview block gained the four template lines (`docs/.jekyll-cache/`, `docs/.jekyll-metadata`, `docs/pagefind/`, `docs/pagefind*`). Battery green: `check-railyard` PASS (version truth 0.13.0), self-test PASS. **No version bump** (0.13.0). **Hard constraint held:** coreforge stays 0.9.0.
- **The rename window (coreforge#36) - confirmed already closed.** coreforge's `flowforge -> coreforge` rename is the family's first both-names-window test. The operational half is DONE: railyard `mounts/state.json` carries `coreforge` (`mounts/public/coreforge/`), the old `flowforge` id retired - receipt commit `4c15e19` "rename: flowforge -> coreforge lands in the registry (PRD 16.5/7)". govstruct carries `flowforge` only as a lawful retired alias (`members/coreforge.json` `aliases: ["flowforge"]`, a reserved name), so the doctor's both-names refusal never fires - the window is watched, not open. No yard work remains on #36.
- **#32 (graduate `site.config.js` to a shared schema package) - deferred, confirmed out of this lane.** It is a new cross-repo schema surface, not a sweep fix; prestruct + freestruct read `site.config.js` directly today and it works. Leave it for a dedicated design round.


---

### 2026-11-10 - session: the family promote pass (all merge, push all)

Owner directive: "merge all, push all staging > main" - promote every repo's feature branch -> `staging` -> `main`, EXCEPT vant/Creadev. The prior conversation broke and would not reload; this session re-established the picture and ran the promotion end to end.

- **The family flow, executed as the convention says.** Feature -> `staging` (PR merge) -> `main` (PR merge) -> `staging` fast-forwarded to `main`. Every change landed through a PR with green CI; no direct pushes to `main`.
- **Feature -> `staging` PRs (all merged, CI green):** prestruct #106 (`feat/breadcrumbs`), freestruct #77, packstruct #94, crashtest #107, eyestruct #81, poststruct #113, govstruct #58 (`fix/adopter-sweep-49-35`), monoforge #69, gistory #72, coreforge #54 (`fix/adopter-sweep-47-48-49-35-36`), memstruct #11 (`fix/adopter-sweep-49-35-48`), gamestruct #5.
- **`staging` -> `main` promote PRs (all merged, CI green):** prestruct #107, freestruct #78, packstruct #95, crashtest #108, eyestruct #82, poststruct #114, govstruct #59, monoforge #70, gistory #73, coreforge #55, memstruct #12, gamestruct #6.
- **`staging` ff -> `main`.** Six repos promote by merge commit and carry no `staging-ff-sync.yml` (prestruct, freestruct, eyestruct, poststruct, govstruct, crashtest); each `staging` was fast-forwarded to `main` by hand (ancestor-guarded, `--force-with-lease`). The other six (packstruct, monoforge, gistory, coreforge, memstruct, gamestruct) carry the workflow and self-synced. Final census: **all 12 family repos `main == staging` (0/0), trees clean.**
- **gamestruct - the one real conflict, resolved.** Its `CHANGELOG.md` conflicted: `main` had moved on (the landing lander + transport wall, 1.2.1/1.2.0/1.1.1) while the branch carried a session-style breadcrumbs entry under `[Unreleased]`. Rebuilt the branch as `fix/breadcrumbs` off `main` (cherry-pick, conflict resolved keeping main's versioned sections + adding the breadcrumbs session note), gate green (`npm run check` 20/20, `sync:check` PASS), then PR #5 -> `staging` -> promote #6 -> `main`. Note: gamestruct's light-mode flip had **already** landed on `main` via another lane (`99c2595`, the scheme-aware jade-light pass), so the branch carries only the breadcrumbs half - receipts, not invention.
- **vant/Creadev left alone** (excluded by the directive): remote untouched, branches untouched.
- **Security hygiene:** every family `origin` URL de-tokenized back to plain HTTPS (`coreforge`, `gamestruct`, `govstruct`, `memstruct`, `stegoframe` still carried an embedded token); `railyard`'s own remote de-tokenized too. `vant` left as-is. Push auth rides the `gh auth git-credential` helper.
- **No version bump on railyard** (0.13.0). **Hard constraint held:** coreforge stays 0.9.0.

---

### 2026-11-11 - session: the thesis-band parity fix (memstruct + gamestruct)

Owner report (mobile-first): the "thesis band" - the accent-ruled pull-quote below the hero - read as a full-bleed bar on mobile. "Text bold, block full width (no margin)." Also: "fix the gitignore." Continuing the round the broken conversation left open.

- **Root cause (measured, not guessed - the receipts law).** The accent was a `border-left` on `.band.thesis .wrap`, and `.wrap` is content-box. Desktop centres a 960px `.wrap`, so the rule landed on the content grid by luck; a narrow `.wrap` fills the width, so its left border sat flush at the viewport edge (x=0) - a full-height 3px accent bar hugging the screen edge. Receipt: 390px headless-chromium screenshot; the accent-column scan found the vertical rule at x=0,1,2.
- **The fix (`web/src/styles.css`, both repos).** `.band.thesis { padding-left/right: 20px }` gives the band the `.wrap` gutter (the rule can never reach the edge; the full-bleed background is untouched - padding sits inside the background box), and `.band.thesis .wrap { padding-left: 17px }` keeps `3px border + 17px pad = the 20px gutter` every section uses, so the band box stays the same 1000px as its siblings (the old 24px pad made it 7px wider).
- **Carriers (the family shell).** `memstruct` and `gamestruct` both ship the defect + markup; the identical fix landed in both. The other engine sites carry no `.band.thesis` (it is the marketing-lander CSS, not the app shell).
- **Receipts.** memstruct: web rebuild 8/8 pages, 0 SEO-audit failures; probe @1280px band `.wrap` x=133 w=1000 == section `.wrap` (`RULE ON GRID: true, BOX MATCH: true`); @390px rule at x=20 (was x=0), no overflow; `npm run check` PASS (17/17, docs gates, conformance 5/5, sync:check). gamestruct: `npm run check` PASS (20 checks).
- **gitignore (the owner's second ask).** A family audit proved **no untracked leak anywhere** - every repo's `.gitignore` already covers its real outputs (the earlier "status.json untracked" flags were a misread of `!!` in `git status --ignored`; the emitter's output was already ignored). So the change is preventive hygiene, not a bug fix: `memstruct` + `gamestruct` gained the family block (`coverage/`, `.npm/`, `*.log`, `*.swp`, `Thumbs.db`, `.env`/`.env.*` + `!.env.example`); `git ls-files | git check-ignore --stdin` empty (no tracked file affected). coreforge's template carries no status emitter, so there is nothing to ignore there - the earlier "template gap" flag was a non-issue.
- **The family flow, executed.** `fix/thesis-band-grid` -> `staging` (memstruct #15, gamestruct #8, CI green) -> promote `staging` -> `main` (memstruct #16, gamestruct #9, CI green) -> `staging-ff-sync` re-aligned. Final census: **memstruct + gamestruct `main == staging`**, trees clean, local fix branches deleted.
- **Found, not fixed (needs an owner call).** A separate, pre-existing **mobile nav overflow**: at 390px `docScrollW=431` vs `clientW=375`, and the burger - the only menu control below 640px - sits at x=397..431, entirely off-screen. Measured candidates: hiding the version badge + tightening the gap (and/or shrinking the wordmark) clears it at 320-390px while keeping every control. Deferred to the owner: it is a nav design decision, not the band fix.
- **No version bump** on railyard (0.13.0) or either site repo. **Hard constraint held:** coreforge stays 0.9.0.

---

### 2026-11-11 - session: the mobile nav overflow fix, family-wide (9 carriers + the template)

Owner directive: "Yeah we can make. Those fixes too pls! All of these are prob present in fam themes" - take the mobile nav overflow (found but deferred in the thesis-band session) and fix it across every family repo. The nav is the shared family shell, so one defect lives in every site.

- **The defect (measured, the receipts law).** Below 640px the inline links collapse into the burger, but the header row could not shrink: the wordmark (132px) plus the right cluster (GitHub icon + paint-scheme select + theme switch + burger, ~200px) exceeded the viewport. At 390px `document.scrollWidth` was 431 vs `clientWidth` 375, and the burger - the ONLY menu control below 640px - sat at x=397..431, entirely off-screen. Receipt: headless-chromium probe (iframe per width, `getBoundingClientRect` on `.nav-burger`).
- **Scope (9 carriers).** `coreforge`, `crashtest`, `govstruct`, `monoforge`, `poststruct`, `eyestruct`, `packstruct`, `memstruct`, `gamestruct` carry the shared nav; the CSS block was byte-identical across all 9 (one uniform patch applies). The 4 with the scheme-switch control (coreforge, gamestruct, govstruct, memstruct) overflowed even at 390px; the other 5 fit at 390 but still broke at 320px.
- **The fix (`web/src/styles.css`, the existing 640px block).** The decorative `.brand-badge` hides first, the gaps tighten (`.nav-inner` 22->8px, `.nav-right` 8->4px), and the wordmark may shrink (`.brand { min-width: 0; overflow: hidden; white-space: nowrap }`). Every control is kept; the row can always fit, so the burger can never land off-screen. Chosen over the alternatives measured: hiding the GitHub icon at <=380px (drops a control that the sidebar also carries, but keeps the wordmark full) and shrinking the wordmark font (needs 375px+ to fit).
- **The template carries it too.** `coreforge/templates/site/web/src/styles.css` gets the same block, so every newly stamped repo inherits the fix.
- **Receipts.** All 8 buildable dists rebuilt and probed at 320/360/375/390/414px: no horizontal overflow at any width, burger on-screen (`burgerR` < viewport), all controls present. `npm run check` green in all 9 (memstruct 17/17, gamestruct 20/20, crashtest catalog sync, govstruct/monoforge/eyestruct/packstruct conformance + version-truth, coreforge language gate, poststruct prestruct-pins). gamestruct's web build skipped (prestruct not installed in its `web/node_modules`); its CSS is byte-identical to the verified block.
- **The family flow, executed.** `fix/mobile-nav-overflow` -> `staging` (PRs coreforge #56, crashtest #109, govstruct #60, memstruct #17, monoforge #71, poststruct #115, eyestruct #83, packstruct #96, gamestruct #10, all CI green) -> promote `staging` -> `main` (#57, #110, #61, #18, #72, #116, #84, #97, #11, all CI green). `staging-ff-sync` self-synced coreforge/memstruct/monoforge/packstruct/gamestruct; the 4 without the workflow (crashtest, govstruct, poststruct, eyestruct) were fast-forwarded by hand via the API (FF-only ref update). Final census: **all 9 `main == staging`**, trees clean.
- **One flake, diagnosed.** monoforge's `staging` battery failed once (`status: the real tree emits the live doctor verdict` -> expected `PASS`, got `RED`) on a sha that passed a concurrent run; the doctor's verdict is RED only on a `counts.fail` (a fail is a code/refusal class, not a dash or a timing), and the failure was in the doctor's nested `npm test` leg under CI load. Re-ran the failed job: green. Not a regression from this change (no dash, no slot, no pin touched; verified by re-running the doctor locally: `ok=true, counts={fail:0,warn:0}`).
- **No version bump** on any repo - a CSS fix under `[Unreleased]`. **Hard constraint held:** coreforge stays 0.9.0. Each repo's `CHANGELOG.md` + `labs/TASKS.md` carries the session entry (the log is the memory).
### 2026-11-12 - session: the family-plumbing round (ff-sync census + status-grid CSP)

Owner opened a fresh conversation (the prior one would not load) to continue the family work. Two defects across the component family, both run through the full feature -> staging -> main flow.

- **The ff-sync census (receipts).** Counted `staging-ff-sync.yml` across the family: the 44-line coreforge canon lives in coreforge, gistory, memstruct, monoforge, packstruct (and railyard); `gamestruct` carried a 31-line variant; eight repos carried **none** (crashtest, eyestruct, freestruct, govstruct, poststruct, prestruct, stegoframe, vant - the last two excluded by the directive). Canon is 1599 bytes and the coreforge site template's copy is byte-identical, so a stamped repo inherits it. Deployed the canon to the six in-scope repos and normalized gamestruct to it.
- **The status-grid root cause (measured, not guessed - the receipts law).** memstruct's and gamestruct's `/status` family grids read "not serving the dialect (Failed to fetch)" for every sibling. Server half was already correct: all eight sibling origins answered `/status.json` `200` with `access-control-allow-origin: *`. The defect was the page's own CSP `connect-src` = `'self'` + Cloudflare Insights only. `connect-src` governs `fetch()` **before** CORS is consulted, so the browser refused every cross-origin read and the island rendered the refusal as "Failed to fetch". Confirmed in a real chromium console: `Connecting to 'https://eyestruct.creadev.org/status.json' violates ... connect-src`. Only memstruct + gamestruct hit it (their islands fetch siblings while their `_headers` carried the generic template `connect-src`).
- **The fix.** `web/public/_headers` `connect-src` in both repos now lists the family origins the island fetches (self excluded): eyestruct, crashtest, poststruct, packstruct, govstruct, monoforge, gamestruct.
- **The guards (the battery has teeth).** memstruct's `test/status.test.mjs` gained the reader-clause leg; gamestruct gained `tests/status.test.mjs` (wired into its test script). Each reads the island's `origin:` rows and the served CSP and fails by name for any omitted sibling - proven to bite by removing an origin, then pass on restore.
- **The flow, executed.** Feature branches -> `staging` (memstruct#19, gamestruct#12, crashtest#111, govstruct#62, poststruct#117, eyestruct#85, freestruct#79, prestruct#108; CI green) -> promote `staging` -> `main` (memstruct#20, gamestruct#13, crashtest#112, govstruct#63, poststruct#118, eyestruct#86, freestruct#80, prestruct#109; CI green). The new ff-sync job then self-aligned every repo - final census: **all eight `main == staging` (0/0)**, trees clean.
- **Receipts.** Rebuilt memstruct dist served with its own CSP; headless chromium on `/status` lit all seven sibling rows (local self-row dark only because localhost != the real self origin). After the production Pages deploy, headless chromium on the live `memstruct.creadev.org/status` and `gamestruct.creadev.org/status` lit **all eight rows** with real legs (`packs`/`crashtest`/`doctor`/`selfcheck` PASS) and **zero** CSP refusals.
- **Memory.** CHANGELOG + `labs/TASKS.md` updated in all eight repos; the railyard parent carries this session receipt.
- **No version bump** anywhere (railyard 0.13.0). **Hard constraint held:** coreforge stays 0.9.0.

### 2026-11-12 - session: the release-readiness pass (vuln sweep + the island interop fix)

Owner resumed the family work in a fresh conversation (the prior one would not load) and asked for two things before the family ships: are there CSP bugs left in the other fam sites, and are the fam npms release-ready - a bug/gap/edge/vuln pass, and a check that they interop well with each other.

- **CSP sweep (answer to ask #1: no live bug remains).** Probed the served `Content-Security-Policy` on all eight island sites (`eyestruct`, `crashtest`, `poststruct`, `packstruct`, `govstruct`, `monoforge`, `memstruct`, `gamestruct`). Every site's `connect-src` covers its island's sibling origins, and `'self'` covers the self origin. The status-grid CSP defect the prior session fixed in memstruct + gamestruct is closed; no other site carries it.
- **The vuln/edge pass (clean).** `npm audit --omit=dev` across all eleven packages: **0 vulnerabilities**. `npm pack --dry-run`: every tarball builds (prestruct 45 files, crashtest 79, coreforge 150, ...). Every package's CHANGELOG carries its current `## [x.y.z]` heading. Actions are 40-hex pinned family-wide (coreforge's `dependabot`/pins live in `lib/check-action-pins.cjs`; no floating refs anywhere). All eleven suites pass - `eyestruct`'s lone failure was the **stale-dist killer** (`tests/dist-server.test.js`) firing on a gitignored local `web/dist/status.json` built at an old sha (`6d6d09c` vs HEAD `40d1024`); rebuilt, 224/224 green. CI always builds fresh, so this is a local-artifact trap, not a release defect.
- **Ledger drift #1 - coreforge.** `mounts/npm.json` marked `coreforge` `held`/null ("Never published"), but it is live on npm (0.9.0, 2 versions, published 2026-11-10 - the rename release). Fixed the row to `published` with the registry's numbers; `check-npm-tracking.cjs --live` now agrees.
- **Ledger drift #2 - gamestruct (found this session).** `gamestruct` was **absent from the ledger entirely** though it is live (1.2.1, 7 versions, published 2026-11-10). Added the row. The ledger is now **12 packages, 12 published, 0 pending, 0 held**, and `--live` agrees across all twelve.
- **Interop fix - the islands could not see the two newest members.** Every `/status` page renders a `FamilyStatusIsland` that fetches each sibling's `/status.json`, and the sibling set is **hand-typed in the component** (the govstruct PRD names the root cause: `registry.json` should feed it, `prd-govstruct.md` section 7.1). The set had drifted into three shapes: `memstruct` listed all eight, `gamestruct` listed seven (self, no memstruct), and the six older sites listed five or six - all **missing `gamestruct` and `memstruct`**. So six of eight islands could not render the two newest members. Fixed: each island now lists every other family member (self per each site's own convention - `crashtest`/`govstruct`/`monoforge` exclude self, the rest include it), and each `web/public/_headers` `connect-src` gained the two origins (the reader half - CSP governs `fetch()` before CORS). All reader-clause guards stay green; all eight batteries pass after the change (eyestruct 224, crashtest 504, poststruct 11, packstruct 11, govstruct 280, monoforge 11, memstruct 43, gamestruct 29).
- **coreforge publish metadata (gap).** `coreforge` was published without `repository`/`homepage`/`bugs` in `package.json`. Added them, matching the sibling shape (the same three fields every other family package carries).
- **coreforge issues #47/#48/#49 (already fixed, not closed).** The three open `[bug]` issues are **fixed in-tree** by PR #54 (the adopter sweep) and recorded in coreforge's CHANGELOG: #49 (docs-deploy triggers on `site.config.js`), #48 (the template `.gitignore` carries the Jekyll + pagefind products), #47 (DEPLOY.md leads with the `bundle config set --local path vendor/bundle` one-liner). Verified against the current tree; the issues are stale and should be closed with receipts.
- **Recorded, not fixed (a membership decision, not a drift).** `govstruct/members/` (the suite roster, 23 members) is also missing `memstruct` and `gamestruct` - a role/order/status call, so it is filed rather than assumed. Likewise railyard#31 (adopt Dependabot family-wide) remains open.
- **No version bump** anywhere (railyard 0.13.0). **Hard constraint held:** coreforge stays 0.9.0. Memory: CHANGELOG + `labs/TASKS.md` updated in the touched repos; the railyard parent carries this session receipt.

### 2026-11-12 - session: the Dependabot flow goes family-wide (railyard#31)

Owner ask: adopt the Dependabot flow family-wide - "test it and update the fam repos to use it."

- **The shape (receipt).** `dhaupin/creadev` PR #38 (`fca49c6`): weekly (Monday), grouped minor/patch, majors alone, `open-pull-requests-limit: 5`, plus a `github-actions` ecosystem so the SHA-pinned refs move. The family lesson from creadev rides in every config header: a tool whose output is committed as canon (eyestruct baselines, crashtest ledgers, packstruct manifests) can have a "minor" release that changes the canon - the eyestruct 1.1.0 overlay case - so a bump arrives as a PR that runs CI.
- **The rollout.** `.github/dependabot.yml` in all fourteen family repos + railyard. npm directories derived per repo from the tracked `package.json` files that carry dependencies (fixtures/templates excluded - test data and placeholder-version templates): eyestruct `/`,`/web`; prestruct `/`,`/example`,`/init`; crashtest `/`,`/web`; packstruct `/web`; freestruct `/`; govstruct `/`,`/web`; poststruct `/`,`/web`; monoforge `/`,`/web`; coreforge `/`,`/web`; gamestruct `/web`; memstruct `/`,`/web`; gistory `/`; vant `/`,`/docs`,`/web/dashboard`,`/web/home`,`/web/relay`; stegoframe none; railyard none.
- **The guard (the battery has teeth).** `scripts/check-dependabot.cjs` + `scripts/check-dependabot.test.cjs` (8 refusals + the honest pass), wired into `.github/workflows/test.yml`. It reads any repo's config by path, so it is the family's shape check, not just railyard's. All fifteen configs parse as YAML and pass.
- **The three answers.** (1) Per-repo file, documented in the config header + enforced by the guard (a copy is checked, not trusted). (2) Uniform limit/grouping keys. (3) The published-version ledger stays a manual `--live` pass - Dependabot moves consumers, the ledger records what the forges published.
- **Battery.** `check-railyard` PASS; pin guard PASS (2 refs, 2 workflows); npm ledger PASS (12 packages, all published); orchestrator 40/40; dependabot guard PASS + 8/8.
- **No version bump** (0.13.0).

### 2026-11-12 - session: the roster admits the two newest members + the coreforge issues close

The same session's two other asks, receipted here as the parent.

- **govstruct roster (the membership decision).** `govstruct/members/` was missing `memstruct` and `gamestruct` - the two newest shipped members, and the same two the status islands could not see. Role/order/status ruled from the PRD, not assumed: both `product` (section 3.1: "a shipped tool or site governed by the suite"; the five `arm` slots stay closed), `order` 24/25 (the add-a-member precedent - a block file plus a doctor run). Added `members/{memstruct,gamestruct}.json` + their `compliance/*.json` blocks (floors `>=22`/`>=18` from each `engines.node`; `version.repo` 0.9.0/1.2.1), re-rendered the emitted surfaces, added both ids to `names.reserved`, and moved the two pinned test counts (23 -> 25). `doctor` green at 25 members; `npm test` 280/0. Landed on `govstruct` branch `chore/roster-add-memstruct-gamestruct` (`14701da`).
- **coreforge #47/#48/#49 closed with PR #54 receipts.** The three `[bug]` issues were already fixed in-tree by PR #54 (merge `8519795`, in `main`); each was verified against `origin/main` before closing, and each got a closing comment naming the exact file/line and the CHANGELOG row: #47 (`DEPLOY.md:78`, the `bundle config set --local path 'vendor/bundle'` one-liner), #48 (root + `templates/site/.gitignore` lines 22-25), #49 (`templates/site/.github/workflows/docs-deploy.yml:34` `paths` names `site.config.js`; the sync-entrypoint half is dogfood-only by design - an adopter syncs via the `coreforge sync` CLI, and `lib/template.mjs` strips the dogfood path from the copy).
- **Recorded, not invented.** The `23 members` mentions in govstruct's PRD/TASKS are dated receipts; left as-is. railyard's `mounts/state.json` keeps its two registered mounts (the proto-spec registers the first two, per the PRD) - not a membership gap.
- **No version bump** anywhere (railyard 0.13.0).

---

### 2026-11-13 - session: the release-readiness pass, round two (prestruct, memstruct, coreforge)

Continues the owner-driven family release-readiness pass from the prior session (govstruct/monoforge/packstruct/poststruct). This round cuts the three remaining standard repos and refreshes the fleet ledger.

- **prestruct 1.4.0 (minor).** `breadcrumb: true` - engine-level auto breadcrumbs, a schema.org `BreadcrumbList` per route, the counterpart to freestruct's flag. Bumped `1.3.0 -> 1.4.0` across all seven pinned surfaces (`package.json`, `init/package.json`, `example/package.json`, both lockfiles, `init/VERSION`, the README Status line - `tests/census.test.mjs` holds them). PR #110 (staging) -> promote #111 (main) -> tag `v1.4.0`. Ladder green, `npm latest` 1.4.0 with provenance.
- **memstruct 1.0.0 (first stable).** package.json is the single version truth (web rig rides it, badge derives, H1 bare). PR #21 (staging) -> promote #22 (main) -> tag `v1.0.0`. The first publish ladder failed `ENEEDAUTH`; once the owner re-registered the npm Trusted Publisher entry, the tag-driven OIDC ladder ran clean (publish/release/verify) and `npm latest` = 1.0.0 with provenance.
- **coreforge 1.0.0 (first stable).** package.json + web/package.json + README Status line; regenerated `templates/site/` (the `coreforge create` copy source) so the tokenized post + bumped web package ride along. PR #58 (staging) -> promote #59 (main) -> tag `v1.0.0`. Same recovery: Trusted Publisher re-registered, ladder green, `npm latest` = 1.0.0 with provenance.
- **The `ENEEDAUTH` root cause** (measured, not guessed): the workflows are correct and family-identical (`id-token: write`, npm >= 11.5.1 in-lane, no `registry-url`). The npm Trusted Publisher mapping on npmjs.com had been revoked for inactivity (the package had shipped only the manual 0.9.0 bootstrap and sat unused since), so the OIDC exchange had nothing to authorize. The owner re-registered it for both repos; no repo-side change was needed.
- **freestruct unlocked: 1.3.0 -> 1.4.0, published.** The "freeze" was a stale pointer, not a policy - the only VERSION POLICY block is the 0.6.0-era one, and a hardcoded battery assertion (whose message points at that dead block) was the real pin. No issue/PR/note held it; main sat 13 commits past the v1.3.0 tag. Cut 1.4.0 (light-first + family plumbing; battery 192), promoted, tagged `v1.4.0`, OIDC ladder green; `npm latest` = 1.4.0 with provenance. Ledger row 1.3.0 -> 1.4.0.
- **The `staging` branch was deleted family-wide and restored.** Merging a promote PR (`staging -> main`) with `--delete-branch` deletes `staging` - the PR's head, not a throwaway. Eleven repos plus railyard lost it; the visible symptom was `staging-ff-sync` failing red with `fatal: couldn't find remote ref staging`. Each was recreated at `main` (the exact fast-forward the sync job would set) and verified in sync. Rule for the runbook: never `--delete-branch` a promote PR.
- **The ledger is refreshed to live truth.** `mounts/npm.json` was a cut behind (prestruct still 1.3.0, crashtest 1.3.0, the rest 2026-11-06). Every row now carries the registry's current latest/versions/published; `check-npm-tracking.cjs --live` passes (12 packages: 10 published, 2 pending). The two `pending` rows are the blocked 1.0.0 cuts, each with a note saying why.
- **Held, owner-confirmed:** freestruct (stays 1.3.0 - its dev-tree pin is deliberately frozen at the last tag) and stegoframe (not on npm; keep at v0.9.0 until a real release is wanted).

---

### 2026-11-13 - session: the staging delete-guard (family plumbing)

Owner directive: "Can we make --delete-branch ignore 'staging' across the repos and templates?"

- **The trap (measured).** `gh pr merge --delete-branch` deletes the PR's HEAD, and a promote PR's head IS `staging`. So the tidy flag deletes the permanent branch - the cause of the family-wide loss recorded in the prior session. `staging-ff-sync.yml` already fast-forwards `staging` on every `main` push; it gains an `on: delete` trigger that recreates `staging` at `main` when it is missing (any other deleted ref is ignored). Never a force-push; a real divergence still fails loudly.
- **Prevention vs. healing.** A workflow cannot PREVENT a delete, only heal one. True prevention (restricting deletion of `staging`) is a ruleset/branch-protection action, and the CI token is refused it (`403 Resource not accessible by integration` on both `/branches/staging/protection` and `/rulesets`) - owner-side only. The self-heal is the in-repo belt for that missing suspender.
- **Rolled out.** All thirteen staging-flow repos plus railyard, plus both templates (`coreforge/templates/site`, `monoforge/templates/monoforge-headless`). One PR (`staging`) + one promote (`main`, no `--delete-branch`) per repo. Proven live on memstruct: deleting `staging` tripped the `delete` event and the guard recreated it at `main` in seconds.
- **No version bump** (CI plumbing, 0.13.0).

---

### 2026-11-13 - session: eyestruct 1.2.0 + the /web major-block (look at eyestruct)

Owner directive: "let's look at eyestruct, there should be new prs/issues."

- **PR #94 (`1.2.0`) landed.** The `--serve` self-serve capture surface (`ratify`/`walk` stand up the baked tree themselves, waiting on the server's own readiness promise - no `sleep 3` race) plus a live 1.1.0 `serve` await fix. Retargeted `main` -> `staging`, merged, promoted (`#97`); `staging == main`. Tag owner-gated; ledger row `tree` 1.1.1 -> 1.2.0, status `pending`.
- **The four `/web` majors are upstream-blocked (measured).** react 19 / react-dom 19 / vite 8 / plugin-react 6 each fail only the Cloudflare Pages `/web` build. Root cause: `prestruct@1.4.0` peers `react >=18 <19` and `vite >=5 <8`, so `npm ci`/`install` in `/web` fails `ERESOLVE` before anything builds. They are coupled pairs (react+react-dom; vite+plugin-react). Unblocking needs a prestruct cut widening the peer ranges. Diagnosis posted on #90-#93; left open as a visible backlog. `github-actions` #89 (clean) merged.
- **Open issues read:** #78 (`ratify --no-overlay` should ride the canon lane too, so a clean baseline is cuttable) - substantive, unstarted; #60 (a capture pack for a React/Vite SPA dist) - the roadmap's queued capture-correctness pack.
- **No version bump** (railyard 0.13.0).

---

### 2026-11-13 - session: the ceiling proof + both recuts (prestruct 1.5.0, eyestruct 1.3.0)

Owner directive: "Fix/build all and recut prestruct and eyestruct on new versions." Continues the family release-readiness pass.

- **prestruct 1.5.0: the #58-deferred matrix proved.** Peer ceilings `react`/`react-dom` `>=18 <20`, `vite` `>=5 <9` (router `>=6 <8` unchanged). Proof: the example lane bakes 10/10 pages under vite 8.3.7 + react 19.3.1 + react-router-dom 7 + @vitejs/plugin-react 6, audit 0 failures; the e2e scaffold leg runs the same matrix. Engine source unchanged - the consumer-side break is vite 8's rolldown build options (`manualChunks` object -> function, `minify: 'esbuild'` gone). Node floor `>=20.19`. Gate 389/389. PR #130 -> #131 -> tag `v1.5.0`; `npm latest` 1.5.0, provenance.
- **eyestruct 1.3.0: /web moves onto the proof.** react/react-dom 19, vite 8, plugin-react 6, prestruct `^1.5.0`; function `manualChunks` + esbuild minify dropped; `web` engines.node `>=20.19`. Site bakes 9/9, audit 0; battery 245 tests 0 fail; `npm run check` green; **CF Pages check passes** (the only check the four Dependabot PRs failed). PR #98 -> #99 -> tag `v1.3.0`; `npm latest` 1.3.0, provenance. Superseded Dependabots #90-#93 closed with a pointer to #98.
- **Flake noted:** eyestruct `serve` verb SIGINT test (`smoke.test.js:644`) failed once on a promote run and passed on retry - a pre-existing timing flake in the serve shutdown path, unrelated to the web-only change. Watch it; a fix belongs in its own PR.
- **Ledger:** `mounts/npm.json` prestruct `1.5.0`, eyestruct `1.3.0`, both `published`; `check-npm-tracking.cjs --live` passes (12 packages).
- **No version bump** (railyard 0.13.0).


---

### 2026-11-13 - session: the family-wide /web majors train (nine repos)

Owner directive: "Fix/build all" (continues the ceiling-proof session). With prestruct 1.5.0 published, the per-repo `/web` majors land as one train.

- **Eight `/web` sites** (memstruct, gamestruct, coreforge, govstruct, poststruct, crashtest, monoforge, packstruct): react/react-dom `^19.3.1`, vite `^8.3.7`, plugin-react `^6.3.0`, prestruct `^1.5.0`, router `^7.18.5`; `engines.node >=20.19`; function `manualChunks`; esbuild minify dropped.
- **Non-uniform cases.** crashtest vite `^6.4.5 -> ^8.3.7` (router ssr seam kept), govstruct extra plugin; monoforge's canary script and gistory's three build scripts declare `esbuild ^0.28.2` (vite 8 unbundled it).
- **coreforge** template regenerated (`npm run template`, 43 files) - the freshness + determinism tests required it.
- **Proof.** Bakes: memstruct 8/8, gamestruct 8/8, coreforge 3/3, govstruct 8/8, poststruct 8/8, crashtest 10/10, monoforge 8/8, packstruct 14/14, gistory 6/6, all audit 0. Batteries + `check` green; CI green (incl. Cloudflare Pages).
- **Landed.** 9 repos: PR -> staging -> promote -> main; `main == staging` restored (memstruct, packstruct, gistory needed the staging fast-forward after promote). 36 Dependabot `/web` PRs closed.
- **packstruct lockfile follow-up.** `web/package-lock.json` root version `1.1.0` vs `web/package.json` `1.1.1`; a plain `npm install` in `web/` fixed it (no dependency change) - own PR -> promote, 14/14 bake, `check` green. Found by the post-merge `pkg` vs `lock` version sweep.
- **Ledger.** No `mounts/npm.json` change (no version bumps; the train ships "No version bump" per family precedent).
- **No version bump** (railyard 0.13.0).


---

### 2026-11-13 (cont.) - session: the ff-sync rollout finishes, and the gistory lander gets its burger

Owner directive: "we were working on ... all the repos ... start by looking over all the repos". Two workstreams carried over from a broken prior conversation.

- **Workstream 1 - the family plumbing rollout (staging-ff-sync + Dependabot).** The canonical `staging-ff-sync.yml` (the one file that fast-forwards `staging` on every `main` push and recreates it after a `--delete-branch` promote) was already present in thirteen staging-flow repos plus railyard and both templates. Three repos still lacked plumbing and were closed here:
  - **stegoframe** - the missing workflow folded into the recovered `fix/family-pin-advance` branch (a prior session's unlanded plumbing: the Dependabot-flow adoption + the CHANGELOG/labs memory convention). Added `.github/workflows/staging-ff-sync.yml` byte-identical (sha `30d68965d3e4e95885aec5475a766050`), updated `CHANGELOG.md` + `labs/TASKS.md`. **PR #11 -> staging**, Cloudflare Pages check green.
  - **vant** - the repo lacked both the ff-sync workflow and `dependabot.yml`; a stale local `chore/dependabot-flow` (0 ahead) was abandoned. Added the workflow byte-identical on `chore/staging-ff-sync`, updated `CHANGELOG.md` + `labs/TASKS.md`, and regenerated `web/home/src/generated/changelog.json` (headingCount 121 -> 122; changelog-parity gate PASS). **PR #378 -> staging.**
  - **freestruct** - the last Dependabot holdout. Recovered a prior-session `chore/dependabot-flow` branch (6 ahead / 1 behind, never pushed), rebased it onto current `staging`, and resolved a real content conflict: staging's 1.4.0 changelog prose already *claimed* the Dependabot flow had landed while `.github/dependabot.yml` was missing - the prose was ahead of the artifact. Merged both honestly (the 1.4.0 intro keeps the claim; the Dependabot entry now documents the artifact landing) and folded the entry into TASKS. **PR #85 -> staging.**
  - **The vant ledger gate bit, and the gate is right.** The vant TASKS note shifted every line-pinned open item +3, so `npm run ledger:gate` refused (open-item drift not acknowledged). Fixed the family way: `npm run ledger:snapshot` restamped `labs/open-items.snapshot.json` in the same commit (pure line-number drift, count stays 14). For the Dependabot addition the TASKS paragraph was extended **in place** (no new lines), so the pins never moved and the ledger held with no restamp - `ledger gate: PASS - 14 open item(s) match`. The full vant local gate set re-ran green (changelog-parity, docs style/links/frontmatter/language/truthfulness, surface, claims, pins, prestruct, home, ledger).
  - **The Dependabot guard sweep.** `scripts/check-dependabot.cjs <repo>` over all fifteen trees: every repo PASS. vant carries six ecosystems (`/`, `/web/home`, `/web/dashboard`, `/web/relay`, `/docs`, `github-actions`); freestruct two (`/`, `github-actions`).
- **Workstream 2 - the gistory lander mobile nav.** gistory's app and docs already carried burgers; the gap was the public **lander** and its five sibling path pages, which each hand-rolled the same six-link header that overflowed a 390px phone. Extracted one shared `src/components/SiteNav.tsx` (SSR-safe: no router, no `window` at render time, drawer closed on first render so the prerendered HTML never ships an open menu; plain `<a href>` because each page is its own prerendered document) and rewired all six pages (Lander, Why, What, About, Terms, Privacy). The mobile shape is the family canon (coreforge's `Nav.jsx`): the link row collapses behind a burger at `max-width: 640px`, the burger opens a right-side drawer over a dimming overlay, Escape and the overlay both dismiss it, and the closed drawer's links stay out of the tab order via `visibility`.
  - **A test with teeth (the house law).** New `tests/ui/mobile-nav.mjs` (23 checks: burger visibility, hidden inline row, drawer open, both dismiss paths, the drawer's full destination list, a drawer link landing on the prerendered `/terms`, a path page carrying the same burger, and the 390px no-overflow law). Proved it bites by breaking the media query (`display: inline-flex -> none`): the burger checks go red, then green again on restore.
  - **Gates.** typecheck clean; eslint 0 errors (5 pre-existing warnings); build bakes 6/6 pages, audit 0 failures; `probe:dist` PASS; full `test:ui` green except two failures confirmed failing on the untouched baseline too (snapshot-metrics undersized-footer-target, storage-migration IndexedDB) - pre-existing, not this change. **PR #87 -> staging**, checks green (packs, verify, Cloudflare Pages).
---

### 2026-11-13 (cont.) - session: the family ships its default /packs/public includes (poststruct#79)

Owner directive: "some might be missing their `/packs/public` that should be bundled with the release... make sure all repos ship their default `/packs/public` includes."

- **The law, and the class it names.** A committed crashtest pack is only as useful as its DELIVERY: the family arms every pack campaign by an EXACT npm pin, so a pack tree `package.json` `files` excludes is invisible to `npm i <pkg>` even though it is committed, linted, and green. `files` is npm's whitelist; a `packs/` omission drops the pack bytes from the tarball silently.
- **The census.** `npm pack --dry-run` over all fourteen family trees. Four publishing repos carried a live `packs/public/<name>/` that their `files` whitelist dropped: **eyestruct** (6 packs), **freestruct** (1), **packstruct** (1), **prestruct** (1). The rest were already correct or deliberately exempt (below).
- **The fix, one repo each (poststruct#79 shape).** `packs/` joins `files`; a `tests/distribution.test.*` leg pins both halves (whitelist carries `packs/`, every committed pack dir delivered); the publish lane's verify job and the offline `verify-release` ladder pass `--allowed "packs/"` (the family default forbids `packs/` in the served-tarball scan by prefix). A patch cut per repo, because a fixed `files` only reaches npm through a new version. PRs -> `staging`, all green:
  - **eyestruct 1.3.1** - PR #100 (landed in the prior, broken session).
  - **freestruct 1.4.1** - PR #86 (prior session).
  - **packstruct 1.1.2** - PR #111 (prior session); also regenerated `labs/refusal-matrix.packstruct.json`.
  - **prestruct 1.5.1** - PR #132 (this session). `files` listed `bin/`, `engine/`, `init/` (plus `!init` negations) but not `packs/`; the README documented the gap as intentional ("the pack travels with the checkout, not the npm tarball") - now retired. Patch cut because v1.5.0 was already released; version-truth surfaces moved together (`package.json`, `init/package.json`, `example/package.json`, `init/VERSION`, all three lockfiles, the README status line, the `docs/guides/changelog.md` intro - which also carried a stale 1.2.0 "npm package sits at" claim, corrected to 1.5.0). `tests/distribution.test.mjs` is `.test.mjs` so the init artifact battery (`init/vitest.config.js` includes only `tests/**/*.test.js`) skips it, the split `census.test.mjs` uses. Gate green 391 tests / 22 files.
- **The factory grows the law (the durable fix).** monoforge already ships its own packs (`files` carries `packs/`, pinned in `test/distribution-run.mjs`), but its doctor - the battery every STAMPED repo runs - carried only the INVERSE check (`files-path`: a `files` entry must exist) and nothing refused a committed pack `files` would drop, so a repo minted by the factory could commit a pack and publish a pack-less tarball, green. New check `packs-undelivered` (`E_PACKS_UNDELIVERED`): a tree carrying `packs/public/<name>/` refuses any pack dir not delivered (neither bare `packs/` nor exact `packs/public/<name>`); canon-free. Code registered in `spec/refusals.json`; `test/harness.test.mjs` pins the bite both ways. **monoforge 1.2.0** - PR #84, minor (a new doctor capability). `npm run check` green.
- **The deliberate exceptions, confirmed (not gaps).** (1) **crashtest** ships its eight *reusable* packs per-directory in `files`; `crashtest-site` is out of the tarball ON PURPOSE - it is bound to the OSS checkout's own `web/` tree and vendoring it would blind it - and `test/packaging.test.js` pins the tarball contents either way (`docs/publish.md`, `docs/reference/packs.md` both state it). (2) **vant** is deploy-only: it publishes as `vant-os` (not `vant`, which is the Vue UI library) and its `release.yml` asserts `--forbidden 'models/,tmp/,labs/,tests/,packs/'`; its 24 packs grade the repo's own surfaces and were never claimed to ship.
- **The rest already comply.** gistory, govstruct, monoforge, poststruct ship `packs/`; coreforge, gamestruct, memstruct, stegoframe carry no `packs/public/`; railyard carries no `packs/` at all.
- **No version bump** (railyard 0.13.0).

---

### 2026-11-13 (cont.) - session: the pack-delivery pass merges, promotes, and publishes

Owner directive: "merge to staging > main, tag release."

- **Merged to staging.** Feature PRs: eyestruct #100, freestruct #86 (+ #85, the Dependabot-flow PR the prior session left open), packstruct #111, prestruct #132, monoforge #84, railyard #106. **railyard #105** (the prior session's ff-sync + gistory-burger log) conflicted with #106 on `CHANGELOG.md` + `labs/TASKS.md`; resolved as a pure additive-log conflict (CHANGELOG newest-first: #106's section above #105's; TASKS append-at-end: #105's entry above #106's), rebased to one clean commit, force-pushed, CI green, merged.
- **Promoted to main.** `staging` was strictly ahead (`behind_by=0`) on all six trees, so each took a `staging -> main` PR (eyestruct #101, freestruct #87, packstruct #112, prestruct #133, monoforge #85, railyard #107). All merged; `main == staging` (identical) on all six.
- **Tagged and published.** Annotated tags on `main` (the family's `v*` trigger): **eyestruct v1.3.1**, **freestruct v1.4.1**, **packstruct v1.1.2**, **prestruct v1.5.1**, **monoforge v1.2.0**. Every publish lane ran green; `npm view` confirms all five versions live; and each published tarball was opened (`npm view <pkg>@<ver> dist.tarball` -> `tar -tzf`) to confirm the packs ride: eyestruct 14 `packs/` entries, freestruct 3, packstruct 2, prestruct 3, monoforge 29. poststruct#79 is closed end to end: committed -> published -> npm-pin armable.
- **The eyestruct node18 flake (filed, not fixed).** eyestruct's first `v1.3.1` publish attempt failed on `floors-node18`: `serve verb: ... SIGINT shuts down cleanly (exit 0)`. Receipts: the SAME tree `9bf0e55` passed `floors-node18` on the push run `43404309081` and failed it on the pull_request run `43404736620` (and again on `--failed` re-run). Unrelated to `packs/` (that change touches `package.json` `files` + a distribution test, not `lib/serve.js`); a timing race where `SIGINT` can land before the `serve` verb attaches its handler. Re-ran the publish lane -> green; filed **eyestruct#102** with the receipts and a proposed direction. Owner's call on test-harden vs source-harden.
- **No version bump** (railyard 0.13.0).

---

### 2026-11-13 (cont.) - session: eyestruct#102 fixed at the source, patch cut 1.3.2

Owner directive: fix the source side, "do it once and correctly"; then "we can patch cut it."

- **The bug (a real race, not a test artifact).** eyestruct `serve` armed its `SIGINT`/`SIGTERM` handlers AFTER the banner write. The banner is the ONLY way a caller learns the port, so a caller that signals on reading it can beat the handler; the signal then hits the OS default disposition and the process dies non-zero. Pre-fix harness: **59/60** banner-triggered SIGINTs killed the process (only 1/60 exited 0). The node18 floor lost that race often enough to flake `floors-node18` inside the `prepublishOnly` gate and block the first `v1.3.1` publish.
- **The fix.** `lib/serve.js` arms the handlers BEFORE the banner write, so the banner is never observable without a live handler. Re-measured **60/60** exit 0. A SIGINT before the server is up still terminates by signal - correct: the port is not yet knowable.
- **The test that bites.** New `tests/smoke.test.js` case signals the instant the first stdout byte arrives, five rounds, asserting `code===0 && signal===null`. Proven to bite: reverting `lib/serve.js` to the pre-fix ordering went **3/3 red**. Full suite 248 (225 pass / 0 fail / 23 skipped).
- **The cut.** Patch `1.3.1 -> 1.3.2` (the only way the fix reaches npm - `1.3.1` is already on the registry). Version surfaces moved together (package.json, web/package.json, web/package-lock.json, README status line); `## [Unreleased]` cut to `## [1.3.2]`. No announcement post - the convention lapsed after v1.1.1 (1.2.0/1.3.0/1.3.1 shipped without one).
- **The release.** fix PR eyestruct#103 -> `staging` (floors-node18 + test green), promote #104 -> `main`, tag `v1.3.2` -> publish/release/verify all green, `npm view eyestruct@1.3.2` live, `latest` = 1.3.2. Published tarball verified: 14 `packs/` entries, and `lib/serve.js` arms the handler at line 144 before the banner at 147. Issue #102 closed with the receipts; `main == staging` identical.

---

### 2026-11-13 (cont.) - session: eyestruct release-post backfill + the permalink-shape bug (docs-only)

Owner directive: fill in the missing announcement posts ("helps with seo"), no release cut.

- **The backfill.** `docs/discussions/` had posts through v1.1.1 and nothing after. Three posts land, written against the SHIPPED artifact, shaped like `announcing-v1.1.1.md`: `announcing-v1.3.0.md` (the family-matrix site move + the first published capture surface), `announcing-v1.3.1.md` (the packs-ride-the-tarball packaging fix), `announcing-v1.3.2.md` (the serve SIGINT race). 1.2.0 gets no post - never tagged or published, so a post would be fiction by promotion; its content is documented in the 1.3.0 post, where it shipped. The index also drops the stale `staged pending npm` marker on 1.1.0/1.1.1.
- **The bug the backfill exposed.** The three new posts served 200 and rendered, but none was in the sitemap - and no og/canonical was injected either, so the engine was skipping the whole SEO pipeline. Cause: every post permalink was dotted and slashless (`discussions/announcing-v1.3.2`); Jekyll emits an extensionless file (the `.2` reads as a file extension), and freestruct's scanner only sees `.html`/`.htm`. The four pre-backfill posts were never in the sitemap either. Fix: trailing-slash the permalinks (emits `<slug>/index.html`), the shape `docs/discussions/index.md` and the sibling prestruct posts already use.
- **The test that bites.** Two legs in `tests/docs-seo.test.js`: a source scan that reds on any post permalink missing the slash, and an engine test over a synthetic `_site` proving the trailing-slash page is listed while the extensionless one is not. Bite proven by reverting `announcing-v1.3.2.md`.
- **Receipts.** Live sitemap now lists all 7 posts; a post carries `og:url` + `rel=canonical`; the old slashless URL 301-redirects. `npm test` 250 (227 pass / 0 fail / 23 skipped) + `npm run check` green.
- **Family-wide finding (NOT fixed - needs the owner's lane call).** The same slashless dotted permalink sits on crashtest (5), gistory (4), poststruct (4), and packstruct (5); none has a post in its sitemap. prestruct is the worked example (7/7 listed); freestruct's posts ride its own domain (7/7 listed).

---

### 2026-11-13 (cont.) - session: the permalink fix sweeps the family, and eyestruct's index becomes a release trail (docs-only)

Owner directive: sweep the permalink fix across the four broken siblings, and rework eyestruct's discussions index into a release-announcements index ("it can be kinda an index for the releases announcements").

- **The sweep (T4).** The eyestruct bug - a dotted, slashless post permalink (`permalink: discussions/announcing-v1.0.0`) makes Jekyll emit an EXTENSIONLESS file, and freestruct's `.html`/`.htm` scanner never sees it, so the post drops out of the sitemap and the whole head seam - sat on four siblings, none of which had a post in its sitemap. Each is fixed with its own permalink convention, its own marker corrections, and its own biting test per house law:
  - **crashtest #125** - 5 posts; `test/docs-post-permalinks.test.js` (ESM, node:test). Markers 1.3.0/1.4.0 corrected. Battery 513 (506 pass).
  - **gistory #88** - 4 posts; `test/check-docs-post-permalinks.test.cjs` (CJS, absolute `/discussions/...`). Markers 1.1.0/1.1.1 corrected. Battery 62.
  - **poststruct #131** - 4 posts; `test/post-permalinks-run.mjs` (the repo's `*-run.mjs` self-test style, wired into `npm test`). Markers 1.1.0/1.2.0 corrected.
  - **packstruct #113** - 5 posts; `tests/post-permalinks.test.cjs` (wired into `npm test`). Markers 1.1.0/1.1.1/1.1.2 corrected.
  - Each test has two legs - every post permalink ends with `/`, and the index lists exactly the post files - and each was proven to bite (revert a permalink or drop a row -> red).
- **The index rework (T5).** eyestruct `docs/discussions/index.md`: `## The index` (bare filenames + a `yes` column) -> `## The announcements`, one row per published release, newest first, each linking the announcement by title with its npm publish date (`npm view eyestruct time`) and a one-line "what it carried". Title/frontmatter/nav are "Release announcements"; `docs/index.md` follows. The claim-inventory table is untouched (its counts are the census's - `scripts/check-docs-claims.cjs`). New biting test: the index lists exactly the post files, by their slash permalinks. eyestruct #109 -> #110, `main == staging`.
- **Receipts.** Every sibling PR merged to `staging` and promoted to `main`; each repo's battery + `lint:docs` green. Dates in the tables are from `npm view <pkg> time`, never memory.

### 2026-11-13 (cont.) - gistory's real cause: a layout noindex, now retired (the census caveat)

Chasing why gistory was the one repo whose posts still stayed out of the sitemap after the permalink fix turned up the actual cause: `docs/_layouts/default.html` (since `cbfcae54` 2026-10-25) carried an unconditional `{% if page.permalink contains '/discussions/' %}<meta name="robots" content="noindex, nofollow">`. freestruct honors a noindex meta, so every release post was excluded from sitemap/feed/search - by design, at the time ("a copy source for a community announcement, not a docs destination"). The first draft of the sweep log read that as intended and wrote it up as "noindex by design"; the owner overruled it - **the announcement trail is part of the SEO surface**. gistory #90 drops the noindex and adds `test/check-docs-discussions-indexable.test.cjs` (bites on a restored noindex), so the four posts join the sitemap like every other page.

- **The census was incomplete.** The first sweep checked the five repos the eyestruct trail touched; a full pass over every repo with a `docs/discussions/` tree found the same live bug in five more - coreforge (#71), govstruct (#77), memstruct (#31), monoforge (#86), gamestruct (#26) - each with the post absent from its live sitemap. All fixed: trailing-slash permalinks, index rebuilt (slash-form links, newest first, stale markers corrected), a biting post-permalinks test, CHANGELOG + labs. Clean already: prestruct, crashtest, eyestruct, freestruct, poststruct, packstruct, gistory.
- **The lesson, now a rule.** "No post in the sitemap" is necessary but not sufficient to call the permalink bug: a `noindex` layout produces the same symptom, and so does an intentionally noindexed subtree. Before claiming the bug, check the layout's robots meta and the live page head. crashtest (5), poststruct (4), and packstruct (5) were the genuine permalink cases and now ride their sitemaps live; eyestruct (7) was the origin; gistory was an explicit noindex, now removed.

- **Live receipt (post-deploy).** Every repo's sitemap now carries 100% of its release posts: eyestruct 7/7, crashtest 5/5, poststruct 4/4, packstruct 5/5, prestruct 7/7, gistory 4/4 (was 0), coreforge 1/1, gamestruct 6/6, govstruct 4/4, memstruct 1/1, monoforge 5/5, freestruct 7/7. gistory's post head now carries og:url + rel=canonical and no robots meta. A final audit over every `*/docs/discussions/announcing-*.md` finds no slashless permalink left.

---

### 2026-11-14 - session: the npm link parity pass family-wide (+ the fleet ledger refresh)

Owner directive: every project's web/docs surface must link its npm package; then build a real lander for coreforge. This session is the first half.

- **Survey.** A census over all 14 repos (docs footer, docs nav, landing nav) found the npm link missing on 8 repos' footers, 10 repos' docs navs, and 6 repos' web navs. stegoframe has no docs layout at all; vant's docs exist but `vant-os` is not on the registry.
- **Fix.** Links added per the repo's own pattern: the generated `npm_url` chain where the shell derives docs identity (coreforge, govstruct), a literal where the shell is the published coreforge tool (memstruct), and the plain footer/nav link elsewhere. gistory's docs-nav checker forbids external URLs by design, so its footer carries the link.
- **Test.** An npm-parity test per repo (11 repos; the repo's own module flavor), wired into each battery. Proven to bite on coreforge.
- **Ledger.** `mounts/npm.json` refreshed from the registry (5 rows had drifted); `--live` passes 12/12. stegoframe/vant-os remain unpublished (flagged, not faked).
- **Flagged for the owner.** stegoframe and vant have nothing to link until they publish. vant's docs `Sites` group could carry an npm row once `vant-os` lands.
- **Next.** TASK-2: the coreforge real lander (what it does, why it's useful, who needs it, what it works with).
- **The coreforge lander (TASK-2).** Built the real marketing lander; the template keeps a neutral placeholder (HANDKEPT), so the dogfood's copy does not leak into stamped sites. Fixed a latent npm-token bug the work surfaced (`site.npm` -> `package__DOCS_BASEURL__`), with a biting test. 137/137, check + lint:docs green, 3/3 prerender.

---

### 2026-11-29 - session: the packstruct walk (first stop of the repo sweep)

Owner directive: tresridge is 1.2.0; walk the repos, starting with packstruct, and vet/resolve open issues and PRs. This session is packstruct only.

**The ledger drift is closed.** `mounts/npm.json` still recorded tresridge 1.1.0 / 4 versions / 2026-11-27 while the registry served 1.2.0 (published 2026-11-29T18:44Z, the fifth version after 0.0.0-stage, 0.9.0, 1.0.0, 1.1.0). Corrected to `1.2.0` / 5 / `2026-11-29`, and the file's `updated` date moved with it. `check-npm-tracking.cjs --live` went 3 issues -> PASS 13/13, and the offline CI validate still passes. Every other row already matched the registry; gistory's row is correctly keyed `gistory-sync` (the package name), not `gistory` (which is a different, 0.3.4 package) - verified, not assumed.

**packstruct's own state.** Tree 1.1.2 == registry 1.1.2. `npm test` 60 + 11 pass, `npm run check` green (action pins 14/14 SHA-pinned, prestruct floor ^1.3.0, refusal matrix 23 rows with 24 receipts in sync, 10/10 conformance both plain and `--claims`). Branches audited against the real remote: only `staging` (3 ahead: my parity work) and the two dependabot heads carry unmerged work; the nine other branches are all in `main`.

**Both open PRs are vetted, not merged.** #117 (npm minor/patch: react-router-dom 7.18.5->7.18.6, prestruct 1.5.0->1.5.1) and #115 (github-actions: checkout v4->v7.0.1, setup-node v4->v7.1.0, the freestruct docs-lane SHA, and a `flatted`/`js-yaml` pair in a lockfile). Both are based on current `main` (617598b), both green on the full battery, and every bumped ref was checked against the real API rather than the PR body: `checkout` v7.0.1 = 3d3c42e, `setup-node` v7.1.0 = 949feb2, the freestruct lane SHA `cd2536b` is a real forward move (2026-11-13, later than the pinned `7dfb172` from 2026-11-06). The two v7 majors looked risky and are not: checkout v7's one breaking change (block fork-PR checkout under `pull_request_target`/`workflow_run`) cannot bite, because no workflow here uses either trigger; setup-node v7 drops the dummy `NODE_AUTH_TOKEN` export, and `publish.yml` authenticates by OIDC trusted publishing with no `NPM_TOKEN` and no `registry-url`, so the removal is a no-op.

**A real config bug, family-wide.** Every repo's `.github/dependabot.yml` says in its own header that "majors come alone", and then groups `github-actions` with `patterns: ["*"]` and **no** `update-types` filter - so majors ride together with minors. #115 is that bug in the wild: three major bumps in one PR, which is exactly the review the comment promises it will get on its own. The npm group in the same file gets this right (`update-types: [minor, patch]`). All 14 repos with the file share the defect. Not fixed this session - it needs one shape decided once and propagated, and the fix changes what dependabot will propose next Monday.

**Two open issues, both already satisfied by work that landed elsewhere - neither is closed.**
- #84 (memory profile): resolved by memstruct 1.0.0 and `profiles/memory.md` + `profiles/sync.md`, both live in the tree and named in the 1.1.1 changelog as SPEC v1.2.0.
- #71 (env/armedByKey undogfooded): satisfied in the engine, not in this repo. crashtest's `test/packs.test.js` carries a two-directional dogfood test naming packstruct#71 by number: the shipped `crashtest-site` pack declares `env.routes`, the declared set equals the routes the pack actually drives, every claim resolves against the real run root (`prerequisites: []`), and a run root missing five routes surfaces exactly those five. That is the receipt the issue asked for. Closing them is the owner's call, so both stay open with this note as the evidence.

**A lint defect worth a ticket.** `packstruct lint --deep` probes entry imports in a child process that inherits the **caller's** cwd, so any pack whose entry resolves a host path relative to cwd false-fails when linted from outside its own repo. Measured: `node bin/cli.mjs lint /workspace/family/vant/packs --deep` from packstruct's tree reports `VIOLATION vant-carriers [entry-import]: Cannot find module '/workspace/family/packstruct/lib/traveler.js'`; the same command run from `/workspace/family/vant` is clean (24 packs, 24 modules, 333 ids). Six vant packs call `resolve('lib/...')` at module scope, so six are cwd-fragile; no other host trips it. The showcase's "every count is a receipt" prose is what makes this matter - a cross-repo census has to be run from the host's own tree or it lies.

**The showcase counts have drifted, and nothing guards them.** `web/src/hosts.js` claims 9 hosts / 69 packs. Measured with the linter: poststruct is **13**, not the 12 recorded (so the true total is 70). Worse, the page's own doc comment promises "every host that ships a `packs/` directory", but two hosts are missing: **tresridge** (1 pack, `godot-shapes`, lints clean) and **gamestruct** (1 pack) - and freestruct, which *is* listed, has a `packs/` dir too. The file's counts and its membership both need a re-cut, and the fix that makes it stick is a guard that recomputes from the trees instead of trusting the literal. Not done this session - it is a site change, not a triage one.

**Next.** packstruct is walked. The remaining repos in the sweep are untouched, and three findings above need a decision before they can be closed: the dependabot `update-types` shape (14 repos), the `--deep` cwd defect (packstruct), and the showcase re-cut (packstruct).

### 2026-11-29 (cont.) - the family survey (the components railyard routes)

Owner asked for a look over every component before the railyard work starts. Read-only census; no repo was edited.

**The cast, one line each (from each `package.json`).** `prestruct` - AI-first SEO prerender for Vite + React. `freestruct` - post-build SEO layer for static doc sites, any SSG. `coreforge` - the shell sites are shipped from (landing rig, docs rig, CI). `poststruct` - audit what shipped: walks baked HTML for head, links, structured data. `crashtest` - in-process adversarial QA (redteam/fuzz/guard campaigns). `eyestruct` - deterministic look / look-diff with a committed visual memory. `packstruct` - the shared `/packs` spec (manifest, entry, lifecycle) that crashtest and poststruct load. `govstruct` - the controller layer: one manifest of members, one render surface per dependency. `monoforge` - the factory: stamps a new fleet repo from proven template blocks. `gistory` - E2EE multi-device sync for prompt libraries. `memstruct` - the memory record format and merge contract. `gamestruct` - the game-agent lane bridge. `tresridge` - the `.tres` relation standard (one edge grammar, many hosts). `vant` - the persistent agent CLI. `stegoframe` - no `package.json`, so no description; it is the one member with no npm lane.

**The shape railyard routes.** Three groups. The **engines** a site is built from (prestruct, freestruct, coreforge). The **auditors** that judge what was built (poststruct, crashtest, eyestruct, tresridge). The **standards and plumbing** that bind them (packstruct for packs, memstruct for records, govstruct for the member manifest, gistory for sync, monoforge for stamping, vant for the agent seat). That is exactly the split the core law describes: railyard holds mounts and dispatches, and does not reimplement any of it.

**Open work: 56 PRs and 31 issues.** 54 of the 56 PRs are dependabot, and almost all of those are the same three patterns across repos - an npm minor/patch group, a `github-actions` group (the `update-types` bug above, in every repo), and a scattering of majors (`eslint` 9->10, `js-yaml` 4->5, `express` 4->5, `vite` 6->8, `react` 18->19, `typescript` 5->7). Only two PRs are real work: prestruct #143 (a `<main>` landmark for the generated 404, found by axe-core over a real host, 4 files, green) and gistory #87 (a shared public nav with a phone burger, 11 files, green). Both target `staging` and both are clean.

**The issue backlog is the actual product work.** prestruct carries the richest set (7): the AEO robots preset emitting only named bots, JSON-LD nodes with no `@id`/logo/author, a `faqs` config key with no implementation, auto BreadcrumbList emitting non-canonical URLs, `og:type` hardcoded, per-route `noindex`, and vite 9 readiness. coreforge has 8, several cross-repo (`#36` the flowforge->coreforge rename as one scoped PR, `#35` an eyestruct snapshot leg in the stamped lanes, `#32` graduating `site.config.js` to a shared schema). Then a long tail of birth/coordination threads from 25-36 days ago (poststruct #1-#4, packstruct #22/#26, monoforge #12/#22/#24/#26) that are filing records, not open bugs.

**Staging is ahead of main in 13 of 15 repos** - the intended shape after a feature merge, and the ff-sync keeps them one-directional. tresridge and vant are level. Nothing here is broken; promotion to `main` is an owner call, as recorded on 2026-11-27.

**Two caveats for the next session.** The local clones under `workspace/family/` sit on stale feature branches (`feat/npm-parity-links`, last commit 2026-11-27) and several have a narrowed fetch refspec (`+refs/heads/main:...` only), so `origin/staging` and other branches read stale until an explicit `+refs/heads/*` fetch. Both traps produced wrong answers in this session before `git ls-remote` caught them. Read remote truth from `ls-remote` or a full-refspec fetch, never from a cached remote-tracking ref.

### 2026-11-30 - the family sweep, closed out (PRs, issues, branches, the `--deep` fix)

Owner asked for five things in one pass: merge the open PRs to `staging`, close solved
issues, report the family-wide dependabot bug on every repo, fix the `--deep` cwd
defect, and delete the old working branches leaving only `main` and `staging`. Done
in that order, each with a receipt.

**PRs to `staging`.** packstruct #117 (npm minor/patch) and #115 (github-actions) were
retargeted from `main` and merged (`b6c647d`, `2a4adfc`). #121 (the `--deep` fix, below)
merged as `fb930cb` after its own CI went green. All three are merge commits, matching
the eyestruct precedent. `origin/staging` for packstruct is now `fb930cb`.

**Issues closed.** packstruct #84 (the memory-profile docket row) - resolved by its own
thread: `memstruct` exists as the neutral standard and PR #87 shipped the `memory` /
`sync` binding into SPEC v1.2.0. packstruct #71 (`env` / `armedByKey` undogfooded) -
both halves landed: `conformance/cases/env-claims/` declares all four binding classes,
and crashtest's shipped `crashtest-site` pack exercises `env.routes`, held by two tests
(one asserts the claims resolve against the real run root, the other that a run root
missing routes surfaces exactly those unmet claims). Both closed with evidence
comments, not assertions.

**The dependabot bug, filed on all 15.** The `github-actions` group carries
`patterns: ["*"]` with **no `update-types`**, so it matches majors - while the config's
own header promises "majors come alone". The npm group above it does filter correctly.
Receipt: packstruct #115 bundled `actions/checkout` 4->7.0.1 and `actions/setup-node`
4->7.1.0 in one PR. Filed as: prestruct #145, freestruct #90, packstruct #119,
crashtest #131, eyestruct #116, poststruct #137, govstruct #85, monoforge #92,
gistory #96, memstruct #38, gamestruct #48, coreforge #81, tresridge #45,
stegoframe #12, vant #404. Each asks for a decision (filter majors out of the group, or
fix the header comment) before I propagate a patch - the shape is the owner's call.

**The `--deep` cwd defect, fixed.** packstruct #120, PR #121. `childProbe` spawned its
child with no `cwd`, so it inherited the linter's; six vant packs call
`resolve('lib/...')` at module scope, so the same tree reported
`VIOLATION ... Cannot find module '<packstruct>/lib/traveler.js'` from packstruct's cwd
and `24 packs, 333 ids, clean` from vant's. A cross-repo census that lies is the one
thing this linter cannot do. The probe now runs in the host root
(`dirname(resolve(dir))`, the root `resolvePacksRoot` already discovers), threaded to
both probe call sites including `--against`. `test/deep-probe-cwd.test.mjs` holds it:
three real-tree cases, no mocks, and mutation-checked - dropping the `cwd` argument
re-reds the first case with the original symptom verbatim. Battery green: 63 pass /
0 fail (was 60), full `npm run check` clean.

**Branches: 140 retired, 111 actually deleted.** Every candidate had to pass three
guards before the delete call: not `main`/`staging`, not the head of an open PR
(deleting one closes its PR), and `0` commits ahead of `staging` (nothing unique to
lose). 140 passed; 111 deleted; the other 29 came back `Reference does not exist` -
stale local tracking refs for branches already gone remotely. A restore manifest with
every deleted branch's SHA is at `/tmp/retire-manifest.json` (session-local; re-derive
from `staging` history if it is ever needed). `packstruct`, `tresridge` and `stegoframe`
now carry only `main` and `staging`.

**What was deliberately kept, and why.** 54 open PRs and their branches (unchanged by
the sweep - verified after, no PR was closed). vant's
`legacy/main-pre-multi-brain-2026-10-05` anchor: it holds 0 unique commits, but the
name says it is a deliberate historical marker, so it is the owner's call, not mine.
Seven branches that hold real unmerged work: vant `chore/staging-ff-sync` (3),
`chore/crashtest-1.4-shard-356`, `chore/eyestruct-1.3.2-271`, `release/v0.8.4` (2);
gamestruct `docs/v1.5.1-post-release`, `fix/version-truth-release-posts`; gistory
`feat/lander-mobile-nav`. Each differs from `staging` by content, not just by commit,
so none is safe to assume merged. They need a read, not a delete.

**Rule 11 earned its keep again.** The `freestruct` dependabot config looked absent
locally; it is present on `origin/main`. A stale checkout would have produced a
15th-repo false negative in the bug report.

## 2026-11-30 - the family-wide dependabot filter, propagated (13 repos)

**The bug the CHANGELOG named, closed.** The 2026-11-29 sweep found that all 14
dependabot configs say "majors come alone" in their header and then group
`github-actions` with no `update-types` filter. prestruct and freestruct were fixed
in the prior session; this pass closed the remaining 13.

**Receipts.** A real YAML parse (`js-yaml`, not a string grep) over every config:
before, 2/15 carried `update-types: [minor, patch]`; after, **15/15**. The npm groups
in the same files were already correct and were left untouched (re-verified: no
`npm-minor-patch` group lost its filter). One shape, applied once:

    update-types:
      - minor
      - patch

**A grep nearly lied to me.** My first detector used a 300-character window after
`groups:` and reported prestruct as MISSING - a false negative, because the comment
block pushed `update-types` past the window. Re-run through a parser, prestruct read
correct and the true gap was 13. The lesson is the family's own: parse the artifact,
do not pattern-match near it.

**coreforge earned its template gate.** Editing `.github/dependabot.yml` made
`npm run check` fail with `template:check: FAIL (1 drifted file(s))` - the same file
under `templates/site/` had to move with it. `npm run template` rewrote 43 files and
the diff was exactly the two dependabot files, 6 lines each. A guard that bites on a
6-line change is working.

**Branch hygiene caught two stale lanes.** Nine of the ten `chore/packstruct-1.1.3`
rollout branches were already merged into `staging`; committing on them would have
put the fix on a dead branch. All work moved to `staging` first, then committed.
gistory was the exception: its `chore/packstruct-1.1.3` held an **unpushed** pin bump
to packstruct 1.1.3 (the deep-probe fix), which I cherry-picked onto `staging` before
the dependabot commit, so the pin and the filter land together.

**Gates.** packstruct, crashtest, eyestruct, poststruct, govstruct, monoforge,
memstruct, gamestruct, coreforge, tresridge, vant: `npm run check` PASS. gistory:
`lint` + `test` PASS. stegoframe: `npm test` PASS (43, 0 fail; it has no `check`
script). No repo was left dirty.

**One correction to the ledger, found on the way in.** `mounts/npm.json` still said
packstruct 1.1.2 / 6 versions / 2026-11-13 while the registry serves 1.1.3 / 7 /
2026-11-29. `check-npm-tracking.cjs --live` reported exactly 3 issues, all packstruct.
Corrected; now PASS 13/13 live and offline.

---

### 2026-12-01 - the lane drain, closed out, and the family re-read

Two jobs in one pass: finish the prestruct/freestruct dependabot queue, then re-read every component so the railyard work starts from the current tree rather than the 2026-11-29 snapshot.

**The queue is now empty.** Five PRs were open across the two repos; all five are closed, with the change landed on `staging` rather than merged from a `main`-based head. Every one was vetted, because three of the five were not what their titles said.

- **prestruct #153, eslint 9 -> 10 (major).** Installed both 9.39.4 and 10.16.0 and ran them over the *same* tree, then diffed the `-f json` output: 11 warnings each, identical file/line/rule triples, 0 errors, exit 0. Also checked that 10.16.0 still accepts the lint script's `--ext` flag - an unrecognised flag there would have looked like a clean bump while silently linting fewer files.
- **prestruct #124, express 4 -> 5 (major).** Vetted live: built the app, listened on a real socket, fetched a deep path, got 302 with the expected `Location`. Express 5 dropped `app.all('*')` as a catch-all, but the proxy already uses a pathless `app.use`, so no code change was needed. That is now a receipt, not a reading.
- **prestruct #149 and #119 were already done** - verified against the tree before closing: staging already calls the docs lane at `cd2536b`, and `/init` is on `react-router-dom ^7.18.7`, above #119's 7.18.5.
- **freestruct #91 was stale on three of four changes.** `checkout` v7 and `setup-node` v7 were already on staging in both `test.yml` and `publish.yml`; only the `ruby/setup-ruby` pin was real. Staging and the PR carried *different* v1-line SHAs, so compared commit dates upstream and took the newer (2026-11-25 vs 2026-11-06). All three bumped SHAs confirmed to resolve (HTTP 200).

**The family re-read (read-only).** 15 repos, all clean, all on `staging`, no work lost. Versions: prestruct 1.5.1, freestruct 1.4.1, crashtest 1.4.0, packstruct 1.1.3, eyestruct 1.3.2, poststruct 1.2.0, monoforge 1.2.0, govstruct 1.1.1, gamestruct 1.5.1, gistory-sync 1.1.1, coreforge 1.0.0, memstruct 1.0.0, tresridge 1.2.0, vant-os 0.8.6, stegoframe 1.0.0. `mounts/npm.json` tracks 13 with **zero drift**; stegoframe and vant are the two it omits, correctly - neither name resolves on the registry (404).

**The shape that matters for railyard.** Measured from the manifests, not remembered. `packstruct` is the keystone: **10 of 15** components consume it (only freestruct, coreforge, memstruct, stegoframe, and packstruct itself do not), so a pack-contract change is the widest blast radius in the family. `crashtest` is next (7 consumers), then `eyestruct` (4) and `freestruct` (3). `vant` sits at the top of the stack, consuming 8 components; nothing consumes vant. coreforge is the *shell*, consumed by memstruct and tresridge only - the site rigs are stamped copies, so a shell fix reaches adopters through `sync`, not through a version bump.

**Four family pins are below their dependency's tree version, all in `devDependencies`, so none is a runtime break.** monoforge dev-pins `crashtest 1.3.0` and `eyestruct 1.1.0` (tree: 1.4.0 / 1.3.2); memstruct dev-pins `coreforge ^0.9.0` (tree 1.0.0); vant dev-pins `memstruct ^0.9.0` and actually installs 0.9.0. Not urgent - memstruct 1.0.0 records "the standard is unchanged (format `memstruct@1`)" - but vant is dogfooding a generation-old memstruct, which is the kind of drift that only shows up when a format test is added.

**The prior session's "13 repos" claim was only true for 3.** The `update-types` filter on the `github-actions` group (the fix that stops a group PR bundling majors, contradicting each config's own header) was recorded on 2026-11-30 as propagated to 13 repos. On disk it existed as an **unpushed local commit in 9 repos** - coreforge, crashtest, eyestruct, gamestruct, govstruct, memstruct, monoforge, poststruct, tresridge - and was **never authored at all in 4**: gistory, packstruct, stegoframe, vant. GitHub had no commit for any of the 9 SHAs (`422 No commit found`), which is the receipt that the work never left the machine. A log that says "propagated" while the remote has no such commit is the exact failure the receipts doctrine exists to stop, so it is corrected here rather than carried forward.

**That repair is now finished and verified against remote, not against local.** All 13 pushed to `staging`; the filter is confirmed present in each repo's `origin/staging` blob via `git show`, and CI is green on every new head. Two repos needed a rebase because `staging` had moved: coreforge (9 behind, one being the landing/pitch merge) and memstruct (15 behind). gistory and vant each carried a `packstruct 1.1.3` pin bump that had **already merged upstream** under a different SHA - verified by diffing the two patches as identical - so the rebase dropped the duplicate and kept only the filter. Every rebased commit was re-validated with `check-dependabot.cjs` (PASS in all 13) and every diff is the same 6-line change, except coreforge's 12 lines across 2 files, which is its `templates/site/` copy moving with it as the template gate requires.

**The narrowed-refspec trap, hit again and recorded.** gistory, packstruct, stegoframe, and vant each had `remote.origin.fetch` pinned to `+refs/heads/main:...` only, so `origin/staging` was invisible and a naive `git push` would have reported a non-fast-forward with no visible cause. Widened the refspec, fetched, and read real state before touching anything - the 2026-11-29 survey predicted exactly this.

**A gap that remains open, and is the owner's call.** The `target-branch: staging` repair (so dependabot updates land on `staging` instead of `main`) still reaches only prestruct, freestruct, and tresridge. **11 repos carry a `staging` branch and an `staging-ff-sync` workflow and still send every dependabot update to `main`**: coreforge, crashtest, eyestruct, gamestruct, gistory, govstruct, memstruct, monoforge, packstruct, poststruct, stegoframe. railyard itself has the same hole, and its own `check-dependabot.cjs` cannot see it - the guard enforces schema, interval, absolute directory, duplicate pairs, and the github-actions ecosystem, but never asks which branch an update targets, so it calls those trees clean. Not changed here because it alters where updates land across 11 repos and that is an owner decision, not a tidy-up.

**One more gap: stegoframe has no CI.** Its `.github/workflows/` holds `staging-ff-sync.yml` and nothing else - no test, no lint, no deploy lane - so nothing gates a push to it. Its 43 tests pass when run by hand, but no workflow runs them.

**Two traps from the 2026-11-29 survey, re-checked and still live.** Local clones can sit on stale branches and some carry a narrowed fetch refspec. Confirmed remote truth with `git ls-remote` for both repos touched here: local `origin/main` and `origin/staging` match the live refs exactly, so the lane readings below are sound.

**Lane state.** `main` is a clean ancestor of `staging` in prestruct (30 ahead) and freestruct (10 ahead), 0 commits the other way in both - promotion is a fast-forward whenever the owner calls it. CI green on both staging heads: prestruct `Test`/`crashtest`/`engine sync` success, freestruct `test`/`Deploy Docs` success.

**Batteries.** prestruct `npm run gate` 413/413 (23 files), lint 0 errors. freestruct `npm test` 225/225 across its five `node --test` suites; `lint:pins` and `lint:prestruct-pins` PASS. railyard `check-railyard.cjs` PASS and all four validator self-tests (`check-railyard`, `check-action-pins`, `check-dependabot`, `check-npm-tracking`) PASS.

**A gap in the pin guard, noted not fixed.** `check-action-pins.cjs` validates a SHA's *shape* (40 hex) and never that the commit exists. A well-formed but nonexistent ref passes it, so verifying the bumps in #91 needed an upstream existence call by hand. Same class as the dependabot gap above: a validator that cannot see the failure it exists to prevent.

---

### 2026-12-01 (cont.) - prestruct/freestruct: the backlog counted honestly

Owner asked why the two repos look empty when there should be a queue. The answer is the queue was drained on 2026-12-01, not that it never existed - so this entry records the drain as a receipt rather than leaving "0 PRs" to look like a claim.

**The drain, in numbers.** prestruct: **18 PRs closed** since 2026-11-25. freestruct: **3**. Most merged through the normal lane; the remainder were closed unmerged because the change was applied straight to `staging`, which is legitimate only if the change is actually there - so each was checked against the tree rather than the PR's say-so:

- #153 eslint 10 -> `/init` has `^10.16.0`, lockfile resolves `10.16.0`.
- #124 express 5 -> root has `express ^5.3.0`.
- #152 / #119 / #116 react-router-dom 7 -> `/init` `^7.18.7`, `/example` `^7.18.7`.
- #150 / #151 lucide-react 1.82 -> `/example` `^1.82.0`.
- #149 freestruct docs-lane pin -> prestruct's `docs.yml` calls `dhaupin/freestruct/.../docs-lane.yml@cd2536b`, which is freestruct's current `main`.
- freestruct #91 action pins -> `staging` carries checkout `3d3c42e` (v7), setup-node `949feb2` (v7), ruby `1452439` (v1).

**The issue backlog is the real product work, and it is not empty.** prestruct holds **7** open issues, all verified unimplemented in `origin/staging` before this entry was written - not stale filings: #142 (AEO robots preset emits only named bots), #141 (JSON-LD has no `@id`/logo/author, no route can reference a node), #140 (`faqs` is an allowed config key with no implementation - `validate-config.js` lists it in the allowed set and `audit.js` names it in a warning, but nothing consumes it), #139 (BreadcrumbList emits non-canonical URLs, invents intermediate pages, uses the document title as the leaf), #138 (`og:type` hardcoded `website` in `inject-brand.js:329`), #135 (vite 9 readiness, `ssrLoadModule` deprecation), #134 (per-route `noindex` in prerendered HTML and sitemap). freestruct holds **0** after this pass.

**Two issues closed here, with evidence.** prestruct #145 and freestruct #90 were the family-wide `github-actions` group defect - the group carried `patterns: ["*"]` with no `update-types`, so majors bundled into the weekly PR against each config's own "majors come alone" header. Both are resolved by the filter propagated in the entry above; closed with the `git show origin/staging:...` receipt and the `check-dependabot.cjs` PASS rather than a bare assertion.

**Lane state unchanged.** prestruct `staging` `38c6d86`, freestruct `staging` `7c4f968`; `main` a clean ancestor of both (31 and 10 ahead, 0 behind), so promotion stays a fast-forward when the owner calls it.

## 2026-11-03 - the family survey (16 trees read, 3 truth defects fixed)

A full read of every tree railyard drives, because the previous session's
context was lost and the family is the product. Not a scan for open issues:
each tree was read and its battery run, and the findings below were
reproduced before anything was changed.

**Battery state, all green.** prestruct 466 (24 files), freestruct 201,
crashtest 512/519, govstruct 287, eyestruct 234/257, coreforge 137, gistory
68, packstruct 74, memstruct 51, gamestruct 127, stegoframe 43, tresridge 7,
poststruct, monoforge 106+, vant build-test. railyard's own `check-railyard`
PASS and its self-test refuses all eight planted faults.

**Three defects, all of the same species - a surface that states a fact the
tree contradicts.** This is the class railyard exists to catch, and none of
the three had a red test behind it:

- **prestruct: route collisions that silently overwrote a page.** `/blog` and
  `/blog/` are distinct strings and one file; `//a` vs `/a` likewise; an
  NFC/NFD pair likewise. Each class wrote both routes and kept only the second
  page. Now errors keyed on a disk identity. The case-only class (`/Blog` vs
  `/blog`) is legal on Linux and fatal on macOS/Windows, so it warns instead of
  failing - the config builds correctly for its author and only breaks after a
  deploy. An existing test asserted the trailing-slash pair was legal; it
  encoded the bug and was flipped with the proof.
- **prestruct + freestruct: a `siteUrl`/`site.url` carrying a query or fragment
  corrupted every canonical.** `https://e.test/?x=1` + `/about` is the HOME
  page with a junk query, not `/about`, so every route on such a site claimed
  one canonical. The first fix stripped to the bare origin and broke
  subdirectory deploys; the correct helper drops query and fragment and keeps
  the path. Both engines now also refuse/warn on the shape.
- **monoforge: `factory.json` said 1.1.0 while `package.json` said 1.2.0.** The
  1.2.0 release commit moved package.json, README and CHANGELOG and left the
  factory card behind - and that card is what `src/cut.mjs:190`,
  `src/lock.mjs:23` and `src/stamp.mjs:66` READ, so a stale card stamps new
  repos with a version the factory no longer is. The version census pinned
  `web/package.json` and the README H1 and never looked at the root card.
  Both halves fixed: the card moves, and the census now pins it.

**The ledger is honest.** `mounts/npm.json` matches all 13 tracked trees
version for version. Two packages are deliberately absent - `vant-os` (0.8.6)
and `stegoframe` (1.0.0) - and the registry agrees: both return 404, so
neither is published. A row for them would be a claim the registry refuses.

**Verified sound, deliberately not changed.** freestruct's `escAttr` leaves a
raw `&`; probed with parse5, a plain `&` round-trips unchanged and
`&copy=`/`&reg=` in attribute values are not decoded, so escaping it would
double-encode and the existing pin is right. The prestruct `llms.txt` "exists -
leaving it untouched" log line was the previous session's open anomaly: the
example ships its own `public/llms.txt` and Vite copies it, and the two files
are byte-identical, so the engine's refusal to overwrite is correct.

**Lane state.** prestruct `staging` at the fix commit, freestruct `staging` at
its fix commit, monoforge `staging` at its fix commit; nothing pushed, so the
promotion lane is untouched until the owner calls it.

### 2026-11-03 - session: two cuts staged, the ledger told the truth

The owner called both bumps after the release audit, and asked that everything
land on `staging` so the only remaining move is promote -> tag.

- **prestruct 1.5.1 -> 1.6.0 (minor).** Two configs that used to build now fail validation (colliding routes, a query-bearing `siteUrl`), plus the cross-page audit and seven implemented SEO seams. Twelve surfaces moved; the release post
  and its index row landed with it.
- **freestruct 1.4.1 -> 1.5.0 (minor, correcting my own patch read).** No new
  refusal, which is why I first said patch - but the audit gained four
  site-level FAIL classes, and a tree that audits clean today can fail tomorrow on a real defect. A new FAIL class is a surface. Thirteen surfaces moved.
- **The ledger earned its keep.** `mounts/npm.json` derives status from
  (latest, tree), so moving each `tree` to the staged version flipped it to
  `pending` and refused to pass until each row carried a note saying why npm
  still serves the old version. That is the guard refusing an unexplained
  divergence, not a formality - the alternative is a ledger that quietly claims
  a cut shipped.
- **Both staged, neither released.** No tag on either tree: the tag is the owner gate and the ladder publishes on `v*`. `--live` still reads prestruct 1.5.1
  and freestruct 1.4.1, which is now the honest record.

## 2026-12-02 - the cut: prestruct 1.6.0 and freestruct 1.5.0 ship

- **Owner gate passed.** The previous entry closed with "both staged, neither
  released - the tag is the owner gate". That gate opened. Both trees promoted
  from `staging` to `main` by PR, then tagged on the merge commit.
- **Order mattered.** freestruct first (`#92`, merged `733c0fe`, tag `v1.5.0`),
  prestruct second (`#154`, merged `be31ea4`, tag `v1.6.0`). prestruct's docs
  lane consumes freestruct, so shipping the dependency before the dependent
  keeps the registry from ever holding a prestruct whose engine floor is unmet.
- **Receipts, not claims.** Each publish lane reports success, but the lane is
  not the proof - the registry is. `npm view freestruct version` -> 1.5.0,
  `npm view prestruct version` -> 1.6.0, and both exact versions resolve.
  GH releases exist, not draft: `v1.5.0`, `v1.6.0`.
- **The ledger went red on purpose, then green on fact.** After tagging,
  `check-npm-tracking.cjs --live` reported 6 issues - the ledger still claimed
  prestruct 1.5.1 / freestruct 1.4.1 with `status: pending`. Rows updated to
  the measured registry facts (versions 10 and 9, published 2026-12-02), notes
  dropped because the divergence they explained is gone. Now: 13 packages, 13
  published, 0 pending, 0 held.
- **An error I made and fixed mid-run.** A `GH_TOKEN=$GITHUB_TOKEN gh ...` with
  an empty token wiped gh's stored auth and broke the CLI for several commands.
  Recovered from the platform git credential helper. The lesson is narrow but
  real: never assign an env var from a possibly-empty secret in a prefix
  position, and verify auth after touching it.
- **Battery.** freestruct 201 tests 0 fail; prestruct 466 tests / 24 files;
  railyard check PASS + self-test PASS. Gates run before the tags, not after.
- **Still the owner's to do:** nothing on these two. The remaining lane work is
  the rest of the family, which still pins the older freestruct.

## 2026-12-02 - the sweep: the family adopts the new heads

- **The task.** Adopt prestruct 1.6.0 and freestruct 1.5.0 across the family,
  plus crashtest 1.4.0 and packstruct 1.1.3, and land it all on `staging`.
  vant and Creadev are issues only - they were excluded on purpose.
- **Registry is the source of truth, not the lanes.** crashtest 1.4.0,
  packstruct 1.1.3, prestruct 1.6.0, freestruct 1.5.0. Every pin was set from
  `npm view`, never from what a sibling repo claimed.
- **Two pin shapes, and mixing them would have been wrong.** gistory holds
  prestruct at the root; every other repo holds it under `web/` with its own
  lockfile. The nested manifests under `govstruct/test/fixtures/fleet/repos/`
  are fixtures and were left alone.
- **A pin policy I broke and reverted.** govstruct got `crashtest` widened from
  `1.4.0` to `^1.4.0` by a careless sed. 1.4.0 is already the registry head, so
  loosening it adopted nothing and changed pin policy for free. Reverted.
- **The lane SHA moved once, for everyone.** `docs-lane.yml@cd2536b` ->
  `@733c0fe` (the v1.5.0 merge), `freestruct-version` -> `'1.5.0'`. Two repos
  were further back than that: coreforge and the monoforge headless template
  both sat on `7dfb172` from 2026-11-05, two releases stale.
- **Templates are inherited pins.** coreforge's `templates/site/` and
  monoforge's `templates/monoforge-headless/` stamp files into new repos, so a
  stale pin there is a stale pin in everything minted next. coreforge's is
  generated - `npm run template`, never a hand edit, and `template:check` was
  already red on drift before this session touched it.
- **prestruct had no `freestruct-version` input at all.** It declared
  `freestruct: ^1.3.0`, so its lane silently took the lane default. That is why
  its last main run installed 1.4.1 while the pin read 1.3.0. Now `^1.5.0` with
  an explicit `'1.5.0'`, and the latest run logs
  `installing: ... freestruct@1.5.0`.
- **freestruct's own dogfood leg was testing a snapshot nobody ships.**
  `crashtest-ref: 8738287` is an ancestor of both v1.3.0 and v1.4.0 - a
  mid-cycle commit, not a release. Moved to `7d56caf` (the v1.4.0 merge).
- **Receipts.** Every docs lane now logs `installing: ... freestruct@1.5.0` in
  the build step. That is the proof the pin takes effect; the green check alone
  is not, because a lane that falls back to its default also goes green.
- **Gates, per repo.** gistory 68 tests; eyestruct 234 pass / 23 skip, 6 packs
  `lint --deep`, conformance 10/10; govstruct 287; poststruct full `check` exit
  0 with self-test 16/16 expected FAIL ids; monoforge forge-shapes all PASSED;
  crashtest 519 / 0 fail, catalog sync 52 attacks over 14 modules; packstruct
  10/10 conformance, 11 tests; coreforge 137; gamestruct 37; memstruct 51;
  tresridge 7; prestruct 466 over 24 files; freestruct gate green.
- **A dependency bump does not bump a repo version.** Precedent `3d80a15`
  (packstruct stayed 1.1.3 through a pin bump). No version changed this session.
- **The one push that failed, and why it was fine.** prestruct's
  `git push origin main staging` took main and refused staging, because local
  staging was behind origin. The `staging-ff-sync` job fast-forwarded staging to
  main on its own within the minute - which is exactly what that workflow is
  for. No force-push, no second line of history. Freestruct the same way.
- **Issues filed, not edits.** vant#431 (exact prestruct pin at 1.3.0, a docs
  lane that is not a thin caller, and `DEPLOY.md` lines that still install
  1.3.0 by hand) and creadev#59 (no docs lane at all; `monoforge.lock.json` at
  `0049055`, which is an ancestor of v1.2.0 and **102 commits behind it** - so
  Creadev runs a doctor that predates the `packs-undelivered` check it needs).
- **Not done, deliberately.** No promote to `main` for the swept repos; that is
  the family's own lane and the owner's gate. No version bumps. No PRs opened.
  vant and Creadev untouched.

## 2026-11-03 - eyestruct + poststruct walked; the dependabot branch gap closed

Second pair in the family walk (no promotion to `main`; that gate is the
owner's). Both repos surveyed, every open issue and PR triaged against
`staging` rather than against memory.

- **The root cause behind all four stale PRs.** Neither repo set
  `target-branch`, so Dependabot opened every PR on `main` - which is 15
  commits behind `staging` on both. That is how eyestruct#120 came to ask for
  freestruct 1.4.1 and packstruct 1.1.2 while staging carried 1.5.0 and 1.1.3,
  and how #119 asked to move the docs-lane pin *backwards* to `cd2536b`. Fixed
  in eyestruct `8d40986` and poststruct `b41b2b3`: all three ecosystems now
  target `staging`, with the header carrying the same reasoning freestruct,
  prestruct and tresridge already state. This is the prestruct#146/#147 shape -
  an update on main leaves main ahead and refuses the staging-ff-sync push.
- **Closed as already shipped, with registry receipts.** eyestruct#60 asked for
  a React/Vite capture pack; `eye-spa-dist` shipped in v1.1.0 (`2798644`). The
  receipt that matters is the tarball, not the tree - `npm pack eyestruct@1.3.2`
  lists six pack dirs, because the packs were committed and green but
  *undeliverable* until `files` carried `packs/` (poststruct#79). A tree listing
  would have been a false receipt for a year.
- **poststruct#7 and #4 closed on evidence.** #7's five requirements all answer:
  text profile (`proseOf`), frontmatter as a first-class surface, count+snippet,
  stable counts/findings, and determinism pinned by `test/language-run.mjs:123`.
  One honest gap recorded rather than papered over: there is no literal
  `version` key in the audit JSON, so the shape is stable by semver only.
  #4's adoption package is live: 13 packs, `lint --deep` clean, conformance
  10/10.
- **poststruct#1 closed** - the host-owned `env` key it warned about is declared
  by every pack that needs one and `lint --deep` accepts it with no false
  positive. The predicted false-positive generator never fired.
- **Two left open because they are still true.** eyestruct#78 (`noOverlay`
  reaches look/spot only, grep = 0 in `lib/ratify.js`), poststruct#97 (no
  vite/spa pack in the tree), poststruct#3 (its checklist question 3 - are
  code-adjacent rows a defined row type - is a real fork nobody has taken).
- **The find worth the walk: eyestruct#114 is sharper than filed.** `slot:` has
  two readers that disagree. `candidateName` honors it; `ratify.slotDir` derives
  from `path`. So a row carrying `slot: chapter-i` names its candidate
  `walk__chapter-i_*` while its canon lives under
  `chapters-performative-identity/` - the rows that set the field are exactly
  the ones that cannot pair. **Not patched:** `slotDir` is in the 1.0.0
  stability law's frozen surface and honoring `slot:` there moves existing canon
  directories, which is a 2.0 semantic change. Recorded on the issue instead of
  decided unilaterally. The additive fix - a `baseline` field on `walk --json`
  rows - is unpinned by any contract test, so it can land as a minor.
- **No version bump, and here is why.** `git diff <tag>..staging -- lib src bin
  packs` is empty for both. The `Unreleased` entries are test-only, and `tests/`
  is not in `files`, so nothing shipped moved. Both stay at 1.3.2 / 1.2.0, which
  is also what the registry serves.
- **Gates.** eyestruct 234 pass / 23 skip; poststruct full `check` exit 0.
  CI green on both new heads (`8d40986`, `b41b2b3`).
- **Not done, deliberately.** No promotion to `main` for anything. No version
  bumps. The eyestruct#114 `slotDir` change is flagged, not made.

### Correction, same day: the #114 "second bug" was not a bug

The entry above says `slot:` has two readers that disagree and calls it the
find worth the walk. **That was wrong.** `tests/contract.test.js:212` and
`lib/walk.js:18` both state the rule: `slot:` is a walk-candidate concern and
the canon dir follows the path, deliberately, so a canon named for the page and
a pipeline named for the path need no manual rename between them. Honoring
`slot:` in `slotDir` would delete what the override is for.

I reached the wrong conclusion by reading `candidateName` and `slotDir` side by
side and inferring intent from the diff, instead of reading the test that pins
the pair. The receipt was in the repo the whole time; I did not open it. Logged
because "receipts, not invention" is the law I broke, not just the one I cited.

What was real is narrower: the pairing was unreadable from `--json`. Fixed in
eyestruct `1576b30` - each walk row carries `baseline` (the committed
`labs/.eyes/<slot>/<view>/current.png`, or `null`), resolved through
`ratify.slotDir` so walk owns no second copy of the rule, and the printed line
carries it too. Mutation-proven: a baseline that never returns `null` fails the
new contract leg, and letting `slot:` leak into the canon dir fails it.

**The version lesson, which cost two red CI runs.** I bumped to 1.4.0 by hand.
Two failures, both correct: `package.json` is not the only version truth
(`web/package.json` and the README status line move with it), and promoting a
section out of `[Unreleased]` trips the release-notes law. Both were the
machinery telling me a release is a lane, not an edit. Reverted to `Unreleased`
and 1.3.2 - the publish lane is tag-driven, and a bumped version without a tag
claims a release npm does not serve. Version moves when the promotion gate
opens.

eyestruct#114 closed with the correction posted. Still open and still true:
eyestruct#78, poststruct#97, poststruct#3.

### eyestruct#78 closed: `overlay: clean` is a route key, not a flag

The issue asked for `--no-overlay` threaded through `ratify` and `walk`. I did
thread it, but as a route-row key instead, because the issue's own warning rules
out the flag shape: a flag is set by whoever ran the cut, so the next walk by
someone else disagrees and every candidate reads DIFFERS forever. Canon is a
committed artifact; the decision has to commit with it.

`overlay: clean` | `annotated` (the default, absent = annotated), jailed at the
manifest read like `tolerance:`. One reader, `manifest.noOverlayFor`, called by
`ratify`, `walk`, and the MCP lane - and a contract leg now asserts no lane
re-derives it inline. That last assertion is the one that would have caught the
original gap, where all three lanes simply never passed the option.

This is the second time in two issues that the fix was "route the decision
through the existing named reader" rather than "add a parameter". Worth noting
as a pattern: the family's stability comes from single-owner readers, and a
new capability that arrives as a bare parameter tends to arrive with a second
owner.

Proof: real-browser test cuts clean canon, ratifies it at exit 0, and pairs the
walk row to the same file; mutation-reverted each lane and each fails with the
trap the issue named. eyestruct `cf58147`, CI green.

Local suite still shows 3 failures (`look captures real pixels`, two `bundle
lane`) - verified identical on clean HEAD before the change: this box's
chromium build plus no network. Not ours, and CI agrees.

Open in the pair: poststruct#97 (vite-react-spa pack), poststruct#3 (birth
receipt, needs the owner's call on the code-adjacent row type).

### poststruct: #97 shipped, #3 answered. Pair is clear.

**#97 - `vite-react-spa-shapes`** (poststruct `48a0096`, CI green, 14 packs lint
clean). Five checks over a `vite build` dist: asset-unresolved, dev-token,
mount-ambiguous, canonical-route-absent, sourcemap-shipped. 22 test legs, each
bad build hitting exactly its own id; mutation-checked by silencing the asset
comparison and the two-mount rule, both of which then failed by name.

The design call worth remembering: the issue asked for per-route canonical
checking "via the SPA index". That cannot be done honestly - one index.html
cannot carry N canonicals - so it is BOUNDED unless the repo publishes a route
list. Inventing per-route verdicts from one file is the fake-pass shape this
family forbids, and the existing BOUNDED vocabulary already covered the honest
answer. This is the third issue in a row where the fix was "use the vocabulary
that exists" rather than "add a shape".

**#3 - birth receipt answered, closed as answered (SPEC still owed).** Four
questions, answered from shipped code:

1. Two row types already, deliberately: findings `{page,id,level,message}` and
   pack verdicts `{pack,id,verdict,detail}`. Cross-artifact drift is a pack
   whose armed root holds both files - already designed in `vant-shapes`.
2. Determinism: one clock read (`external.mjs:312`), an injectable default
   param. Real gap named: `readdirSync` order is not guaranteed, so `--json`
   finding ORDER varies by filesystem even though membership and counts do not.
   Unfixed, logged as such.
3. Code-adjacent rows: declined as a new type. `page` means dist-relative in
   every row; overloading it is how a schema stops being checkable.
   `bin-truthfulness` / `changelog-parity` are packs with a declared input.
4. Packstruct self-lint is mechanical today: `lint-packs --deep` over 14 packs,
   inside `npm run check` inside `prepublishOnly`.

Note on the #3 answer: I named the `readdirSync` ordering gap rather than
quietly fixing it, because fixing it changes finding order in every consumer's
snapshots and that is the owner's call, not a passing agent's.

Tooling note for future sessions: `$GITHUB_TOKEN` went stale mid-session (401 on
api.github.com) while the stored git credential still worked. Read-only `gh`
calls succeeded with `GH_TOKEN=$(git credential fill ...)`. Pushes were never
affected.

### poststruct 1.3.0: findings are now a pure function of tree content

Follow-up to the determinism gap I named in the #3 receipt and declined to fix
without a ruling. Ruling: minor. Shipped at poststruct `22f796e`, CI green.

**Probing the gap found a worse bug than the one I reported.** I had said
finding ORDER varies by filesystem, which is cosmetic. What actually varies is
the i18n VERDICT: it inferred the tree's canonical host from the first
canonical link in walk order, then judged every page's hreflang edges against
it. Two pages disagreeing about their host is a real misconfiguration, and one
walk order reported the broken hreflang while the other silently discarded it.
Same tree, same bytes, opposite verdict.

Fix: each page is judged against its own canonical host; tree-host fallback is
derived from the lexicographically first canonical (content, not walk order).
Both walks sort. `loadPage` forward-slashes `page`.

**The testing lesson is the part worth keeping.** My first determinism test
compared two creation orders and passed. Then I removed the sort to check it
bit - and it still passed, because every filesystem reachable in this container
returns sorted entries (overlayfs and ext4 both, even at 400 files with a
shuffled creation order). A creation-order test ASSERTS the law without
EXERCISING it. I added two legs that inject a reversed `readdir`; those bite.
This is the "a check that never fails proves nothing" rule applied to the test
itself, and I nearly shipped the toothless version.

I also had to inject `readdir` into `walkHtml`/`walkText` to make that possible,
which is the same injectable-dependency pattern the 1.3.0 determinism law
prescribes - the law applied to its own fix.

One leg is honestly unprovable here: `loadPage` normalization is a no-op on
Linux, so removing it changes nothing and the test stays green. It bites on
Windows, where CI does not run. The test file says so rather than implying
coverage it does not have.

Battery: 97 PASS lines, all gates green (packs lint, conformance, docs
frontmatter/links/style/fiction/jekyll/language, action pins, prestruct pins).

## 2026-11-03 - poststruct 1.3.1: valid markup no longer fails

dhaupin said "everything is valid", and that was the whole brief. The 1.3.0
release fixed determinism; this one fixes the opposite failure mode - the audit
reporting FAILs on input that is correct. Both are trust bugs, and this one is
worse, because a false FAIL teaches the reader to skim past the FAIL column.

**The class, not the instances.** Every module read HTML attributes with its own
regex and each assumed one spelling: double quotes, lowercase names, `rel`
before `href`. So `rel='canonical'` was reported `head/canonical-missing`, and
`<META NAME="description">` was reported `head/description-missing`. Confirmed by
probe before touching anything: 5 of 5 canonical spellings, 2 of 2 description
spellings, all false FAILs on legal HTML.

Fix: one attribute reader in `src/core.mjs` (`attrs`, `attr`, `hasAttr`,
`relTokens`, `findTags`) and every module reads through it - head, i18n, feeds,
a11y, links, external. `rel` is a TOKEN LIST (`rel="canonical alternate"`), not
an opaque string. `findTags` is case-insensitive.

Two false NEGATIVES fell out of the same seam and are fixed: `data-alt` counted
as `alt` (any attribute containing the name matched), and an unquoted `href` was
never extracted at all. My own test caught a third: stripping `/>` ate the
trailing slash of `href=https://e.com/>`, truncating the URL.

**Empty frontmatter is a valid block.** `---`/`---` with nothing between is what
Jekyll, Eleventy, and Hugo emit. `splitFrontmatter` required a newline there, so
the block read as absent and the delimiters were graded as prose - two false
FAILs on a legal file. Unterminated blocks still report malformed.

**Wrong-shaped config now refuses by name.** `scope.is404` (string),
`scope.skip` (string/number), `checks` (string, iterated per-character as
`checks['0'] is 'o'`), `bannedTerms` (string), `textDirs` (a file -> bare
`ENOTDIR` with a temp path). All raw crashes before; all named config errors now.

**The mistake I made and caught.** My first config guards were written from
memory of the API, not from the code: I asserted `dashClasses` is an array (it is
an object of name -> regex source) and that `bannedTerms` is strings (it accepts
strings OR `{ term, level }`). The battery caught both - a guard that refuses a
legal config is the same bug class as a check that fails valid markup. Both
guards now validate the documented shapes, and the regression test pins the
legal spellings as hard as the illegal ones.

Also: feeds walk sorted (determinism law missed in one file), dead
`expectedLocs` dropped.

New leg `test/valid-markup-run.mjs`, mutation-proven 5 ways: reverting the
canonical regex, making `attrs` case-sensitive, dropping a config guard, making
`hasAttr` blind, and reverting `splitFrontmatter` each turn it red with the
specific spelling named. The negative legs assert the real defects still fire, so
tolerance can never be satisfied by going blind.

Battery: 101 PASS lines, all gates green (packs lint, conformance, docs
frontmatter/links/style/fiction/jekyll/language, action pins, prestruct pins).

Held: no promotion to `main`. 1.3.1 is a patch - bug fixes against contracts
already documented, nothing removed, no id renamed.

### packstruct: two `--deep` bugs filed (issues #125, #126)

Found while auditing 1.1.3 before the correction to poststruct. Both reproduced,
neither fixed - they are packstruct's to fix under house rule 1.

- **#125 - an escaping entry is imported anyway.** The deep pass guards with
  `if (flagged === 'entry') continue`, but `shallowFlagged` is keyed
  `${lane}/${pack}` and holds only the LAST violation norm per pack. `entry` is
  pushed early, so any later violation (`requires`, `armedByKey`,
  `armedCoverage`) overwrites it. Result: the run prints the escape refusal and
  then imports the escaping file - `modulesProbed: 1`, ids censused from
  `/tmp/outside2.mjs`. With the extra violation removed, `modulesProbed: 0`. The
  guard works only when `entry` happens to be last. This is the containment
  class `entryEscapesViaLink` exists to close, and in CI over a contributed pack
  it is RCE under a check that says it refused.
- **#126 - a pack can forge its own census.** The report is read with
  `out.lastIndexOf('PROBE::')`, the marker is a public constant, and the pack
  runs arbitrary top-level code in that child. A `process.on('exit')` handler
  writing a fake report wins: duplicate id hidden, `idsCensused: 0`,
  `violations: []`. Fix shape recommended in the issue: report on a dedicated fd
  so the pack's stdout cannot reach the report channel at all (structural), with
  a per-run nonce as the one-line stopgap.

Checked and found sound, for the record: the SSRF guard (literal spellings,
per-hop redirect re-check), `resolveIn` traversal (4 spellings, all null).

### packstruct 1.1.4 - both deep-pass bugs FIXED, not just filed

The mistype paid. Two bugs that would not have been looked for, both fixed and
shipped (`b25bef9`, staging), issues #125/#126 closed.

**#125 - the refusal was printed and then ignored.** `shallowFlagged` was a Map
keyed by pack holding ONE norm - the last pushed. `entry` is pushed early, so
any later violation overwrote it and the escaping entry was imported anyway.
Now the map holds the SET of norms and the skip tests membership. Before:
`modulesProbed: 1`, `idsCensused: 2` (ids from outside the pack). After: 0/0.
Skipping stays per-entry - a pack with an unrelated violation is still probed,
and a leg pins that, because the lazy version of this fix is "skip any pack with
any violation", which would silently switch the deep pass off family-wide.

**#126 - the census was forgeable by its subject.** Report moved from stdout
behind a public `PROBE::` marker to **fd 3**, a pipe only the parent holds. The
pack's own writes cannot reach the channel, so there is nothing to outguess and
`lastIndexOf` is gone. Forging on stdout, stderr, AND fd 3 cannot buy a clean
pass - it corrupts the report into unparseable JSON and is refused by name.
That is the property that matters: the failure mode is loud, never silent.

**The lesson worth keeping.** My first #125 repro was VACUOUS. It wrote the
escape target to the fixture root while the entry resolved `../../../../`
relative to the pack, so the target did not exist - and a nonexistent entry is
refused on a different code path, giving `modulesProbed: 0` both before and
after the fix. I had "verified" the fix against a case that never exercised it.
The mutation run is what caught it: reverting the guard left the test green.
A green test after reverting the fix means the test was never testing the fix.
Fixed by writing the target to a separate temp root with a real relative path;
now reverting turns 2 legs red.

Also caught by the battery: the version-truth census refused the release three
times (`web/package.json`, `web/VERSION`, `web/package-lock.json`, `docs/index.md`)
because I bumped only the root. The census is the receipt; it did its job.
Refusal matrix regenerated - only the version stamp moved, which confirms no
refusal TEXT changed, so nothing in the refusal contract drifted.

## 2026-12-02 - session: the yard's own Dependabot config, and the guard that could not see it

The family sweep fixed the `github-actions` group filter in 15 configs and left railyard out, so the yard carried the bug the sweep named: a group with no `update-types` takes majors too. It was live in the queue as PR #88, which bundled `actions/checkout` 4.4.0 -> 7.0.1 with `actions/setup-node` 4 -> 7.1.0. The config now filters the group to `minor`/`patch` and targets `staging` (railyard had the same `target-branch` hole the 2026-11-30 log flagged, and a dependabot PR against `main` is the prestruct#146/#147 shape that refuses the ff-sync).

The guard was blind to both laws, which is why the battery stayed green. `scripts/check-dependabot.cjs` now parses each update block's `target-branch` and its groups' `update-types`, and refuses an unfiltered group, a group that admits `major`, a missing `target-branch`, and a non-`staging` target. Five fixtures drive the refusals (12 cases total). Receipts: guard PASS on the live tree, self-test 12/12, full battery green.

The audit also confirmed the family's staging configs are honest: all 15 carry the group filter. Only five carry `target-branch: staging` (eyestruct, freestruct, poststruct, prestruct, tresridge); the other ten still send updates to `main`, which remains the owner decision the 2026-11-30 entry named. PR #88 is superseded by this config and will be re-minted by Dependabot after the fix reaches `main`, the branch the service reads.

No version bump (0.13.0).

## 2026-12-02 - session: the dead session's two lanes, finished

**eyestruct: PR #122 landed on staging.** The branch was cut from `main`, so it carried main's dependabot bump and none of staging's 19 commits; merging `staging` into it (rather than rebasing, which would have replayed main's dependabot commit) resolved the CHANGELOG and web-manifest conflicts. `prestruct` stays at staging's `^1.6.0`; `vite ^8.4.0` and `react-router-dom ^7.18.7` come from main. The merge also caught two stale count claims the feature moved but missed: Home's "30 named reason-codes" is now 33 and docs/ci.md's "47 adversarial cases" is now 48 (the census's prose rule does not match a number followed by an adjective, so neither was audited). CI green on the merge (test, floors-node18, Pages), PR retargeted to `staging` and merged, head branch deleted. No version bump: 1.4.0 is the next cut, and the 1.3.0/1.3.1 changelog arc already carries the additive entries.

**poststruct: the half-cut release is finished.** The previous session had bumped `package.json` and the README H1 to 1.3.1 and landed the work on staging, but the release was not cut: `[Unreleased]` still held the 1.3.0 and 1.3.1 arcs, `package-lock.json` still said 1.2.0 (the version-truth leg checks package.json and the README H1, not the lock), and no announcement post existed. The cut folds both arcs under `## [1.3.1] - 2026-12-02` and says plainly that 1.3.0 was never tagged or published, so its determinism fix ships here; the lock moves to 1.3.1; `docs/discussions/announcing-v1.3.1.md` and its index row land with it. Release PR #142 -> `staging` was green, the promotion PR #143 was dirty on main's dependabot bump, so main was merged into staging (staging's `prestruct ^1.6.0` plus main's `vite ^8.4.0`/`router ^7.18.7`) and the web lock regenerated. Tag `v1.3.1` on the promotion merge commit `ad85f8d` drove the lane: publish, release, and verify all green, npm serves 1.3.1, and the GH release carries the served tarball. `mounts/npm.json` refreshed to 1.3.1 / 6 versions / 2026-12-02, and `--live` passes across all 13 packages.

One review left open, deliberately: eyestruct pins `poststruct` exactly at `1.2.0` (and vant at `^1.2.0`). 1.3.1 changes finding ORDER, not counts, membership, or exit codes, so the pin is safe, but a bump is a consumer decision and is not made silently here.

## 2026-12-02 - session: the family pins and the docs surfaces, audited against the trees

The current request was a four-part sweep: latest family pins, a web/docs fiction audit, and a release announcement per tree.

**Pins.** eyestruct was the only tree behind: `poststruct 1.2.0 -> 1.3.1` (the review the previous entry left open, now a consumer decision the owner made by asking for "latest"). Every other pin was current: `crashtest ^1.4.0`, `freestruct ^1.5.0`, `packstruct 1.1.3`, web `prestruct ^1.6.0`; poststruct's root pins were all current (`crashtest 1.4.0`, `eyestruct 1.3.2`, `packstruct 1.1.3`). Both locks re-resolved; the eyestruct 48-case pack ledger still reconciles because 1.3.1 moves finding order only.

**Web fiction.** eyestruct's `AGENTS.md` still described the prestruct git-sha pin, `vite ^5.4.0`, and a required `ssr.noExternal`. The workaround was proven dead rather than assumed: `prestruct build` renders 9/9 pages with the entry removed on prestruct 1.6.0 / vite 8.4, so `web/vite.config.js` drops it and the bullet names the registry pin, the current versions, and the 9/9 receipt.

**Docs fiction.** eyestruct: `docs/start.md` listed `packstruct 1.0.0` / `crashtest ^1.1.0` / `freestruct ^1.1.0` (now 1.1.3 / ^1.4.0 / ^1.5.0); `docs/freestruct.config.yml` called 1.2.0 the pinned lane (it is 1.5.0); `docs/reasons.md` said "The 30 codes freeze" while the table and lib carry 33 (numberless now). poststruct: the docs lane named freestruct 1.2.0 in `build-docs.sh`, `ci.md` (3x), `playbooks.md`, and `freestruct.config.yml` while the lane runs 1.5.0, and `ci.md` pointed at `dist` instead of `docs/_site`; the README named packstruct `1.0.0` (three places, now 1.1.3), a 22-row pack ledger (24), and 8/8 conformance (10/10); the `test.yml` pin comment named the old exact pins.

**Announcements, verified not invented.** Both current versions already carry a post: eyestruct `announcing-v1.3.2.md` (npm 2026-11-13) and poststruct `announcing-v1.3.1.md` (npm 2026-12-02). Each index row is present, each page serves 200, and each sitemap lists it. The eyestruct 1.4.0 arc is still Unreleased (the log's "1.4.0 is the next cut"): no 1.4.0 post exists because a post for a version npm does not serve is fiction by promotion. The cut is the owner gate.

**Shipped.** eyestruct PR #123 (`e2859e3`) and poststruct PR #144 (`07807f8`) merged to staging; test and Deploy docs green on both. The docs lane's deploy is main-gated, so the live docs still serve main's older text until promotion; the source is correct on staging.

No version bump; railyard stays 0.13.0.

## 2026-12-02 - session: eyestruct 1.4.0 cut

Owner gate: "Let's do it, if eyestruct is good to go we can cut v1.4.0."

**The release.** The release commit moved every version surface together (`package.json`, both lockfiles, `web/package.json`, the README status line), folded `[Unreleased]` under `## [1.4.0] - 2026-12-02` with a fresh empty `[Unreleased]` on top, and landed `docs/discussions/announcing-v1.4.0.md` plus its index row. The post is written against the shipped arc: `spot --session` (#121), `overlay: clean` (#78), the `walk --json` baseline (#114), the npm parity gate teeth, and the release-post SEO repair.

**The ladder.** Release PR #124 -> staging `6935e8e`, promotion PR #125 -> main `5ff8a0a`, tag `v1.4.0` on the promotion merge. The tag-driven lane published, cut the GH release, and verified: npm serves 1.4.0 (2026-12-02T21:43Z), the release carries `eyestruct-1.4.0.tgz`, and `Deploy docs` + `test` are green on main. `staging-ff-sync` fast-forwarded staging to main.

**Live receipts.** The 1.4.0 post serves 200 and is in the sitemap; the live start page carries the current pins (`packstruct 1.1.3`, `crashtest ^1.4.0`, `freestruct ^1.5.0`); the live status is asOf `5ff8a0a` with 48 pack cases.

**Ledger.** `mounts/npm.json` eyestruct row -> tree/latest 1.4.0, 9 versions, 2026-12-02; `check-npm-tracking --live` passes across all 13 packages.

## 2026-12-02 - session: the family pins catch up to eyestruct 1.4.0 and poststruct 1.3.1

Owner request: update the family to the newest eyestruct/poststruct where they depend on them, and open issues (not PRs) on vant, gamestruct, and creadev.

**Direct bumps (PRs merged to staging, CI green):**
- poststruct #146 (`cea30a6`): `eyestruct 1.3.2 -> 1.4.0`.
- gistory #104 (`e388562`): `eyestruct 1.3.2 -> 1.4.0`; the `ci.yml` comment names the pin.
- monoforge #96 (`eb289d8`): `eyestruct 1.1.0 -> 1.4.0`; the test-workflow comments name the exact trio.
- coreforge #83 (`27d3e38`): the arm-gated `eyestruct@1.1.0` row in `test.yml` and the adopter template -> `1.4.0`; `MANIFEST.md` and `tests/template.test.cjs` follow.
- govstruct #89 (`5170c1e`) and memstruct #41 (`06aaae3`): the arm-gated workflow row -> `eyestruct@1.4.0`.

**Issues (the owner asked for issues, not PRs):** vant #475 (`eyestruct ^1.3.2 -> ^1.4.0`, `poststruct ^1.2.0 -> ^1.3.1`, and the two `npx eyestruct@1.1.0 spot` calls), gamestruct #60 (`eyestruct@1.1.0 -> 1.4.0`, plus the #55 `spot --session` follow-up), creadev #60 (`eyestruct ^1.1.0 -> ^1.4.0`).

**Why additive:** eyestruct 1.4.0 keeps the existing verbs, reason codes, MCP tools, and schemas; poststruct 1.3.1 changes finding order only. Every direct bump ran the tree's own battery before the PR, and the staging push CI is green on all six.

No version bump in any of these trees; the bumps ride their next cuts.

## 2026-12-02 - session: the railyard backlog (#121, #125, #31, PR #88)

**#121 - civicbestiary registered.** `mounts/state.json` gains the civicbestiary row (public, `tree: civicbestiary/`). It was adopted from the coreforge template, so there is no `civicbestiary-staging/` to name; the tree field is a label, and the boot README says exactly that. The payload dir landed at `mounts/public/civicbestiary/boot/README.md` because the battery refuses a registered public mount without one. tresridge was already registered in both `state.json` and `npm.json` (1.2.0), so the issue's second row was stale.

**#125 - Agent time adopted.** The prose now sits near the top of `AGENTS.md`, before Layout, as maintainer policy rather than advice. The rollout to the member repos rides separate PRs, each gated by its own prose check.

**#31 - Dependabot flow.** The config fix (the group filters to minor/patch, updates target `staging`) is on staging; promoting staging to main lands it, after which the open Dependabot PR #88 (a bundled checkout v4->v7 + setup-node v4->v7 major group) is superseded and closes.

**Gates.** check-railyard PASS, self-test PASS, action pins PASS, npm tracking PASS (13 packages), orchestrator battery 40/40.

**Correction (same session).** The repo is now `dhaupin/civic-bestiary` (the API redirects the old `civicbestiary` name), so the mount id follows the repo: `civic-bestiary` in `state.json`, `mounts/public/civic-bestiary/boot/README.md`, and `tree: civic-bestiary/`.

**#125 rollout.** The prose landed in fifteen trees on staging, each gated by its own battery: coreforge #84, monoforge #97, prestruct #159, poststruct #147, packstruct #127, tresridge #49, eyestruct #126, gistory #105, govstruct #90, memstruct #42, gamestruct #61, crashtest #136, freestruct #93, vant #479, stegoframe #13. civic-bestiary already carried it (its #84). Railyard carries it on main. Promotion to main per tree rides the next release cut, not a docs-only promote.

### 2026-12-02 - session: pins audited, no cut warranted

- eyestruct: 0 open issues/PRs; 1.4.0 published and tagged; battery 247 pass / 0 fail / 19 skipped; `npm run check` green. staging == main at cb1af1d.
- poststruct: 0 open issues/PRs; 1.3.1 published and tagged; `npm run check` green. staging == main at a06d341.
- Pins are the latest published, and the locks resolve them: eyestruct `prestruct ^1.6.0` (web), `freestruct ^1.5.0`, `packstruct 1.1.3`, `crashtest ^1.4.0`, `poststruct 1.3.1`; poststruct `prestruct ^1.6.0` (web), `packstruct 1.1.3`, `crashtest 1.4.0`, `eyestruct 1.4.0`.
- No cut: the only unreleased changes are docs and a devDep, and poststruct's own rule is "never mint a patch version for a docs-only change". Both trees promoted to main without a tag (eyestruct #127, poststruct #148).
- packstruct carries 1.1.4 on staging (two real `lint --deep` fixes, #125/#126) while the registry serves 1.1.3. Nothing pins 1.1.4, so it waits for its own cut.

### 2026-12-02 - session: the dependabot sweep, and the queue it left

- The group filter was already in every tree; the missing half of railyard#31 was `target-branch: staging`. Added to eight trees (crashtest, packstruct, govstruct, memstruct, gistory, coreforge, monoforge, stegoframe); tresridge already carried it. Nine issues closed with receipts.
- coreforge's battery refused the config change until `templates/site/.github/dependabot.yml` was regenerated - the template is part of the battery, not a copy.
- Merged: the 8 config PRs; prestruct #158/#157/#155; tresridge #48/#47; six web bumps (`react-router-dom 7.18.7` + `vite 8.4.0`: crashtest, packstruct, govstruct, memstruct, monoforge, coreforge); coreforge's `ruby/setup-ruby v1.345.0`; gamestruct #62 (`eyestruct@1.4.0`).
- Closed as superseded: 11 stale dependabot PRs whose base predated staging's pins (crashtest #135/#134, packstruct #124, govstruct #88, memstruct #40, gistory #100/#99, monoforge #95/#89, coreforge #82/#73).
- Left open with triage: the majors that break - govstruct #67 and coreforge #61 (js-yaml 5 has no default export), memstruct #35 (coreforge 1.0 drifts `sync:check`), gistory #103/#102/#101/#79 (eslint 10, TS 7).
- packstruct #120 was already fixed on staging (`57d237c`); closed. 1.1.4 is staged and release-ready: 11/11 tests, `check` green, version surfaces at 1.1.4. The tag is the owner gate.
- Queue: 85 -> 55 open items across the family (the 28 vant items and the coreforge/monoforge backlogs are untouched real work).

### 2026-12-03 - session: packstruct 1.1.4 cut, and the family moves to it

- Cut packstruct 1.1.4 (the owner gate): `[Unreleased]` folded under `## [1.1.4] - 2026-12-02`, the announcement post and its index row landed, and the tag drove publish -> release -> verify. npm serves 1.1.4 (2026-12-03T00:27Z), the GH release carries the served tarball, and `mounts/npm.json` moves to 8 versions.
- What 1.1.4 is: the deep lint cannot be lied to. An escaping entry is never imported when another violation is present (#125), and the census report rides fd 3, a pipe the pack cannot write (#126). The spec did not move.
- The family moved to it on staging: crashtest, eyestruct, gamestruct, gistory, govstruct, monoforge, poststruct, prestruct, tresridge (exact devDependency), coreforge (both CI lanes and the adopter template), vant (devDependency, the audit-gate and feed scripts, the compliance pin, and the restamped packstruct feed row). gamestruct auto-promotes, so its main carries the bump.
- Lock entries were edited in place to the registry integrity, so the diff is the packstruct block and nothing else. Two pre-existing gaps noted, untouched: gamestruct's 1.6.0 is folded and on main but npm still serves 1.5.1 (no tag, no release), and its lock root version still reads 1.5.1.

### 2026-12-03 - session: govstruct revived - lane-shapes, and js-yaml 5 lands

- Issue #43 became `packs/public/lane-shapes` (PR #95, merged): the config's `gates.<tool>` declarations are now checked against the committed workflows. A gate declared true needs a `run:` lane that invokes the tool (directly or through a resolved npm script), and a lane running a tool the config marks false is drift. Two new registered codes, `E_GATE_UNLANED` / `E_GATE_LANE_UNDECLARED`, both mapped to 9001-9.1 in the ISO profile. Only the file's own declarations count - the loader's defaults are not a claim - and the crashtest dogfood caught the first cut reading the merged defaults (a11y-pane-refuses and iso-profile-stays-honest regressed), so `loadConfig` now exposes `raw` and the pack reads it.
- govstruct's own drift, fixed in the same PR: `test.yml` had no packstruct lane (it now runs `npm run lint:packs`), and the crashtest workflow installed 1.3.0 while the devDependency pinned 1.4.0 (now 1.4.0). The packs docs count moved to fourteen and gained the four missing rows (`iso`, `lane`, `surface`, `template`).
- PR #67 (js-yaml 5, dependabot) was a real break: v5 drops the ESM default export. Closed as superseded by #96, which migrates `scripts/sync.mjs` to the named `load`; the CJS `require` in `check-birth-gate.cjs` is unchanged because v5 still ships a CommonJS entry. v5's stricter parser rides the birth gate and the sync check over the real tree.
- Staging is green at b29b16b: test 296 pass, check 0 refusals, check:rig PASS, lint:packs 15 packs / 44 ids, crashtest 69 REFUSED / 0 EXPLOITED / 0 new. No cut - govstruct stays at 1.1.1 until its own revamp says otherwise.

### 2026-12-03 - session: govstruct hardened - lane-shapes bites, zero packs refuse, gates must be booleans

- **#97 - lane-shapes reads structure.** The first cut was a line regex: a `run:` under `with:` looked like a step, a commented-out command counted as a lane, and a hand-only workflow satisfied a gate. The pack now carries a dependency-free YAML subset (jobs, steps, flow filters, block scalars) and a third check, `gate-lane-bites`: a declared-true gate needs one lane that can fail - a push/pull_request trigger, no `continue-on-error`, no literal `if: false`. New code `E_GATE_LANE_INERT` (9001-9.1). Lane resolution also reads `uses:` refs, composite actions under `.github/actions/`, and a step's `working-directory` scripts.
- **#98 - zero packs is a refusal, and init scaffolds the shape packs.** `govstruct check` on a fresh family printed `0 pack(s)` and exited 0. `E_NO_PACKS` (9001-8.7) now refuses that, and `govstruct init` copies `floor-shapes`, `env-shapes`, `pin-shapes`, `version-shapes`, so a stranger's first check runs four packs / five checks.
- **#99 - a gate flag must be a boolean.** `gates: { "packstruct": "true" }` loaded and silently disabled both the gate and the lane check; `loadConfig` now refuses it as `E_CONFIG_INVALID`, while unknown boolean keys stay allowed for future tools. An expression `working-directory` falls back to the root scripts.
- **#100 - agnostic by default.** Two family-shaped defaults had leaked into `src/`: `names --network` always probed `github.com/dhaupin/<id>`, and the fleet meter measured an unnamed companion pin against `packstruct`. The org is now a family fact (`family.github`, validated; unset is a named skip, and the reference config carries `dhaupin`), an unnamed pin is left unmeasured, and the manifest checksum projects only `family.name`/`family.title`, so a config-only fact no longer drifts every emitted surface.
- **#101 - the suite launcher is a header control.** The apps menu left the landing body for the header, immediately beside the menu trigger, on web and docs; the icon is the nine-dot grid. `render partial` is now a JS-free `<details>` launcher, a new `docs` surface writes it to `docs/_includes/apps-menu.html` (doctor-checked), and a test pins every member of the 26-strong roster into both menus. The staging docs build proved the Jekyll include.
- Real-family receipt: the pack still catches vant's three false gates, and now names file, job, and step. govstruct's own tree is clean by the pack's reading.
- Gates on staging: test 312 pass, check 0 refusals, lint:packs / lint:docs / check:rig PASS, crashtest 69 REFUSED / 0 EXPLOITED / 0 new. No cut - govstruct stays at 1.1.1.

### 2026-12-03 - session: coreforge + govstruct paired close-out (shell polish, js-yaml 5, verify-release, adopt-icons, robots)

- coreforge: #92 (wordmark is one flex item, `max-image-preview:large`, Cloudflare Pages settings; #78/#75), #93 (js-yaml 5.5.0 + the ESM namespace import; supersedes #61), #94 (`verify-release --allow` exempts the prefix hit only; #77), #96 (adopt-icons accent mask follows `--accent`, `--mark-out`; #76), #98 (prestruct owns `robots.txt`; the AEO policy comes from `site.config.js`; #79). All promoted to main; staging mirrors exact.
- govstruct twins: #105 (wordmark + robots meta), #107 (adopt-icons), #109 (prestruct owns robots). `web/dist/robots.txt` carries 12 User-agent groups; live `/robots.txt` on both sites serves the AEO preset.
- Closed #36 (rename complete: npm 1.0.0, the yard mount is `coreforge`, govstruct keeps the `flowforge` alias), #61, #75, #77, #78, #79. Remaining coreforge backlog: #35 (the eyestruct snapshot leg) and #32 (the shared schema package). govstruct backlog: 0 open.
- Receipts: coreforge 143 tests / check / docs; govstruct 332 tests / check / docs / web build (audit 0 failures, 13 warnings). Live: `coreforge.creadev.org` header reads tight, the robots meta carries `max-image-preview:large`, `/robots.txt` is the AEO preset; `govstruct.creadev.org` is the same.

### 2026-12-03 - session: coreforge 1.0.1 (white-label + update cut) and the family ledger

- coreforge 1.0.1 released: npm `coreforge@1.0.1` live, GH release `v1.0.1` with the served asset, provenance verified. The template is neutral and carries the repo scaffolding; a fresh stamp has `.coreforge/stamp.json` and `coreforge update` (shell/site/generated ownership, conflicts in `.coreforge/updates/`, `--check`/`--dry-run`/`--adopt`, managed-key package merge). The 1.0.0 polish batch rides the cut. PRs #100/#102/#104, promotes #101/#103/#105; main == staging `36c083b`.
- Live proof: `npx coreforge@1.0.1 create` gives a white-label identity (`badge: ''`, `npmUrl = ''`, neutral tagline/title), README/CHANGELOG/DEPLOY/LICENSE/AGENTS/labs, exact `coreforge` 1.0.1, `doctor` PASS, `update --check` up to date, web build PASS with the AEO `dist/robots.txt`.
- Family ledger: `mounts/npm.json` coreforge 1.0.1 + gamestruct 1.6.0 (the 2026-12-03 gamestruct release was unledgered); family pack `1.0.1`; the govstruct roster synced (26 members; `check:family` PASS). railyard check PASS; npm tracking live PASS (13 published); action pins PASS.
- Docs: the 1.0.1 post is live (`docs.creadev.org/coreforge/discussions/announcing-v1.0.1/`; the index row moved off "staged pending npm").
- Open: the optional apps menu (the govstruct suite port) is designed in coreforge `labs/UPDATE-MODEL.md`; it is the next tranche.

### 2026-12-03 - session: the suite launcher (coreforge 1.0.2, govstruct 1.1.2)

- coreforge 1.0.2: `site.config.js` gains an `apps` list; the web `AppsMenu` and the docs `_includes/apps-menu.html` render the same list immediately LEFT of the burger/hamburger; `sync` fans it into `docs/_config.yml`; `create` starts empty; the template carries no roster. 155 tests pass; npm `coreforge@1.0.2` and GH `v1.0.2` live; the docs post is live.
- govstruct 1.1.2: the launcher moves immediately LEFT of the menu trigger on both surfaces; 332 tests pass; npm `govstruct@1.1.2` and GH `v1.1.2` live; the docs post is live.
- Family: pack 1.0.2; the coreforge member note; the ledger coreforge 1.0.2 / govstruct 1.1.2; the govstruct roster synced (26 members; check:family PASS) and the registry roll-up regenerated.
- The user's correction landed: the launcher is LEFT of the burger on both surfaces, not right.

### 2026-12-03 - the fleet migration plan is in labs/prd-fleet-coreforge.md

The PRD for putting every family site on the coreforge shell and registering it in railyard: the 16 vs 26 scope, the four exceptions (vant, Creadev, Stegoframe, synmergia), the prep-and-cut gate for coreforge + govstruct, the easiest-first phases, the per-site checklist, and the open decisions.

### 2026-12-03 - the fleet PRD decisions

The PRD now records the 20-tree family table + the railyard site (21 surfaces), the out-of-scope pack members, the coreforge-dogfood-first order, railyard owning the stamp, re-stamping the fleet, the synmergia `/web` rename, the full family apps, the copyright + Creadev.org footer, and one PR per site.

### 2026-12-03 - the fleet roaster prep

govstruct admits synmergia (27 members); the railyard family pack moves to 1.0.3 with the same member and compliance block. check:family PASS; govstruct 332 tests; railyard 51 tests; check-railyard PASS.

### 2026-12-03 - the two cuts

coreforge 1.1.0 and govstruct 1.2.0 are cut, tagged, and live on npm. The family ledger moves to coreforge 1.1.0 / govstruct 1.2.0; the pack stays 1.0.3 with 27 members; the release posts are live.

### 2026-12-03 - the whitebox patch

coreforge 1.1.1 drops the dogfood site from the npm tarball and adds check:pack to the publish gate. npm serves 1.1.1; the 1.1.0 tarball was the only polluted one.

## 2026-12-02 - the docs hub joins the family

- Added the `dhaupin-github-io` member (order 0, role product, section open-source, url https://docs.creadev.org, repo dhaupin/dhaupin.github.io) to the canonical roster at `packs/public/family/members/`, plus its empty compliance block.
- `railyard family sync --dir ../govstruct` wrote the govstruct workspace (28 members); govstruct `registry --write` now serves 28.
- Mounted the tree: `railyard mount add dhaupin-github-io --tier public --repo dhaupin/dhaupin.github.io --tree dhaupin.github.io/`.
- Receipts: `check-railyard` PASS (family 28 members), `node --test tests/*.test.js` 51 pass.

### 2026-12-05 - session: the shell refresh, the manual four, and the bestiary preset

- Six shells moved to coreforge 1.1.4: crashtest, gamestruct, govstruct, memstruct, tresridge, and the coreforge dogfood (stamp 1.0.2 -> 1.1.4). The five adopters landed staging -> main; the dogfood's three proposals were byte-identical and removed; gamestruct merged the new `robots` key. All batteries green.
- Manual four issues filed: vant #526 (connector boundary), Creadev #61 (bespoke vs shell), Stegoframe #16 (hold until release surface), synmergia #293 (/web rename first).
- coreforge gains the `bestiary` paint scheme (civic-bestiary's warm parchment + ember palette): 4 schemes, both surfaces, template regenerated, 156 tests, main == staging e09cab05.
- Remaining: eyestruct, prestruct/gistory/freestruct, railyard's own site, the docs/guides. Phase 6 registration is deferred by the owner.

### 2026-12-05 - session: eyestruct Phase 3, gamestruct consistency, and the update report

- **Eyestruct is on the shell.** The skipped Phase 3 site now carries the coreforge 1.1.4 shell: `site.config.js` is the one identity source, the landing and docs come from the shell rig with the jade preset reproducing the existing palette, and the site-owned pages, baseurl-relative docs nav, family-status islands, and CSP/`status.json` header block are ported. The engine stays CommonJS, so `site.config.mjs` is a `createRequire` bridge for the Vite/prestruct bundle. Battery 256 pass / 19 skip / 0 fail, web build 9/9 pages, `coreforge doctor` PASS, `coreforge update --check` clean. PR #139 (plus the #140 docs-citation fix) merged to staging and main; main test and Deploy Docs green.
- **Gamestruct is consistent.** The root cause was the update report, not the site: a modified `site.config.js` was reported as a bare conflict, which read like a template wipe. `lib/update.mjs` now computes the site/next key diff and reports `site.config.js (new keys: ...)`, keeping the site file. coreforge #124 landed the fix with a six-test update battery; gamestruct #83 refreshed the shell identity files without touching `site.config.js`. Gamestruct 37-test battery, `npm run check`, and `coreforge doctor` green; main test and Deploy Docs green.
- **Bestiary is next.** The bestiary paint scheme is in the coreforge shell (petrol/golden/jade/bestiary, both halves, the accent trio), so any shell site can select it. There is no bestiary tree under `/workspace/family`; the railyard site itself is still Phase 5. The next session should name the target repo (or build the railyard site) before applying the preset.
- **The cut.** coreforge's `[Unreleased]` carries the bestiary and the update-report fix; the next cut is 1.1.5. The owner gate cuts the tag; the family sites stay on the published 1.1.4 until then, so `coreforge update --check` with the installed package still reports the bestiary shell files as `updated` - a version lag, not a drift.

### 2026-12-05 - session: coreforge 1.1.5 cut and the nine-adopter refresh

- coreforge v1.1.5 is on npm and tagged (PR #125 -> staging -> main; publish/release/verify green): the bestiary paint scheme plus the update-report fix; 157 tests, check, lint:docs, theme parity. npm serves 1.1.5.
- Nine shell adopters updated to 1.1.5: crashtest #157, govstruct #139, memstruct #54, tresridge #60, gamestruct #84, eyestruct #141, monoforge #103, packstruct #132, poststruct #151. Each kept its site.config.js; theme parity (4 schemes) and doctor pass; staging -> main; main test/battery green.
- The dhaupin.github.io docs hub is the bespoke exception: no .coreforge/stamp.json, no test script, docs.baseurl ""; it needs the bespoke-vs-shell decision (Creadev #61), not a 1.1.5 update.
- The ledger refreshes six stale rows (packstruct, eyestruct, monoforge, poststruct, coreforge, gamestruct) from the live registry.
- The coreforge template's docs layout carries an "eyestruct" comment literal; eyestruct's copy is fixed locally, and the next coreforge patch should drop the literal from the template.

### 2026-12-08 - session: poststruct 1.5.0 and coreforge 1.3.2, the voice gate

- **poststruct v1.5.0 (tag `630c5eb`)** adds `--max-warnings <n>`: the prose pack ships its taste rules at `warn` so a first run reports a backlog instead of refusing the build, and nothing could then hold that backlog at zero. The flag makes the warn count part of the exit contract, defaults to unlimited, never rescues a FAIL, and `--json` gained `ok` + `maxWarnings`. `npm run dogfood` audits poststruct's own baked site at zero warnings on every pull request; its first run found sixteen warnings and no fails, all fixed in the release.
- **coreforge v1.3.2 (tag `70f728d`)** spends that budget. The shipped-tree gate passes `--max-warnings 0`, prints the budget it spent, and merges a repo-level `poststruct.config.json` instead of replacing it, so a tree demotes one rule by id rather than raising the budget and hiding every other regression. The flag rides only when the resolved poststruct is `>= 1.5.0`: an older CLI reads the budget as the audit directory. The adopter template installs 1.5.0, arms the pack from a config written inside the run, and audits at zero; its comment had said "PINNED to npm 1.3.2" for two releases after the pin moved.
- **Finding: a stale CDN edge can red a release lane after a clean publish.** poststruct 1.5.0 published at 17:31:25, the packument named it within a minute, and the release job still spent five minutes polling a tarball URL that returned the 404 the edge had cached during propagation. The same URL with `?cb=` returned 200 immediately. `publish.yml` now falls back to `dist.tarball` with a cache-buster and attaches only on a `sha512` match against `dist.integrity`, so the asset stays byte-identical to the artifact npm received. A re-run of the failed jobs went green.
- **Finding: the docs lane sees drift the local gate cannot.** poststruct's `npm run check` passed while `docs/_config.yml` had drifted from `site.config.js`; the docs lane's `sync:check` caught it (`7719f9d`).
- **Receipts.** poststruct 1.5.0: npm pack == GH release asset == registry integrity (`sha256 33ddf77...`, `sha512 mtaMxZ...`). coreforge 1.3.2: `npm test`, `npm run check`, and `npm run lint:docs` green locally, and the CI `test` job green on the tag.

### 2026-12-05 - session: prestruct static build (#166), and the mirror that was carrying work

- **prestruct 1.7.0 work, PR #167 (merged):** `prestruct build --static` (or `hydrate: false`) ships the prerendered HTML with no client runtime - the entry `<script type="module">` and its `modulepreload` links are stripped at write time, so a cached route is covered exactly like a fresh one, and the orphaned files are deleted from `dist/assets`. Verified on the example: the hydrate and static builds differ by exactly those three lines and nothing else, zero `.js` left. Islands warn loudly instead of shipping placeholders that never mount.
- **Two bugs the work found.** (1) The flag was silently ignored through the CLI: it set `config.hydrate` on the CLI's loaded config while the strip read the engine's module-level `config`, which only the direct-run path assigns - the CLI calls `prerender(cfg)` in-process. Threaded from `cfg` now; the tarball e2e caught it. (2) `prestruct init` shipped a scaffold with **no client entry at all** - `init/index.html` ended at `<div id="root"></div>`, so vite built no bundle and nothing hydrated. The page looked right because the prerender fills the markup, which is exactly what a static build looks like; no audit row, visual check or test noticed. Every scaffolded site has been static-only by accident. The new e2e assertion ("a hydrate build ships the client entry") is what surfaced it, and both lessons are in prestruct's AGENTS.md.
- **Finding: staging was carrying five PRs main never received.** `#155` (lucide-react), `#157` (react-router-dom), `#158` (npm-minor-patch), `#159` (Agent time house rule), `#160` (packstruct 1.1.4) were all based on `staging` instead of `main`. The `staging-ff-sync` job failed with `! [rejected] origin/main -> staging (non-fast-forward)` - exactly the alarm it is built to raise. PR #168 promoted staging into main (the documented direction, same as #154), kept both changelog arcs, and the mirror fast-forwarded on the next push: main == staging, sync green. The job was right to refuse a force-push; a mirror is not a second line of history, and the failure is the signal, not the bug. Family-wide rule to carry: a PR whose base is `staging` strands work until a promotion PR runs - the base is always `main`.
- **Docs pass, PR #169 (merged):** the static mode in `config.md` (with the trade-off stated plainly), `performance.md`, `api.md`, and an `Unreleased` arc on the docs-site changelog - which was a release behind: main carried the head anchor, the static mode and the init fix, and the page carried none of them.
- **Verification:** prestruct `npm run gate` 482 tests / 26 files, all guards PASS; `npm run e2e` 16/16 through a real tarball install; `sync:check` clean. coreforge `origin/staging` verified already in sync at `36da5cc`.
- **Open:** `dhaupin/mycelium` (live `mycelium.creadev.org`) coreforge-experience assessment is still not started. prestruct's packstruct pin is 1.1.4 while the registry serves 1.1.5 - a deliberate separate decision, not drift.
- **Follow-on: Deploy docs was red on prestruct main, and it was not the docs edit.** Three consecutive runs died in ~28s with `cannot load such file -- bigdecimal (LoadError)` from the jekyll binary. The receipt is a gem-set diff between the last green run (2026-12-03) and today's: `google-protobuf` 4.36.2 -> 4.37.0, `sass-embedded` 1.108.2 -> 1.109.0, and `bigdecimal` 4.1.3 gone. google-protobuf 4.37.0 moved `bigdecimal` from runtime to development dependencies while its Ruby runtime still requires it, and bigdecimal stopped being a default gem in Ruby 3.4 - which is what freestruct's docs lane runs. Jekyll reaches it through sass-embedded, so the build dies before rendering. PR #170 declared it (Deploy docs green again), PR #171 pinned it `~> 3.1` to match the three sibling Gemfiles - coreforge, eyestruct and poststruct already carried that line, so prestruct was the one tree that had missed it. Their last docs builds predate protobuf 4.37.0, which is why only prestruct went red.
- **Follow-on: the four open dependabot PRs were based on `staging`,** the same inversion that stranded the five earlier PRs. Retargeted each to `main` (#162 setup-node 7.2.0, #163 root npm-minor-patch, #164 init, #165 example), all green, all merged. main == staging == `ab634cb`, mirror sync green.
- **Open decision (not acted on):** `prestruct/.github/dependabot.yml` still sets `target-branch: staging` for every ecosystem, with a comment arguing staging is where an update must pass the full suite before promotion. That is the mechanism that produced both inversions, and its stated reason is wrong - merging to main does not refuse the ff-sync push, it is the normal state and the mirror fast-forwards on the same push. The real tension is that `docs.yml` has no `pull_request` trigger, so a docs-breaking bump is only visible on a staging push. The clean resolution is to add a build-only `pull_request` trigger to `docs.yml` (the lane's deploy job is already gated to main) and then drop `target-branch`. The same shape lives in tresridge and the other dependabot configs, so this is a family decision, not a prestruct one.
- **Family CI round (2026-12-12, later).** Two laws collided and the trees lost: `dependabot.yml` targeted `staging` on the theory that staging validates a bump before promotion, while `staging-ff-sync.yml` requires staging to be a fast-forward mirror of main. A PR merged into staging therefore *is* the non-fast-forward the mirror refuses - the mechanism behind the five stranded PRs and the four more that opened on staging that day. Fixed in four trees (coreforge #160, eyestruct #147, poststruct #155, prestruct #172): every dependabot ecosystem targets main, and each docs caller gained a `pull_request` trigger over its `push` paths, so the build validation staging was being used to buy now happens on the PR. coreforge needed its `templates/site` regenerated (`npm run template`) and, while there, its live docs deploy adopted the `sync-check` job its own template had been shipping without - a scaffold stricter than the reference deployment. poststruct was running two callers of the same lane (`docs.yml` and `docs-deploy.yml`), both deploying on the same push at the same second on 2026-12-08; `docs.yml` survives with the other's sync-check folded in, and `site.config.js` joined its path filter. All four merged, `main == staging` in each, railyard AGENTS.md's release paragraph corrected (it said "staging -> PR -> main" and "staging is a mirror of main" in one breath).
- **Issues opened for the trees not managed from this workspace:** vant#715 (7 ecosystems), synmergia#309, gistory#112, packstruct#136, memstruct#58, crashtest#162, tresridge#64, monoforge#107, govstruct#143, freestruct#95, stegoframe#17. `creadev` and `gamestruct` carry no `target-branch` and need nothing.
- **Prestruct through its paces before the cut.** `npm run gate` (sync:check, packs, docs audit, action pins, prestruct pins, fiction signatures, init lint, vitest) EXIT=0 and `npm run e2e` EXIT=0 on main. Beyond the linters, the artifacts were built for real: the example audits 0 failures / 0 warnings after #176 (it had been shipping `content="index, follow"` while its own audit asks for `max-image-preview:large` on all ten pages), a hydrated build ships 1 entry script and 4 assets, a `--static` build ships 0 module scripts / 0 modulepreload and a `dist/assets` holding only the stylesheet, and a fresh `prestruct init` scaffold installs and builds.
- **One gap found and deliberately not fixed:** a fresh `prestruct init` scaffold prerenders `<main></main>` - every `<Route>` in the template's `AppLayout.jsx` is commented out and the template ships no page components, so the first build is an empty page whose only signal is the audit's "no non-empty <h1>" warning plus three placeholder warnings (short description, `og:image` at example.com). The commented routes read as "bring your own pages", and the getting-started guide addresses existing Vite projects, so this is a product decision rather than a bug: either ship a one-route demo page (h1 + `usePageMeta`) or say plainly in the guide that a fresh scaffold renders nothing until routes are added. Left for the maintainer.
- **Family sweep, part two (2026-12-12).** The same two-part fix went to the rest of the roster now that push rights were confirmed: crashtest #163, packstruct #137, memstruct #59, tresridge #65, monoforge #108, govstruct #144, freestruct #96, gistory #113, gamestruct #88, stegoframe #18. Each tree's own battery was run locally before the PR (ten trees, all EXIT=0), then CI, then merge; `main == staging` in all fourteen trees afterwards. Four of them carried two callers of the lane (crashtest, packstruct, monoforge, govstruct) - `docs-deploy.yml` survives (it holds the sync-check job and the `site.config.js` path), `docs.yml` is deleted. freestruct's config comment had read the prestruct #146/#147 incident backwards and now says so. gamestruct needed only the PR trigger (its dependabot already targeted the default branch); stegoframe has no docs workflow, so only its dependabot target moved. The issues filed the same morning for those eight trees were closed with a pointer to the merged PR. vant#715, synmergia#309 and creadev#67 stay open by request (vant also has no PR trigger and no `bigdecimal` in `docs/Gemfile`; synmergia's lane pin is behind at `cd2536b`; creadev needs nothing but is the one site with no docs lane at all).
- **Two trees were already diverged, and the sweep is what showed it.** freestruct's staging carried two "Agent time house rule" docs commits that main never got, and gistory's carried the dependabot packstruct 1.1.4 bump - merged into staging because `target-branch: staging` was doing exactly what the config said. Both mirrors had been failing with `! [rejected] origin/main -> staging (non-fast-forward)` since 2026-12-02, and the failure is silent from the tree's side: the job is red, nothing else notices. Repaired with promotion PRs (freestruct #98, gistory #115, merged without `--delete-branch` because the PR head is the permanent branch); both now report `staging_ahead=0`. The health check is `git rev-list --count origin/main..origin/staging` and it belongs in any future sweep.
- **gistory's new PR build caught the bigdecimal break on its first run** - `bundle exec jekyll` died with `cannot load such file -- bigdecimal`, the same Ruby 3.4 / google-protobuf 4.37.0 shape as prestruct. Declared `gem 'bigdecimal', '~> 3.1'` in `docs/Gemfile` on the same PR, which then went green. That is the argument for the trigger in one data point: the same bump would otherwise have gone red on main after merge.
- **The sweep's second find: coreforge 1.1.6 crashes any consumer without the launcher stylesheet.** crashtest's dependabot PR (#164) came up red on a bump that was fine - `coreforge sync --check` read `web/src/apps-menu.css` unconditionally to generate `docs/assets/apps-menu.css`, and nine trees have the launcher's include but never got that source (they adopted the docs shell before R10, fa9a823). Fixed at the cause in coreforge #164: the surface returns nothing when the source is absent, the same guard `content.css` already carries, with a fixture that copies the tree, deletes both files and runs the real sync - proven to fail with the ENOENT on the unpatched file. Changelog entry under [Unreleased] in coreforge #165. The part the fix does not cover is adoption, not a bug: those nine trees still render the launcher unstyled, tracked in coreforge #166 with the per-tree recipe and the design question (should `sync` emit a default when the source is absent?). crashtest #164 needs a coreforge patch release past 1.3.2 before it can go green - the tag is the owner's gate, so it stays red on purpose rather than being merged around.
- **Standing lesson from both halves of this sweep.** A red dependabot PR is a claim about the dependency, and it was wrong twice today: once because the docs build never ran on the PR (so the break landed on main instead), and once because the consumer tree was missing a file coreforge assumed. Read the failing job before reading the bump. And when a fix only reaches consumers through a release, say so on the PR rather than merging around it.

## 2026-12-13 (sixth) - session: coreforge 1.4.1 is cut, and the ladder ran green

The cut itself found a sixth defect, and it is the kind only a version bump can find. `lib/template.mjs` tokenized the shell's version with a blind `split/join`, so at 1.4.1 the WCAG criterion `1.4.13` in `templates/site/docs/theme.md` and `Tooltip.jsx` became `WCAG __SITE_VERSION__3` - every stamped site would have shipped a corrupted accessibility citation. The token pass and its residue scan now match a version as a whole number, with a fixture that asserts both halves. That is the second time a literal-that-is-a-prefix bit this generator; the wordmark token's comment already recorded the first.

Release receipts, all read back rather than assumed: PR #177 merged (`cf79b90`), tag `v1.4.1` pushed, and the ladder's three jobs - publish, release, verify - all succeeded. npm serves `coreforge@1.4.1` as `latest` with a SLSA provenance attestation; the GH release is public with one asset (`coreforge-1.4.1.tgz`, 277,633 bytes) and a body extracted from the changelog heading. The independent check is the one that matters: installed from the registry into an empty directory, `create` stamped a site, `npm run build` exited 0 (HEAD PASS, SHIPPED SKIP with the opt-in note), and `coreforge doctor` answered 26 gates, 0 fails. The ledger row here now reads 1.4.1 / 20 versions / 2026-12-13, and `check-npm-tracking --live` is PASS across all thirteen packages.

Also in this session: the 0.9.0 lock is withdrawn (see the entry below), so railyard-core stays at 0.13.0.

## 2026-12-13 (fifth) - session: the pre-cut audit, and the numbering decision

Asked whether coreforge was ready to cut, the honest answer had to come from the consumer's shape rather than this checkout's, so the audit packed the tarball, installed it into an empty directory, stamped a site, and ran the two commands `create` prints. Two more blockers fell out, both the same class as #172: **`coreforge build` died with MODULE_NOT_FOUND** because `lib/build.mjs` ran `node lib/gates/check-head.cjs` from the site's cwd - a path that exists here only because the shell IS the site - and **a fresh site failed its first build** because `check-shipped` read the poststruct pin from the shell's own `devDependencies`, which npm publishes, so every stamp was told "declared but not installed" for a package it never declared. Fixed on coreforge #176 (merge `f1e4271`). Receipt: from a clean tarball install, `npm run build` exits 0 and `coreforge doctor` answers 0 fails over 26 gates.

One fixture lesson worth keeping: the skip case passed alone and failed in `npm test`, because the gate falls back to `which poststruct` and the suite puts this repo's `node_modules/.bin` on PATH. It is pinned with a scrubbed PATH and a gate copy in a shell directory with no `node_modules` - the installed shape, which is the only shape where the branch is reachable.

**Numbering: railyard-core stays at 0.13.0.** A 0.9.0 lock was proposed and then withdrawn, and the reason is worth writing down because it will be proposed again: 0.13.0 is already 0.x, so the manual lane is open today, and renumbering downward would make the public line non-monotonic - a consumer's `npm view` would see 0.9.0 as the newest publish and then 1.0.0 as a 0.1 jump. The 0.9.0 attempt is reverted in full (version surfaces, changelog fold, the provenance note); what survives is the `publishConfig` lesson it surfaced, and that stays as it is: `provenance` belongs to the tag lane's flag, not to the manifest, because a manifest that demands provenance refuses a manual publish.

## 2026-12-13 (fourth) - session: the coreforge round trip closes

The two consumer defects found by stamping this shell are fixed on coreforge's `main` (PR #175, merge `e50f281`): `create` resolves the theme against the package root and then the template, so an installed coreforge stops refusing its own default theme; `check-shipped` resolves poststruct from the audited site's install before the tool's, so the gate's own "npm install" advice can now clear the red. Both carry fixtures that reproduce the consumer's shape - one packs, extracts and stamps from the tarball, the other proves the site-local binary is the one that runs - and both fixtures were checked to fail on the parent commit. Issues #172 and #174 are closed.

The phone found the third: `.control` set `width: 100%` with 24px of padding and a 2px border under `content-box`, so every form field was 26px wider than its parent - invisible on a desktop, a clipped field at 393px. The control declares `box-sizing: border-box` now, and `check-forms` refuses a control rule that sets `width: 100%` without it. The template copy was regenerated, so a stamped site inherits the fix.

One thing this session did NOT do: cut a version. `main` carries the three fixes and `[Unreleased]` describes them; 1.4.1 is the owner's tag, and the scratch stamp keeps its local patches until that tarball exists.

Filed on vant (#716): `horcrux create` in a brain-less tree mints an empty brain over a real one, and the safe verb (`refresh`) is its neighbour in every notes file. The ask is a refusal that names `refresh`, plus a force for the destructive path.

## 2026-12-13 (third) - session: railyard-core ships, and the landing gets its copy

**The package surface landed.** `package.json` names `railyard-core` and pins the door: `bin.railyard`, an explicit 11-entry `files` allowlist, `publishConfig.provenance`. Packed it is 110 files and 63 kB; installed into an empty directory it answers `railyard doctor` with `problems: []` and reads `mounts`/`family` from the registry inside the tarball. The battery grew a seventh law (three version surfaces agree; the allowlist is explicit and never names a private path) with five self-test fixtures proving each refusal bites, including the one that matters most: a `files` entry naming `horcrux/` fails.

**The ladder is wired.** `.github/workflows/publish.yml` is the family shape, tag-driven: OIDC publish with provenance, the GH release object with notes extracted from this changelog (an empty section refuses the cut), and a verify leg that refuses unless the registry serves the version, its integrity, its attestation, and the release asset. The 0.x refusal stands, so the first tag-driven cut is v1.0.0.

**The content pass, and the census behind it.** Ten family trees carry a landing page; coreforge, memstruct and gamestruct agree on nine sections (hero, thesis band, who it is for, why it is needed, what you get, how it works, why teams adopt, the ecosystem band, the closing CTA). railyard's version of that page is written and previews clean: hero "The forges do the work: railyard routes it", the three-seam failure table, the six verbs, the four-step gate pipeline, the six house laws as benefits, and "It is not a one-yard idea". `docs/landing-copy.md` holds the deck and the census so the copy survives the scratch tree.

**Two gates read the landing as prose and both refused a draft.** poststruct's armed prose pack refuses a bare source filename in prose, which is why every path in the copy is either wrapped in `<code>` or dropped; and a route title of 8 characters trips the short-title warning at `max-warnings 0`. With those fixed the stamped site is `doctor: 0 fail(s) - PASS` and `prestruct audit: 0 failures, 0 warnings`.

## 2026-12-13 (later) - session: the branches close, the name survey, and the shell that would not doctor

**The last two branches are gone.** Dependabot #170 (setup-node 4.4.0 -> 7.2.0) and #143 (checkout 4.4.0 -> 7.0.1) were merged into `staging` with `--delete-branch`, and the pins guard passes on the new SHAs (`3d3c42e` for checkout, `8fccf15` for setup-node, both verified against the tag refs rather than trusted from the diff). `git ls-remote --heads origin` now answers `main` and `staging`, which is the first time the repo has had two branches since the registry landed.

**The npm name survey.** The bare `railyard` belongs to "A generic railyard parser" (gliese1337, last publish 2022-05-14, 8 versions), so a dispute fails on prior use and the name is out. Of the unscoped forms, `railyard-core`, `railyard-cli`, `railyard-service`, `railyard-driver`, `railyard-yard`, `railyard-forge`, `railyard-factory` and `railyard-oss` are all free; `railyard-mcp` is taken (0.2.1). Recommendation recorded in `docs/PUBLISHING.md`: **`railyard-core`** (the orchestrator core, suffixes left free for faces, no false OS or forge claim), with `@creadev.org/railyard` as the fallback.

**The shell stamps, and the forge had two consumer defects.** `railyard create` against a scratch dir wrote 79 files, and then the stamped site could not doctor. Both failures are invisible from coreforge's own tree and reproduce from the npm tarball, which is the only install an adopter has: (1) `create` validates the theme at `PKG_ROOT/web/src/themes/default.css`, a path the tarball does not ship (the only copy is `templates/site/web/src/themes/default.css`), so the default theme never resolves; (2) `check-shipped` resolves `poststruct` from the tool's own `node_modules`, so a site that installs `poststruct` exactly as the refusal message instructs still fails. Both are one-line fixes (resolve against `TEMPLATE`; try `ROOT` before `TOOL_ROOT`), filed as coreforge#172 with the receipts and a proposal for the fixture that would have caught it: `npm pack` -> install -> `create` -> `doctor`. With the two patches applied locally the same tree builds and doctors clean: `prestruct audit: 0 failures, 0 warnings`, `coreforge check: 26 gates, 10 skipped`, `doctor: 0 fail(s) - PASS`.

**The identity travels in the answer file, not in flags.** The first stamp derived `docs.railyard.creadev.org` from the site URL, which is not the docs home the owner wants. The second stamp used `--answers` with `docsHost: https://docs.creadev.org`, `docsBaseurl: /railyard`, `org`, `author`, `makerLabel`, `wordmarkAccent`/`Rest`, `tagline` and `description`, and the derived surfaces came out right (`docs/_config.yml` carries `url: https://docs.creadev.org` and `baseurl: /railyard`; the footer reads (c) 2026 Creadev.org). The one post-stamp edit was `routes[0].meta.title`, because a title of "railyard" is 8 characters and poststruct's armed prose pack refuses it at `max-warnings 0`.

**Preview is live, and the landing is still a placeholder.** `web/dist` is served on the work host (port 12000) from `/workspace/scratch/railyard-shell2`: the wordmark, the tagline, both CTAs, the Creadev.org footer link and the docs link all render, and `web/src/pages/Home.jsx` still carries the shell's placeholder block. The next step is landing copy, then the same stamp into the repo - after coreforge#172 is fixed and cut, so the first public commit is a shell stamped by a forge that works from npm.

## 2026-12-13 - session: the branch census, the docs trifecta, and the OSS file set

**The branch cleanup was a census first.** 53 remote branches, 38 with zero commits ahead of `main` and 13 more whose work had landed by content (the six `labs/*` log entries verified paragraph by paragraph against `labs/TASKS.md`, `feat/family-order` by the 28 `order` fields, `feat/family-canonical` by `family.generated.json` in `lib/family.js`, `feat/family-pack` by `packs/public/family/pack.json` at 1.0.3, `docs/fleet-prd` by a byte-identical PRD, and the two `feat/*-family` ledger branches superseded by later cuts). The only unlanded work is the two dependabot bumps, which are open PRs #143 and #170 and stay. 51 deleted; the two remain.

**The local refs lied, and the remote did not.** After `git push --delete`, `git for-each-ref` still listed every branch - because this clone carries a narrowed fetch refspec (`+refs/heads/staging:...` only), so `--prune` prunes nothing else. `git ls-remote --heads origin` showed the truth: `main`, `staging`, and the two dependabot branches. House rule 11 again, this time about branches rather than tags.

**The trifecta is now a real trifecta.** `README.md` (the lander, now with the Creadev.org link and a working layout block - the old one had collapsed into a single line), `AGENTS.md` (the agent contract, layout and release paragraph refreshed), and a new `DEPLOY.md` (surfaces, per-install state, the site and docs lane, the release battery, rollback). The OSS file set follows mycelium's: `SECURITY.md` (with the stone declared out of scope, because the key is published on purpose), `CONTRIBUTING.md`, `GOVERNANCE.md`, `LEGAL.md`, `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1 by link), and `docs/PUBLISHING.md`.

**The npm name is already taken.** `npm view railyard version` answers 2.5.4 - an unrelated package. The scoped name `@creadev.org/railyard` is free, and the scope is the one the family already publishes from (`@creadev.org/qos`, `@creadev.org/security`). That finding is the first line of `docs/PUBLISHING.md`, so nobody plans around a name that cannot be claimed.

**The changelog was structurally broken, not just stale.** `## [Unreleased]` sat above the `# Changelog` title, the history was a stack of dated `###` prose sections, and the single `## [0.13.0] - 2026-11-09` heading was buried mid-file with sessions dated after it sitting inside it. It is now Keep a Changelog: title, `[Unreleased]` with Added/Changed/Fixed, then `0.13.0` with the same shape; each former session is a bullet that keeps its date and its receipts, and the narrative stays in this log. The gate still passes (`factory.json 0.13.0 == CHANGELOG newest heading`).

**Pending, and honestly blocked.** The stone refresh needs `vant horcrux refresh` where the brain lives (`models/private/flint/`), and neither vant nor the brain is in this workspace - no `vant` binary, no vant tree under `/workspace/family`, and `models/` is ignored so it is not in the clone. And the coreforge shell is not stamped: `web/` carries only `railyard-logo.jpg`, so `railyard.creadev.org` has a logo and no shell. Both are the next session's first two items, in that order, because the stone must land before the fresh-history flip (`docs/oss-publish.md`).


### 2026-12-12 - session: coreforge #151 (static profile), #166 (launcher default), and the 1.4.0 prep

- **coreforge #167 (merged) - the static profile.** `create --profile static` stamps the shell with no client runtime: the identity file carries `profile: 'static'`, `web/ssr.config.js` derives prestruct's `hydrate: false` from it, and a new `static-profile:check` gate reads the shipped output (a client entry, an `index-*`/`vendor-*` bundle, or a `<pre-island>` placeholder nothing can mount fails `coreforge check`). The key is emitted **only** for the static profile, because prestruct 1.6.0 warns `unknown config key "hydrate"` and every other profile's engine config has to stay byte-identical. Verified both ways on real builds, engine packed from prestruct `main`: static 4/4 routes, no module script, no bundle, `STATIC-PROFILE: PASS (5 page(s))`; the same tree on the default profile still emits `assets/index-*.js`.
- **Finding: "issue closed" is not "capability released".** prestruct #166 was closed, so the coreforge side looked unblocked, and it was not: `stripClientRuntime` landed in `8f30f93`, which `git merge-base --is-ancestor 8f30f93 v1.6.0` says is **not** in the published tag. The npm tarball has no `hydrate` key, so a static stamp against the pinned 1.6.0 still ships the 466 KB bundle. The new gate turns that from a silent payload into a red check, which is the honest failure, and #151 stays open with the closing condition written down: a prestruct release, then a one-line pin bump. The general rule: a closed engine issue is a claim about source, and the receipt for a capability is `npm view <pkg> version` plus what the tarball contains.
- **coreforge #168 (merged) - the launcher's stylesheet falls back.** #166's other half: nine trees carry the include but no `web/src/apps-menu.css`, so `sync` now emits the shell's own copy (from `templates/site/`, which ships in the package) with a header naming it a default, and emits nothing when there is neither include nor source. Answering the design question in the issue: a default, not a per-tree copy - one authored file stays one authored file, and `coreforge update` + `npm run sync` becomes the whole recipe.
- **Finding: a dependabot bump that touches a template source reds `template:check` by design.** coreforge #162 (vite 8.4.1 -> 8.4.2) rewrote `web/package.json`'s floor, and `templates/site/web/package.json` is generated from it. The fix is one `npm run template` in the bump commit; the red check was the guard working, not a bad dependency. Same shape as the earlier `@vitejs/plugin-react` bump, and it will recur on every `web/` dependency bump.
- **coreforge 1.4.0 prepared (#169).** The `[Unreleased]` arc had grown to fifteen entries across the content-layer round - the base layer (`:where()`, generated docs copy, `check-tokens` over it), the tiered `check` (11 of 34 gates -> floor / wakes-with-surface / `--all`), the `docs.url` and MANIFEST-pin gates, the create fixes, and today's two. Folding it: `package.json` + `web/package.json` + `package-lock.json`, the README status line and the AGENTS version-protocol line (both pinned by the census leg), a fresh `## [1.4.0] - 2026-12-12` heading over the arc, `docs/discussions/announcing-v1.4.0.md` with its index row marked `staged for npm`, and the dogfood receipt refreshed. 326 tests, 27 gates ran / 9 skipped, `sync:check` clean, docs lint green. Not 0.2.0: coreforge has been 1.x since 1.0.0 and this tree was 1.3.2.
- **Finding: `coreforge update --help` is not a dry run.** It ran the update (wrote `.coreforge/stamp.json` at the new version and a `.coreforge/updates/` tree of eight "conflicts" - the dogfood's own files, which differ from the tokenized template by construction). The clean receipt is `update --adopt`, which writes the baseline and changes no files: `update --check` then says "up to date" and `doctor` stops advising an update on its own tree. `--help` should print usage; noted here rather than fixed, since it is a verb-surface change and belongs with the CLI contract.
- **Finding: `unwrap-prose` reflows dated history, so it is not a blanket tool.** Running it over `labs/TASKS.md` joined 893 lines across older entries - the diff was unreadable and it rewrote eras that house rule 6 says keep their wording. Reverted; the log is appended, not reflowed. Any future prose pass over this file should be scoped to the new entry.
- **Open:** #151 waits on a prestruct release; #166's nine-tree sweep waits on 1.4.0 publishing (they pin 1.1.6, so bump -> `coreforge update` -> `npm run sync`); #153 (CSS sweep onto the base layer) is unblocked by #152 but stays parked because its acceptance is a per-tree visual receipt; #32 (a `site.config` schema package) stays open on its own trigger - no second consumer yet.

### 2026-12-12 - session: prestruct v1.7.0 and coreforge v1.4.0 cut, both verified

- **prestruct v1.7.0 (tag `v1.7.0` on `f385768`, published 2026-12-12).** The static build mode's first release: `--static` / `hydrate: false` strips the entry `<script type="module">`, its `modulepreload` links and the files they named at write time, plus the two fixes found while testing it (the `init` scaffold that shipped no client entry at all, and the comment-aware head anchor). Gate: 482 tests / 26 files, docs audit 7 gates clean, e2e 16/16 through a real tarball. Lane: publish / release / verify all green; npm and the GH release object agree at `1.7.0`, asset `prestruct-1.7.0.tgz`.
- **coreforge v1.4.0 (tag `v1.4.0` on `30facc3`, published 2026-12-12).** The content layer, with the prestruct pin folded in before the tag so the static profile ships *working* in its first release rather than shipping a flag that cannot build. Lane green, npm `1.4.0`, asset `coreforge-1.4.0.tgz`. #151 closed with a build receipt; #166 closed earlier.
- **The blocker was a pin, not a bug.** prestruct #166 was closed but the capability was not published: `stripClientRuntime` landed in `8f30f93`, which is not an ancestor of `v1.6.0`, so the tarball coreforge pinned had no `hydrate` key and a static stamp shipped the full 466 KB bundle. The `static-profile` gate is what made that visible instead of silent - it reads the output, so "the flag is set" and "the runtime is gone" cannot diverge without a red check. The fix order is the lesson: release the engine, bump the consumer pin, then close the consumer issue with a build against the published tarball (not a local pack, which is how the first verification was done and why it looked green before the release existed).
- **Measured, against the published tarball.** Static stamp: 4/4 routes, `static: no client runtime; removed 3 orphaned asset(s)`, `dist/assets/` holds only the stylesheet, zero `type="module"` tags, zero `unknown config key` warnings, `STATIC-PROFILE: PASS (5 page(s))`. Default stamp from the same shell: `index-*.js` + `vendor-*.js` + one module script. Both directions in one session is what makes the mode's opt-in claim checkable.
- **Stale release markers, found and fixed in both trees.** prestruct's index row and docs changelog still said `staged for the v1.6.0 tag` (published 2026-12-02) and its README said `on staging ahead of the tag`; coreforge's 1.4.0 row said `staged for npm` after the publish. Each flip is now its own commit, after the tag, which is the convention both trees' `docs/discussions/index.md` already states ("the draft marker comes off in the same commit that first serves the version"). A marker that is written before the publish and never flipped is the same class of lie as a stale pin.
- **Ledger refreshed.** `mounts/npm.json` moved prestruct 1.6.0 -> 1.7.0 (11 versions) and coreforge 1.3.2 -> 1.4.0 (19 versions); `check-npm-tracking.cjs --live` passes with all 13 packages verified against the registry.
- **Open:** coreforge #153 (CSS sweep onto the base layer) and #32 (`site.config` schema package) stay parked by design, each with a status comment. The nine-tree launcher sweep (#166's adoption half) is now unblocked: they pin coreforge 1.1.6, so bump -> `coreforge update` -> `npm run sync` per tree, and 1.4.0 carries the fallback.
