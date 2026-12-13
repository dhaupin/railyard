# Legal, naming, and disclosures

> **The operative license is the MIT license in [LICENSE](LICENSE).** This document records naming facts and operational disclosures. It does not grant or narrow rights on its own, and it is not legal advice.

## License

**MIT.** You may use, copy, modify, merge, publish, distribute, sublicense, and sell copies of this software under the terms in [LICENSE](LICENSE), including the copyright and permission notice.

- **Commercial use:** allowed under MIT.
- **No supplementary conditions:** nothing in this document adds a restriction to the MIT grant.
- **Contributions:** by opening a pull request you license your contribution under MIT and retain copyright in it. There is no CLA. `git commit -s` for DCO sign-off is welcome, not required.

## Naming and non-affiliation

"railyard" is used here as a descriptive technical name for a dispatch service. No trademark registration is asserted; any rights are common-law use only.

railyard is not affiliated with, endorsed by, or sponsored by GitHub, Cloudflare, npm, or any forge it drives. The family names it composes (coreforge, monoforge, prestruct, freestruct, poststruct, crashtest, eyestruct, packstruct, govstruct, memstruct, tresridge, gamestruct, gistory, stegoframe, vant) are this project's own.

The npm name `railyard` belongs to an unrelated package. railyard publishes nothing to npm today; if that changes, the name is a scoped one (`docs/PUBLISHING.md`), not the bare name.

## The stone

`horcrux/*.svg` ships with its password in the filename, on purpose. It is a public artifact: an encrypted agent brain that anyone can restore into their own vant. Publishing the key is the point, so a stone is not a confidentiality boundary and must never be treated as one. A stone holds a brain - identity, goals, lessons - and no credentials, keys, or personal data; if one ever does, that is a bug in the stone's contents and a reason to rotate it before it ships.

## Data

railyard stores no personal data. The registry names repositories and mount paths; the ledger records grant spends; the brain is agent state. A deployment's `mounts/private/`, `mounts/local/`, `mounts/ledger.json`, and `models/` are per-install and are never committed, because publishing them would be publishing a working state rather than a product.

## Warranty

None. See [LICENSE](LICENSE): the software is provided "as is", without warranty of any kind. A `stamp` or a `create` spends a real grant against a real registry, so try it against a directory you own before you point it at anything you care about.
