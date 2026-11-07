#!/usr/bin/env node
'use strict'

// bin/doctor.js - the yard page. `railyard doctor [--repo <dir>]`.
const api = require('../lib/api')
const { print } = require('../lib/format')

const argv = process.argv.slice(2)
const ri = argv.indexOf('--repo')
const input = ri >= 0 && argv[ri + 1] ? { repo: argv[ri + 1] } : {}
process.exit(print(api.shared().execute('doctor.fleet', input)))
