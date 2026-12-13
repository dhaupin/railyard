# PRD: the fleet on coreforge + railyard

**Status:** draft (2026-12-03) · **Owner:** dhaupin · **Scope:** the struct family sites
**Core law:** the forges do the work; railyard routes it. coreforge is the site shell; railyard is the registry and router; govstruct is the governance twin; monoforge is the stamp.

**Receipts:** `AGENTS.md` family table (16), `packs/public/family/pack.json` + `members/*.json` (26), `mounts/state.json` (4 mounts), govstruct `members/` + `compliance/`, coreforge 1.0.2, govstruct 1.1.2, `labs/prd-railyard.md`.

## 1. The goal

Every family site runs the coreforge shell and is registered in railyard, so the fleet shares one flow, one identity contract, one release ladder, and one update path. A coreforge release should move the fleet with `coreforge update`, not a per-site rewrite.

This is two migrations bundled:

1. **The shell** - each site becomes a coreforge shell (`site.config.js`, web, docs, sync, gates, release plumbing, `.coreforge/stamp.json`).
2. **The registry** - each site is a railyard mount, a family-pack member, and a govstruct roster/compliance entry, and the published ledger stays current.

## 2. The scope: 20 trees, 21 surfaces, 26 pack members

### 2.1 The 20 (the AGENTS family table)

The 16 plus `migrare`, `audithole`, `Creadev`, `synmergia`. The four new rows are `migrare` (the parked migration tool), `audithole` (the audit surface), `Creadev` (the shop/home, the reference deployment), and `synmergia` (the real family site that does not use `/web` the same way).

### 2.2 The 21st surface: railyard's own site

`railyard.creadev.org` is a coreforge shell too. The repo is private; whether the docs publish is TBD with the public-repo decision.

### 2.3 The 26 pack: in, out, and the rest

The pack is the registry of record. The migration scope is the 20 trees plus the railyard site. The rest of the pack is out of scope for now, so no one writes them by mistake:

- **In:** `migrare`, `audithole`, `Creadev` (the three pack members added to the table); `synmergia` is outside the pack and in the table.
- **Out for now:** `creadev-qos`, `creadev-security`, `regarded`, `this`, `threadforge`, `vibeflow`, `weisync`.
- The pack keeps their rows and notes; they are just not migration targets.

### 2.4 The manual four

`vant`, `Creadev`, `Stegoframe`, `synmergia` are the manual/exceptions set; other agents build their support (section 7). `synmergia` first renames its existing `/web` to something else (their agents), then joins the shell.

### 2.5 Current shell state (the starting points)

| group | trees | what they have today |
| --- | --- | --- |
| Full shell | `coreforge`, `gamestruct`, `govstruct`, `memstruct`, `tresridge` | `site.config.js` + `web` + `docs/_config.yml` |
| Web + docs, no identity file | `crashtest`, `eyestruct`, `monoforge`, `packstruct`, `poststruct` | `web/package.json` + `docs/_config.yml`, no `site.config.js` |
| Docs only | `freestruct`, `gistory`, `prestruct`, `vant` | `docs/_config.yml` only |
| Nothing | `stegoframe` | `staging-ff-sync.yml` only |
| The new table rows | `migrare`, `audithole`, `Creadev`, `synmergia` | their own shapes; `synmergia` renames `/web` first |
| The controller | `railyard` | the service; its site is the 21st surface |

Two facts drive the order:

- **The coreforge pin is uneven.** `memstruct` is on `coreforge: ^0.9.0`, `tresridge` on `^1.0.0`, `gamestruct` and `govstruct` have the shell shape but no dependency (copied shell), the rest have none. **No tree has `.coreforge/stamp.json`**, so `coreforge update` has no receipt anywhere. Every site needs `update --adopt` (or a re-stamp) before it can be updated.
- **The railyard registry is small.** `mounts/state.json` has 4 mounts (`monoforge`, `coreforge`, `tresridge`, `civic-bestiary`); the family pack has 26. The registry has to catch up to the pack.

## 3. The shell contract ("use coreforge")

A migrated site has:

- `site.config.js` as the single identity source (name, wordmark, description, URLs, repo, npm, docs, theme, routes, nav, apps, robots).
- The web from the shell (`web/src`, `site.js`, `Nav`, `Footer`, theme switches, apps launcher).
- The docs from the shell (`docs/_layouts`, `_includes`, `_config.yml` via `sync`, pagefind).
- The **full family apps** on every site: the suite launcher carries the family list, not a per-site subset.
- The **consistent footer** on web and docs: copyright + the Creadev.org link only. No shell/site talk, no agent names (the agents keep their names in their GitHub repos).
- The gates: `template:check`, `sync:check`, brand census, action pins, prose, version census, docs lint.
- The release ladder: `staging -> PR -> main -> tag -> npm/GH -> docs`, with the version surfaces, changelog, announcement, index row, and pins.
- The update path: `.coreforge/stamp.json`, `coreforge update --check`, `--dry-run`, `--adopt`, and the shell/site/generated ownership rules.
- The site-owned content: docs, nav labels, routes, theme, SEO/robots, i18n, and site-specific components. This is the part an update must never clobber.

