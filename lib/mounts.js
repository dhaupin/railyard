'use strict'

// lib/mounts.js - mount filesystem layout: tiers, boot carry space, and the
// stone discovery a mount brain rides in on.
//
// mounts/ holds PAYLOADS, not trees (mounts/README.md). A mount's boot/ is
// carry space with three conventions:
//   boot/tars/     reproducible <mount>-staging-git-<date>.tar.gz snapshots
//   boot/handoff/  transport payloads (chunk/b64 carriers, overlay patches)
//   boot/stone/    the mount's own stones (<agent>-p_<password>.svg)
//
// This is the second tier of the brain model: root horcrux/ carries the
// project architects and builders; a mount's boot/stone/ carries the
// contained brain for that project (moved by monoforge's tar-to-mount
// ferry). The discovery here is what makes "horcruxes in mounts" real.

const fs = require('fs')
const path = require('path')

const BOOT_SUBDIRS = ['tars', 'handoff', 'stone']

// The stone boot convention (monoforge HORCRUX.md): the text after p_ IS
// the key, and the agent name precedes it.
const STONE_RE = /^([a-z0-9][a-z0-9-]*)-p_(.+)\.svg$/

function tierDir(root, tier) {
  return path.join(root, 'mounts', tier)
}

function mountDir(root, tier, name) {
  return path.join(tierDir(root, tier), name)
}

function bootDir(root, tier, name) {
  return path.join(mountDir(root, tier, name), 'boot')
}

// Ensure the boot carry space exists for a mount. Idempotent.
function ensureBoot(root, tier, name) {
  const dir = bootDir(root, tier, name)
  for (const sub of BOOT_SUBDIRS) {
    fs.mkdirSync(path.join(dir, sub), { recursive: true })
  }
  return dir
}

// Read a mount's boot carry space: which subdirs exist and what they hold.
function boot(root, tier, name) {
  const dir = bootDir(root, tier, name)
  const out = { path: `mounts/${tier}/${name}/boot`, exists: fs.existsSync(dir), tars: [], handoff: [], stoneFiles: [] }
  if (!out.exists) return out
  for (const sub of BOOT_SUBDIRS) {
    const sdir = path.join(dir, sub)
    if (!fs.existsSync(sdir)) continue
    const files = fs.readdirSync(sdir).filter((f) => !f.startsWith('.')).sort()
    if (sub === 'tars') out.tars = files
    else if (sub === 'handoff') out.handoff = files
    else out.stoneFiles = files
  }
  return out
}

// Parse a stone filename into { agent, password }. A filename that does not
// carry the p_ convention is not a stone (returns null) rather than a crash.
function parseStone(filename) {
  const m = STONE_RE.exec(filename)
  if (!m) return null
  return { agent: m[1], password: m[2], file: filename }
}

// Discover every stone in a mount's boot/stone/. This is the mount-brain
// discovery: what a boot or a vant adapter scans to adopt a project's
// contained brain.
function stones(root, tier, name) {
  const dir = path.join(bootDir(root, tier, name), 'stone')
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .map(parseStone)
    .filter(Boolean)
    .sort((a, b) => (a.agent < b.agent ? -1 : a.agent > b.agent ? 1 : 0))
}

// The tier directories, created if absent. Used by the doctor and by
// `mount.add` before it lands bytes.
function ensureTiers(root, tiers) {
  const made = []
  for (const tier of tiers) {
    const dir = tierDir(root, tier)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
      made.push(`mounts/${tier}`)
    }
  }
  return made
}

module.exports = { BOOT_SUBDIRS, STONE_RE, tierDir, mountDir, bootDir, ensureBoot, boot, parseStone, stones, ensureTiers }
