#!/usr/bin/env node
'use strict'

// bin/connectors.js - the transport face. `railyard connectors`.
const api = require('../lib/api')
const { print } = require('../lib/format')

process.exit(print(api.shared().execute('connector.list')))
