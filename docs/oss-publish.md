---
title: The fresh-history flip
description: "The fresh-history flip: how railyard went public without carrying private history."
layout: default
permalink: oss-publish/
---

# Publishing railyard: the fresh-history flip

The owner's decision: railyard goes public, with a **fresh history** and the same repo name. The log and the stone stay as they are - the brain is a billboard and the log is the growth story - so the only thing being dropped is the commit trail behind the first public commit.

This page is the one-time runbook. It is written to be run top to bottom on the day, not skimmed.

## The trap that matters

A repo is not just `main`. At the time of writing this repo carried **53 remote branches** and zero tags. Going public publishes every branch, not the default one, so a flip that force-pushes `main` and stops there publishes the old history through `staging`, `feat/*`, `docs/*`, `chore/*` and the two dependabot branches. Deleting them is a step below, not an afterthought.

Deleted branches do not vanish instantly: their objects stay reachable by SHA until GitHub garbage-collects. That is acceptable here because the owner has ruled the old content publishable, so a stray SHA is not a disclosure. If that ruling ever changes, the archive step below becomes mandatory rather than tidy.

## Before you start

The stone must be current. Refresh the brain where the brain actually lives (the vant working tree, `models/private/flint/`), which regenerates the stone in place and keeps the filename and the `p_` password:

```bash
vant horcrux refresh
```

Commit the refreshed `horcrux/flint-p_sparkstone-2026.svg`, update the `Stones` row in `horcrux/README.md` (contents and refresh date) and the provenance line under it, and make sure the battery is green on `staging`.

## The flip

```bash
# 1. the tree that will be published, with a green battery
git checkout staging && git pull --ff-only
node scripts/check-railyard.cjs && node --test tests/*.test.js

# 2. keep the old history somewhere private (cheap insurance)
gh repo create dhaupin/railyard-archive --private
git remote add archive https://github.com/dhaupin/railyard-archive.git
git push archive 'refs/remotes/origin/*:refs/heads/*'

# 3. one commit, no parents
git checkout --orphan oss-release
git add -A
git commit -m "railyard 0.13.0: initial public release"

# 4. check what is actually in it before it is visible
git ls-tree -r --name-only HEAD | wc -l
git ls-tree -r --name-only HEAD | grep -c '^horcrux/'    # exactly 1: the stone
git status --short                                        # clean

# 5. replace main and drop every other branch
git push --force origin oss-release:main
git push --force origin oss-release:staging
git for-each-ref --format='%(refname:short)' refs/remotes/origin \
  | grep -v -e '^origin$' -e '^origin/main$' -e '^origin/staging$' \
  | sed 's|^origin/||' \
  | xargs -r -n1 git push origin --delete

# 6. flip visibility
gh repo edit dhaupin/railyard --visibility public --accept-visibility-change-consequences
```

Then turn on what a public repo gets for free: secret scanning and push protection, CodeQL default setup, private vulnerability reporting (the channel `SECURITY.md` promises), and branch protection on `main` requiring the `battery` check. `staging-ff-sync` recreates `staging` from `main` on the next merge, so the branch is restored without the old history.

## After the flip

The first battery on the public repo is also the first battery that can run at all: the private repo's minute allotment is what has been eating railyard's CI, and public repos draw on free standard runners. So the open pull request's checks should go green on the first push after the flip, and that is the signal that the flip worked end to end.

Re-point the working clones (`git remote set-url origin https://github.com/dhaupin/railyard.git`) and delete the local `oss-release` branch once `main` is the published history. Keep `railyard-archive` private and read-only; it exists for blame archaeology, not for work.

## If the name must stay private

The alternative is the other order: rename the private repo to `railyard-internal`, create a new public `railyard`, and push `oss-release` to it. It costs an extra repo and a name dance with GitHub's rename redirect, and it buys a private working history under a second name. The fresh-history flip above is preferred because it keeps one repo and one truth.
