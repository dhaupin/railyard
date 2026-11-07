'use strict'

// lib/adapters/vant.js - the vant adapter.
//
// railyard's door, expressed in vant's connector shape so a vant agent can
// call the yard the same way it calls any connector (PRD section 9: "the
// door lives in railyard (a verb family) and in vant (a connector that
// calls railyard's CLI) - lean: both"). This adapter is the railyard side
// of that contract: a class with an exec(verb, input) surface, so vant's
// connector registry can wrap it without knowing railyard's internals.
//
// An adapter converts shape; a connector moves bytes. This is the shape
// side (vant's adapters/langchain.js is the receipt).

const api = require('../api')
const verbs = require('../verbs')

class VantAdapter {
  constructor(options = {}) {
    this.name = 'vant'
    this.version = '0.1.0'
    this.door = options.door || api.shared()
  }

  // The verbs vant may call, in the door's own vocabulary.
  verbs() {
    return verbs.describe()
  }

  // exec(verb, input) -> the door record. The same call the CLI makes.
  exec(verb, input = {}) {
    return this.door.execute(verb, input)
  }

  // A vant brain stack reads its connectors by name; this is the identity
  // a vant connector would report.
  status() {
    return { name: this.name, version: this.version, verbs: verbs.names().length }
  }
}

module.exports = { VantAdapter }
