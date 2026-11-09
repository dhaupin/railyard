'use strict'

// lib/verbs.js - the verb catalog: railyard's door.
//
// One table, three faces. Every verb is declared here once with a class
// (read or write), a summary, and a handler. The CLI, the MCP server, and
// the headless HTTP door all project THIS table (lib/api.js). A verb is
// never re-implemented per door (vant's lib/api.js law: "same interface for
// CLI, MCP, or headless").
//
// A read verb answers from the yard's own truth surfaces (the registry, the
// ledger) and never invents. A write verb runs the gates in order and, on
// any refusal, writes nothing.

const path = require('path')
const registry = require('./registry')
const mounts = require('./mounts')
const ledgerMod = require('./ledger')
const connectors = require('./connectors')
const gates = require('./gates')
const { CODES, refuse } = require('./error')

// --- read verbs -----------------------------------------------------------

function mountList(input, ctx) {
  return registry.list(ctx.root)
}

function mountStatus(input, ctx) {
  const row = registry.status(input.name, ctx.root)
  const boot = mounts.boot(ctx.root, row.tier, row.name || input.name)
  const stones = mounts.stones(ctx.root, row.tier, input.name)
  return { ...row, boot: { ...row.boot, ...boot }, stones }
}

function connectorList(input, ctx) {
  return { connectors: connectors.status() }
}

function ledgerList(input, ctx) {
  const led = ctx.ledger || ledgerMod.shared()
  return { head: led.head(), entries: led.entries }
}

function ledgerVerify(input, ctx) {
  const led = ctx.ledger || ledgerMod.shared()
  return led.verify()
}

// doctor.fleet - the fleet-scale reader (PRD 8.6, G13). Today it reports
// the yard's own surfaces: registry shape, mount landed state, boot
// inventory. The per-repo forge doctor stays the authority; this is the
// yard's page. A forge-doctor read is delegated through the cli connector
// when it is available and a repo is given.
function doctorFleet(input, ctx) {
  const problems = []
  const rows = registry.list(ctx.root)
  const mountsReport = []
  for (const row of rows.mounts) {
    const boot = mounts.boot(ctx.root, row.tier, row.name)
    mountsReport.push({
      name: row.name,
      tier: row.tier,
      repo: row.repo,
      landed: boot.exists,
      tars: boot.tars.length,
      stoneFiles: boot.stoneFiles.length,
    })
  }
  let forge = null
  if (input.repo) {
    try {
      forge = connectors.get('cli').exec('forge.doctor', { dir: input.repo })
    } catch (err) {
      forge = { ok: false, code: err.code, message: err.message }
    }
  }
  return {
    ok: problems.length === 0,
    root: path.relative(process.cwd(), ctx.root) || '.',
    registry: { schemaVersion: rows.schemaVersion, updated: rows.updated, tiers: rows.tiers, count: rows.mounts.length },
    mounts: mountsReport,
    forge,
    problems,
  }
}

// --- write verbs ----------------------------------------------------------

// mount.add - register a mount. Gates in order: confirm, name/tier shape,
// not a duplicate, no rename split, then write the registry and create the
// boot carry space. A refusal writes nothing.
const mountAddGates = gates.flow([
  gates.confirm('mount.add'),
  gates.requireField('mount.add', 'name'),
  gates.requireField('mount.add', 'tier'),
])

function mountAdd(input, ctx) {
  const state = mountAddGates(input, ctx)
  const registryState = registry.read(ctx.root)
  const next = registry.addRow(registryState, {
    name: input.name,
    tier: input.tier,
    tree: input.tree || `${input.name}-staging/`,
    repo: input.repo || `dhaupin/${input.name}`,
    boot: input.boot || {},
  })
  const madeTiers = mounts.ensureTiers(ctx.root, next.tiers)
  const bootPath = mounts.ensureBoot(ctx.root, input.tier, input.name)
  const file = registry.write(next, ctx.root)
  const entry = state.ledger.append('mount.add', { mount: { name: input.name, tier: input.tier, tree: next.mounts[input.name].tree, repo: next.mounts[input.name].repo } })
  return { ok: true, name: input.name, tier: input.tier, registry: path.relative(ctx.root, file), boot: path.relative(ctx.root, bootPath), madeTiers, receipt: entry.hash }
}

// stamp - mint -> doctor -> register, refused typed at every gate (PRD 6).
// The mint is the forge's job (monoforge harness); this verb delegates it.
// The gate order is deliberate: the forge-reachable gate sits BEFORE the
// spend, because a grant is single-use and a stamp that never ran must not
// burn it. Only the mint write follows the spend.
const stampGates = gates.flow([
  gates.confirm('stamp'),
  gates.requireField('stamp', 'dir'),
  gates.requireGrant('stamp'),
  gates.grantScope('stamp', ['stamp', '*']),
  gates.connectorTool('stamp', 'cli', 'monoforge'),
  gates.spendGrant('stamp'),
])

