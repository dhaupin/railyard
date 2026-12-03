# PRD: the fleet on coreforge + railyard

**Status:** draft (2026-12-03) · **Owner:** dhaupin · **Scope:** the struct family sites
**Core law:** the forges do the work; railyard routes it. coreforge is the site shell; railyard is the registry and router; govstruct is the governance twin; monoforge is the stamp.

**Receipts:** `AGENTS.md` family table (16), `packs/public/family/pack.json` + `members/*.json` (26), `mounts/state.json` (4 mounts), govstruct `members/` + `compliance/`, coreforge 1.0.2, govstruct 1.1.2, `labs/prd-railyard.md`.

## 1. The goal

Every family site runs the coreforge shell and is registered in railyard, so the fleet shares one flow, one identity contract, one release ladder, and one update path. A coreforge release should move the fleet with `coreforge update`, not a per-site rewrite.

This is two migrations bundled:

1. **The shell** - each site becomes a coreforge shell (`site.config.js`, web, docs, sync, gates, release plumbing, `.coreforge/stamp.json`).
2. **The registry** - each site is a railyard mount, a family-pack member, and a govstruct roster/compliance entry, and the published ledger stays current.

## 2. The scope: 16 vs 26

The two counts are different things, and the PRD uses both deliberately.

### 2.1 The 16 (the AGENTS family table)

`prestruct`, `freestruct`, `poststruct`, `crashtest`, `eyestruct`, `packstruct`, `govstruct`, `memstruct`, `gamestruct`, `gistory`, `coreforge`, `monoforge`, `tresridge`, `stegoframe`, `vant`, `railyard`.

These are the trees the family manual names. Of these, `vant` and `stegoframe` are exceptions (section 7); `railyard` is the controller and gets its own site decision; the other 13 are the primary migration set.

### 2.2 The 26 (the family pack)

The 16 plus ten products/repos: `audithole`, `creadev`, `creadev-qos`, `creadev-security`, `migrare`, `regarded`, `this`, `threadforge`, `vibeflow`, `weisync`.

The pack is the registry, not automatically the site-migration scope. Classify before migrating:

- **Sites:** `audithole`, `threadforge`, `vibeflow`, `weisync`, `creadev` (creadev is an exception).
- **Repos only:** `regarded`, `this`.
- **npm libraries:** `creadev-security`, `creadev-qos`.
- **Parked:** `migrare`.

The pack stays the roster of record; the PRD migrates the sites and records the rest as they are.

### 2.3 synmergia

`synmergia` is a real family site, but it is in neither the 16 nor the 26. The `tresridge` PRD calls it a synmergia reference deployment, and says `tresridge` is a synmergia project not on the family roster. It does not use `/web` the same way, so it is an exception with its own issue (section 7). Add it to the pack only once its shape is decided.

### 2.4 Current shell state (the starting points)

| group | trees | what they have today |
| --- | --- | --- |
| Full shell | `coreforge`, `gamestruct`, `govstruct`, `memstruct`, `tresridge` | `site.config.js` + `web` + `docs/_config.yml` |
| Web + docs, no identity file | `crashtest`, `eyestruct`, `monoforge`, `packstruct`, `poststruct` | `web/package.json` + `docs/_config.yml`, no `site.config.js` |
| Docs only | `freestruct`, `gistory`, `prestruct`, `vant` | `docs/_config.yml` only |
| Nothing | `stegoframe` | `staging-ff-sync.yml` only |

Two facts drive the order:

- **The coreforge pin is uneven.** `memstruct` is on `coreforge: ^0.9.0`, `tresridge` on `^1.0.0`, `gamestruct` and `govstruct` have the shell shape but no dependency (copied shell), the rest have none. **No tree has `.coreforge/stamp.json`**, so `coreforge update` has no receipt anywhere. Every site needs `update --adopt` (or a re-stamp) before it can be updated.
- **The railyard registry is small.** `mounts/state.json` has 4 mounts (`monoforge`, `coreforge`, `tresridge`, `civic-bestiary`); the family pack has 26. The registry has to catch up to the pack.

