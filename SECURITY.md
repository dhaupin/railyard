# Security

railyard is a service, not a package: the attack surface is the door, not a dependency tree. This page says what is in scope, how to report it, and what is deliberately not a vulnerability so nobody spends a weekend on it.

## What is worth reporting

The orchestrator's guarantees are the thing to break. Each of these is a real finding:

- A write verb that executes without `confirm: true`, or a `stamp`/`create` that executes without a scoped grant.
- A grant that can be replayed: spent in one process and accepted by a later one, or spent twice under concurrency. The ledger is supposed to make that impossible.
- A ledger write that can be forged, truncated, or made to skip a link, so the audit chain stops describing what happened.
- A refusal that is not a registered `railyard_*` code, or a gate order that lets a later gate run after an earlier one refused.
- A mounts tier escape: a `private` or `local` mount written into `public/`, or a read verb that answers from anything other than the registry.
- Anything in a published tree that a consumer's build trusts and railyard lets an unauthenticated caller change.

## What is not a vulnerability

- **The stone.** `horcrux/flint-p_sparkstone-2026.svg` ships with its password in the filename, on purpose. It is a billboard: an encrypted brain anyone can restore into their own vant. "I can decrypt the stone" is the feature working.
- **The log.** `labs/TASKS.md` names real work on real sites. That is the point of a work log, and it is published deliberately.
- **A dependency advisory with no reachable path.** railyard carries no runtime dependencies; if you are reporting on a package, say how the door reaches it.

## How to report

Use GitHub's private vulnerability reporting on this repo (**Security -> Report a vulnerability**). It keeps the report and the fix private until there is a fix to publish.

If that form is unavailable to you, open an issue that says only that you have a security report and ask for a channel. Do not put the details in a public issue, and do not test against any live deployment you do not own: a stamp or a create spends a grant against a real registry, and the ledger is durable.

## What to expect

This is a small shop, so there is no SLA and it would be dishonest to print one. What you can expect: an acknowledgement, an honest read on whether the report is in scope, and credit in the changelog entry that fixes it unless you ask otherwise. A report that comes with a failing test is worth ten that come with a paragraph, because the battery is the product here.
