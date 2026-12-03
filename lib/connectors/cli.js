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
//   forge.create  -> `coreforge create <dir> [--name --url --repo]`
//                    (bin/coreforge.mjs:287; coreforge is the site shell)
//                    The FULL identity surface travels as coreforge's own
//                    answer file: pass `answers` (an object) or `site` (a path
//                    to a site.json) and the connector stages it as
//                    `<dir>/site.json` for coreforge to read, so a field
//                    coreforge learns tomorrow is drivable from railyard today.
//   forge.siteDoctor -> `coreforge doctor <dir>`     (bin/coreforge.mjs:290)
//
// The two forges do the work and this connector only routes: monoforge mints
// a fleet repo (the stamp leg); coreforge stamps the site shell into a repo
// (the create leg). Neither forge's logic lives here.

const { spawnSync } = require('child_process')
const { existsSync, readFileSync, writeFileSync, mkdirSync } = require('fs')
const { join, resolve } = require('path')
const { BaseConnector } = require('./base')
const { CODES, refuse } = require('../error')

class CliConnector extends BaseConnector {
  constructor(options = {}) {
    super({ name: 'cli', bin: options.bin || 'monoforge', ...options })
    this.version = '0.1.0'
    this.tools = {
      monoforge: options.monoforge || 'monoforge',
      coreforge: options.coreforge || 'coreforge',
      govstruct: options.govstruct || 'govstruct',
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
      // The site-shell leg: coreforge stamps the shell into a repo (create)
      // and doctors the result. coreforge owns the answers contract; railyard
      // passes the identity through untouched and reads the forge's own verdict.
      //
      // Two answer paths, one contract: the full identity travels as
      // coreforge's OWN answer file (site.json), not a widened flag set. The
      // connector stages `answers` (an object) or copies `site` (a path to an
      // existing site.json) into `<dir>/site.json`, then runs `coreforge
      // create <dir>`. A field coreforge adds tomorrow is drivable today with
      // no connector change. Flags stay for the three required answers, so a
      // bare create still works and a site.json in the target wins as coreforge
      // intends (readAnswers merges the file, then flags over it).
      case 'forge.create': {
        const dir = input.dir || '.'
        const sitePath = join(dir, 'site.json')
        let staged = null
        // A site.json already living at the target IS the answer file coreforge
        // reads (its native flow: `cd acme && cat > site.json && coreforge
        // create .`); stage only when the answers arrive from elsewhere.
        const siteIsTarget = input.site && resolve(input.site) === resolve(sitePath)
        if ((input.answers || input.site) && !siteIsTarget) {
          if (existsSync(sitePath) && !input.force) {
            throw refuse(CODES.INPUT_INVALID, { verb, reason: `${sitePath} already exists; pass force to overwrite the staged answers`, file: sitePath })
          }
          if (input.site) {
            if (!existsSync(input.site)) throw refuse(CODES.NOT_FOUND, { verb, path: input.site })
            staged = readFileSync(input.site, 'utf8')
          } else {
            staged = JSON.stringify(input.answers, null, 2) + '\n'
          }
          mkdirSync(dir, { recursive: true })
          writeFileSync(sitePath, staged)
        } else if (siteIsTarget || (input.site && existsSync(sitePath))) {
          staged = readFileSync(sitePath, 'utf8')
        }
        const args = ['create', dir]
        if (input.name) args.push('--name', input.name)
        if (input.url) args.push('--url', input.url)
        if (input.repo) args.push('--repo', input.repo)
        if (input.org) args.push('--org', input.org)
        if (input.author) args.push('--author', input.author)
        const r = this._run('coreforge', args, { cwd: input.cwd })
        const wrote = /create:\s*wrote\s+(\d+)\s+file/.exec(r.stdout)
        const skipped = /create:\s*skipped\s+(\d+)/.exec(r.stdout)
        return {
          verb,
          ok: r.code === 0,
          code: r.code,
          files: wrote ? Number(wrote[1]) : null,
          skipped: skipped ? Number(skipped[1]) : null,
          answers: staged ? join(dir, 'site.json') : null,
          stdout: r.stdout.trim(),
          stderr: r.stderr.trim(),
        }
      }
      case 'forge.siteDoctor': {
        const r = this._run('coreforge', ['doctor', input.dir || '.'], { cwd: input.cwd })
        // coreforge prints "doctor: N fail(s) - PASS|FAIL".
        const m = /doctor:\s*(\d+)\s*fail\(s\)\s*-\s*(PASS|FAIL)/.exec(r.stdout)
        return {
          verb,
          ok: r.code === 0 && (!m || m[2] === 'PASS'),
          code: r.code,
          counts: m ? { fail: Number(m[1]) } : null,
          verdict: m ? m[2] : r.code === 0 ? 'PASS' : 'FAIL',
          stdout: r.stdout.trim(),
          stderr: r.stderr.trim(),
        }
      }
      // The frame leg: govstruct takes a workspace (config + members +
      // compliance) and doctors, checks, or renders it. railyard owns the
      // data; the frame owns the grammar. This connector only routes.
      case 'govstruct.doctor': {
        const args = ['doctor', '--json']
        if (input.network) args.push('--network')
        const r = this._run('govstruct', args, { cwd: input.cwd })
        let record = null
        try { record = JSON.parse(r.stdout) } catch (err) { /* fall through */ }
        return { verb, ok: r.code === 0, code: r.code, record, stdout: r.stdout.trim(), stderr: r.stderr.trim() }
      }
      case 'govstruct.check': {
        const args = ['check', '--json']
        if (input.network) args.push('--network')
        const r = this._run('govstruct', args, { cwd: input.cwd })
        let record = null
        try { record = JSON.parse(r.stdout) } catch (err) { /* fall through */ }
        return { verb, ok: r.code === 0, code: r.code, record, stdout: r.stdout.trim(), stderr: r.stderr.trim() }
      }
      case 'govstruct.render': {
        const surface = input.surface || 'apps'
        const r = this._run('govstruct', ['render', surface], { cwd: input.cwd })
        return { verb, ok: r.code === 0, code: r.code, surface, body: r.stdout, stdout: r.stdout, stderr: r.stderr.trim() }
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
