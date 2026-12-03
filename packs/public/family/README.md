# packs/public/family - the canonical family pack

This pack is railyard's roster: who the family is, what each member's role and URL are, and the rules (compliance floors) each member must hold. Railyard governs this data. govstruct is the whitebox frame that doctors, checks, and renders it, and the frame ships no family facts of its own.

The pack follows the shared `/packs` spec ([packstruct](https://github.com/dhaupin/packstruct)):

    pack.json              the manifest: schemaVersion 1, name family, version, entry index.js
    index.js               the entry: module.exports = { family, members, compliance }
    family.json            the frame config govstruct reads (identity, dirs, surface paths)
    members/*.json         one block per member, the roster
    compliance/*.json      one block per member, the rules

Each member carries a display `order`. The launcher, the registry, and the README table sort by it, so one sequence drives every surface. The sequence mirrors [creadev.org/projects](https://creadev.org/projects) (Vant, Coreforge, Monoforge, Crashtest, ...), with the roster-only members (creadev, tresridge, railyard) after the page's entries.

## The door

    railyard family                    the roster (family.list)
    railyard family status <id>        one member and its compliance block
    railyard family doctor             materialize a workspace and run govstruct's doctor
    railyard family render [surface]   render a frame surface (apps, react, partial, docs, readme, registry)
    railyard family add <record.json> --confirm
    railyard family update <id> --file <record.json> --confirm
    railyard family sync --dir <checkout> --confirm

`doctor` and `render` write the family into a temp workspace, hand it to the installed `govstruct` binary, and clean up. `sync` writes the same workspace into a frame checkout, removes blocks that are no longer in the family so a retired member does not linger, and writes a `family.generated.json` sidecar (checksum plus counts) so the frame can refuse a hand edit.

## The law

The frame's grammar stays the frame's. Railyard validates the shape it promises (the pack manifest, kebab id, filename match, https url, order, aliases, a compliance block per member) and delegates the deeper grammar (roles, statuses, sections, needs/grants) to govstruct. A fix to that grammar belongs in govstruct; a change to the roster belongs here. `packstruct lint packs --deep` proves the pack's manifest, entry, and default export, and CI runs it at an exact version.
