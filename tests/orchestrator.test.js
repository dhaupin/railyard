'use strict'

// tests/orchestrator.test.js - the orchestrator's battery.
//
// Zero dependencies: node:test + node:assert, the same discipline the
// scripts/ battery keeps (railyard carries no package.json). The point is
// the same as the validator's self-test: a door that never refuses proves
// nothing, so every refusal path gets a case, and the three faces are held
// to the SAME verb table (the door parity law).
//
// Run: node --test tests/*.test.js

const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const registry = require(path.join(ROOT, 'lib', 'registry'))
const mounts = require(path.join(ROOT, 'lib', 'mounts'))
const errors = require(path.join(ROOT, 'lib', 'error'))
const { Ledger } = require(path.join(ROOT, 'lib', 'ledger'))
const { Api } = require(path.join(ROOT, 'lib', 'api'))
const verbs = require(path.join(ROOT, 'lib', 'verbs'))
const connectors = require(path.join(ROOT, 'lib', 'connectors'))
const mcp = require(path.join(ROOT, 'lib', 'mcp'))
const server = require(path.join(ROOT, 'lib', 'server'))

// A throwaway root: a fresh registry and the three tier dirs.
function tmpRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-orch-'))
  for (const tier of ['public', 'private', 'local']) fs.mkdirSync(path.join(root, 'mounts', tier), { recursive: true })
  fs.writeFileSync(path.join(root, 'mounts', 'state.json'), JSON.stringify({ schemaVersion: 1, updated: '2026-01-01', tiers: ['public', 'private', 'local'], mounts: { coreforge: { tier: 'public', tree: 'coreforge-staging/', repo: 'dhaupin/coreforge', boot: {} } } }, null, 2))
  return root
}

// Servers opened by the headless tests stay up until teardown. Closing one
// mid-file lets the OS hand its ephemeral port to the next server, and
// undici's keep-alive pool can then reuse a dead socket (a flake, not a
// bug in the door).
const servers = []
test.after(() => {
  for (const s of servers) {
    if (typeof s.closeAllConnections === 'function') s.closeAllConnections()
    s.close()
  }
})

function doorAt(root) {
  return new Api({ root, ledger: new Ledger() })
}

// --- error vocabulary -----------------------------------------------------

test('every code is namespaced railyard_ and unique', () => {
  const codes = Object.values(errors.CODES)
  for (const c of codes) assert.match(c, /^railyard_[a-z_]+$/, `code ${c} must be namespaced`)
  assert.strictEqual(new Set(codes).size, codes.length, 'codes must be unique')
})

test('asRefusal keeps a registered code and wraps a raw error', () => {
  const reg = errors.refuse(errors.CODES.MOUNT_UNKNOWN, { name: 'x' })
  assert.strictEqual(errors.asRefusal(reg).code, errors.CODES.MOUNT_UNKNOWN)
  const raw = errors.asRefusal(new Error('boom'))
  assert.strictEqual(raw.code, errors.CODES.TRANSPORT_FAILED)
  assert.strictEqual(raw.details.cause, 'Error')
})

// --- registry -------------------------------------------------------------

test('registry.read refuses a missing file typed', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-empty-'))
  assert.throws(() => registry.read(root), (e) => e.code === errors.CODES.REGISTRY_MISSING)
})

test('registry.validate refuses a bad tier by name', () => {
  assert.throws(
    () => registry.validate({ schemaVersion: 1, tiers: ['public'], mounts: { x: { tier: 'shadow', tree: 't/', repo: 'dhaupin/x' } } }),
    (e) => e.code === errors.CODES.TIER_UNKNOWN && e.details.tier === 'shadow',
  )
})

test('registry.list sorts by name and reports tiers', () => {
  const root = tmpRoot()
  const r = registry.list(root)
  assert.strictEqual(r.mounts.length, 1)
  assert.strictEqual(r.mounts[0].name, 'coreforge')
  assert.deepStrictEqual(r.tiers, ['public', 'private', 'local'])
})

test('registry.status reports landed as a state, not a failure', () => {
  const root = tmpRoot()
  const s = registry.status('coreforge', root)
  assert.strictEqual(s.landed, false, 'no boot dir yet -> landed false, still ok')
  fs.mkdirSync(path.join(root, 'mounts', 'public', 'coreforge', 'boot'), { recursive: true })
  assert.strictEqual(registry.status('coreforge', root).landed, true)
})