function stamp(input, ctx) {
  const state = stampGates(input, ctx)
  let forge
  try {
    forge = state.connector.exec('forge.harness', { verb: 'new', dir: input.dir, grant: input.grant })
  } catch (err) {
    throw refuse(CODES.DOCTOR_REFUSED, { verb: 'stamp', reason: err.code || err.message })
  }
  const receipt = state.ledger.append('stamp', { dir: input.dir, gate: forge.record ? forge.record.verdicts : null, grant: { id: input.grant.id, kind: input.grant.kind, scope: input.grant.scope } })
  return { ok: !!forge.ok, receipt: receipt.hash, gate: forge.record || null }
}

// create - stamp the site shell into a repo (the coreforge leg). The mint
// here is coreforge's `create`; this verb delegates it exactly as `stamp`
// delegates monoforge. The gate order mirrors stamp's, with the identity
// the shell needs: confirm, dir, name/url/repo, grant present, grant in
// scope, forge reachable, spend. The forge-reachable gate sits BEFORE the
// spend, because a grant is single-use and a create that never ran must not
// burn it. Only the shell write follows the spend.
const createGates = gates.flow([
  gates.confirm('create'),
  gates.requireField('create', 'dir'),
  gates.requireIdentity('create'),
  gates.requireGrant('create'),
  gates.grantScope('create', ['create', 'stamp', '*']),
  gates.connectorTool('create', 'cli', 'coreforge'),
  gates.spendGrant('create'),
])

function create(input, ctx) {
  const state = createGates(input, ctx)
  const forge = state.connector.exec('forge.create', {
    dir: input.dir,
    name: input.name,
    url: input.url,
    repo: input.repo,
    org: input.org,
    author: input.author,
    answers: input.answers,
    site: input.site,
    force: input.force,
  })
  const receipt = state.ledger.append('create', {
    dir: input.dir,
    identity: input.answers ? { source: 'answers', name: input.answers.name, url: input.answers.url, repo: input.answers.repo } : input.site ? { source: 'site', site: input.site } : { name: input.name, url: input.url, repo: input.repo },
    files: forge.files,
    grant: { id: input.grant.id, kind: input.grant.kind, scope: input.grant.scope },
  })
  return { ok: !!forge.ok, name: input.name || (input.answers && input.answers.name) || null, dir: input.dir, files: forge.files, skipped: forge.skipped, answers: forge.answers || null, receipt: receipt.hash, forge: { code: forge.code, stdout: forge.stdout, stderr: forge.stderr } }
}

// ferry - move a payload from the old home to the new (the delegation).
// Declared, not yet wired: the honest absence is a typed refusal naming the
// missing leg, never a silent no-op.
function ferry(input, ctx) {
  throw refuse(CODES.NOT_IMPLEMENTED, {
    verb: 'ferry',
    reason: 'the tar-to-mount ferry is monoforge\'s leg (PRD 8.5); the railyard side (resolve boot, land bytes, append the ledger row) lands next',
  })
}

// --- the catalog ----------------------------------------------------------

const VERBS = {
  'mount.list': { class: 'read', summary: 'the roster a UI or agent renders verbatim', handler: mountList },
  'mount.status': { class: 'read', summary: 'one mount: tier, tree, repo, boot contents, landed state, stones', handler: mountStatus },
  'connector.list': { class: 'read', summary: 'every connector and whether its tool is present', handler: connectorList },
  'ledger.list': { class: 'read', summary: 'the audit chain (entries + head)', handler: ledgerList },
  'ledger.verify': { class: 'read', summary: 'walk the chain and confirm every link', handler: ledgerVerify },
  'doctor.fleet': { class: 'read', summary: 'the yard page: registry, mounts, boot inventory (G13)', handler: doctorFleet },

  'mount.add': { class: 'write', summary: 'register a mount, land its boot carry space (needs confirm)', handler: mountAdd },
  stamp: { class: 'write', summary: 'mint a fleet repo from the factory (monoforge), refused typed at every gate (needs confirm + grant)', handler: stamp },
  create: { class: 'write', summary: 'stamp the site shell into a repo (coreforge), refused typed at every gate (needs confirm + grant)', handler: create },
  ferry: { class: 'write', summary: 'move a payload from the old home to the new (delegation)', handler: ferry },
}

function get(name) {
  return VERBS[name] || null
}

function names() {
  return Object.keys(VERBS).sort()
}

function describe() {
  return names().map((name) => ({ name, class: VERBS[name].class, summary: VERBS[name].summary }))
}

module.exports = { VERBS, get, names, describe }
