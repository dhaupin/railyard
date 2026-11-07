# AGENTS.md - railyard

## Identity
- **Name:** railyard (the forge yard)
- **Repo:** dhaupin/railyard (private)
- **Core law:** the forges do the work; railyard routes it. railyard holds mounts and dispatches work. It does not reimplement coreforge or monoforge.

## What this is
railyard is the parent product over the struct-family forges. It composes coreforge (the site shell) and monoforge (the fleet factory) into one service: mint, cut, create, update, push, track, download. A web interface comes later.

## Layout
    factory.json        the product identity
    mounts/             the mount registry (public/private/local + state.json)
    scripts/            the battery (check-railyard.cjs + its self-test) + the family tools
      unwrap-prose.cjs         flows hard-wrapped prose in living surfaces
      check-action-pins.cjs    refuses a floating Action ref (pins, never floats)
      check-npm-tracking.cjs   validates mounts/npm.json (the published-version ledger)
    labs/               the rolling work log + the PRD
    horcrux/            the shared engineering brain folder (continuance stones)
      README.md                the convention + how to adopt a brain
      <agent>-p_<password>.svg a whole vant brain, encrypted in an SVG
    .github/workflows/  test.yml (the battery on main + staging)

## House rules
1. **The forges stay the source of truth.** railyard drives them; it does not fork their logic. A fix belongs in coreforge or monoforge.
2. **mounts/ is a proto-spec.** It is being built alongside monoforge and coreforge. dhaupin/gistory (`mounts/`) is testbed one. Change the spec deliberately, and record it in labs/TASKS.md.
3. **Receipts, not invention.** When railyard takes a shape from a sibling repo, cite the file. Do not invent shapes from memory.
4. **The log is the memory.** Every session appends to labs/TASKS.md.
5. **The battery has teeth.** `node scripts/check-railyard.cjs` validates the truth surfaces; `node scripts/check-railyard.test.cjs` proves the validator bites. A check that never fails proves nothing, so a new law ships with a fixture that breaks it.
6. **Prose flow.** Living prose never hard-wraps at commit time: paragraphs flow, and `scripts/unwrap-prose.cjs` joins hard-wrapped prose without touching frontmatter, fences, indented code, tables, headings, thematic breaks, or HTML blocks. Dated history keeps its era wording.
7. **horcrux/ is out of scope.** It is the shared engineering brain folder: a root-level drop zone for continuance stones (vant `horcrux create` output; monoforge's tar-to-mount payloads). Stones are vant's output, not railyard prose, so the battery skips `horcrux/` (same as monoforge keeps its own). Two tiers: root `horcrux/` stones are the project architects and builders; a project's own mount carries its contained brain. The same mechanism carries brains into repos and projects as monoforge grows; vant and railyard stay tightly coupled here.

## Release
0.9.0, the family manual lane. railyard is a service, not an npm package: the components (coreforge, monoforge, the engines) are the packages. It carries no `package.json` and no npm toolchain, so the family OIDC publish / release / phone-ship lane (which mints an npm tarball) does not apply here - railyard's release surface is `factory.json` + `CHANGELOG.md`, and what it DOES adopt from the family canon is the prose convention and the pins-never-float guard.

## Commands
    node scripts/check-railyard.cjs         # validate identity + registry + prose
    node scripts/check-railyard.test.cjs    # prove the validator bites
    node scripts/check-action-pins.cjs      # pins, never floats (workflow Action refs)
    node scripts/check-action-pins.test.cjs # prove the pin guard bites
    node scripts/check-npm-tracking.cjs     # the published-version ledger (offline)
    node scripts/check-npm-tracking.cjs --live  # ...and check it against the registry
    node scripts/check-npm-tracking.test.cjs    # prove the ledger guard bites
    node scripts/unwrap-prose.cjs <file.md> # flow living prose