test('registry.addRow refuses duplicate, bad name, and rename split', () => {
  const state = { schemaVersion: 1, tiers: ['public', 'private', 'local'], mounts: { coreforge: { tier: 'public', tree: 't/', repo: 'dhaupin/coreforge' } } }
  assert.throws(() => registry.addRow(structuredClone(state), { name: 'coreforge', tier: 'public' }), (e) => e.code === errors.CODES.MOUNT_EXISTS)
  assert.throws(() => registry.addRow(structuredClone(state), { name: 'Bad_Name', tier: 'public' }), (e) => e.code === errors.CODES.NAME_INVALID)
  assert.throws(() => registry.addRow(structuredClone(state), { name: 'flowforge', tier: 'public' }), (e) => e.code === errors.CODES.RENAME_SPLIT)
})

// --- mounts (the mount-brain tier) ----------------------------------------

test('mounts.ensureBoot makes the three carry dirs', () => {
  const root = tmpRoot()
  mounts.ensureBoot(root, 'public', 'demo')
  for (const sub of mounts.BOOT_SUBDIRS) {
    assert.ok(fs.existsSync(path.join(root, 'mounts', 'public', 'demo', 'boot', sub)), `${sub} dir must exist`)
  }
})

test('mounts.stones discovers only the p_ convention', () => {
  const root = tmpRoot()
  const stoneDir = path.join(mounts.ensureBoot(root, 'public', 'demo'), 'stone')
  fs.writeFileSync(path.join(stoneDir, 'pilot-p_hangar2026.svg'), '')
  fs.writeFileSync(path.join(stoneDir, 'not-a-stone.svg'), '')
  fs.writeFileSync(path.join(stoneDir, '.hidden'), '')
  const found = mounts.stones(root, 'public', 'demo')
  assert.deepStrictEqual(found, [{ agent: 'pilot', password: 'hangar2026', file: 'pilot-p_hangar2026.svg' }])
})

test('mounts.parseStone returns null on a non-stone, never throws', () => {
  assert.strictEqual(mounts.parseStone('plain.svg'), null)
  assert.deepStrictEqual(mounts.parseStone('flint-p_sparkstone-2026.svg'), { agent: 'flint', password: 'sparkstone-2026', file: 'flint-p_sparkstone-2026.svg' })
})

// --- ledger ---------------------------------------------------------------

test('ledger chains and verifies', () => {
  const led = new Ledger()
  led.append('mount.add', { mount: { name: 'a' } })
  led.append('mount.add', { mount: { name: 'b' } })
  const v = led.verify()
  assert.strictEqual(v.ok, true)
  assert.strictEqual(v.entries, 2)
})

test('ledger.verify catches a tampered entry', () => {
  const led = new Ledger()
  led.append('mount.add', { mount: { name: 'a' } })
  led.append('mount.add', { mount: { name: 'b' } })
  led.entries[0].mount.name = 'tampered'
  assert.strictEqual(led.verify().ok, false)
})

test('a grant spends exactly once', () => {
  const led = new Ledger()
  const grant = { id: 'g1', kind: 'scoped', scope: 'stamp' }
  led.spendGrant(grant, 'stamp')
  assert.throws(() => led.spendGrant(grant, 'stamp'), (e) => e.code === errors.CODES.GRANT_SPENT)
})

test('a durable ledger refuses a grant spent by another process', () => {
  // Two ledgers over the SAME file stand in for two CLI invocations: the
  // first spends, the second must see the spend on disk and refuse. This is
  // the paid-gate guarantee - an in-memory spend would let a grant be
  // replayed by the next process.
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-ledger-')), 'ledger.json')
  const first = new Ledger({ file })
  const grant = { id: 'g-durable', kind: 'scoped', scope: 'stamp' }
  first.spendGrant(grant, 'stamp')
  const second = new Ledger({ file })
  assert.throws(() => second.spendGrant(grant, 'stamp'), (e) => e.code === errors.CODES.GRANT_SPENT)
  assert.strictEqual(second.verify().ok, true, 'the chain still verifies across processes')
})

