#!/usr/bin/env node
'use strict'

// bin/create.js - the site-shell face.
// `railyard create --dir <dir> (--name <n> --url <u> --repo <r> | --site <file.json> | --answers <file.json>) --grant <id> --confirm`
//
// The CLI reaches the same door as every other face; the door runs the
// gates (confirm, dir, identity present, grant present + in scope, forge
// reachable, grant unspent) and delegates the shell stamp to coreforge.
//
// The FULL identity surface travels as coreforge's own answer file, not a
// widened flag set: --site passes a site.json path through, --answers reads
// one. The three flags stay for a quick stamp. This face only parses; the
// connector stages the answers and coreforge reads them.
const fs = require('fs')
const api = require('../lib/api')
const { print } = require('../lib/format')

const argv = process.argv.slice(2)

function flag(name) {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null
}

const grantId = flag('grant')
const answersPath = flag('answers')
const input = {
  dir: flag('dir'),
  name: flag('name'),
  url: flag('url'),
  repo: flag('repo'),
  org: flag('org'),
  author: flag('author'),
  // --site is the target's own answer file (passed through as a path); --answers
  // is a local file this face reads and hands the door as an object.
  site: flag('site') || undefined,
  answers: answersPath ? JSON.parse(fs.readFileSync(answersPath, 'utf8')) : undefined,
  force: argv.includes('--force'),
  confirm: argv.includes('--confirm'),
  grant: grantId ? { id: grantId, kind: flag('grant-kind') || 'scoped', scope: flag('grant-scope') || 'create' } : null,
}
process.exit(print(api.shared().execute('create', input)))
