#!/usr/bin/env node
'use strict'

// bin/verbs.js - the catalog face. `railyard verbs`.
const { describe } = require('../lib/verbs')
const api = require('../lib/api')

process.stdout.write(JSON.stringify({ mode: api.shared().mode(), verbs: describe() }, null, 2) + '\n')
