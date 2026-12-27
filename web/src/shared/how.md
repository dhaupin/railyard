---
title: How the yard is driven
description: One command to read the fleet, one grant to change it, and the battery that proves every refusal still refuses.
---

Reading is free and answering is cheap. Changing something costs a confirmation, and the two expensive verbs cost a grant as well.

## Reading the fleet

```bash
node bin/railyard.js mounts
node bin/railyard.js doctor
node bin/railyard.js doctor --family /workspace/family
node bin/railyard.js family
node bin/railyard.js verbs
```

`mounts` prints the registry as rows. `doctor` prints the yard page: the registry, the boot inventory, and the docs-shell census that says which mounted trees still fork the shell's docs layout and at which version. `--family <dir>` names the checkout the census reads. `family` prints the canonical roster, and `verbs` prints the catalog with each verb's class and gate list.

The same answers come back over the other two faces. `node bin/railyard.js mcp` speaks the tool protocol on stdio for an agent host, and `node bin/railyard.js server` serves the headless face on loopback. Neither one holds its own copy of a verb.

## Writing, with a grant

```bash
node bin/railyard.js stamp  --dir <dir> --grant <id> --confirm
node bin/railyard.js create --dir <dir> --name <n> --url <u> --repo <r> --grant <id> --confirm
```

`stamp` drives monoforge over a repo and `create` drives coreforge into a new tree. Both need a grant because both create files somebody has to own. A grant is scoped to one verb and one path, it is single use, and the spend is written to `mounts/ledger.json` before the forge runs. Replaying the same command in a later process refuses, which is the whole point of recording it outside the process.

The refusals arrive as codes, not prose. A missing `confirm` is not a warning to click through, a spent grant is not a retry, and a missing forge is not a reason to install something quietly.

## The battery is the product

```bash
npm test                       # the orchestrator suite and every guard's self-test
node scripts/check-railyard.cjs  # the truth surfaces
npm run doctor                 # the shell's gates over this site
```

`npm test` runs the orchestrator suite and the self-test that ships with every guard, because a validator that never fails proves nothing. `check-railyard.cjs` validates the roster, the registry, the version truth, the tarball allowlist, and the prose; its own self-test drives it against broken fixture trees and asserts each law bites. The pin guard, the ledger guard, the dependabot guard, and the family-links guard each ship the same way.

## Shipping

The ladder is branch, pull request, `main`, tag. The tag drives `.github/workflows/publish.yml`, and that file is rendered from the `release` declaration in `site.config.js` rather than hand-written, so a change to what the tree publishes is a change to one line in the config followed by `coreforge publish declare`. A 0.x tag cuts like any other. The lane refuses a tag that disagrees with the packaged version, publishes with provenance and no stored token, cuts the release object, and then verifies the served tarball rather than trusting the job that produced it.

```bash
npx coreforge publish declare      # re-render the lane from the declaration
npx coreforge verify-release --npm --version <v> --allow auto
```
