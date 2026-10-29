# AGENTS.md - railyard

## Identity
- **Name:** railyard (the forge yard)
- **Repo:** dhaupin/railyard (private)
- **Core law:** the forges do the work; railyard routes it. railyard holds
  mounts and dispatches work. It does not reimplement flowforge or monoforge.

## What this is
railyard is the parent product over the struct-family forges. It composes
flowforge (the site shell) and monoforge (the fleet factory) into one service:
mint, cut, create, update, push, track, download. A web interface comes later.

## Layout
    factory.json        the product identity
    mounts/             the mount registry (public/private/local + state.json)
    scripts/            the battery (check-railyard.cjs + its self-test)
    labs/               the rolling work log + the PRD
    .github/workflows/  test.yml (the battery on main + staging)

## House rules
1. **The forges stay the source of truth.** railyard drives them; it does not
   fork their logic. A fix belongs in flowforge or monoforge.
2. **mounts/ is a proto-spec.** It is being built alongside monoforge and
   flowforge. dhaupin/gistory (`mounts/`) is testbed one. Change the spec
   deliberately, and record it in labs/TASKS.md.
3. **Receipts, not invention.** When railyard takes a shape from a sibling
   repo, cite the file. Do not invent shapes from memory.
4. **The log is the memory.** Every session appends to labs/TASKS.md.
5. **The battery has teeth.** `node scripts/check-railyard.cjs` validates the
   truth surfaces; `node scripts/check-railyard.test.cjs` proves the validator
   bites. A check that never fails proves nothing, so a new law ships with a
   fixture that breaks it.

## Release
0.9.0, the family manual lane. railyard is a service, not an npm package: the
components (flowforge, monoforge, the engines) are the packages.

## Commands
    node scripts/check-railyard.cjs         # validate identity + registry + prose
    node scripts/check-railyard.test.cjs    # prove the validator bites