// --- the gate flow --------------------------------------------------------

test('gates.flow runs in order and the first refusal wins', () => {
  const gates = require(path.join(ROOT, 'lib', 'gates'))
  const seen = []
  const run = gates.flow([
    (input, state) => { seen.push('a'); state.a = 1 },
    () => { throw errors.refuse(errors.CODES.INPUT_INVALID, { at: 'b' }) },
    () => { seen.push('c') },
  ])
  assert.throws(() => run({}, {}), (e) => e.code === errors.CODES.INPUT_INVALID && e.details.at === 'b')
  assert.deepStrictEqual(seen, ['a'], 'the gate after the refusal never runs')
})

// --- the door -------------------------------------------------------------

test('door refuses an unknown verb with the known list', () => {
  const r = doorAt(tmpRoot()).execute('nope')
  assert.strictEqual(r.ok, false)
  assert.strictEqual(r.error.code, errors.CODES.INPUT_INVALID)
  assert.ok(Array.isArray(r.error.details.known))
})

test('door never throws: a bad registry comes back as a refusal', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-bad-'))
  const r = doorAt(root).execute('mount.list')
  assert.strictEqual(r.ok, false)
  assert.strictEqual(r.error.code, errors.CODES.REGISTRY_MISSING)
})

test('mount.add needs confirm, then writes the row, boot space, and a ledger row', () => {
  const root = tmpRoot()
  const door = doorAt(root)
  assert.strictEqual(door.execute('mount.add', { name: 'demo', tier: 'public' }).error.code, errors.CODES.CONFIRM_REQUIRED)
  const ok = door.execute('mount.add', { name: 'demo', tier: 'public', confirm: true })
  assert.strictEqual(ok.ok, true)
  assert.ok(fs.existsSync(path.join(root, 'mounts', 'public', 'demo', 'boot', 'stone')))
  assert.ok(registry.read(root).mounts.demo, 'row written')
  assert.strictEqual(door.execute('ledger.list').entries.length, 1, 'one ledger row')
})

test('stamp needs a grant and refuses a wrong scope', () => {
  const door = doorAt(tmpRoot())
  assert.strictEqual(door.execute('stamp', { dir: '/tmp/x', confirm: true }).error.code, errors.CODES.GRANT_MISSING)
  assert.strictEqual(door.execute('stamp', { dir: '/tmp/x', confirm: true, grant: { id: 'g', kind: 'k', scope: 'other' } }).error.code, errors.CODES.GRANT_SCOPE)
})

test('stamp does not spend a grant when an earlier gate refuses', () => {
  const door = doorAt(tmpRoot())
  door.execute('stamp', { dir: '/tmp/x', confirm: true, grant: { id: 'g-keep', kind: 'scoped', scope: 'other' } })
  assert.strictEqual(door.execute('ledger.list').entries.length, 0, 'a refused stamp writes nothing, so the grant is not burned')
})

test('the cli connector reports a missing tool and refuses typed', () => {
  const { CliConnector } = require(path.join(ROOT, 'lib', 'connectors', 'cli'))
  const cli = new CliConnector({ monoforge: 'railyard-no-such-bin-xyz' })
  assert.strictEqual(cli.has('monoforge'), false)
  assert.throws(() => cli.exec('forge.harness', { verb: 'new', dir: '/tmp/x' }), (e) => e.code === errors.CODES.CONNECTOR_UNAVAILABLE)
})

test('stamp refuses typed when the forge leg is absent (never burns the grant)', () => {
  // Force the cli connector's monoforge to a bin that cannot exist, so the
  // forge-reachable gate refuses before the spend. Environment-independent:
  // a machine WITH monoforge installed still sees the same typed refusal.
  const root = tmpRoot()
  const { CliConnector } = require(path.join(ROOT, 'lib', 'connectors', 'cli'))
  const original = connectors.FACTORIES.cli
  connectors.FACTORIES.cli = () => new CliConnector({ monoforge: 'railyard-no-such-bin-xyz' })
  try {
    const door = doorAt(root)
    const r = door.execute('stamp', { dir: '/tmp/x', confirm: true, grant: { id: 'g-absent', kind: 'scoped', scope: 'stamp' } })
    assert.strictEqual(r.error.code, errors.CODES.CONNECTOR_UNAVAILABLE)
    assert.strictEqual(door.execute('ledger.list').entries.length, 0, 'the grant was not spent')
  } finally {
    connectors.FACTORIES.cli = original
  }
})