## 3. The shell contract ("use coreforge")

A migrated site has:

- `site.config.js` as the single identity source (name, wordmark, description, URLs, repo, npm, docs, theme, routes, nav, apps, robots).
- The web from the shell (`web/src`, `site.js`, `Nav`, `Footer`, theme switches, apps launcher).
- The docs from the shell (`docs/_layouts`, `_includes`, `_config.yml` via `sync`, pagefind).
- The gates: `template:check`, `sync:check`, brand census, action pins, prose, version census, docs lint.
- The release ladder: `staging -> PR -> main -> tag -> npm/GH -> docs`, with the version surfaces, changelog, announcement, index row, and pins.
- The update path: `.coreforge/stamp.json`, `coreforge update --check`, `--dry-run`, `--adopt`, and the shell/site/generated ownership rules.
- The site-owned content: docs, nav labels, routes, theme, SEO/robots, i18n, and site-specific components. This is the part an update must never clobber.

## 4. The registry contract ("run through railyard")

- **Mounts:** each migrated site gets a `mounts/state.json` entry and a tier; the read verbs answer from it.
- **Family pack:** `packs/public/family` is the roster of record; every member change moves the pack version and the member note.
- **Govstruct:** roster, `compliance/*.json`, `registry --write`, and `check:family` move with every member change.
- **Ledger:** `mounts/npm.json` tracks published versions; every release refreshes it (`check-npm-tracking --live`).
- **Dispatch:** railyard's verbs (`mounts`, `doctor`, `stamp`, `create`, `ferry`, `family sync`, `mcp`, `server`) route work. They do not build or test each repo; the tree's own battery does that.
- **Monoforge vs coreforge:** monoforge stamps a repo from proven blocks; coreforge `create` stamps a site; coreforge `update` moves an existing site. Decide which owns the initial migration per group (section 9).

## 5. Phase 0: prepare and cut before migrations

The user's gate: prepare coreforge and govstruct more, cut them, **then** start migrations. The cut version is decided when the prep closes; this PRD is numberless on the tag state.

### 5.1 Prepare coreforge

- **Docs-only shell.** Make the web optional so `freestruct` can run docs-only without a landing it does not need.
- **Move the web to `/web`.** `prestruct` and `gistory` have websites but not under `web/`; move them to `web/` for consistency.
- **The update path.** `.coreforge/stamp.json`, `update --adopt` for the copied shells, `update --check`, `--dry-run`, and the fleet `update --check` probe.
- **The family apps.** The suite launcher is already one list; decide whether every site shows the family suite or its own subset.
- **The identity/SEO/theme/nav.** The `site.config.js` contract, robots, the prestruct/freestruct integration, the docs basepath/pagefind.
- **Monoforge handoff.** The stamp/create/ferry boundary so the railyard verbs drive the right forge.
- **Docs and guides.** The migration guide, the `site.config.js` reference, and the update runbook (section 8).

### 5.2 Prepare govstruct

- **The fleet roster.** The 16 + the pack sites; the four exceptions stay out.
- **Compliance and registry.** `compliance/*.json`, `registry --write`, `check:family`, the apps launcher left of the burger.
- **The docs and the family pack.** The roster sync and the pack version move together.

### 5.3 Cut

Cut coreforge and govstruct after the prep closes and before the first migration. The cuts are the gate: no site migrates onto a shell that is still moving.

## 6. The order (easiest first)

