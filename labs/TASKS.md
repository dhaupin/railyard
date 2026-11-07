# TASKS - the rolling work log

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