test('ferry is declared and refuses typed (honest absence)', () => {
  const r = doorAt(tmpRoot()).execute('ferry', {})
  assert.strictEqual(r.ok, false)
  assert.strictEqual(r.error.code, errors.CODES.NOT_IMPLEMENTED)
})

// --- create (the coreforge site-shell leg) --------------------------------

test('create needs confirm, a dir, and the identity before any grant is touched', () => {
  const door = doorAt(tmpRoot())
  const grant = { id: 'c-1', kind: 'scoped', scope: 'create' }
  assert.strictEqual(door.execute('create', { dir: '/tmp/x', name: 'a', url: 'https://a', repo: 'r', grant }).error.code, errors.CODES.CONFIRM_REQUIRED)
  assert.strictEqual(door.execute('create', { name: 'a', url: 'https://a', repo: 'r', grant, confirm: true }).error.code, errors.CODES.INPUT_INVALID)
  assert.strictEqual(door.execute('create', { dir: '/tmp/x', url: 'https://a', repo: 'r', grant, confirm: true }).error.code, errors.CODES.INPUT_INVALID)
  assert.strictEqual(door.execute('create', { dir: '/tmp/x', name: 'a', repo: 'r', grant, confirm: true }).error.code, errors.CODES.INPUT_INVALID)
  assert.strictEqual(door.execute('create', { dir: '/tmp/x', name: 'a', url: 'https://a', grant, confirm: true }).error.code, errors.CODES.INPUT_INVALID)
})

test('create needs a grant and refuses a wrong scope, spending nothing', () => {
  const door = doorAt(tmpRoot())
  assert.strictEqual(door.execute('create', { dir: '/tmp/x', name: 'a', url: 'https://a', repo: 'r', confirm: true }).error.code, errors.CODES.GRANT_MISSING)
  const wrong = door.execute('create', { dir: '/tmp/x', name: 'a', url: 'https://a', repo: 'r', confirm: true, grant: { id: 'c-2', kind: 'k', scope: 'other' } })
  assert.strictEqual(wrong.error.code, errors.CODES.GRANT_SCOPE)
  assert.strictEqual(door.execute('ledger.list').entries.length, 0, 'a refused create writes nothing, so the grant is not burned')
})

test('create refuses typed when the shell forge is absent (never burns the grant)', () => {
  // Force the cli connector's coreforge to a bin that cannot exist, so the
  // forge-reachable gate refuses before the spend. Environment-independent:
  // a machine WITH coreforge installed still sees the same typed refusal.
  const root = tmpRoot()
  const { CliConnector } = require(path.join(ROOT, 'lib', 'connectors', 'cli'))
  const original = connectors.FACTORIES.cli
  connectors.FACTORIES.cli = () => new CliConnector({ coreforge: 'railyard-no-such-bin-xyz' })
  try {
    const door = doorAt(root)
    const r = door.execute('create', { dir: '/tmp/x', name: 'a', url: 'https://a', repo: 'r', confirm: true, grant: { id: 'c-absent', kind: 'scoped', scope: 'create' } })
    assert.strictEqual(r.error.code, errors.CODES.CONNECTOR_UNAVAILABLE)
    assert.strictEqual(door.execute('ledger.list').entries.length, 0, 'the grant was not spent')
  } finally {
    connectors.FACTORIES.cli = original
  }
})

