# Governance

railyard is a small project with a narrow compatibility surface: the verb catalog, the refusal codes, and the mount registry. The goal is to keep the door, the three faces, and the family roster in agreement.

## Maintainers

Maintainers merge changes, cut releases, and own the domains and the registry. The current maintainer is the repository owner. Add a maintainer by lazy consensus in an issue, and do not grant registry or deployment access in the same change that grants commit access.

## Decisions

- A change to a verb, a refusal code, or the mount spec is a decision, not a patch: describe it in `labs/TASKS.md` with the reasoning and the receipts, and let the change land on `staging` first.
- Product direction lives in the PRD under `labs/`. A direction change updates the PRD in the same pull request that acts on it.
- Lazy consensus applies to ordinary code, prose, and dependency-free tooling. Silence is agreement after a reasonable window; a reasoned objection is not.

## Releases

`main` is the release surface and `staging` is integration. A release is `factory.json` plus a dated `CHANGELOG.md` heading, and the battery refuses when the two disagree. There is no npm tarball and no tag ladder today; `docs/PUBLISHING.md` is the plan of record for the day railyard ships as a package.

A release needs a green battery, a `check-npm-tracking.cjs --live` pass over the family ledger, a changelog entry that says what a consumer's build will do differently, and the log entry that explains why the cut was worth making.

## Names and registries

railyard owns no npm package name and no npm scope. If that changes, the name is decided here in an issue before it is decided in a `package.json`, and it is published with provenance rather than a long-lived token.
