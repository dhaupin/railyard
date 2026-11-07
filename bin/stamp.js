#!/usr/bin/env node
'use strict'

// bin/stamp.js - the mint face. `railyard stamp --dir <dir> --grant <id> --confirm`
//
// The CLI reaches the same door as every other face; the door runs the
// gates (confirm, dir, grant present + in scope, forge reachable, grant
// unspent) and delegates the mint to the forge. This face only parses
// flags and hands over the grant row.
const api = require('../lib/api')
const { print } = require('../lib/format')

const argv = process.argv.slice(2)

function flag(name) {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null
}

const grantId = flag('grant')
const input = {
  dir: flag('dir'),
  confirm: argv.includes('--confirm'),
  grant: grantId ? { id: grantId, kind: flag('grant-kind') || 'scoped', scope: flag('grant-scope') || 'stamp' } : null,
}
process.exit(print(api.shared().execute('stamp', input)))
