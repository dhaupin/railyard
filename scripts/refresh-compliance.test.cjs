// refresh-compliance.test.cjs - prove the refresh bites.
//
// The tool's job is to notice that a declared fact and the tree disagree, and
// a guard that never refuses proves nothing. So this fixture builds a pack
// whose record is stale, a tree whose package.json is the truth, and asserts
// the three states: --check refuses, --write lands the tree's numbers, and
// --check then passes. Also: an unreadable member is skipped and named, never
// guessed, and a record with no checkout is not rewritten.
const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const TOOL = path.join(__dirname, 'refresh-compliance.cjs')

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-compliance-'))
  const pack = path.join(root, 'packs', 'public', 'family')
  fs.mkdirSync(path.join(pack, 'members'), { recursive: true })
  fs.mkdirSync(path.join(pack, 'compliance'), { recursive: true })
  fs.writeFileSync(path.join(pack, 'members', 'alpha.json'), JSON.stringify({ id: 'alpha', repo: 'acme/alpha' }))
  fs.writeFileSync(path.join(pack, 'members', 'beta.json'), JSON.stringify({ id: 'beta', repo: 'acme/beta' }))
  fs.writeFileSync(
    path.join(pack, 'compliance', 'alpha.json'),
    JSON.stringify({ id: 'alpha', version: { repo: '1.0.0' }, floors: { consumer: '>=18', battery: '>=18' }, notes: 'keep me' }, null, 2) + '\n',
  )
  fs.writeFileSync(path.join(pack, 'compliance', 'beta.json'), JSON.stringify({ id: 'beta', version: { repo: '2.0.0' } }, null, 2) + '\n')

  const trees = path.join(root, 'trees')
  fs.mkdirSync(path.join(trees, 'alpha'), { recursive: true })
  fs.writeFileSync(path.join(trees, 'alpha', 'package.json'), JSON.stringify({ name: 'alpha', version: '1.4.0', engines: { node: '>=20' } }))
  return { root, pack, trees }
}

const run = (args) => spawnSync(process.execPath, [TOOL, ...args], { encoding: 'utf8' })

test('refresh-compliance: --check refuses a stale record, --write lands the tree, then it passes', () => {
  const f = fixture()
  try {
    const stale = run(['--root', f.root, '--dir', f.trees, '--check'])
    assert.equal(stale.status, 1, 'a stale record must refuse')
    assert.match(stale.stdout, /alpha: version\.repo 1\.0\.0 -> 1\.4\.0/)
    assert.match(stale.stdout, /floors\.consumer >=18 -> >=20/)
    assert.match(stale.stdout, /skip\s+1 member\(s\) with no checkout.*beta/, 'the unreadable member is named')

    const wrote = run(['--root', f.root, '--dir', f.trees, '--write'])
    assert.equal(wrote.status, 0)
    const alpha = JSON.parse(fs.readFileSync(path.join(f.pack, 'compliance', 'alpha.json'), 'utf8'))
    assert.deepEqual(alpha, { id: 'alpha', version: { repo: '1.4.0' }, floors: { consumer: '>=20', battery: '>=20' }, notes: 'keep me' })
    const beta = JSON.parse(fs.readFileSync(path.join(f.pack, 'compliance', 'beta.json'), 'utf8'))
    assert.deepEqual(beta, { id: 'beta', version: { repo: '2.0.0' } }, 'no checkout, no rewrite')

    assert.equal(run(['--root', f.root, '--dir', f.trees, '--check']).status, 0)
  } finally {
    fs.rmSync(f.root, { recursive: true, force: true })
  }
})

test('refresh-compliance: a missing --dir is a usage refusal, not a silent skip', () => {
  const f = fixture()
  try {
    const r = run(['--root', f.root])
    assert.equal(r.status, 2)
    assert.match(r.stderr, /--dir/)
  } finally {
    fs.rmSync(f.root, { recursive: true, force: true })
  }
})

