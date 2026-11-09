#!/usr/bin/env node
'use strict'

// bin/create.js - the site-shell face.
// `railyard create --dir <dir> --name <name> --url <url> --repo <repo> --grant <id> --confirm`
//
// The CLI reaches the same door as every other face; the door runs the
// gates (confirm, dir, name/url/repo, grant present + in scope, forge
// reachable, grant unspent) and delegates the shell stamp to coreforge.
// This face only parses flags and hands over the grant row.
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
  name: flag('name'),
  url: flag('url'),
  repo: flag('repo'),
  org: flag('org'),
  author: flag('author'),
  confirm: argv.includes('--confirm'),
  grant: grantId ? { id: grantId, kind: flag('grant-kind') || 'scoped', scope: flag('grant-scope') || 'create' } : null,
}
process.exit(print(api.shared().execute('create', input)))
