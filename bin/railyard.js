#!/usr/bin/env node
'use strict'

// bin/railyard.js - the CLI dispatcher.
//
// Shape receipt: vant's bin/vant.js (a COMMANDS map, each entry a sibling
// bin script spawned with process.argv.slice(2)). The dispatcher never
// carries verb logic; it routes to a face, and each face reaches the door
// (lib/api.js). This keeps the CLI honest: it can only do what the door
// can do.

const { spawnSync } = require('child_process')
const path = require('path')

const BIN = __dirname

const COMMANDS = {
  // read faces
  mounts: 'mounts.js',
  connectors: 'connectors.js',
  ledger: 'ledger.js',
  doctor: 'doctor.js',
  family: 'family.js',
  verbs: 'verbs.js',
  // write faces
  mount: 'mount.js',
  stamp: 'stamp.js',
  create: 'create.js',
  ferry: 'ferry.js',
  // serving faces
  mcp: 'mcp.js',
  server: 'server.js',
  // meta
  version: null,
  help: null,
}

function showHelp() {
  const version = require('../lib/version').read()
  const { describe } = require('../lib/verbs')
  console.log(`railyard ${version} - the forge yard

Usage:
  railyard <command> [args]

Read:
  railyard mounts                 the roster (mount.list)
  railyard mounts <name>          one mount's record (mount.status)
  railyard connectors             every connector and its availability
  railyard ledger [verify]        the audit chain (and its verification)
  railyard doctor [--repo <dir>]  the yard page (registry + mounts)
  railyard family [list]          the canonical family roster (family.list)
  railyard family status <id>     one member block and its compliance record
  railyard family doctor          run the govstruct frame over the family
  railyard family render [surface]  render a frame surface from the family
  railyard verbs                  the verb catalog

Write:
  railyard mount add <name> --tier <tier> [--repo <repo>] [--tree <tree>] --confirm
  railyard stamp --dir <dir> --grant <id> [--grant-scope stamp] --confirm
  railyard create --dir <dir> (--name <n> --url <u> --repo <r> | --site <site.json> | --answers <file.json>) --grant <id> --confirm
                     (the full identity surface rides coreforge's own site.json answer file)
  railyard ferry --from <dir> --to <mount> --confirm
  railyard family add <record.json> --confirm
  railyard family update <id> --file <record.json> --confirm
  railyard family sync --dir <frame-checkout> --confirm

Serve:
  railyard mcp                    the MCP face over stdio
  railyard server [--port N]      the headless HTTP face (loopback)

Meta:
  railyard version
  railyard help

Verbs (one door, three faces):
${describe().map((v) => `  ${v.name.padEnd(18)} [${v.class}] ${v.summary}`).join('\n')}`)
}

const argv = process.argv.slice(2)
const cmd = argv[0]

if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') {
  showHelp()
  process.exit(0)
}
if (cmd === 'version' || cmd === '--version' || cmd === '-v') {
  console.log(require('../lib/version').read())
  process.exit(0)
}

const target = COMMANDS[cmd]
if (!target) {
  console.error(`railyard: unknown command "${cmd}"\n`)
  showHelp()
  process.exit(2)
}

const r = spawnSync(process.execPath, [path.join(BIN, target), ...argv.slice(1)], { stdio: 'inherit' })
process.exit(r.status === null ? 1 : r.status)