// --- the members are the list -------------------------------------------------
//
// A tree added to the roster with no compliance block yet is stale by
// definition. The sweep that iterated the records could not see it at all: the
// member was invisible until someone hand-wrote the block it was supposed to
// generate. These three prove the loop reads members, honours a subdirectory
// package, and refuses a block that no member backs.

function packWith(root, members, records) {
  const pack = path.join(root, 'packs', 'public', 'family')
  fs.mkdirSync(path.join(pack, 'members'), { recursive: true })
  fs.mkdirSync(path.join(pack, 'compliance'), { recursive: true })
  for (const [id, body] of Object.entries(members)) fs.writeFileSync(path.join(pack, 'members', `${id}.json`), JSON.stringify({ id, ...body }))
  for (const [id, body] of Object.entries(records)) fs.writeFileSync(path.join(pack, 'compliance', `${id}.json`), JSON.stringify({ id, ...body }, null, 2) + '\n')
  return pack
}

test('refresh-compliance: a member with no record is stale, and --write creates the block', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-compliance-new-'))
  try {
    const pack = packWith(root, { gamma: { repo: 'acme/gamma' } }, {})
    const trees = path.join(root, 'trees')
    fs.mkdirSync(path.join(trees, 'gamma'), { recursive: true })
    fs.writeFileSync(path.join(trees, 'gamma', 'package.json'), JSON.stringify({ name: 'gamma', version: '3.1.0', engines: { node: '>=20.19' } }))

    const stale = run(['--root', root, '--dir', trees, '--check'])
    assert.equal(stale.status, 1, 'a member with no block must refuse')
    assert.match(stale.stdout, /gamma: record is missing/)

    const wrote = run(['--root', root, '--dir', trees, '--write'])
    assert.equal(wrote.status, 0)
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(pack, 'compliance', 'gamma.json'), 'utf8')), {
      id: 'gamma', env: [], pins: [], clause: {}, version: { repo: '3.1.0' }, floors: { consumer: '>=20.19', battery: '>=20.19' },
    })
    assert.equal(run(['--root', root, '--dir', trees, '--check']).status, 0)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('refresh-compliance: a member with a path reads <path>/package.json, not the root', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-compliance-path-'))
  try {
    const pack = packWith(root, { delta: { repo: 'acme/delta', path: 'lib/part' } }, {})
    const trees = path.join(root, 'trees')
    fs.mkdirSync(path.join(trees, 'delta', 'lib', 'part'), { recursive: true })
    fs.writeFileSync(path.join(trees, 'delta', 'package.json'), JSON.stringify({ name: 'delta', version: '1.0.0' }))
    fs.writeFileSync(path.join(trees, 'delta', 'lib', 'part', 'package.json'), JSON.stringify({ name: 'delta-part', version: '9.9.9' }))

    assert.equal(run(['--root', root, '--dir', trees, '--write']).status, 0)
    const rec = JSON.parse(fs.readFileSync(path.join(pack, 'compliance', 'delta.json'), 'utf8'))
    assert.equal(rec.version.repo, '9.9.9', 'the subdirectory package is the truth for that member')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('refresh-compliance: a record with no member behind it is refused', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-compliance-orphan-'))
  try {
    packWith(root, { alpha: { repo: 'acme/alpha' } }, { alpha: { version: { repo: '1.0.0' } }, zeta: { version: { repo: '1.0.0' } } })
    const trees = path.join(root, 'trees')
    fs.mkdirSync(path.join(trees, 'alpha'), { recursive: true })
    fs.writeFileSync(path.join(trees, 'alpha', 'package.json'), JSON.stringify({ name: 'alpha', version: '1.0.0' }))

    const out = run(['--root', root, '--dir', trees, '--check'])
    assert.equal(out.status, 1, 'an orphan block must refuse even when every member is true')
    assert.match(out.stderr, /compliance\/zeta\.json: no member with that id/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
