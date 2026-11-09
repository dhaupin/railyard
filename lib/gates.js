'use strict'

// lib/gates.js - the gate flow.
//
// A write verb is a pipeline of gates. Each gate either passes (returns
// nothing) or refuses (throws a typed railyard_* error); the flow runs them
// in order and the FIRST refusal wins, so a write gates, then writes
// (AGENTS.md house rule 9). This is the reusable half of that law: a verb
// composes gates, it does not re-write the order each time. The order lives
// with the verb (in lib/verbs.js); the mechanics live here.
//
// Shape receipt: vant's escrow/ledger "fail-closed everywhere" - a gate is
// cheap and side-effect-free until the spend, and nothing after a refusal
// runs.

const { CODES, refuse } = require('./error')

// Compose an ordered gate list into one run function. run(input, ctx)
// threads a mutable `state` (seeded from ctx) through the gates; a gate may
// stash a value on `state` for a later gate or for the verb body (e.g. the
// resolved connector). The first refusal throws; the verb body never runs.
function flow(gates) {
  return function runFlow(input, ctx = {}) {
    const state = { ledger: require('./ledger').shared(), ...ctx }
    for (const gate of gates) {
      gate(input, state)
    }
    return state
  }
}

// --- the shared gates -----------------------------------------------------

// A write changes the fleet; it proceeds only on an explicit confirm.
function confirm(verb) {
  return (input) => {
    if (input.confirm !== true) throw refuse(CODES.CONFIRM_REQUIRED, { verb })
  }
}

// A required, non-empty input field.
function requireField(verb, field) {
  return (input) => {
    const v = input[field]
    if (v === undefined || v === null || v === '') throw refuse(CODES.INPUT_INVALID, { verb, field })
  }
}

// The identity may arrive as three flags (name/url/repo), or as the forge's
// own answer file (`answers` object or a `site` path). Require that SOME
// channel is present - an empty create must refuse before the spend - but do
// not re-validate the file's fields: that is the forge's contract, and it
// refuses a missing answer by name (coreforge readAnswers). Receipts, not
// invention: railyard routes the identity, it does not own its shape.
function requireIdentity(verb) {
  return (input) => {
    if (input.answers && typeof input.answers === 'object') return
    if (input.site) return
    const missing = ['name', 'url', 'repo'].filter((k) => input[k] === undefined || input[k] === null || input[k] === '')
    if (missing.length) {
      throw refuse(CODES.INPUT_INVALID, { verb, fields: missing, reason: 'pass name/url/repo flags, or an answers object / site.json path' })
    }
  }
}

// A write that costs or delegates needs a scoped grant: kind + scope present.
function requireGrant(verb) {
  return (input) => {
    const g = input.grant
    if (!g || !g.kind || !g.scope) throw refuse(CODES.GRANT_MISSING, { verb })
  }
}

// The grant's scope must cover this verb (a wildcard covers all).
function grantScope(verb, allowed) {
  return (input) => {
    if (!allowed.includes(input.grant.scope)) {
      throw refuse(CODES.GRANT_SCOPE, { verb, scope: input.grant.scope, allowed })
    }
  }
}

// The backing tool must be present BEFORE a later gate spends a single-use
// grant: a gate that never ran must not burn it. Stashes the resolved
// connector on state for the verb body.
function connectorTool(verb, connectorName, tool) {
  return (input, state) => {
    const connectors = require('./connectors')
    try {
      const connector = connectors.get(connectorName)
      if (typeof connector.has === 'function' && !connector.has(tool)) {
        throw refuse(CODES.CONNECTOR_UNAVAILABLE, { tool, bin: connector.tools && connector.tools[tool] })
      }
      state.connector = connector
    } catch (err) {
      throw refuse(CODES.CONNECTOR_UNAVAILABLE, { verb, reason: err.code || err.message })
    }
  }
}

// Spend the grant exactly once, from the door's ledger. Placed last among
// the checks, immediately before the write, so nothing but the write follows.
function spendGrant(verb) {
  return (input, state) => {
    if (!state.ledger) throw refuse(CODES.LEDGER_INVALID, { verb, reason: 'no ledger in context' })
    state.ledger.spendGrant(input.grant, verb)
  }
}

module.exports = { flow, confirm, requireField, requireIdentity, requireGrant, grantScope, connectorTool, spendGrant }
