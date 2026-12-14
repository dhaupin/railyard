#!/usr/bin/env node
'use strict'

// bin/doctor.js - the yard page. `railyard doctor [--repo <dir>]`.
const api = require('../lib/api')
const { print } = require('../lib/format')

const argv = process.argv.slice(2)
const flag = (name) => {
  const i = argv.indexOf(name)
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null
}
const input = {}
for (const [key, name] of [['repo', '--repo'], ['family', '--family'], ['coreforge', '--coreforge']]) {
  const value = flag(name)
  if (value) input[key] = value
}
process.exit(print(api.shared().execute('doctor.fleet', input)))
