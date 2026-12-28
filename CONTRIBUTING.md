# Contributing

railyard drives the struct-family forges; it does not reimplement them. Before you write code here, read `AGENTS.md` - it is the operating manual, and the house rules in it are the review standard.

## The shape you are joining

There is no `package.json` and there is no npm toolchain. That is deliberate: railyard is a service, and its whole battery is zero-dependency Node so that a fresh clone runs it without an install step. A pull request that adds a dependency has to say why the standard library cannot do the job, and "it is only one small package" is not an answer.

The orchestrator declares every verb once in `lib/verbs.js` and projects it onto the CLI, the MCP face, and the headless HTTP face through `lib/api.js`. A verb is never re-implemented per face, and a refusal is always a registered `railyard_*` code in `lib/error.js`. If your change needs a new refusal, it gets a code, a gate that throws it, and a test that proves the gate runs before the write.

## Run the battery

```bash
node scripts/check-railyard.cjs          # identity + registry + prose
node scripts/check-railyard.test.cjs     # proves the validator bites
node scripts/check-action-pins.cjs       # workflow refs are pinned, never floating
node scripts/check-npm-tracking.cjs      # the publish ledger
node scripts/check-dependabot.cjs        # the dependabot config shape
npm test                                 # the battery (orchestrator + guard self-tests)
```

The negative tests are the product. A validator that never fails proves nothing, so a new law ships with a fixture that breaks it, and a fix ships with the test that fails without it.

## Where a fix belongs

If the bug is in a forge, the fix is in the forge. A site-shell defect is coreforge's; a fleet-stamping defect is monoforge's; an engine defect is prestruct's or poststruct's. railyard takes the shape from the sibling repo and cites the file it came from (`AGENTS.md` house rule 3: receipts, not invention). A pull request that forks forge logic into the yard will be sent back with a pointer, not a merge.

## The flow

Work lands on `staging`, then a pull request to `main`. The session log entry in `labs/TASKS.md` is part of the pull request, not a follow-up: it is how the next person learns what the diff cost. Prose flows - no hard wrapping at commit time; `node scripts/unwrap-prose.cjs <file.md>` joins it if your editor wrapped it. Pins never float: a workflow `uses:` gets a commit SHA with the version in a comment.

## Scope

Small, explained diffs. If you found something worth fixing that is outside the change you came to make, open an issue describing it rather than folding it in; the log is full of entries that started that way.
