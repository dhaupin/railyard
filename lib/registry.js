'use strict'

// lib/registry.js - the mounts registry, read and written.
//
// The registry (mounts/state.json) is the single source of truth for a
// mount's tier, tree, repo, and boot contents. This module is the only
// place that knows its shape; every door (CLI, MCP, headless) reaches the
// registry through here, never by reading the file itself.
//
// Shape receipt: mounts/state.json + mounts/README.md (the proto-spec),
// and scripts/check-railyard.cjs, which validates the same fields at
// commit time. The runtime and the battery agree on the shape by reading
// the same file, not by sharing code (the battery stays zero-dep and
// standalone; this is the runtime twin).

const fs = require('fs')
const path = require('path')
const { CODES, KEBAB, TIERS, refuse } = require('./error')

const ROOT = path.resolve(__dirname, '..')

function registryPath(root = ROOT) {
  return path.join(root, 'mounts', 'state.json')
}

// Read + parse the registry. A missing file or a bad shape is a typed
// refusal, never a crash: the registry is the truth surface and its
// absence is a reportable state.
function read(root = ROOT) {
  const file = registryPath(root)
  if (!fs.existsSync(file)) {
    throw refuse(CODES.REGISTRY_MISSING, { file: 'mounts/state.json' })
  }
  let state
  try {
    state = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (err) {
    throw refuse(CODES.REGISTRY_INVALID, { file: 'mounts/state.json', reason: err.message })
  }
  validate(state)
  return state
}

// The registry's own shape law, mirroring the battery's section 2. A
// refusal here names the field, so a door can pass it on verbatim.
function validate(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    throw refuse(CODES.REGISTRY_INVALID, { reason: 'not an object' })
  }
  if (typeof state.schemaVersion !== 'number') {
    throw refuse(CODES.REGISTRY_INVALID, { reason: 'schemaVersion must be a number' })
  }
  if (!Array.isArray(state.tiers) || state.tiers.length === 0) {
    throw refuse(CODES.REGISTRY_INVALID, { reason: 'tiers must be a non-empty array' })
  }
  const mounts = state.mounts
  if (!mounts || typeof mounts !== 'object' || Array.isArray(mounts)) {
    throw refuse(CODES.REGISTRY_INVALID, { reason: 'mounts must be an object' })
  }
  for (const [name, row] of Object.entries(mounts)) {
    if (!KEBAB.test(name)) throw refuse(CODES.NAME_INVALID, { name })
    if (!row || typeof row !== 'object') {
      throw refuse(CODES.REGISTRY_INVALID, { name, reason: 'row is not an object' })
    }
    if (!state.tiers.includes(row.tier)) {
      throw refuse(CODES.TIER_UNKNOWN, { name, tier: row.tier, tiers: state.tiers })
    }
    if (typeof row.repo !== 'string' || !row.repo.trim()) {
      throw refuse(CODES.REGISTRY_INVALID, { name, reason: 'repo must be a non-empty string' })
    }
    if (typeof row.tree !== 'string' || !row.tree.trim()) {
      throw refuse(CODES.REGISTRY_INVALID, { name, reason: 'tree must be a non-empty string' })
    }
    if (row.boot !== undefined && (typeof row.boot !== 'object' || row.boot === null || Array.isArray(row.boot))) {
      throw refuse(CODES.REGISTRY_INVALID, { name, reason: 'boot must be an object' })
    }
  }
  return true
}

// The known rename (PRD 8): flowforge became coreforge. Both ids present is
// a rename in progress and must be refused (the same law the battery
// enforces at commit time). Kept as data so a future rename adds a row.
const RENAMES = [{ from: 'flowforge', to: 'coreforge' }]

function findRenameSplit(state) {
  for (const { from, to } of RENAMES) {
    if (state.mounts[from] && state.mounts[to]) return { from, to }
  }
  return null
}

// The roster a UI or agent renders verbatim (never invents). One row per
// mount, sorted by name so two readers agree byte for byte.
function list(root = ROOT) {
  const state = read(root)
  const rows = Object.entries(state.mounts)
    .map(([name, row]) => ({
      name,
      tier: row.tier,
      tree: row.tree,
      repo: row.repo,
      boot: row.boot || {},
    }))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
  return { schemaVersion: state.schemaVersion, updated: state.updated, tiers: state.tiers, mounts: rows }
}

// One mount's operational record plus its landed state. "landed" is a
// REPORTED state, not a failure (PRD section 8): a registered mount whose
// payload has not arrived yet is honest, not broken.
function status(name, root = ROOT) {
  if (typeof name !== 'string' || !name.trim()) {
    throw refuse(CODES.INPUT_INVALID, { field: 'name' })
  }
  const state = read(root)
  const row = state.mounts[name]
  if (!row) throw refuse(CODES.MOUNT_UNKNOWN, { name })
  const bootDir = path.join(root, 'mounts', row.tier, name, 'boot')
  return {
    name,
    tier: row.tier,
    tree: row.tree,
    repo: row.repo,
    boot: row.boot || {},
    bootPath: `mounts/${row.tier}/${name}/boot`,
    landed: fs.existsSync(bootDir),
  }
}

function exists(name, root = ROOT) {
  try {
    return !!read(root).mounts[name]
  } catch (err) {
    return false
  }
}

// Write a new mount row. This is the registry's write door; the higher
// verb (mount.add) runs the gates first. Kept separate so a test can drive
// the write without the gates, and so the gate order stays visible in one
// place (verbs.js).
function addRow(state, { name, tier, tree, repo, boot = {} }) {
  if (!KEBAB.test(name)) throw refuse(CODES.NAME_INVALID, { name })
  if (!state.tiers.includes(tier)) throw refuse(CODES.TIER_UNKNOWN, { tier, tiers: state.tiers })
  if (state.mounts[name]) throw refuse(CODES.MOUNT_EXISTS, { name })
  const split = findRenameSplit({ ...state, mounts: { ...state.mounts, [name]: { tier, tree, repo, boot } } })
  if (split) throw refuse(CODES.RENAME_SPLIT, split)
  state.mounts[name] = { tier, tree, repo, boot }
  return state
}

function write(state, root = ROOT) {
  validate(state)
  const file = registryPath(root)
  fs.writeFileSync(file, JSON.stringify(state, null, 2) + '\n')
  return file
}

module.exports = { ROOT, registryPath, read, validate, list, status, exists, addRow, write, findRenameSplit, RENAMES }
