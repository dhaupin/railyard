'use strict'

// lib/index.js - the facade. One require for the whole orchestrator, the
// same shape vant exposes through lib/vant.js.
//
//   const railyard = require('./lib');
//   railyard.execute('mount.list');            // the door
//   railyard.registry.list();                  // a truth surface
//   railyard.mounts.stones(root, tier, name);  // mount-brain discovery
//   railyard.connectors.get('cli');            // a transport

const api = require('./api')
const registry = require('./registry')
const mounts = require('./mounts')
const ledger = require('./ledger')
const verbs = require('./verbs')
const gates = require('./gates')
const errors = require('./error')
const connectors = require('./connectors')

module.exports = {
  // the door
  Api: api.Api,
  shared: api.shared,
  execute: api.execute,
  MODES: api.MODES,
  detectMode: api.detectMode,

  // truth surfaces
  registry,
  mounts,
  ledger,
  verbs,
  gates,

  // transports
  connectors,

  // refusals
  errors,
  CODES: errors.CODES,
}
