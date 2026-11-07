'use strict'

// lib/ledger.js - the audit chain and the grant ledger (PRD 8.5/8.6, G5 +
// G14).
//
// Every railyard action appends one chained entry: a stamp, a mount, a
// ferry. Each entry points at the receipt the action produced and chains to
// the prior entry's hash, so a stranger verifies the yard's history
// offline. A write also spends a scoped, single-use grant; the spend is a
// row in the same chain.
//
// Shape receipt: vant's lib/ledger.js + lib/escrow.js (single-use spend).
// The chain here is deliberately small: sha256 over the canonical entry,
// which is all the verify path needs.

const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { CODES, refuse } = require('./error')

const ROOT = path.resolve(__dirname, '..')

const GENESIS = 'sha256:genesis'

function canonical(entry) {
  // Stable key order so two machines hash the same entry the same way.
  const ordered = {}
  for (const k of Object.keys(entry).sort()) {
    if (k === 'hash' || k === 'prev') continue
    ordered[k] = entry[k]
  }
  return JSON.stringify(ordered)
}

function hashEntry(prev, entry) {
  return 'sha256:' + crypto.createHash('sha256').update(prev + '\n' + canonical(entry)).digest('hex')
}

// An in-memory chain by default; a file path makes it durable. The door
// uses one chain per root (shared()); a CLI run points it at a file so a
// grant spent in one process is spent for every later process - the point
// of a paid gate.
class Ledger {
  constructor(options = {}) {
    this.file = options.file || null
    this.entries = []
    if (this.file && fs.existsSync(this.file)) {
      try { this.entries = JSON.parse(fs.readFileSync(this.file, 'utf8')).entries || [] } catch (err) { this.entries = [] }
    }
  }

  // Re-read the file before a spend so a grant spent by another process
  // (or an earlier CLI invocation) is seen. Cheap, and it is the whole
  // guarantee: the chain on disk is the authority, not this process's view.
  reload() {
    if (!this.file || !fs.existsSync(this.file)) return this
    try { this.entries = JSON.parse(fs.readFileSync(this.file, 'utf8')).entries || [] } catch (err) { /* keep the in-memory view */ }
    return this
  }

  last() {
    return this.entries.length ? this.entries[this.entries.length - 1] : null
  }

  head() {
    const last = this.last()
    return last ? last.hash : GENESIS
  }

  append(action, payload = {}) {
    const prev = this.head()
    const entry = { seq: this.entries.length, ts: new Date().toISOString(), action, ...payload }
    entry.prev = prev
    entry.hash = hashEntry(prev, entry)
    this.entries.push(entry)
    this._persist()
    return entry
  }

  _persist() {
    if (!this.file) return
    fs.mkdirSync(path.dirname(this.file), { recursive: true })
    fs.writeFileSync(this.file, JSON.stringify({ schemaVersion: 1, head: this.head(), entries: this.entries }, null, 2) + '\n')
  }

  // Walk the chain and confirm every link. Returns { ok, brokenAt }.
  verify() {
    let prev = GENESIS
    for (let i = 0; i < this.entries.length; i++) {
      const e = this.entries[i]
      if (e.prev !== prev) return { ok: false, brokenAt: i, reason: 'prev link' }
      if (hashEntry(prev, e) !== e.hash) return { ok: false, brokenAt: i, reason: 'hash' }
      prev = e.hash
    }
    return { ok: true, entries: this.entries.length, head: prev }
  }

  // A grant is spent exactly once. The spent set is the ledger's grant rows.
  spentGrants() {
    return new Set(this.entries.filter((e) => e.action === 'grant.spend' && e.grant && e.grant.id).map((e) => e.grant.id))
  }

  isSpent(id) {
    return this.spentGrants().has(id)
  }

  spendGrant(grant, action) {
    if (!grant || !grant.id) throw refuse(CODES.GRANT_MISSING, { action })
    // The disk is the authority: re-read before deciding, so a grant spent
    // by another process is refused here too (the paid-gate guarantee).
    this.reload()
    if (this.isSpent(grant.id)) throw refuse(CODES.GRANT_SPENT, { grant: grant.id, action })
    return this.append('grant.spend', { grant: { id: grant.id, kind: grant.kind, scope: grant.scope }, for: action })
  }
}

// The process-wide chain (the door's ledger), durable at the yard root.
// A caller may pass its own; the door's default points at mounts/ledger.json
// so a grant spend survives the process that made it.
let _shared = null
function shared(options = {}) {
  if (!_shared) _shared = new Ledger({ file: options.file || path.join(ROOT, 'mounts', 'ledger.json') })
  return _shared
}

module.exports = { Ledger, shared, GENESIS, hashEntry, canonical }