## 4. The registry contract ("run through railyard")

- **Railyard owns the stamp.** The `stamp`/`create`/`ferry` verbs are the fleet's stamping door; monoforge and coreforge do the work behind it. The future UI manages the fleet through the same verbs.
- **Mounts:** each migrated site gets a `mounts/state.json` entry and a tier; the read verbs answer from it.
- **Family pack:** `packs/public/family` is the roster of record; every member change moves the pack version and the member note.
- **Govstruct:** roster, `compliance/*.json`, `registry --write`, and `check:family` move with every member change.
- **Ledger:** `mounts/npm.json` tracks published versions; every release refreshes it (`check-npm-tracking --live`).
- **Dispatch:** railyard's verbs (`mounts`, `doctor`, `stamp`, `create`, `ferry`, `family sync`, `mcp`, `server`) route work. They do not build or test each repo; the tree's own battery does that.
- **Re-stamp, not adopt.** The migration re-stamps each site from the prepared template, then ports the site-owned content. `update --adopt` is only the fallback for a site that cannot be re-stamped.

## 5. Phase 0: prepare and cut before migrations

The user's gate: prepare coreforge and govstruct more, cut them, **then** start migrations. The cut version is decided when the prep closes; this PRD is numberless on the tag state.

### 5.1 Prepare coreforge (the dogfood is the proof)