test('create delegates to coreforge when present (a real shell stamp, else honest absence)', () => {
  const { CliConnector } = require(path.join(ROOT, 'lib', 'connectors', 'cli'))
  const haveForge = new CliConnector().has('coreforge')
  const root = tmpRoot()
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-create-'))
  // A file-backed ledger, as the real door's shared() uses: the grant spend
  // must survive into a later door (the paid-gate guarantee).
  const ledgerFile = path.join(root, 'mounts', 'ledger.json')
  const door = new Api({ root, ledger: new Ledger({ file: ledgerFile }) })
  const r = door.execute('create', { dir, name: 'widgetco', url: 'https://widgetco.example', repo: 'https://github.com/widgetco/widgetco', confirm: true, grant: { id: 'c-real', kind: 'scoped', scope: 'create' } })
  if (haveForge) {
    assert.strictEqual(r.ok, true, JSON.stringify(r.error || r))
    assert.ok(r.files > 0, 'the shell stamped files')
    assert.ok(fs.existsSync(path.join(dir, 'site.config.js')), 'the identity landed')
    assert.match(r.receipt, /^sha256:/)
    // The grant is spent durably: a replay refuses in a later door.
    const replay = new Api({ root, ledger: new Ledger({ file: ledgerFile }) }).execute('create', { dir, name: 'widgetco', url: 'https://widgetco.example', repo: 'https://github.com/widgetco/widgetco', confirm: true, grant: { id: 'c-real', kind: 'scoped', scope: 'create' } })
    assert.strictEqual(replay.error.code, errors.CODES.GRANT_SPENT)
  } else {
    // No coreforge here: the forge-reachable gate refuses typed and writes nothing.
    assert.strictEqual(r.error.code, errors.CODES.CONNECTOR_UNAVAILABLE)
    assert.strictEqual(door.execute('ledger.list').entries.length, 0)
  }
})

test('the cli connector speaks forge.create and forge.siteDoctor, refusing an unknown verb', () => {
  const { CliConnector } = require(path.join(ROOT, 'lib', 'connectors', 'cli'))
  const cli = new CliConnector({ coreforge: 'railyard-no-such-bin-xyz' })
  assert.strictEqual(cli.has('coreforge'), false)
  assert.throws(() => cli.exec('forge.create', { dir: '/tmp/x', name: 'a', url: 'https://a', repo: 'r' }), (e) => e.code === errors.CODES.CONNECTOR_UNAVAILABLE)
  assert.throws(() => cli.exec('forge.siteDoctor', { dir: '/tmp/x' }), (e) => e.code === errors.CODES.CONNECTOR_UNAVAILABLE)
  assert.throws(() => cli.exec('forge.nope', {}), (e) => e.code === errors.CODES.NOT_IMPLEMENTED)
})

