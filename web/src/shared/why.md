---
title: Why a yard
description: The forges each ship one tree well. Nothing yet answers which tree is on the current shell, what it published, and who was allowed to change it.
---

The family builds in single trees, and each tree is good at it. One forge knows the shape of a site, another knows the shape of a repo, and the engines bake the pages, repair what the bake missed, grade what shipped, break it on purpose, and remember what it looked like. Point any of them at one repository and the result is a tree that passes the gates it was built to pass.

The trouble starts one level up. There are more than thirty trees, they move at different speeds, and every question that spans them is answered by hand. Which trees are stamped with the shell, and at which version? Which ones published, and does the registry agree with the tree? Which name is reserved but unclaimed? Who is allowed to mint, and did that grant already get spent once? A person answers those by cloning nine repositories and reading, and the answer is stale before it is written down.

## What a single tree cannot see

**A version is asked in three places and trusted in none.** A tree's manifest, its changelog heading, and the registry each claim a version. The tree is the truth, the registry is what a consumer installs, and the gap between them is the release. Nothing inside one tree notices when that gap is three minors wide, because nothing inside one tree reads the other two.

**An intent is declared and the receipt is missing.** A tree can say it publishes to a registry and hold no ledger row that proves it did. A roster can carry a member whose package name differs from the tree name, and then an id-based read of the ledger finds nothing and reports nothing wrong.

**Every write is a one-off.** Minting a repo or stamping a site creates files someone has to own. Run from a shell prompt there is no record of who authorized it, and the same command run twice runs twice.

**The count is always the hand-copied number.** Twenty-one trees, nineteen apps, five arms. Each was true once, in one file, and none of them derived from the roster it describes.

## What the yard does instead

railyard holds the roster and the rules, and it dispatches. It does not build a site, stamp a repo, prerender a page, or grade a bake. Those belong to the forge that owns them, and a fix belongs in that forge rather than in the yard.

What it does own is the layer that spans them: one registry that answers what is mounted, one ledger that records what was spent and what was published, one verb catalog that every face speaks, and one gate pipeline that refuses a write before it runs instead of after it lands. The laws are small and checkable. A write confirms. The two expensive writes also need a single-use grant, and the spend is written down before the tool runs, so replaying the command fails in a later process too. Remote truth is read from the remote, because a cached ref is not evidence.

The result is meant to be boring. A question that used to cost nine clones should cost one command, and that command should answer from a surface that is committed, gated, and dated.
