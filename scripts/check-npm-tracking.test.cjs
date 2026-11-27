// check-npm-tracking.test.cjs - the npm ledger guard's own battery.
//
// Both ways, per the house rule: an honest ledger passes, and each way it can
// lie must fail. Temp dirs, no network (the guard is offline by default); the
// guard is spawned as a subprocess over a fixture tree so the exit code is
// what CI sees.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')

const REPO_ROOT = resolve(__dirname, '..')
const GUARD = join(REPO_ROOT, 'scripts', 'check-npm-tracking.cjs')

const STATE = JSON.stringify({ schemaVersion: 1, tiers: ['public', 'private', 'local'], mounts: {} })

// A single honest row; callers override one field at a time to plant a lie.
function row(over = {}) {
  return { repo: 'dhaupin/prestruct', tier: 'public', tree: '1.2.0', latest: '1.2.0', versions: 5, published: '2026-11-01', status: 'published', ...over }
}

function run(ledger) {
  const dir = mkdtempSync(join(tmpdir(), 'railyard-npm-'))
  mkdirSync(join(dir, 'mounts'), { recursive: true })
  writeFileSync(join(dir, 'mounts', 'state.json'), STATE)
  writeFileSync(join(dir, 'mounts', 'npm.json'), JSON.stringify(ledger))
  const res = spawnSync(process.execPath, [GUARD, '--root', dir], { encoding: 'utf8' })
  rmSync(dir, { recursive: true, force: true })
  return res
}

// Raw text, because JSON.stringify cannot express the lie under test: a
// duplicate key exists only in the source, and JSON.parse keeps the last one.
function runRaw(text) {
  const dir = mkdtempSync(join(tmpdir(), 'railyard-npm-'))
  mkdirSync(join(dir, 'mounts'), { recursive: true })
  writeFileSync(join(dir, 'mounts', 'state.json'), STATE)
  writeFileSync(join(dir, 'mounts', 'npm.json'), text)
  const res = spawnSync(process.execPath, [GUARD, '--root', dir], { encoding: 'utf8' })
  rmSync(dir, { recursive: true, force: true })
  return res
}

function ledger(packages) {
  return { schemaVersion: 1, registry: 'https://registry.npmjs.org', packages }
}

test('an honest ledger passes (published, pending, held all derived)', () => {
  const res = run(ledger({
    prestruct: row(),
    packstruct: row({ tree: '1.1.0', latest: '1.0.0', versions: 3, published: '2026-10-25', status: 'pending', note: 'dated in-tree, never cut' }),
    coreforge: row({ tree: '0.9.0', latest: null, versions: 0, published: null, status: 'held', note: 'v1.0.0 held' }),
  }))
  assert.equal(res.status, 0, res.stderr)
  assert.match(res.stdout, /NPM TRACKING: PASS \(3 package\(s\): 1 published, 1 pending, 1 held/)
})

test('a status the versions do not support is refused (published claimed, latest behind)', () => {
  const res = run(ledger({ packstruct: row({ tree: '1.1.0', latest: '1.0.0', status: 'published' }) }))
  assert.equal(res.status, 1)
  assert.match(res.stderr, /claims status "published" but the versions say "pending"/)
})

test('a pending row with no note is refused (an honest ledger explains itself)', () => {
  const res = run(ledger({ packstruct: row({ tree: '1.1.0', latest: '1.0.0', status: 'pending' }) }))
  assert.equal(res.status, 1)
  assert.match(res.stderr, /is "pending" but carries no note/)
})

test('a held row with published versions is refused', () => {
  const res = run(ledger({ coreforge: row({ tree: '0.9.0', latest: null, versions: 3, published: null, status: 'held', note: 'held' }) }))
  assert.equal(res.status, 1)
  assert.match(res.stderr, /is "held" but reports 3 published version/)
})

test('a published row with zero versions is refused', () => {
  const res = run(ledger({ prestruct: row({ versions: 0 }) }))
  assert.equal(res.status, 1)
  assert.match(res.stderr, /is "published" but reports 0 published version/)
})

test('a non-semver tree version is refused', () => {
  const res = run(ledger({ prestruct: row({ tree: '1.2' }) }))
  assert.equal(res.status, 1)
  assert.match(res.stderr, /tree "1.2" is not semver/)
})

test('a tier the registry does not declare is refused', () => {
  const res = run(ledger({ prestruct: row({ tier: 'shadow' }) }))
  assert.equal(res.status, 1)
  assert.match(res.stderr, /tier "shadow" is not one of/)
})

test('a repo that is not owner/name is refused', () => {
  const res = run(ledger({ prestruct: row({ repo: 'prestruct' }) }))
  assert.equal(res.status, 1)
  assert.match(res.stderr, /repo "prestruct" is not owner\/name/)
})

test('the offline guard never touches the network', () => {
  // --live is absent, so a row whose numbers disagree with the real registry
  // still passes offline - the ledger is validated against itself, not served.
  const res = run(ledger({ prestruct: row({ versions: 999 }) }))
  assert.equal(res.status, 0, res.stderr)
})

test('a duplicate package key is refused (the stale row silently wins)', () => {
  // The real shape this caught: a merge kept both sides of the tresridge row,
  // the corrected 1.1.0/published one above and the stale 0.9.0/held one
  // below. JSON.parse keeps the last, so the ledger read as held.
  const fresh = JSON.stringify(row(), null, 2).replace(/\n/g, '\n    ')
  const stale = JSON.stringify(row({ tree: '0.9.0', latest: null, versions: 0, published: null, status: 'held' }), null, 2).replace(/\n/g, '\n    ')
  const text = `{
  "schemaVersion": 1,
  "registry": "https://registry.npmjs.org",
  "packages": {
    "prestruct": ${fresh},
    "prestruct": ${stale}
  }
}
`
  const res = runRaw(text)
  assert.equal(res.status, 1)
  assert.match(res.stderr, /"prestruct" appears more than once/)
})

test('an honest ledger with unique keys still passes beside the new check', () => {
  const res = run(ledger({ prestruct: row(), packstruct: row() }))
  assert.equal(res.status, 0, res.stderr)
  assert.doesNotMatch(res.stderr, /appears more than once/)
})