- **Phase 0 - prep + cuts.** Section 5.
- **Phase 1 - pilot.** `memstruct` and `tresridge` (full shell + a real coreforge pin) and `govstruct` (full shell + the roster). Adopt the stamp, `update --adopt`, align identity/apps/docs, cut one release each. This proves the update path on three starting states.
- **Phase 2 - web + docs group.** `crashtest`, `eyestruct`, `monoforge`, `packstruct`, `poststruct`: extract identity into `site.config.js`, port the docs sync, adopt the stamp.
- **Phase 3 - docs-only group.** `prestruct` and `gistory` move their web to `web/`; `freestruct` stays docs-only. Adopt the stamp.
- **Phase 4 - fleet registration.** railyard mounts, family pack, govstruct roster/compliance/registry, `mounts/npm.json`, `family sync`, `update --check` across the fleet.
- **Phase 5 - exceptions.** The four issues (section 7).
- **Phase 6 - docs and rollout.** Section 8.

## 7. The exceptions

These four are out of the site migration for now; each gets an issue in its own repo, and other agents build their support.

- **vant** - the agent OS/connector model; not a site. Issue: keep it out of the site migration; document the connector contract instead.
- **Creadev** - the shop/home and the reference deployment; its own stack. Issue: decide whether it stays bespoke or gets a read-only coreforge shell.
- **Stegoframe** - unpublished (the registry returns 404); no shell. Issue: keep it out until it has a release surface.
- **synmergia** - a real family site that does not use `/web` the same way; outside the 16 and 26. Issue: define its shape, then decide the pack entry and the shell.

The rest of the fleet migrates without them.

## 8. Docs and guides

- The migration guide: how a tree becomes a coreforge shell (identity extraction, the web/docs move, the sync, the stamp, the release).
- The `site.config.js` reference: every field, the tokens, the defaults, the ownership.
- The `coreforge update` runbook: `--check`, `--dry-run`, `--adopt`, the receipt, the conflict directory, the package merge.
- The railyard registry runbook: mounts, the family pack, the govstruct roster, the ledger, `family sync`, `update --check`.
- The release runbook: the version surfaces, the changelog, the announcement, the index row, the pins, the docs deploy.
- The apps/family page: the suite launcher, the exceptions, the pack.

## 9. Open questions

1. **Scope:** the 16, the 26, or the 16 plus the four pack sites (`audithole`, `threadforge`, `vibeflow`, `weisync`)? What happens to the repos-only, the npm libs, and the parked `migrare`?
2. **Pilot:** `memstruct` + `tresridge` + `govstruct` first, or the coreforge dogfood first?
3. **Monoforge vs coreforge:** who stamps the initial migration - monoforge, coreforge `create`, or the railyard `stamp`/`create` verbs?
4. **Adopt or re-stamp:** `update --adopt` the copied shells, or re-stamp them clean?
5. **synmergia:** its shape, its `/web`, its pack entry.
6. **Railyard's own site:** does `railyard.creadev.org` become a coreforge shell or stay the service surface?
7. **Apps list:** the full family suite on every site, or per-site subsets?
8. **Release cadence:** one PR per site, or batch by group?

## 10. Risks

- **Site-owned customizations vs updates.** The first update on a copied shell will conflict; `--adopt` establishes the baseline, but each site's theme/nav/docs must be classified shell vs site.
- **Docs specifics.** `baseurl`, pagefind, prestruct/freestruct injection, and each repo's docs deploy differ; the sync gate will expose drift.
- **Release differences.** Some trees have `compliance`, some `crashtest`, some only `test`; the version census and the announcement/index/nav rules differ per tree.
- **Railyard's ledger and gates.** A grant is single-use and durable; batch operations need one grant per scoped action.
- **Scope ambiguity.** 16 vs 26; the non-site pack members; synmergia.
- **Secrets and OIDC.** Each repo's publish lane is its own; a migration must not move a secret.

## 11. Acceptance

The PRD is done when:

- coreforge and govstruct are prepared and cut, and every migrated site is a coreforge shell with `.coreforge/stamp.json`.
- `coreforge update --check` runs across the fleet with a known answer per site.
- Every migrated site is a railyard mount, a family-pack member, and a govstruct roster/compliance entry; `check:family` and `check-railyard` pass.
- `mounts/npm.json` matches the registry for every published tree.
- The four exceptions each have an issue, and the docs/guides are published.
