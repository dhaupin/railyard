#!/usr/bin/env node
'use strict'

// bin/family.js - the family face. `railyard family <verb>`.
//
// The CLI reaches the same door as every other face. `doctor` and `render`
// delegate to the govstruct frame over a materialized workspace; `add`,
// `update`, and `sync` are confirm-gated writes.

const fs = require('fs')
const api = require('../lib/api')
const { print } = require('../lib/format')

const argv = process.argv.slice(2)
const sub = argv[0] || 'list'

function flag(name) {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null
}

function record(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (err) {
    process.stderr.write(`railyard family: cannot read ${file}: ${err.message}\n`)
    process.exit(2)
  }
}

function usage() {
  process.stderr.write(`railyard family: ${sub} is not a family verb
  usage:
    railyard family [list]
    railyard family status <id>
    railyard family doctor [--network]
    railyard family render [surface]
    railyard family add <record.json> --confirm
    railyard family update <id> --file <record.json> --confirm
    railyard family sync --dir <frame-checkout> --confirm
`)
  process.exit(2)
}

let verb
let input
switch (sub) {
  case 'list':
    verb = 'family.list'
    input = {}
    break
  case 'status':
    if (!argv[1]) usage()
    verb = 'family.status'
    input = { id: argv[1] }
    break
  case 'doctor':
    verb = 'family.doctor'
    input = { network: argv.includes('--network') }
    break
  case 'render':
    verb = 'family.render'
    input = { surface: argv[1] && !argv[1].startsWith('--') ? argv[1] : 'apps' }
    break
  case 'add': {
    if (!argv[1]) usage()
    const rec = record(argv[1])
    verb = 'family.add'
    input = { member: rec.member || rec, confirm: argv.includes('--confirm') }
    break
  }
  case 'update': {
    if (!argv[1]) usage()
    const file = flag('file')
    if (!file) usage()
    const rec = record(file)
    verb = 'family.update'
    input = { id: argv[1], member: rec.member || rec, confirm: argv.includes('--confirm') }
    break
  }
  case 'sync':
    verb = 'family.sync'
    input = { dir: flag('dir'), confirm: argv.includes('--confirm') }
    break
  default:
    usage()
}

process.exit(print(api.shared().execute(verb, input)))