test('create accepts the identity as an answers object or a site path (the full surface)', () => {
  const { CliConnector } = require(path.join(ROOT, 'lib', 'connectors', 'cli'))
  if (!new CliConnector().has('coreforge')) return // honest skip: no forge here
  const root = tmpRoot()
  const door = new Api({ root, ledger: new Ledger({ file: path.join(root, 'mounts', 'ledger.json') }) })
  const answers = {
    name: 'acme',
    url: 'https://acme.creadev.org',
    repo: 'https://github.com/acme/acme',
    docsHost: 'https://docs.creadev.org',
    docsBaseurl: '/acme',
    makerLabel: 'acme',
    wordmarkAccent: 'ac',
    wordmarkRest: 'me',
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-answers-'))
  const r = door.execute('create', { dir, answers, confirm: true, grant: { id: 'a-1', kind: 'scoped', scope: 'create' } })
  assert.strictEqual(r.ok, true, JSON.stringify(r.error || r))
  assert.strictEqual(r.name, 'acme')
  assert.ok(r.answers.endsWith('site.json'), 'the answers were staged as the forge answer file')
  // The full surface reached the identity file - not just the three flags.
  const cfg = fs.readFileSync(path.join(dir, 'site.config.js'), 'utf8')
  assert.match(cfg, /wordmark/)
  assert.match(cfg, /acme\.creadev\.org/)
})

test('create refuses an empty identity before the spend, and never stages without a dir', () => {
  const door = doorAt(tmpRoot())
  const noId = door.execute('create', { dir: '/tmp/x', confirm: true, grant: { id: 'e-1', kind: 'k', scope: 'create' } })
  assert.strictEqual(noId.error.code, errors.CODES.INPUT_INVALID)
  assert.deepStrictEqual(noId.error.details.fields, ['name', 'url', 'repo'])
  assert.strictEqual(door.execute('ledger.list').entries.length, 0, 'nothing spent')
})

test('the cli connector stages answers, refusing a clobber without force', () => {
  const { CliConnector } = require(path.join(ROOT, 'lib', 'connectors', 'cli'))
  const cli = new CliConnector({ coreforge: 'railyard-no-such-bin-xyz' })
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-stage-'))
  fs.writeFileSync(path.join(dir, 'site.json'), '{}')
  assert.throws(() => cli.exec('forge.create', { dir, answers: { name: 'a' } }), (e) => e.code === errors.CODES.INPUT_INVALID)
})

// --- connectors -----------------------------------------------------------

test('connectors.get refuses an unknown connector', () => {
  assert.throws(() => connectors.get('nope'), (e) => e.code === errors.CODES.CONNECTOR_UNKNOWN)
})

test('connectors.status reports each connector without crashing on absence', () => {
  const s = connectors.status()
  assert.ok(Array.isArray(s) && s.length >= 2)
  for (const c of s) assert.strictEqual(typeof c.available, 'boolean')
})

test('cli connector refuses an unknown verb typed', () => {
  assert.throws(() => connectors.get('cli').exec('forge.nope', {}), (e) => e.code === errors.CODES.NOT_IMPLEMENTED)
})

// --- door parity (the law) ------------------------------------------------

test('the MCP tool surface equals the verb catalog', () => {
  const names = mcp.tools().map((t) => t._verb).sort()
  assert.deepStrictEqual(names, verbs.names())
})

test('MCP tools/call and the CLI door agree on the same verb', () => {
  const root = tmpRoot()
  const door = doorAt(root)
  const direct = door.execute('mount.list')
  const viaMcp = mcp.callTool('railyard_mount_list', {}, door)
  const parsed = JSON.parse(viaMcp.content[0].text)
  assert.deepStrictEqual(parsed.mounts, direct.mounts)
})

test('MCP handle refuses an unknown tool and answers initialize', () => {
  const door = doorAt(tmpRoot())
  assert.strictEqual(mcp.handle({ jsonrpc: '2.0', id: 1, method: 'initialize' }, door).result.serverInfo.name, 'railyard')
  assert.strictEqual(mcp.handle({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'railyard_nope' } }, door).error.code, -32601)
})

test('the headless door serves the same record as the CLI door', async () => {
  const root = tmpRoot()
  const door = doorAt(root).setMode('headless')
  const { server: srv, url } = await server.listen({ port: 0, host: '127.0.0.1', door })
  servers.push(srv)
  const direct = door.execute('mount.list')
  const overHttp = await (await fetch(url + '/api/mounts')).json()
  assert.deepStrictEqual(overHttp.mounts, direct.mounts)
  const health = await (await fetch(url + '/api/health')).json()
  assert.strictEqual(health.ok, true)
})

test('the headless execute endpoint returns 422 on a refusal', async () => {
  const door = doorAt(tmpRoot()).setMode('headless')
  const { server: srv, url } = await server.listen({ port: 0, host: '127.0.0.1', door })
  servers.push(srv)
  const res = await fetch(url + '/api/execute', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ verb: 'mount.status', input: { name: 'ghost' } }) })
  assert.strictEqual(res.status, 422)
  assert.strictEqual((await res.json()).error.code, errors.CODES.MOUNT_UNKNOWN)
})

// --- the adapter ----------------------------------------------------------

test('the vant adapter execs the same door', () => {
  const { VantAdapter } = require(path.join(ROOT, 'lib', 'adapters', 'vant'))
  const door = doorAt(tmpRoot())
  const adapter = new VantAdapter({ door })
  assert.deepStrictEqual(adapter.exec('mount.list').mounts, door.execute('mount.list').mounts)
  assert.strictEqual(adapter.verbs().length, verbs.names().length)
})

// --- family (the canonical roster; govstruct is the frame) ----------------

const familyMod = require(path.join(ROOT, 'lib', 'family'))

const ALPHA = {
  id: 'alpha',
  name: 'Alpha',
  role: 'arm',
  url: 'https://alpha.example',
  repo: 'acme/alpha',
  npm: null,
  aliases: [],
  home: null,
  blurb: 'a',
  icon: 'alpha',
  order: 1,
  status: 'Live',
  section: 'open-source',
  needs: [],
  grants: [],
}

