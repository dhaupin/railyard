#!/usr/bin/env node
'use strict'

// bin/ledger.js - the audit chain face. `railyard ledger [verify]`.
const api = require('../lib/api')
const { print } = require('../lib/format')

const sub = process.argv[2]
const door = api.shared()
process.exit(print(door.execute(sub === 'verify' ? 'ledger.verify' : 'ledger.list')))
