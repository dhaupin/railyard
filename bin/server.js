#!/usr/bin/env node
'use strict'

// bin/server.js - the headless face. `railyard server [--port N] [--host H]`.
//
// Loopback by default (lib/server.js). An off-loopback bind is an explicit
// opt-in, because the yard's door has no auth in v0.
const api = require('../lib/api')
const server = require('../lib/server')

const argv = process.argv.slice(2)
function flag(name) {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 && argv[i + 1] ? argv[i + 1] : null
}

const options = {
  port: flag('port') || process.env.RAILYARD_PORT || 3477,
  host: flag('host') || '127.0.0.1',
  door: api.shared().setMode('headless'),
}

server.listen(options).then(({ url }) => {
  process.stdout.write(`railyard headless door: ${url}\n`)
  process.stdout.write(`  GET  /health\n  GET  /api/health\n  GET  /api/verbs\n  GET  /api/mounts\n  GET  /api/mounts/<name>\n  GET  /api/connectors\n  GET  /api/ledger\n  POST /api/execute {"verb":"mount.list","input":{}}\n`)
})