function familyRoot() {
  const root = tmpRoot()
  const pack = path.join(root, 'packs', 'public', 'family')
  fs.mkdirSync(path.join(pack, 'members'), { recursive: true })
  fs.mkdirSync(path.join(pack, 'compliance'), { recursive: true })
  fs.writeFileSync(path.join(pack, 'pack.json'), JSON.stringify({
    schemaVersion: 1,
    name: 'family',
    description: 'The acme family.',
    version: '1.0.0',
    entry: 'index.js',
    implements: 'packstruct@1',
  }, null, 2))
  fs.writeFileSync(path.join(pack, 'index.js'), "module.exports = { family: { name: 'acme' }, members: [], compliance: [] }\n")
  fs.writeFileSync(path.join(pack, 'family.json'), JSON.stringify({
    schemaVersion: 1,
    family: { name: 'acme', title: 'The acme family', github: 'acme' },
    members: { dir: 'members' },
    compliance: { dir: 'compliance' },
    surfaces: { apps: 'apps.json', registry: 'registry.json' },
  }, null, 2))
  fs.writeFileSync(path.join(pack, 'members', 'alpha.json'), JSON.stringify(ALPHA, null, 2))
  fs.writeFileSync(path.join(pack, 'compliance', 'alpha.json'), JSON.stringify({ id: 'alpha', engines: { node: '>=20' } }, null, 2))
  return root
}

// A stand-in frame: it answers the two delegations railyard routes.
const FRAME_STUB = [
  '#!/usr/bin/env node',
  'const a = process.argv.slice(2)',
  "if (a[0] === 'doctor') { console.log(JSON.stringify({ schema: 1, mode: 'doctor', ok: true, refusals: [], report: { memberCount: 1 } })); process.exit(0) }",
  "if (a[0] === 'render') { console.log('<!-- stub surface ' + (a[1] || '') + ' -->'); process.exit(0) }",
  'process.exit(0)',
  '',
].join('\n')

function stubFrame() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-frame-'))
  const bin = path.join(dir, 'govstruct')
  fs.writeFileSync(bin, FRAME_STUB)
  fs.chmodSync(bin, 0o755)
  return bin
}

function withFrame(bin, fn) {
  const { CliConnector } = require(path.join(ROOT, 'lib', 'connectors', 'cli'))
  const original = connectors.FACTORIES.cli
  connectors.FACTORIES.cli = () => new CliConnector({ govstruct: bin })
  try {
    return fn()
  } finally {
    connectors.FACTORIES.cli = original
  }
}

test('family.list answers from the canonical roster', () => {
  const r = doorAt(familyRoot()).execute('family.list')
  assert.strictEqual(r.ok, true)
  assert.strictEqual(r.count, 1)
  assert.strictEqual(r.members[0].id, 'alpha')
  assert.strictEqual(r.family.github, 'acme')
})

test('family.status refuses an unknown member typed', () => {
  const r = doorAt(familyRoot()).execute('family.status', { id: 'ghost' })
  assert.strictEqual(r.ok, false)
  assert.strictEqual(r.error.code, errors.CODES.FAMILY_UNKNOWN)
})

test('family.add needs confirm, refuses a duplicate, and writes', () => {
  const root = familyRoot()
  const door = doorAt(root)
  assert.strictEqual(door.execute('family.add', { member: ALPHA }).error.code, errors.CODES.CONFIRM_REQUIRED)
  assert.strictEqual(door.execute('family.add', { member: ALPHA, confirm: true }).error.code, errors.CODES.FAMILY_EXISTS)
  const beta = { ...ALPHA, id: 'beta', name: 'Beta', url: 'https://beta.example', repo: 'acme/beta', order: 2 }
  const r = door.execute('family.add', { member: beta, confirm: true })
  assert.strictEqual(r.ok, true)
  assert.ok(fs.existsSync(path.join(root, 'packs', 'public', 'family', 'members', 'beta.json')))
})

test('family.add refuses a member whose url is not https', () => {
  const r = doorAt(familyRoot()).execute('family.add', { member: { ...ALPHA, id: 'beta', url: 'http://beta.example' }, confirm: true })
  assert.strictEqual(r.ok, false)
  assert.strictEqual(r.error.code, errors.CODES.FAMILY_INVALID)
})

