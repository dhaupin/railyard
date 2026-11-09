# CONTRACT - the railyard door

> Status: **supported interface** (railyard 0.13.0). The door is the one
> entry point every face calls. Shape receipt: vant's `lib/connectors/SRV-CONTRACT.md`
> and vant's `lib/api.js` ("the same interface for CLI, MCP, or headless").

## The law

One verb table (`lib/verbs.js`) is the single source. The CLI, the MCP server, and the headless HTTP server all project THAT table through `lib/api.js`. A verb is never re-implemented per face, so the tool surface can never drift from the door.

    lib/verbs.js  ->  lib/api.js execute()  ->  bin/* (CLI)
                                            ->  lib/mcp.js (MCP)
                                            ->  lib/server.js (headless)

## The record shape

Every call returns the same record, success or refusal:

```json
{ "ok": true,  "verb": "mount.list", "class": "read",  "...": "verb fields" }
{ "ok": false, "verb": "mount.status", "class": "read",
  "error": { "code": "railyard_mount_unknown", "message": "...", "details": { "name": "ghost" } } }
```

`execute()` never throws. A refusal is control flow: `ok:false` with a registered, namespaced `code` (see `lib/error.js`, PRD 8.5 G10). An unexpected error is wrapped so a raw stack never leaks as a code.

## Verbs (v0.13.0)

| verb | class | does |
|------|-------|------|
| `mount.list` | read | the roster a UI or agent renders verbatim |
| `mount.status` | read | one mount: tier, tree, repo, boot contents, landed state, stones |
| `connector.list` | read | every connector and whether its tool is present |
| `ledger.list` | read | the audit chain (entries + head) |
| `ledger.verify` | read | walk the chain and confirm every link |
| `doctor.fleet` | read | the yard page: registry, mounts, boot inventory (G13) |
| `mount.add` | write | register a mount, land its boot carry space (needs `confirm`) |
| `stamp` | write | mint a fleet repo from the factory (monoforge), refused typed at every gate (needs `confirm` + `grant`) |
| `create` | write | stamp the site shell into a repo (coreforge), refused typed at every gate (needs `confirm` + `grant`); the identity rides flags or coreforge's own `site.json` answer file (`answers` object / `site` path) |
| `ferry` | write | move a payload from the old home to the new (declared; lands next) |

## The gate flow

A write verb is an ordered pipeline of gates (`lib/gates.js`). Each gate passes or throws a typed `railyard_*` refusal; the flow runs them in order and the first refusal wins, so nothing after a refusal runs. The order lives with the verb in `lib/verbs.js`. `stamp`'s order is: confirm, dir, grant present, grant in scope, forge reachable, spend. `create`'s order is the same, with the shell's identity between dir and the grant: confirm, dir, identity present, grant present, grant in scope, forge reachable, spend. The identity gate accepts either the three flags (`name`/`url`/`repo`) or the forge's own answer file (`answers` object or a `site` path); it does not re-validate the file's fields, because that contract belongs to coreforge, which refuses a missing answer by name. The forge-reachable gate sits before the spend because a grant is single-use and a write that never ran must not burn it.

A grant is spent once and the spend is durable: it lands in `mounts/ledger.json` at the spend, and the chain is re-read before every spend, so a grant spent in one process is refused in every later one. This is the paid-gate guarantee - a caller cannot replay a grant by re-invoking the CLI.

## Faces

- **CLI**: `node bin/railyard.js <command>` (dispatcher, `bin/vant.js` shape).
- **MCP**: `node bin/mcp.js` - stdio JSON-RPC. Every verb is a tool named `railyard_<verb>` (dots to underscores). `tools/list` is derived from the catalog, so it cannot drift.
- **Headless**: `node bin/server.js [--port N]` - loopback by default. Routes: `GET /health`, `GET /api/health`, `GET /api/verbs`, `GET /api/mounts`, `GET /api/mounts/<name>`, `GET /api/connectors`, `GET /api/ledger`, `GET /api/ledger/verify`, `POST /api/execute {"verb":..., "input":{...}}`.

## Connectors

A connector is a transport to a source of truth, not a reimplementation of one (`lib/connectors/base.js`). Registered: `cli` (monoforge / coreforge / gh) and `github` (over `gh`). The `cli` connector speaks both forge legs: `forge.*` for monoforge (the mint: `new`/`doctor`/`lock`/`cut`/`harness`) and `forge.create` / `forge.siteDoctor` for coreforge (the site shell). A missing tool is a REPORTED state (`railyard_connector_unavailable`), never a crash.

## Threat model

- **Loopback by default.** The headless door binds `127.0.0.1`. An off-loopback bind is an explicit `--host` opt-in; the door has no auth in v0, so moving it onto a network is a deliberate, reviewed act.
- **Write verbs gate.** Every write needs `confirm: true`, and `stamp` / `create` also need a scoped, single-use `grant` (spent once, recorded in the chain).
- **Receipts, not invention.** A read verb answers from the registry or the ledger; it never invents a row.

## Version marker

`contract: 1` - the initial pin (railyard 0.10.0): the record shape, the verb table, the three faces, the connector law. 0.11.0 adds the gate flow (`lib/gates.js`), the durable single-use grant, and the `stamp` / `ferry` CLI faces; 0.12.0 adds the `create` verb (the coreforge site-shell leg) and its CLI face; 0.13.0 widens `create`'s identity to coreforge's own answer file (`answers` object or `site` path, staged as `<dir>/site.json`). The record shape is unchanged and a new verb is additive, so the marker stays `1`. Bump on any wire change (a changed record shape is a bump).
