'use strict'

// lib/connectors/base.js - the base class every railyard connector extends.
//
// A connector is a transport to a source of truth: the local CLI, a forge
// CLI (gh), or an object store later. It is deliberately thin - it runs a
// binary, parses its JSON, and refuses typed. It never reimplements a
// forge (railyard's core law: the forges do the work, railyard routes it).
//
// Shape receipt: vant's lib/connectors/base.js (a BaseConnector with
// getCmd/getArgs/execute) and vant's connectors/index.js (a registry of
// lazy factories). The difference: vant connectors run code in a language;
// a railyard connector runs a command and returns a record.

const { spawnSync } = require('child_process')
const { CODES, refuse } = require('../error')

class BaseConnector {
  constructor(options = {}) {
    this.name = options.name || 'connector'
    this.bin = options.bin || null
    this.version = '0.1.0'
    this._options = options
  }

  // Is the backing binary usable here? A missing tool is a REPORTABLE
  // state (the connector is registered but unavailable), never a crash.
  available() {
    if (!this.bin) return false
    const r = spawnSync(this.bin, ['--version'], { encoding: 'utf8' })
    // A binary that exists but rejects --version (exit 1) is still present;
    // only ENOENT (no spawn) means absent.
    return !r.error
  }

  // Run the backing binary. Returns { code, stdout, stderr }. Never throws
  // on a non-zero exit; the caller decides whether that is a refusal.
  spawn(args = [], options = {}) {
    if (!this.available()) {
      throw refuse(CODES.CONNECTOR_UNAVAILABLE, { connector: this.name, bin: this.bin })
    }
    const r = spawnSync(this.bin, args, {
      encoding: 'utf8',
      cwd: options.cwd || this._options.cwd || undefined,
      env: { ...process.env, ...this._options.env, ...options.env },
      input: options.input,
      maxBuffer: 32 * 1024 * 1024,
    })
    if (r.error) {
      throw refuse(CODES.TRANSPORT_FAILED, { connector: this.name, reason: r.error.message })
    }
    return { code: r.status, stdout: r.stdout || '', stderr: r.stderr || '' }
  }

  // Run and require success, returning stdout.
  run(args = [], options = {}) {
    const r = this.spawn(args, options)
    if (r.code !== 0) {
      throw refuse(CODES.TRANSPORT_FAILED, { connector: this.name, args, code: r.code, stderr: r.stderr.trim().slice(0, 400) })
    }
    return r.stdout
  }

  // Run and parse JSON stdout. A parse failure is a typed transport failure.
  runJson(args = [], options = {}) {
    const out = this.run(args, options)
    try {
      return JSON.parse(out)
    } catch (err) {
      throw refuse(CODES.TRANSPORT_FAILED, { connector: this.name, reason: 'output was not JSON', args })
    }
  }

  // Every connector exposes the same verb surface: exec(verb, input) ->
  // result. The base refuses; a subclass maps verbs onto its transport.
  exec(verb, _input = {}) {
    throw refuse(CODES.NOT_IMPLEMENTED, { connector: this.name, verb })
  }

  // A one-line status for `railyard connector list`.
  status() {
    return { name: this.name, bin: this.bin, available: this.available(), version: this.version }
  }
}

module.exports = { BaseConnector }
