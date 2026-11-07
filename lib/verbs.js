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
function mountAdd(input, ctx) {
  if (input.confirm !== true) {
    throw refuse(CODES.CONFIRM_REQUIRED, { verb: 'mount.add', name: input.name })
  }
  const state = registry.read(ctx.root)
  const next = registry.addRow(state, {
    name: input.name,
    tier: input.tier,
    tree: input.tree || `${input.name}-staging/`,
    repo: input.repo || `dhaupin/${input.name}`,
    boot: input.boot || {},
  })
  const madeTiers = mounts.ensureTiers(ctx.root, next.tiers)
  const bootPath = mounts.ensureBoot(ctx.root, input.tier, input.name)
  const file = registry.write(next, ctx.root)
  const entry = (ctx.ledger || ledgerMod.shared()).append('mount.add', { mount: { name: input.name, tier: input.tier, tree: next.mounts[input.name].tree, repo: next.mounts[input.name].repo } })
  return { ok: true, name: input.name, tier: input.tier, registry: path.relative(ctx.root, file), boot: path.relative(ctx.root, bootPath), madeTiers, receipt: entry.hash }
}

// stamp - mint -> doctor -> register, refused typed at every gate (PRD 6).
// The mint and doctor legs are the forge's job (monoforge harness); this
// verb delegates them and refuses typed when the forge is absent, so the
// door is honest about what is wired.
function stamp(input, ctx) {
  if (input.confirm !== true) throw refuse(CODES.CONFIRM_REQUIRED, { verb: 'stamp' })
  if (!input.dir) throw refuse(CODES.INPUT_INVALID, { verb: 'stamp', field: 'dir' })
  const grant = input.grant
  if (!grant || !grant.kind || !grant.scope) throw refuse(CODES.GRANT_MISSING, { verb: 'stamp' })
  if (grant.scope !== 'stamp' && grant.scope !== '*') throw refuse(CODES.GRANT_SCOPE, { verb: 'stamp', scope: grant.scope })
  const led = ctx.ledger || ledgerMod.shared()
  // Spend first: a stamp that runs without a recorded grant is not auditable.
  led.spendGrant(grant, 'stamp')
  let forge
  try {
    forge = connectors.get('cli').exec('forge.harness', { verb: 'new', dir: input.dir, grant })
  } catch (err) {
    throw refuse(CODES.DOCTOR_REFUSED, { verb: 'stamp', reason: err.code || err.message })
  }
  const receipt = led.append('stamp', { dir: input.dir, gate: forge.record ? forge.record.verdicts : null, grant: { id: grant.id, kind: grant.kind, scope: grant.scope } })
  return { ok: !!forge.ok, receipt: receipt.hash, gate: forge.record || null }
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
  stamp: { class: 'write', summary: 'mint -> doctor -> register, refused typed at every gate (needs confirm + grant)', handler: stamp },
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
