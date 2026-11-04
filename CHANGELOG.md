# Changelog

All notable changes to railyard. Keep a Changelog format; the version lives in `factory.json`.

## [Unreleased]

### Added
- The family canon railyard can carry, now in parity with the nine struct-family repos: `scripts/check-action-pins.cjs` (the pins-never-float guard, packstruct#69 - every workflow `uses:` must name a 40-hex commit SHA) with its self-test, wired into `.github/workflows/test.yml`; and `scripts/unwrap-prose.cjs` (the flowing-prose tool) with the prose-flow house rule in `AGENTS.md`. Living prose across README/AGENTS/CHANGELOG/labs/mounts is flowed.
- railyard is a service, not an npm package, so it carries no `package.json`: the family OIDC publish / release / phone-ship lane (which mints an npm tarball) does not apply. railyard's release surface stays `factory.json` + `CHANGELOG.md`; what it adopts from the canon is the prose convention and the pin guard.

### Changed
- `labs/prd-railyard.md` section 2.1 records the **two forges**: dhaupin/creadev is the pub marketing forge and stays where it is; the retired gistory factory (dhaupin/gistory#37) is the one that moves here. The PRD already marked gistory's factory row superseded; this names the distinction so the two are never conflated.

## [0.9.0] - 2026-10-29

### Added
- The skeleton: `factory.json`, the `mounts/{public,private,local}` registry with `state.json`, and the PRD stub. flowforge and monoforge register as the first two public mounts.
- `scripts/check-railyard.cjs` - the zero-dependency battery: it validates the two machine-readable truth surfaces (`factory.json`, `mounts/state.json`) plus the prose tree, and enforces the family's version-truth rule (`factory.json` version == the newest CHANGELOG heading) and the dash law. railyard is a service, not an npm package, so the battery needs no install step.
- `scripts/check-railyard.test.cjs` - the validator's self-test (the family law: the negative test is the product). It drives the validator against broken fixture trees and asserts every law bites.
- `.github/workflows/test.yml` - the battery on `main` and `staging` (the permanent integration branch), receipt `dhaupin/eyestruct@4e2b552`.
