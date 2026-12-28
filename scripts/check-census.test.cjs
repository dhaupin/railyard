// check-census.test.cjs - prove the completeness guard bites.
//
// Each case is the failure the guard exists for, built as a fixture: a tree
// that declares a package the ledger never carries, a ledger row from a repo no
// member names, and the two shapes that must NOT refuse (a private package, and
// a tree read as text rather than imported).
const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const TOOL = path.join(__dirname, 'check-census.cjs')
const run = (args) => spawnSync(process.execPath, [TOOL, ...args], { encoding: 'utf8' })

function fixture({ members, packages, treeConfig }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-census-'))
  const pack = path.join(root, 'packs', 'public', 'family')
  fs.mkdirSync(path.join(pack, 'members'), { recursive: true })
  for (const [id, body] of Object.entries(members)) fs.writeFileSync(path.join(pack, 'members', `${id}.json`), JSON.stringify({ id, ...body }))
  fs.mkdirSync(path.join(root, 'mounts'), { recursive: true })
  fs.writeFileSync(path.join(root, 'mounts', 'npm.json'), JSON.stringify({ packages }, null, 2) + '\n')
  const trees = path.join(root, 'trees')
  const tree = path.join(trees, 'acme-app')
  fs.mkdirSync(path.join(tree, 'lib', 'one'), { recursive: true })
  fs.writeFileSync(path.join(tree, 'site.config.js'), treeConfig)
  fs.writeFileSync(path.join(tree, 'lib', 'one', 'package.json'), JSON.stringify({ name: 'acme-one', version: '1.2.3' }))
  return { root, trees, tree }
}

const ESM_CONFIG = "export default { name: 'acme', release: { packages: [{ dir: '.' }, { dir: 'lib/one' }] } }\n"
const ROOT_PKG = { name: 'acme-app', version: '2.0.0' }

test('check-census: a declared package with no ledger row is refused, and the row clears it', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-census-a-'))
  try {
    const f = fixture({ members: { acme: { repo: 'acme/acme-app' } }, packages: {}, treeConfig: ESM_CONFIG })
    fs.writeFileSync(path.join(f.tree, 'package.json'), JSON.stringify(ROOT_PKG))

    const bad = run(['--root', f.root, '--dir', f.trees])
    assert.equal(bad.status, 1, 'a declared package the ledger misses must refuse')
    assert.match(bad.stdout, /tree "acme" declares "acme-one" at lib\/one\/ \(version 1\.2\.3\) with no ledger row/)
    assert.match(bad.stdout, /tree "acme" declares "acme-app" at \.\/ \(version 2\.0\.0\) with no ledger row/)

    const ledger = { packages: {} }
    for (const [name, tree] of [['acme-app', '2.0.0'], ['acme-one', '1.2.3']]) {
      ledger.packages[name] = { repo: 'acme/acme-app', tier: 'public', tree, latest: tree, versions: 1, published: '2026-12-27', status: 'published' }
    }
    fs.writeFileSync(path.join(f.root, 'mounts', 'npm.json'), JSON.stringify(ledger, null, 2) + '\n')
    const good = run(['--root', f.root, '--dir', f.trees])
    assert.equal(good.status, 0, good.stdout)
    assert.match(good.stdout, /CENSUS: PASS/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('check-census: a ledger row from a repo no member names is refused', () => {
  const f = fixture({
    members: { acme: { repo: 'acme/acme-app' } },
    packages: { 'acme-app': { repo: 'acme/acme-app', tier: 'public', tree: '2.0.0', latest: '2.0.0', versions: 1, published: '2026-12-27', status: 'published' },
      'orphan-pkg': { repo: 'acme/never-rostered', tier: 'public', tree: '1.0.0', latest: '1.0.0', versions: 1, published: '2026-12-27', status: 'published' } },
    treeConfig: "export default { release: { packages: [/",
  })
  try {
    fs.writeFileSync(path.join(f.tree, 'package.json'), JSON.stringify(ROOT_PKG))
    const out = run(['--root', f.root])
    assert.equal(out.status, 1)
    assert.match(out.stdout, /ledger "orphan-pkg" publishes from "acme\/never-rostered", and no member names that repo/)
  } finally {
    fs.rmSync(f.root, { recursive: true, force: true })
  }
})

test('check-census: a private package is not owed a row, and a config read as text still joins', () => {
  const f = fixture({
    members: { acme: { repo: 'acme/acme-app' } },
    packages: { 'acme-app': { repo: 'acme/acme-app', tier: 'public', tree: '2.0.0', latest: '2.0.0', versions: 1, published: '2026-12-27', status: 'published' } },
    // not valid ESM on purpose: the import fails and the text fallback reads it
    treeConfig: "const site = { release: { packages: [ { dir: '.' }, { dir: 'lib/one' } ] } }\nmodule.exports = site\n",
  })
  try {
    fs.writeFileSync(path.join(f.tree, 'package.json'), JSON.stringify(ROOT_PKG))
    fs.writeFileSync(path.join(f.tree, 'lib', 'one', 'package.json'), JSON.stringify({ name: 'acme-one', version: '1.2.3', private: true }))
    const out = run(['--root', f.root, '--dir', f.trees])
    assert.equal(out.status, 0, out.stdout)
    assert.match(out.stdout, /CENSUS: PASS/)
  } finally {
    fs.rmSync(f.root, { recursive: true, force: true })
  }
})
