---
title: What the yard is
description: One registry, one roster, one verb catalog, one door on three faces, and the gates that stand between a request and a write.
---

A railyard checkout is five parts that fit together: the truth surfaces, the roster, the catalog, the door, and the gate pipeline. Everything else is either a mount the registry points at or a forge the yard dispatches to.

## The truth surfaces

**The mount registry** (`mounts/state.json`) names what the yard holds and where it lives. Each row carries a tier: `public/` ships upstream, `private/` is ecosystem-internal, `local/` never pushes. A read verb answers from this file and never invents a row, so a question about a tree the yard does not hold has an honest answer, which is "not mounted".

**The family roster** (`packs/public/family/`) is a pack under the shared `/packs` spec: a `pack.json`, an entry, one record per member, and one compliance block per member. It is the canonical answer to who is in the family, what role each holds, which names are reserved, and which package each member publishes under. govstruct owns the grammar that validates and renders it, and packstruct's linter proves the manifest.

**The publish ledger** (`mounts/npm.json`) records, per package, the version the tree declares beside the version the registry serves and the date it appeared. Offline it must be self-consistent; with `--live` it is checked against the registry itself, which is the only pass that can catch a row that is confidently wrong.

**The audit chain** (`mounts/ledger.json`) is runtime state, not a spec. A grant spend is written there at the spend, and the chain is re-read before every spend, so a grant used in one process is used for every later one. It is gitignored on purpose: what a deployment did is not part of what the package ships.

## The catalog and the door

`lib/verbs.js` declares every verb once, with the gate list it needs. Seventeen verbs live there today: ten read (`mount.list`, `mount.status`, `doctor.fleet`, `family.list`, `family.status`, `family.doctor`, `family.render`, `ledger.list`, `ledger.verify`, `connector.list`) and seven write (`mount.add`, `family.add`, `family.update`, `family.sync`, `stamp`, `create`, `ferry`).

`lib/api.js` is the only door. A caller hands it a verb and an input and gets a record back. The CLI, the MCP server, and the headless HTTP face are projections of that one table, so a verb is never re-implemented per face, a new face costs a shape converter, and adding a verb is one declaration rather than three implementations that drift.

## The gates

`lib/gates.js` is a pipeline, and the order lives with the verb rather than in the caller. Each gate either passes or throws a typed refusal, and the flow stops at the first refusal, so nothing after a refusal runs.

| Gate | What it refuses |
| --- | --- |
| confirm | a write without an explicit `confirm: true` |
| grant | a stamp or create without a scoped, unspent grant |
| tool presence | a dispatch to a forge that is not installed |
| target | a directory that is not empty, or not a directory |

Every refusal is a registered `railyard_*` code rather than a string, so a caller can branch on it and a test can prove it bites.

## What the yard does not own

coreforge owns the shape of a site and the gates over it. monoforge owns the shape of a repo. The engines own prerendering, the after-build layer, the shipped-tree audit, the adversarial runs, and the visual memory. railyard owns none of that, and a fix belongs in the forge that does.

The yard's own site is an adopter like every other, which is the useful part: this tree runs the same shell at the same pin and updates it with the same command as the family it governs. When the shell changes, the yard finds out first.