The template must carry everything the family needs so a re-stamp just works. The dogfood (coreforge's own site) is the first migration and the proof of the template.

- **Docs-only shell.** Make the web optional so `freestruct` can run docs-only.
- **Move the web to `/web`.** `prestruct` and `gistory` move their websites into `web/`.
- **The update path.** `.coreforge/stamp.json`, `update --check`, `--dry-run`, `--adopt` as fallback, and the fleet `update --check` probe.
- **The family apps.** The full family suite on every site (the launcher list is the family list).
- **The footer.** Web and docs footer: copyright + the Creadev.org link only; no shell/site talk; no agent names.
- **The identity/SEO/theme/nav.** The `site.config.js` contract, robots, the prestruct/freestruct integration, the docs basepath/pagefind.
- **Railyard owns the stamp.** The railyard `stamp`/`create` verbs drive monoforge/coreforge; the UI later uses the same verbs.
- **Docs and guides.** The migration guide, the `site.config.js` reference, and the update runbook (section 8).

### 5.2 Prepare govstruct

- **The fleet roster.** The 20 + the railyard site; the manual four stay manual.
- **Compliance and registry.** `compliance/*.json`, `registry --write`, `check:family`, the apps launcher left of the burger.
- **The docs and the family pack.** The roster sync and the pack version move together.

### 5.3 Cut

Cut coreforge and govstruct after the prep closes and before the first migration. The cuts are the gate: no site migrates onto a shell that is still moving.

## 6. The order (easiest first)

- **Phase 0 - prep + cuts.** Section 5.
- **Phase 1 - coreforge dogfood.** Re-stamp coreforge's own site from the prepared template and cut it. This is the template's proof: if the dogfood works out of the box, the fleet can follow.
- **Phase 2 - full shell.** `memstruct`, `tresridge`, `govstruct`, `gamestruct`: re-stamp, port the site-owned content, cut one release each.
- **Phase 3 - web + docs group.** `crashtest`, `eyestruct`, `monoforge`, `packstruct`, `poststruct`: re-stamp, port the docs sync.
- **Phase 4 - docs-only group.** `prestruct` and `gistory` move their web to `web/`; `freestruct` stays docs-only.
- **Phase 5 - the 21st surface.** `railyard.creadev.org` as a coreforge shell; the private docs decision (TBD public).
- **Phase 6 - fleet registration.** railyard mounts, family pack, govstruct roster/compliance/registry, `mounts/npm.json`, `family sync`, `update --check` across the fleet.
- **Phase 7 - the manual four.** `vant`, `Creadev`, `Stegoframe`, `synmergia` (section 7).
- **Phase 8 - docs and rollout.** Section 8.

## 7. The manual four

These four are in the family table but handled by their own agents, not the automatic fleet migration. Each gets an issue.

- **vant** - the agent OS/connector model; not a site. Issue: keep it out of the site migration; document the connector contract instead.
- **Creadev** - the shop/home and the reference deployment; its own stack. Issue: decide whether it stays bespoke or gets a read-only coreforge shell.
- **Stegoframe** - unpublished (the registry returns 404); no shell. Issue: keep it out until it has a release surface.
- **synmergia** - a real family site that does not use `/web` the same way. First its agents rename the existing `/web` to something else, then it joins the shell. Issue: the rename and the shape.

The rest of the fleet migrates without them.

## 8. Docs and guides

- The migration guide: how a tree becomes a coreforge shell (identity extraction, the web/docs move, the sync, the stamp, the release).
- The `site.config.js` reference: every field, the tokens, the defaults, the ownership.
- The `coreforge update` runbook: `--check`, `--dry-run`, `--adopt`, the receipt, the conflict directory, the package merge.
- The railyard registry runbook: mounts, the family pack, the govstruct roster, the ledger, `family sync`, `update --check`.
- The release runbook: the version surfaces, the changelog, the announcement, the index row, the pins, the docs deploy.
- The apps/family page: the suite launcher, the exceptions, the pack.

## 9. Decisions (recorded)

1. **Scope:** the 20 trees + the railyard site = 21 surfaces. The rest of the pack (`creadev-qos`, `creadev-security`, `regarded`, `this`, `threadforge`, `vibeflow`, `weisync`) is out for now.
2. **Pilot:** the coreforge dogfood first; the template must carry everything the family needs.
3. **Stamp owner:** railyard owns the stamp through its `stamp`/`create` verbs; the future UI uses the same door.
4. **Adopt vs re-stamp:** re-stamp every site for consistency; `--adopt` is only a fallback.
5. **synmergia:** its agents rename the existing `/web` first, then it joins.
6. **Railyard's own site:** yes, `railyard.creadev.org` is a coreforge shell; the docs publish is TBD with the public-repo decision.
7. **Apps list:** the full family suite on every site.
8. **Footer:** copyright + Creadev.org only; no shell/site talk; no agent names.
9. **Release cadence:** one PR per site.
10. **One docs shell, and it is coreforge's.** A site customizes a layer, never forks the shell: shell (`templates/site/**`, replaced by a re-stamp) -> pack (shared tokens) -> `theme.overrides` (the site's token delta, kept across a re-stamp) -> site-owned files (`docs/assets/site.css`, nav, pages). The nine-tree inline layout is a fork of the shell and retires; a different skeleton is a `layout.kit` pack, not a fork. Tracked in coreforge #182, with the docs-only 404 that blocks it in coreforge #181.
11. **Railyard is the first full-shell re-stamp, and its landing proves it.** Railyard takes both halves from coreforge, exactly like every other family site: the docs at `docs.creadev.org/railyard` (live, GitHub Pages, the freestruct lane) and the landing at `railyard.creadev.org` (Cloudflare Pages, `npm run build` -> `web/dist`). That is why its Pages project has been red since it was connected: railyard is the one tree with `docsOnly: true` and no `web/` rig, so the family-standard build command has nothing to run. The landing copy is already written (`docs/landing-copy.md`); the rig and the adopter scripts come from the shell. It goes first because it is the newest tree, its palette is the family default, and its own law says railyard routes the forges' work rather than keeping a private copy of it. The docs-only pilot role belongs to a tree that is actually docs-only (`freestruct`, `gistory`, `prestruct`, `vant`); coreforge #181 is their blocker.

## 10. Risks

- **Site-owned customizations vs the re-stamp.** A re-stamp avoids the update conflict, but each site's theme/nav/docs must be classified shell vs site before the port.
- **Docs specifics.** `baseurl`, pagefind, prestruct/freestruct injection, and each repo's docs deploy differ; the sync gate will expose drift.
- **Release differences.** Some trees have `compliance`, some `crashtest`, some only `test`; the version census and the announcement/index/nav rules differ per tree.
- **Railyard's ledger and gates.** A grant is single-use and durable; batch operations need one grant per scoped action.
- **Scope drift.** The 20/21 surfaces; the out-of-scope pack members; synmergia; the railyard site's private docs.
- **Secrets and OIDC.** Each repo's publish lane is its own; a migration must not move a secret.

## 11. Acceptance

The PRD is done when:

- coreforge and govstruct are prepared and cut; the coreforge dogfood proves the template out of the box.
- Every migrated site is a coreforge shell with `.coreforge/stamp.json`; the full family apps and the consistent footer are on every site.
- `coreforge update --check` runs across the fleet with a known answer per site.
- Every migrated site is a railyard mount, a family-pack member, and a govstruct roster/compliance entry; `check:family` and `check-railyard` pass.
- `mounts/npm.json` matches the registry for every published tree.
- The manual four each have an issue, and the docs/guides are published.
