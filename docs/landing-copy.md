---
title: The landing copy
description: The landing page copy, and the family census its claims are derived from.
layout: default
permalink: landing-copy/
---

# The landing copy, and the family census behind it

The shell stamps a placeholder into `web/src/pages/Home.jsx`. This page is the copy that replaces it, plus the census that says which sections the family sites already agree on, so railyard reads as one of them rather than as a new shape.

## The census (2026-12-13)

Ten family trees carry a landing page. The three newest and most developed (coreforge, memstruct, gamestruct) agree on a section order; the others are earlier or thinner. The order that repeats:

| section | coreforge | memstruct | gamestruct | tresridge | eyestruct | packstruct |
| --- | --- | --- | --- | --- | --- | --- |
| hero: one-line thesis + lede + CTAs | yes | yes | yes | yes | yes | yes |
| thesis band (the one-paragraph argument) | yes | no | no | no | no | no |
| who it is for (4 audience cards) | yes | yes | yes | no | no | no |
| why it is needed (a three-row failure table) | yes | yes | yes | no | no | no |
| what you get (verbs + surfaces) | yes | yes | yes | yes | yes | yes |
| how it works (numbered steps) | yes | yes | yes | yes | yes | yes |
| why teams adopt it (6 cards) | yes | yes | yes | no | no | yes |
| not a one-site idea (the ecosystem band) | yes | yes | yes | no | no | yes |
| closing CTA band | yes | yes | yes | yes | yes | yes |

Two sections are the same idea under different names and are worth keeping: coreforge's "It is not a one-site idea", memstruct's "Not invented - grounded in shipped engines", gamestruct's "It is not a game-only idea". railyard's version is "It is not a one-yard idea".

## The railyard sections

1. **Hero.** Thesis: "The forges do the work: railyard routes it." Lede names both forges and the seven moves (mint, cut, create, update, push, track, download), then the negative claim that matters: it does not reimplement either forge and keeps no second copy of the truth. Code block shows `railyard doctor` and a `create` with a grant, because the grant is the product.
2. **The thesis band.** A family of forges is only as good as its dispatch. The gaps are in the seams, and the seams are where nobody keeps a record.
3. **Who it is for.** Four readers: the maintainer of many repos, the agent asked to ship a fleet, the team that needs the audit trail, the solo dev who wants the gates without writing them.
4. **Why it is needed.** Three seams, three failures: the dispatch (a bespoke script per repo), the gate (a write that half-happens), the record (memory and a stale ledger). Each row names what the yard gives instead.
5. **What you get.** Six verbs (`mounts`, `doctor`, `family`, `stamp`, `create`, `ledger`) and three surfaces (the door, the registry, the ledger).
6. **How it works.** Four steps: mount, dispatch, gate, record - with the answer file and the grant in the code block.
7. **Why teams adopt it.** The six house laws stated as benefits: the forges stay the source of truth, one door three faces, a write gates then writes, the ledger is durable, receipts not invention, read remote truth from the remote.
8. **It is not a one-yard idea.** The family roster (one pack, govstruct's grammar), the forges (both run without railyard), the engines (prestruct, freestruct, poststruct, eyestruct, crashtest).
9. **Closing CTA.** "Drive the forges. Keep the receipts."

## The rules the gates impose on this copy

Three of the shell's gates read the landing as prose, and each refused a draft of it:

- **poststruct's prose pack, armed at `max-warnings 0`**, refuses a bare source filename in prose ("5 source filenames in prose"). Wrap it in `<code>` or drop it. A page title shorter than the pack's floor is a warning too, which is why the route title is `railyard - the forge yard` rather than `railyard`.
- **The theme and language gates** want English-only prose and no inline `<style>`; the shell's classes (`.hero`, `.band`, `.card`, `.pipeline`, `.attacks`) carry the look.
- **The dash law** is family-wide: no em dash or en dash in committed prose, so the copy uses hyphens and full stops.

The rendered page lives in the scratch stamp (`/workspace/scratch/railyard-shell2`) until the shell lands in this repo. When it does, this file is the copy deck and `web/src/pages/Home.jsx` is where it goes.
