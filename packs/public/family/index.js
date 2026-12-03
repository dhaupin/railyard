'use strict'

// packs/public/family/index.js - the family pack entry.
//
// The pack default export is the family: the identity, the member blocks,
// and the rules. The JSON files sit beside the entry, so the entry is a thin
// loader over the same bytes a consumer can read directly.

const { readFileSync, readdirSync } = require('fs')
const { join } = require('path')

const read = (file) => JSON.parse(readFileSync(join(__dirname, file), 'utf8'))
const blocks = (dir) => readdirSync(join(__dirname, dir)).filter((f) => f.endsWith('.json')).sort().map((f) => read(join(dir, f)))

module.exports = {
  family: read('family.json').family,
  members: blocks('members'),
  compliance: blocks('compliance'),
}
