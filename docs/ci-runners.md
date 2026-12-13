---
title: CI runners
description: Why the family CI runs on real runners, and how to keep private repos off the paid meter.
layout: default
permalink: ci-runners/
---

# CI runners: keeping private repos off the paid meter

> Status, 2026-12-13: railyard is public now, so its own runners are free and this note no longer describes this repo. It stays as the case for the trees that are still private - the same minutes, the same math.

GitHub Actions is free on public repos and metered on private ones: standard GitHub-hosted runners draw from a monthly minute allotment (2,000 on Free, 3,000 on Pro/Team) once the repo is private, and a private repo's bill is what a fleet of small projects quietly spends. The struct family is mostly public, so its batteries have never cost anything; the private work (weisync, khf, the cs-cart addons, the creadev projects) is where the minutes went. This page is the fix, in the order that saves the most for the least work.

## First: stop paying for duplicate work

Two changes cut a battery's cost without touching what it proves.

One run per ref, cancelling the superseded one:

```yaml
concurrency:
  group: battery-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

That alone stops a burst of pushes from queueing a run each, and it stops an updated PR from running twice. The second change is the trigger surface. A repo that runs on push to `main` and `staging` plus PRs to both pays four times for one change, and if `staging` is a fast-forward mirror of `main` (the family pattern, `staging-ff-sync.yml`), one of those four runs is a byte-identical tree. Drop the mirror's push trigger, keep the PR triggers, add `workflow_dispatch` so a direct commit can still be checked on demand:

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main, staging]
  workflow_dispatch:
```

Coverage does not vanish: `main` runs on every merge, a PR runs, and a direct commit to the integration branch is covered by its PR to `main`. What disappears is the second run of the same content.

Two more per-repo habits worth the five minutes each: a job that only needs to read gets `permissions: contents: read` (default tokens are wider than a validator needs), and a matrix is a multiplier - a lint that runs once should not run nine times for nine Node versions. The family's own doctrine is the budget policy: browserless, zero-dependency batteries finish in seconds; a suite that needs a browser or a database is the thing that eats an allotment.

## Then: own the runner

A self-hosted runner has no per-minute GitHub charge, and one box can serve every private repo in the org. What it needs: 2 vCPU, 4 GB RAM, 40 GB disk, Ubuntu, a dedicated unprivileged user, and outbound HTTPS. That is a $6-12/month instance, and the family's batteries fit in it many times over.

Register it at the **org** level, not per repo, so one registration serves the whole private set. Get a registration token (it expires in an hour) and configure the runner as ephemeral:

```bash
TOKEN=$(gh api -X POST /orgs/dhaupin/actions/runners/registration-token --jq .token)
mkdir -p ~/actions-runner && cd ~/actions-runner
curl -fsSL -o runner.tar.gz https://github.com/actions/runner/releases/latest/download/actions-runner-linux-x64.tar.gz
tar xzf runner.tar.gz
./config.sh --unattended \
  --url https://github.com/dhaupin \
  --token "$TOKEN" \
  --name "ci-$(hostname)-1" \
  --labels self-hosted,linux,x64 \
  --work _work \
  --ephemeral
```

`--ephemeral` is the important flag: the runner accepts exactly one job, then deregisters, so a job cannot inherit the previous job's workspace, credentials, or processes. The price is that `run.sh` exits after that job, so something has to restart it. A systemd unit with `Restart=always` does the job without a container stack:

```ini
# /etc/systemd/system/actions-runner.service
[Unit]
Description=GitHub Actions runner (ephemeral)
After=network-online.target

[Service]
User=runner
WorkingDirectory=/home/runner/actions-runner
ExecStart=/home/runner/actions-runner/run.sh
Restart=always
RestartSec=5
KillMode=process

[Install]
WantedBy=multi-user.target
```

An ephemeral runner that restarts needs a fresh registration token each time, so the unit also needs an `ExecStartPre` that fetches one (`gh api -X POST /orgs/dhaupin/actions/runners/registration-token --jq .token` with an admin token, then `./config.sh --unattended ... --ephemeral`). The alternative is a persistent runner that wipes `_work` before each job, which is what people do when they get tired of token plumbing and is weaker: the job still starts in the same environment the last one left. Say which one you chose in the repo, because the difference is invisible from a green check.

Then restrict who may use it. In the org's **Settings -> Actions -> Runner groups**, create a group for the private repos and set repository access to those repos only. Point a repo at it with the labels:

```yaml
jobs:
  battery:
    runs-on: [self-hosted, linux, x64]
```

Verify it actually landed on the box rather than a GitHub runner: `gh api repos/ORG/REPO/actions/runs/RUN_ID/jobs --jq '.jobs[].runner_name'` prints the runner's name, and an empty value is the failure that looks like a red check with no steps - it is also what a private repo looks like when the minute allotment is gone.

## What not to do

Do not point a public repo at a self-hosted runner. A fork's pull request executes the fork's code, and a self-hosted runner has none of the GitHub-hosted sandbox: the job runs as your user, on your disk, on your network. Public repos already get free standard runners, so there is nothing to save and everything to lose. The same rule covers a private repo that accepts fork PRs from outside collaborators.

Do not hand the runner the Docker socket unless a job genuinely needs it, do not run it as root, and do not let it keep a workspace between jobs. A job that can reach a credential can exfiltrate it; the ephemeral model is what makes that hard rather than merely discouraged.

## The budget guard

Set a spending limit in **Settings -> Billing** and turn on the notification at 50%, so an overage is a message rather than a surprise. The limit is a backstop, not a policy: the policy is the trigger surface above plus the runner group, and the guard is what catches the next project that arrives with a nine-way matrix.

## If you would rather not run a box

GitHub's larger runners are billed per minute and solve the capacity question without owning a machine; they do not solve the cost question. `actions-runner-controller` on an existing Kubernetes cluster is the right answer if the cluster already exists, and a lot of machinery if it does not. The cheapest option of all, for a repo shaped like this one, is that railyard's battery is zero-dependency Node and runs in seconds locally: the teeth are in `scripts/`, not in the runner, so a pre-push hook plus `workflow_dispatch` is a legitimate posture for a service repo whose only CI reads committed text files. It is a weaker posture for a tree that publishes a package, because the publish lane is where a green check has to be independent of the machine that cut the tag.
