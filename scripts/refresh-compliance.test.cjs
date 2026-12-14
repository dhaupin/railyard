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
