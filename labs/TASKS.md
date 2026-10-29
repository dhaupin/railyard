# TASKS - the rolling work log

## 2026-10-29 - session: the railyard skeleton

Owner created dhaupin/railyard (private) and asked for the skeleton: the
`mounts/{public,private,local}` registry, a commented gitignore, `factory.json`,
and a PRD stub.

- **Receipts read** (dhaupin/gistory@main): `mounts/README.md` (the three tiers,
  the `boot/` carry folders, the "mounts/ holds PAYLOADS only" contract),
  `mounts/state.json` (`"tiers": ["public","private","local"]`; monoforge +
  poststruct registered public), and `mounts/public/monoforge/boot/README.md`.
- **Scaffolded** the skeleton: `factory.json` (0.9.0), `mounts/README.md`,
  `mounts/state.json` (flowforge + monoforge as the first two public mounts),
  `mounts/public/<mount>/boot/README.md`, `mounts/{private,local}/.gitkeep`, and
  `.gitignore` with the `private/` + `local/` lines written but COMMENTED (all
  three tiers visible while the spec is young - owner call). Plus README, AGENTS,
  CHANGELOG, LICENSE, and the PRD stub.
- **No payloads yet.** The mounts are registered, not landed. The flowforge and
  monoforge trees arrive by ferry; monoforge's move out of gistory is the owner's
  next step (an agent cuts the tar, railyard receives it).
- **Next:** land the monoforge payload (owner-driven tar), then start flowforge
  Phase 1 (split tool from site).

---

### 2026-10-29 - session: the battery lands (validator + self-test + CI)

railyard was a skeleton with no way to prove itself. This session gives it a battery with teeth, matching the family shape (receipts `dhaupin/eyestruct@4e2b552` for the test lane, `dhaupin/poststruct#32` for the staging rule, `dhaupin/flowforge` issue #28 + `dhaupin/eyestruct@3d8a822` for the version-truth rule).

- **`scripts/check-railyard.cjs`** - the zero-dependency validator. railyard is a service, not an npm package (AGENTS.md "Release"), so there is no `npm test` to wire; the battery validates what the repo actually carries: `factory.json` (required keys, kebab name, https siteDomain, semver), `mounts/state.json` (schemaVersion, a non-empty `tiers` array, every mount naming a declared tier + a tree + an `owner/name` repo + a `boot` object), the three tier directories, every registered public mount's `boot/README.md`, the dash law over every committed `.md`, and version truth (`factory.json` version == the newest `## [x.y.z]` CHANGELOG heading). A `--root <dir>` override lets the self-test point it at fixtures.
- **`scripts/check-railyard.test.cjs`** - the self-test (family law: the negative test is the product). It builds throwaway fixture trees and asserts each law BITES: whole tree PASS, then missing key, non-kebab name, a mount naming an undeclared tier, a public mount with no boot README, an em dash, and a changelog/factory version drift each refused.
- **`.github/workflows/test.yml`** - runs both on `main` and `staging` (the permanent integration branch), SHA-pinned actions, `contents: read` only.
- **`staging` branch created** and the work lands there (the family flow: work branches off staging, promotion to main is the only way out; after a promotion, fast-forward staging: `git push origin origin/main:staging`).
- **Docs** - README (layout + battery), AGENTS (layout, a "the battery has teeth" house rule, commands), CHANGELOG (0.9.0 Added).
- **No version bump** (0.9.0 = 0.9.0); the battery is the first code in the repo, but the product version still tracks the skeleton release.
- **Still open** (unchanged): land the monoforge payload (owner-driven tar), then flowforge Phase 1 follow-through. railyard's own site + deploy target remain open PRD questions.

---

### 2026-10-29 - promotion: staging -> main

Promoted `staging` to `main` (fast-forward - `main` held only the skeleton and the owner's logo drop, no conflicting work). Brings the validator (`scripts/check-railyard.cjs` with its `--root` override), the negative test (`scripts/check-railyard.test.cjs` - the family law), the CI battery (`.github/workflows/test.yml` on `main` + `staging`), and the receipts. Per DEPLOY.md section 3, `staging` stays even with `main` after a fast-forward promotion.
