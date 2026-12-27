# /lib - the railyard orchestrator

railyard is the parent product over the struct-family forges: it composes coreforge and monoforge into one service. This is the orchestrator layer: the runtime that gives the yard a door.

The model is vant's, deliberately (`/lib` modules, `connectors/`, `adapters/`, one door projected onto CLI / MCP / headless). vant is the Agent OS; railyard is the forge yard. The two are tightly coupled: the same brain-carrying system that stones a vant brain into `horcrux/` carries a contained brain into a mount's `boot/stone/`.

## The one door

One verb table, three faces, no drift:

    lib/verbs.js  ->  lib/api.js execute()  ->  CLI    (bin/railyard.js)
                                            ->  MCP    (bin/mcp.js)
                                            ->  headless (bin/server.js)

`lib/api.js` is the only place a refusal is serialized, so every face reports the same record. See `lib/connectors/CONTRACT.md` for the wire.

## Layout

    lib/
      api.js         the door: execute(verb, input) -> record
      verbs.js       the verb catalog (read + write), the single source
      gates.js       the gate flow: ordered, first-refusal-wins, reusable
      registry.js    mounts/state.json read + write (the truth surface)
      mounts.js      mount filesystem: tiers, boot carry space, stone discovery
      ledger.js      the audit chain + the single-use grant (G5, G14)
      error.js       the railyard_* refusal vocabulary (G10)
      version.js     the version truth reader (factory.json)
      format.js      shared CLI printing for a record
      index.js       the facade
      mcp.js         the MCP face (stdio JSON-RPC)
      server.js      the headless face (HTTP, loopback)
      connectors/    transports (base, cli, github, index, CONTRACT.md)
      adapters/      shape converters (vant)

## The gate flow

A write verb is a pipeline of gates (`lib/gates.js`). Each gate passes or throws a typed `railyard_*` refusal; the flow runs them in order and the first refusal wins, so a write gates, then writes (house rule 9). The order lives with the verb in `lib/verbs.js`; the mechanics live in `gates.js`. `stamp`'s order is the worked example: confirm, dir, grant present, grant in scope, forge reachable, spend. The forge-reachable gate sits before the spend because a grant is single-use - a stamp that never ran must not burn it.

## Commands

    node bin/railyard.js mounts [name]     the roster / one mount
    node bin/railyard.js connectors        transport availability
    node bin/railyard.js ledger [verify]   the audit chain
    node bin/railyard.js doctor            the yard page
    node bin/railyard.js verbs             the catalog
    node bin/railyard.js mount add <name> --tier <tier> --confirm
    node bin/railyard.js stamp --dir <dir> --grant <id> --confirm
    node bin/railyard.js ferry --from <dir> --to <mount> --confirm
    node bin/railyard.js mcp               the MCP face
    node bin/railyard.js server            the headless face
    npm test                                       the battery (orchestrator + guard self-tests)

## Two tiers of brain (where this meets the mounts)

Root `horcrux/` carries the project architects and builders. A mount's `boot/stone/` carries the contained brain for that project. `lib/mounts.js` discovers the mount side (`<agent>-p_<password>.svg`), and the vant adapter (`lib/adapters/vant.js`) is the railyard end of the connector vant uses to call the yard. `mount.add` lands the boot carry space (`tars/`, `handoff/`, `stone/`) so a stone has a home the moment a mount is registered.
