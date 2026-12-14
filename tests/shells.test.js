'use strict'

// tests/shells.test.js - the census the yard renders (railyard#188).
//
// The classifier is coreforge's own gate, so these cases stamp real sites with
// the installed coreforge and read the real JSON: a stamped tree is template,
// an edited layout is forked with its line numbers, a removed one is absent,
// and a tree the yard cannot see is unknown with the reason rather than a
// guess. The gate that never reports unknown would prove nothing.

const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFileSync } = require('child_process')

const ROOT = path.resolve(__dirname, '..')
const shells = require(path.join(ROOT, 'lib', 'shells'))

const CORE = path.join(ROOT, 'node_modules', 'coreforge')
const CREATE = path.join(CORE, 'bin', 'coreforge.mjs')
const LAYOUT = path.join('docs', '_layouts', 'default.html')

function stamp(dir) {
  execFileSync(process.execPath, [CREATE, 'create', dir, '--name', 'acme', '--url', 'https://acme.example', '--repo', 'https://github.com/acme/acme'], { encoding: 'utf8' })
}

function row(name, tier = 'public') {
  return { name, tier, repo: `dhaupin/${name}` }
}

test('the census reads a stamped tree as template', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-census-'))
  try {
    const site = path.join(tmp, 'acme')
    stamp(site)
    const report = shells.census({ root: tmp, rows: [row('acme')], familyDir: tmp, coreforge: CORE })
    assert.equal(report.ok, true)
    assert.equal(report.coreforge, CORE)
    assert.match(report.gate, /lib[\\/]gates[\\/]shell-fork\.cjs$/)
    assert.equal(report.trees.length, 1)
    assert.equal(report.trees[0].state, 'template')
    assert.equal(report.trees[0].lines.length, 0)
    assert.equal(report.counts.template, 1)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('an edited layout is forked, and the report names the lines', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-census-'))
  try {
    const site = path.join(tmp, 'acme')
    stamp(site)
    const file = path.join(site, LAYOUT)
    fs.appendFileSync(file, '<p>a local tweak</p>\n')
    const [tree] = shells.census({ root: tmp, rows: [row('acme')], familyDir: tmp, coreforge: CORE }).trees
    assert.equal(tree.state, 'forked')
    assert.ok(tree.lines.length > 0)
    assert.ok(tree.lines[0] > 0)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('a tree with no docs shell is absent, not forked', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-census-'))
  try {
    const site = path.join(tmp, 'acme')
    stamp(site)
    fs.rmSync(path.join(site, LAYOUT))
    const [tree] = shells.census({ root: tmp, rows: [row('acme')], familyDir: tmp, coreforge: CORE }).trees
    assert.equal(tree.state, 'absent')
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('a mount with no checkout is unknown and says why', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-census-'))
  try {
    const report = shells.census({ root: tmp, rows: [row('nowhere')], familyDir: tmp, coreforge: CORE })
    assert.equal(report.trees[0].state, 'unknown')
    assert.match(report.trees[0].reason, /not landed/)
    assert.equal(report.counts.unknown, 1)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('a yard with no coreforge reports unknown and the paths it tried', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-census-'))
  try {
    const site = path.join(tmp, 'acme')
    stamp(site)
    const report = shells.census({ root: tmp, rows: [row('acme')], familyDir: tmp, coreforge: path.join(tmp, 'no-such-forge') })
    assert.equal(report.gate, null)
    assert.equal(report.trees[0].state, 'unknown')
    assert.match(report.trees[0].reason, /no coreforge install/)
    assert.deepEqual(report.tried, [path.join(tmp, 'no-such-forge', 'lib', 'gates', 'shell-fork.cjs')])
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('a payload that carries a tree is visible without a family root', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-census-'))
  try {
    const payload = path.join(tmp, 'mounts', 'public', 'acme')
    fs.mkdirSync(payload, { recursive: true })
    stamp(payload)
    const [tree] = shells.census({ root: tmp, rows: [row('acme')], coreforge: CORE }).trees
    assert.equal(tree.state, 'template')
    assert.equal(tree.dir, path.join('mounts', 'public', 'acme'))
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})
