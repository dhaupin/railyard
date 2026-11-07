'use strict'

// lib/connectors/cli.js - the local CLI connector: monoforge, coreforge, gh.
//
// The first real transport. A forge CLI is the source of truth; this
// connector runs it and hands back the record. It never edits a forge's
// output and never reimplements a forge verb.
//
// Verbs it speaks (mirroring the forge CLIs, receipts cited):
//   forge.doctor  -> `monoforge doctor [dir]`        (bin/forge.mjs:46)
//   forge.harness -> `monoforge harness <verb> <dir> [--grant k:s]`
//                    (the structured in-process result, bin/forge.mjs:64)
//   forge.new     -> `monoforge new <dir>`           (bin/forge.mjs:43)
//   forge.cut     -> `monoforge cut [dir]`           (bin/forge.mjs:52)
//   forge.lock    -> `monoforge lock [dir]`          (bin/forge.mjs:57)

const { spawnSync } = require('child_process')
const { BaseConnector } = require('./base')
const { CODES, refuse } = require('../error')

class CliConnector extends BaseConnector {
  constructor(options = {}) {
    super({ name: 'cli', bin: options.bin || 'monoforge', ...options })
    this.version = '0.1.0'
    this.tools = {
      monoforge: options.monoforge || 'monoforge',
      coreforge: options.coreforge || 'coreforge',
      gh: options.gh || 'gh',
    }
  }

  available() {
    // The CLI connector is available when at least one tool resolves. Its
    // per-tool availability is reported by status().
    return Object.values(this.tools).some((bin) => this._has(bin))
  }

  _has(bin) {
    const r = spawnSync(bin, ['--version'], { encoding: 'utf8' })
    return !r.error
  }

  // Public: is a named tool present? Used by a gate that must check before
  // spending a single-use grant (a check that never ran must not burn it).
  has(tool) {
    const bin = this.tools[tool]
    return !!bin && this._has(bin)
  }

  _tool(name) {
    const bin = this.tools[name]
    if (!bin) throw refuse(CODES.CONNECTOR_UNKNOWN, { tool: name })
    if (!this._has(bin)) throw refuse(CODES.CONNECTOR_UNAVAILABLE, { tool: name, bin })
    return bin
  }

  // Run a tool by name (not the connector's own bin).
  _run(tool, args, options = {}) {
    const bin = this._tool(tool)
    const r = spawnSync(bin, args, {
      encoding: 'utf8',
      cwd: options.cwd || this._options.cwd || undefined,
      env: { ...process.env, ...this._options.env },
      maxBuffer: 32 * 1024 * 1024,
    })
    if (r.error) throw refuse(CODES.TRANSPORT_FAILED, { tool, reason: r.error.message })
    return { code: r.status, stdout: r.stdout || '', stderr: r.stderr || '' }
  }

  exec(verb, input = {}) {
    switch (verb) {
      case 'forge.doctor': {
        const r = this._run('monoforge', ['doctor', input.dir || '.'], { cwd: input.cwd })
        // The forge prints "doctor: N fail(s), M warn(s) - PASS|FAIL".
        const m = /doctor:\s*(\d+)\s*fail\(s\),\s*(\d+)\s*warn\(s\)\s*-\s*(PASS|FAIL)/.exec(r.stdout)
        return {
          verb,
          ok: r.code === 0 && (!m || m[3] === 'PASS'),
          code: r.code,
          counts: m ? { fail: Number(m[1]), warn: Number(m[2]) } : null,
          verdict: m ? m[3] : r.code === 0 ? 'PASS' : 'FAIL',
          stdout: r.stdout.trim(),
          stderr: r.stderr.trim(),
        }
      }
      case 'forge.harness': {
        const args = ['harness', input.verb || 'doctor', input.dir || '.']
        if (input.grant) args.push('--grant', `${input.grant.kind}:${input.grant.scope}`)
        const r = this._run('monoforge', args, { cwd: input.cwd })
        let record = null
        try { record = JSON.parse(r.stdout) } catch (err) { /* fall through */ }
        return { verb, ok: r.code === 0 && !!record, code: r.code, record, stdout: r.stdout.trim(), stderr: r.stderr.trim() }
      }
      case 'forge.new':
      case 'forge.cut':
      case 'forge.lock': {
        const sub = verb.split('.')[1]
        const r = this._run('monoforge', [sub, input.dir || '.'], { cwd: input.cwd })
        return { verb, ok: r.code === 0, code: r.code, stdout: r.stdout.trim(), stderr: r.stderr.trim() }
      }
      default:
        throw refuse(CODES.NOT_IMPLEMENTED, { connector: 'cli', verb })
    }
  }

  status() {
    return {
      name: this.name,
      version: this.version,
      available: this.available(),
      tools: Object.fromEntries(Object.entries(this.tools).map(([k, v]) => [k, { bin: v, available: this._has(v) }])),
    }
  }
}

module.exports = { CliConnector }
