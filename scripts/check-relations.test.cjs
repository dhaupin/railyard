// check-relations.test.cjs - prove the roster->ledger join refuses a ghost.
//
// tresridge is optional here (the battery runs on a fresh clone with no
// install), so the case skips by name when no CLI is reachable and runs for
// real when one is. The refusal it must produce: a member that names a package
// the ledger does not carry.
const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const TOOL = path.join(__dirname, 'check-relations.cjs')
const cli = [
  path.join(__dirname, '..', 'node_modules', 'tresridge', 'bin', 'cli.mjs'),
  '/workspace/family/tresridge/bin/cli.mjs',
].find((p) => fs.existsSync(p))

const run = (args) => spawnSync(process.execPath, [TOOL, ...args], { encoding: 'utf8' })

test('check-relations: a member naming a package with no ledger row is refused', { skip: cli ? false : 'no tresridge CLI on this machine' }, () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-relations-'))
  try {
    const pack = path.join(root, 'packs', 'public', 'family')
    fs.mkdirSync(path.join(pack, 'members'), { recursive: true })
    fs.writeFileSync(path.join(pack, 'members', 'alpha.json'), JSON.stringify({ id: 'alpha', name: 'Alpha', npm: 'alpha-pkg', repo: 'acme/alpha' }))
    fs.mkdirSync(path.join(root, 'mounts'), { recursive: true })

    fs.writeFileSync(path.join(root, 'mounts', 'npm.json'), JSON.stringify({ packages: {} }, null, 2) + '\n')
    const bad = run(['--root', root, '--tresridge', cli])
    assert.equal(bad.status, 1, bad.stdout + bad.stderr)
    assert.match(bad.stdout, /dangling-ref/)
    assert.match(bad.stdout, /RELATIONS: FAIL/)

    fs.writeFileSync(path.join(root, 'mounts', 'npm.json'), JSON.stringify({
      packages: { 'alpha-pkg': { repo: 'acme/alpha', tier: 'public', tree: '1.0.0', latest: '1.0.0', versions: 1, published: '2026-12-27', status: 'published' } },
    }, null, 2) + '\n')
    const good = run(['--root', root, '--tresridge', cli])
    assert.equal(good.status, 0, good.stdout + good.stderr)
    assert.match(good.stdout, /RELATIONS: PASS/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('check-relations: a scoped package name joins through one sanitizer on both sides', { skip: cli ? false : 'no tresridge CLI on this machine' }, () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-relations-scoped-'))
  try {
    const pack = path.join(root, 'packs', 'public', 'family')
    fs.mkdirSync(path.join(pack, 'members'), { recursive: true })
    fs.writeFileSync(path.join(pack, 'members', 'part.json'), JSON.stringify({ id: 'part', name: 'Part', npm: '@acme/part', repo: 'acme/mono' }))
    fs.mkdirSync(path.join(root, 'mounts'), { recursive: true })
    fs.writeFileSync(path.join(root, 'mounts', 'npm.json'), JSON.stringify({
      packages: { '@acme/part': { repo: 'acme/mono', tier: 'public', tree: '0.4.0', latest: '0.4.0', versions: 1, published: '2026-12-27', status: 'published' } },
    }, null, 2) + '\n')
    const out = run(['--root', root, '--tresridge', cli])
    assert.equal(out.status, 0, out.stdout + out.stderr)
    assert.match(out.stdout, /RELATIONS: PASS/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
