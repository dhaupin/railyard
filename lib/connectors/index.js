'use strict'

// lib/connectors/index.js - the connector registry.
//
// Lazy factories, one per connector (shape receipt: vant's
// lib/connectors/index.js). A door asks for a connector by name and gets
// either an instance or a typed refusal; a missing tool is reported, never
// a crash.

const { CODES, refuse } = require('../error')

const FACTORIES = {
  cli: (opts) => new (require('./cli').CliConnector)(opts),
  github: (opts) => new (require('./github').GithubConnector)(opts),
}

function get(name, options = {}) {
  const factory = FACTORIES[name]
  if (!factory) throw refuse(CODES.CONNECTOR_UNKNOWN, { connector: name, known: Object.keys(FACTORIES) })
  return factory(options)
}

function list() {
  return Object.keys(FACTORIES).sort()
}

// Status of every connector: registered + whether its backing tool is here.
function status() {
  return list().map((name) => {
    try {
      return get(name).status()
    } catch (err) {
      return { name, available: false, error: err.code || 'error' }
    }
  })
}

module.exports = { FACTORIES, get, list, status }
