---
title: The OSS file set
description: The OSS file set railyard ships, and how to carry it to the other trees.
layout: default
permalink: oss-files/
---

# The OSS file set, and how to put it on the other trees

railyard now carries the full set, modeled on mycelium's. The family does not: vant has `LEGAL.md`, `HUMANS.md`, `ROADMAP.md` and `NOTICE.md`; mycelium has `HUMANS.md`, `LEGAL.md` and `GOVERNANCE.md`; coreforge has `AGENTS.md`, `DEPLOY.md` and `MANIFEST.md`; several trees have none of it. This page is the census and the checklist for closing that.

## The set

| file | what it is | whose words |
| --- | --- | --- |
| `README.md` | the lander: one screen, the pitch, the links, the license | per tree |
| `AGENTS.md` | the agent contract: laws, layout, commands, release | per tree |
| `DEPLOY.md` | the operator runbook: surfaces, state, release, rollback | per tree, one shape |
| `SECURITY.md` | what is in scope, how to report, what is not a vulnerability | one shape, per-tree bullets |
| `CONTRIBUTING.md` | how to run the battery, where a fix belongs, the flow | one shape, per-tree commands |
| `GOVERNANCE.md` | maintainers, decisions, releases, names | one shape, per-tree names |
| `LEGAL.md` | license, naming, non-affiliation, disclosures | one shape, per-tree facts |
| `CODE_OF_CONDUCT.md` | Contributor Covenant 2.1, adopted by link | identical everywhere |
| `CHANGELOG.md` | Keep a Changelog, the version in the tree's own source of truth | per tree |

`HUMANS.md` is mycelium's addition and worth adopting only where the premise is non-obvious to a newcomer (mycelium is a research preview). A tree whose README already answers "what is this" does not need a second lander.

## What substitutes per tree

Copy the shape, never the facts. The six substitution points:

1. **The name and the one-line pitch.** railyard's is "the factory that drives the struct-family forges"; a tree's own pitch is in its `package.json` description and should read the same in both places.
2. **The battery commands.** Every tree runs `npm test`, but the gate names differ (`npm run check`, `lint:packs`, `template:check`). The CONTRIBUTING block must be the commands that tree actually has.
3. **The "not a vulnerability" bullets.** This is the one that must not be copy-pasted. railyard's is the stone (published with its key on purpose); a tree's is whatever it publishes deliberately - a fixture corpus, a demo token, a public pack.
4. **The release surface.** A published tree folds `[Unreleased]` under a dated heading and cuts a tag that drives npm, the release object, and the verify pass. railyard's release is `factory.json` plus the changelog. The `docs/PUBLISHING.md` equivalent differs with the same split.
5. **The names in GOVERNANCE and LEGAL.** Which package names the tree owns, which scope it publishes from, and what it is not affiliated with. The npm name census belongs there, not in memory (`railyard` itself is taken; see `docs/PUBLISHING.md`).
6. **The license line.** MIT with the holder and the year the tree actually ships.

## The mechanism

Hand-copying the set is how the family got inconsistent in the first place. The delivery mechanism is monoforge's template blocks: the set belongs under `templates/site/` as files a stamp writes, with `template:check` refusing a drifted copy - the same shape coreforge uses for `templates/site/` today, where editing the root file without regenerating the template fails the gate.

Until that block exists, this page is the checklist, and the order is: one tree, one PR, the battery green, then the next. A tree that adopts the set in the same PR that changes its behavior makes the review do two jobs at once, and neither gets done well.
