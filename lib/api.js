'use strict'

// lib/api.js - the one door.
//
// Every face (CLI, MCP, headless HTTP) calls api.execute(verb, input) and
// gets the same record shape back. The verb catalog (lib/verbs.js) is the
// single source; this module is the only place that catches a refusal and
// serializes it, so every face reports the same way.
//
// Shape receipt: vant's lib/api.js ("Unified interface for CLI/MCP",
// execute + hooks + mode detection).

const verbs = require('./verbs')
const errors = require('./error')
const ledger = require('./ledger')
const registry = require('./registry')

const MODES = ['cli', 'mcp', 'headless']

// Mode is declared, never guessed from import order (vant #187: an
// imported module claims no serving origin). RAILLARD_MODE wins; else cli.
function detectMode() {
  const m = (process.env.RAILYARD_MODE || '').toLowerCase()
  return MODES.includes(m) ? m : 'cli'
}

class Api {
  constructor(options = {}) {
    this.options = options
    this.root = options.root || registry.ROOT
    this.ledger = options.ledger || ledger.shared()
    this._mode = options.mode || detectMode()
    this._before = []
    this._after = []
  }

  mode() {
    return this._mode
  }

  setMode(mode) {
    if (!MODES.includes(mode)) throw errors.refuse(errors.CODES.INPUT_INVALID, { field: 'mode', mode, known: MODES })
    this._mode = mode
    return this
  }

  onBefore(fn) { this._before.push(fn); return this }
  onAfter(fn) { this._after.push(fn); return this }

  // The catalog, for a face that renders it (help, MCP tools/list).
  catalog() {
    return verbs.describe()
  }

  // Execute one verb. Always returns a record; never throws. A refusal is
  // { ok:false, error:{ code, message, details } } - the same shape every
  // face prints.
  execute(verb, input = {}, overrides = {}) {
    const ctx = { root: this.root, ledger: this.ledger, mode: this._mode, ...overrides }
    const entry = { verb, input, mode: ctx.mode, ts: Date.now() }
    const started = Date.now()
    for (const fn of this._before) { try { fn(entry) } catch (e) { /* a hook never breaks the door */ } }
    const spec = verbs.get(verb)
    if (!spec) {
      return { ok: false, verb, error: { code: errors.CODES.INPUT_INVALID, message: `unknown verb "${verb}"`, details: { known: verbs.names() } } }
    }
    let result
    try {
      result = spec.handler(input, ctx)
      result = result && typeof result === 'object' ? result : { value: result }
      result = { ok: true, verb, class: spec.class, ...result }
    } catch (err) {
      const refusal = errors.asRefusal(err)
      result = { ok: false, verb, class: spec.class, error: { code: refusal.code, message: refusal.message, details: refusal.details } }
    }
    const elapsed = Date.now() - started
    for (const fn of this._after) { try { fn({ ...entry, result, elapsed }) } catch (e) { /* ignore */ } }
    return result
  }
}

// The process-wide door.
let _shared = null
function shared() {
  if (!_shared) _shared = new Api()
  return _shared
}

function execute(verb, input, overrides) {
  return shared().execute(verb, input, overrides)
}

module.exports = { Api, shared, execute, detectMode, MODES }
