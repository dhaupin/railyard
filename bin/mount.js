#!/usr/bin/env node
'use strict'

// bin/mount.js - the write face. `railyard mount add <name> --tier <tier> ...`
//
// The CLI reaches the same door as every other face; the door runs the
// gates (confirm, name/tier shape, no duplicate, no rename split) and
// refuses typed. This face only parses flags.
const api = require('../lib/api')
const { print } = require('../lib/format')

const argv = process.argv.slice(2)
const sub = argv[0]

function flag(name) {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null
}

if (sub !== 'add') {
  process.stderr.write('railyard mount: only `add` is supported\n  usage: railyard mount add <name> --tier <tier> [--repo <repo>] [--tree <tree>] --confirm\n')
  process.exit(2)
}

const name = argv[1]
const input = {
  name,
  tier: flag('tier'),
  repo: flag('repo') || undefined,
  tree: flag('tree') || undefined,
  confirm: argv.includes('--confirm'),
}
process.exit(print(api.shared().execute('mount.add', input)))