test('family.update needs confirm, refuses an unknown id, and merges fields', () => {
  const root = familyRoot()
  const door = doorAt(root)
  assert.strictEqual(door.execute('family.update', { id: 'alpha', member: { name: 'A2' } }).error.code, errors.CODES.CONFIRM_REQUIRED)
  assert.strictEqual(door.execute('family.update', { id: 'ghost', member: { name: 'G' }, confirm: true }).error.code, errors.CODES.FAMILY_UNKNOWN)
  const r = door.execute('family.update', { id: 'alpha', member: { name: 'Alpha Two' }, confirm: true })
  assert.strictEqual(r.ok, true)
  assert.strictEqual(familyMod.status('alpha', root).member.name, 'Alpha Two')
})

test('family.validate refuses an id that does not match its filename', () => {
  const root = familyRoot()
  fs.writeFileSync(path.join(root, 'packs', 'public', 'family', 'members', 'alpha.json'), JSON.stringify({ ...ALPHA, id: 'beta' }, null, 2))
  const v = familyMod.validate(root)
  assert.strictEqual(v.ok, false)
  assert.ok(v.findings.some((f) => f.code === errors.CODES.FAMILY_ID_INVALID))
})

test('family.sync needs confirm and materializes a frame workspace', () => {
  const root = familyRoot()
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-sync-'))
  fs.mkdirSync(path.join(target, 'members'), { recursive: true })
  fs.writeFileSync(path.join(target, 'members', 'ghost.json'), '{}')
  const door = doorAt(root)
  assert.strictEqual(door.execute('family.sync', { dir: target }).error.code, errors.CODES.CONFIRM_REQUIRED)
  const r = door.execute('family.sync', { dir: target, confirm: true })
  assert.strictEqual(r.ok, true)
  assert.ok(fs.existsSync(path.join(target, 'govstruct.config.json')))
  assert.ok(fs.existsSync(path.join(target, 'members', 'alpha.json')))
  assert.ok(fs.existsSync(path.join(target, 'compliance', 'alpha.json')))
  assert.ok(!fs.existsSync(path.join(target, 'members', 'ghost.json')), 'a removed member must not linger')
  assert.ok(r.removed.includes(path.join('members', 'ghost.json')))
  assert.ok(r.written.includes('family.generated.json'))
  const sidecar = JSON.parse(fs.readFileSync(path.join(target, 'family.generated.json'), 'utf8'))
  assert.strictEqual(sidecar.checksum, familyMod.workspaceChecksum(target))
  assert.strictEqual(sidecar.members, 1)
  assert.strictEqual(sidecar.compliance, 1)
})

test('a hand edit after sync changes the workspace checksum', () => {
  const root = familyRoot()
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-sync-'))
  doorAt(root).execute('family.sync', { dir: target, confirm: true })
  const sidecar = JSON.parse(fs.readFileSync(path.join(target, 'family.generated.json'), 'utf8'))
  const member = path.join(target, 'members', 'alpha.json')
  fs.writeFileSync(member, JSON.stringify({ ...ALPHA, name: 'Hand Edited' }, null, 2))
  assert.notStrictEqual(familyMod.workspaceChecksum(target), sidecar.checksum)
})

test('family.doctor delegates to the frame and reports its record', () => {
  withFrame(stubFrame(), () => {
    const r = doorAt(familyRoot()).execute('family.doctor')
    assert.strictEqual(r.ok, true)
    assert.strictEqual(r.doctor.mode, 'doctor')
    assert.strictEqual(r.family.members, 1)
  })
})

test('family.render returns the frame bytes for the surface', () => {
  withFrame(stubFrame(), () => {
    const r = doorAt(familyRoot()).execute('family.render', { surface: 'apps' })
    assert.strictEqual(r.ok, true)
    assert.match(r.body, /stub surface apps/)
  })
})

test('family.doctor refuses typed when the frame is not installed', () => {
  withFrame('railyard-no-such-bin-xyz', () => {
    const r = doorAt(familyRoot()).execute('family.doctor')
    assert.strictEqual(r.ok, false)
    assert.strictEqual(r.error.code, errors.CODES.CONNECTOR_UNAVAILABLE)
  })
})
