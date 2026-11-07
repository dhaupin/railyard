#!/usr/bin/env node
'use strict'

// bin/ferry.js - the ferry face. `railyard ferry --from <dir> --to <mount> --confirm`
//
// The door refuses typed today: the tar-to-mount leg is monoforge's, and
// that leg is not in monoforge yet. The face exists so the refusal is
// reachable from the CLI, not only from the door.
const api = require('../lib/api')
const { print } = require('../lib/format')

const argv = process.argv.slice(2)

function flag(name) {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null
}

process.exit(print(api.shared().execute('ferry', {
  from: flag('from'),
  to: flag('to'),
  mount: flag('mount'),
  confirm: argv.includes('--confirm'),
})))
