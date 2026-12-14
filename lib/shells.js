'use strict'

// lib/shells.js - the docs-shell census, read from the trees themselves.
//
// The classifier is coreforge's (lib/gates/shell-fork.cjs): it fills the
// shipped layout with the tree's identity and reports template, forked (with
// the line delta), or absent. The yard's job is only to find the tree and
// read the JSON, so a mount that has not landed - or a yard with no coreforge
// install - reports `unknown` with the reason instead of guessing.

const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

const GATE = path.join('lib', 'gates', 'shell-fork.cjs')
const TIMEOUT = 20000

// coreforge comes from an explicit dir first, then the yard's own install.
function resolveGate(root, coreforge) {
  const tried = []
  const probe = (dir) => {
    const gate = path.join(dir, GATE)
    tried.push(gate)
    return fs.existsSync(gate) ? gate : null
  }
  if (coreforge) {
    const gate = probe(coreforge)
    return { gate, tried, source: gate ? coreforge : null }
  }
  try {
    const pkg = require.resolve('coreforge/package.json', { paths: [root] })
    const dir = path.dirname(pkg)
    const gate = probe(dir)
    return { gate, tried, source: gate ? dir : null }
  } catch (err) {
    return { gate: null, tried, source: null }
  }
}

// A mount holds payloads, not checkouts (mounts/README.md), so a tree is only
// visible when the caller names the family root or the payload carries one.
function treeFor(root, row, familyDir) {
  const candidates = []
  if (familyDir) candidates.push(path.join(familyDir, row.name))
  candidates.push(path.join(root, 'mounts', row.tier, row.name))
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'site.config.js'))) return dir
  }
  return null
}

function read(gate, dir) {
  const run = spawnSync(process.execPath, [gate, '--root', dir, '--json'], { encoding: 'utf8', timeout: TIMEOUT })
  if (run.status !== 0) {
    const why = (run.stderr || '').trim().split('\n').pop() || `exit ${run.status}`
    return { state: 'unknown', reason: `census refused: ${why}` }
  }
  try {
    const rec = JSON.parse(run.stdout)
    return { state: rec.state, layout: rec.layout, lines: rec.lines || [] }
  } catch (err) {
    return { state: 'unknown', reason: 'census output was not JSON' }
  }
}

function census({ root, rows, familyDir, coreforge }) {
  const { gate, tried, source } = resolveGate(root, coreforge)
  const trees = rows.map((row) => {
    const base = { name: row.name, tier: row.tier, repo: row.repo }
    const dir = treeFor(root, row, familyDir)
    if (!dir) return { ...base, state: 'unknown', reason: 'not landed (no checkout with site.config.js)' }
    if (!gate) return { ...base, state: 'unknown', reason: 'no coreforge install' }
    return { ...base, dir: path.relative(root, dir) || '.', ...read(gate, dir) }
  })
  const counts = {}
  for (const t of trees) counts[t.state] = (counts[t.state] || 0) + 1
  return {
    ok: true,
    coreforge: source,
    gate: gate ? path.relative(root, gate) : null,
    tried: gate ? [] : tried,
    trees,
    counts,
  }
}

module.exports = { census, resolveGate, treeFor }
