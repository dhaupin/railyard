#!/usr/bin/env node
'use strict'

// bin/mounts.js - the roster face. `railyard mounts [name]`.
const api = require('../lib/api')
const { print } = require('../lib/format')

const argv = process.argv.slice(2)
const name = argv[0]
const door = api.shared()
process.exit(print(name ? door.execute('mount.status', { name }) : door.execute('mount.list')))
