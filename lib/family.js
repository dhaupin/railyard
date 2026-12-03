'use strict'

// lib/family.js - the family truth: railyard's canonical roster.
//
// govstruct is a whitebox frame: it takes a workspace (govstruct.config.json
// plus members/ and compliance/) and doctors, checks, and renders it. This
// module owns the DATA that fills the frame. It never reimplements the
// frame's grammar, gates, or renderer - family.doctor and family.render
// materialize the workspace and hand it to the frame through the cli
// connector.
//
// The split is the house law: railyard governs who the family is and what the
// rules are; govstruct governs whether that data passes the frame.

const fs = require('fs')
const os = require('os')
const path = require('path')
const crypto = require('crypto')
const { CODES, KEBAB, refuse } = require('./error')

const ROOT = path.resolve(__dirname, '..')
const PACKS = 'packs'
const PACK = 'family'
const DIR = path.join(PACKS, 'public', PACK)
const CONFIG = 'family.json'
const MANIFEST = 'pack.json'
const FRAME_CONFIG = 'govstruct.config.json'
const MEMBERS = 'members'
const COMPLIANCE = 'compliance'
const GENERATED = 'family.generated.json'
const HTTPS = /^https:\/\/\S+$/
const REPO = /^[^/]+\/[^/]+$/

const familyDir = (root = ROOT) => path.join(root, PACKS, 'public', PACK)
const packManifestPath = (root = ROOT) => path.join(familyDir(root), MANIFEST)
const configPath = (root = ROOT) => path.join(familyDir(root), CONFIG)
const membersDir = (root = ROOT) => path.join(familyDir(root), MEMBERS)
const complianceDir = (root = ROOT) => path.join(familyDir(root), COMPLIANCE)

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function readManifest(root = ROOT) {
  const file = packManifestPath(root)
  if (!fs.existsSync(file)) throw refuse(CODES.FAMILY_PACK_INVALID, { path: file, reason: 'pack.json is required' })
  try {
    return readJson(file)
  } catch (err) {
    throw refuse(CODES.FAMILY_PACK_INVALID, { path: file, reason: err.message })
  }
}

function readConfig(root = ROOT) {
  const file = configPath(root)
  if (!fs.existsSync(file)) throw refuse(CODES.FAMILY_MISSING, { path: file })
  let config
  try {
    config = readJson(file)
  } catch (err) {
    throw refuse(CODES.FAMILY_INVALID, { path: file, reason: err.message })
  }
  if (!config || typeof config !== 'object' || !config.family || typeof config.family.name !== 'string' || !config.family.name.trim()) {
    throw refuse(CODES.FAMILY_INVALID, { path: file, reason: 'family.name is required' })
  }
  return config
}

function memberFiles(root = ROOT) {
  const dir = membersDir(root)
  if (!fs.existsSync(dir)) throw refuse(CODES.FAMILY_MISSING, { path: dir })
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()
}

function readMembers(root = ROOT) {
  const dir = membersDir(root)
  return memberFiles(root)
    .map((file) => {
      try {
        return { ...readJson(dir === '' ? file : path.join(dir, file)), __file: file }
      } catch (err) {
        throw refuse(CODES.FAMILY_INVALID, { path: path.join(dir, file), reason: err.message })
      }
    })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.id).localeCompare(String(b.id)))
}

function readCompliance(root = ROOT) {
  const dir = complianceDir(root)
  const out = {}
  if (!fs.existsSync(dir)) return out
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    try {
      const block = readJson(path.join(dir, file))
      if (block && typeof block.id === 'string') out[block.id] = block
    } catch (err) {
      // validate() reports an unreadable block; a read must not crash on it
    }
  }
  return out
}

function list(root = ROOT) {
  const config = readConfig(root)
  const members = readMembers(root).map(({ __file, ...rest }) => rest)
  return { family: config.family, count: members.length, members }
}

function status(id, root = ROOT) {
  const row = readMembers(root).find((m) => m.id === id)
  if (!row) throw refuse(CODES.FAMILY_UNKNOWN, { id })
  const { __file, ...member } = row
  return { member, compliance: readCompliance(root)[id] ?? null }
}

// The member shape railyard promises. The frame's deeper grammar (role,
// status, section enums, needs/grants edges) stays govstruct's call.
function validateMember(member) {
  if (!member || typeof member !== 'object' || Array.isArray(member)) {
    throw refuse(CODES.FAMILY_INVALID, { field: 'member', reason: 'a member must be an object' })
  }
  if (typeof member.id !== 'string' || !KEBAB.test(member.id)) {
    throw refuse(CODES.FAMILY_ID_INVALID, { id: member.id })
  }
  if (typeof member.name !== 'string' || !member.name.trim()) throw refuse(CODES.FAMILY_INVALID, { field: 'name', id: member.id })
  if (typeof member.url !== 'string' || !HTTPS.test(member.url)) throw refuse(CODES.FAMILY_INVALID, { field: 'url', id: member.id })
  if (member.repo !== undefined && member.repo !== null && (typeof member.repo !== 'string' || !REPO.test(member.repo))) {
    throw refuse(CODES.FAMILY_INVALID, { field: 'repo', id: member.id })
  }
  if (!Number.isInteger(member.order) || member.order < 0) throw refuse(CODES.FAMILY_INVALID, { field: 'order', id: member.id })
  if (member.aliases !== undefined && (!Array.isArray(member.aliases) || member.aliases.some((a) => typeof a !== 'string' || !KEBAB.test(a)))) {
    throw refuse(CODES.FAMILY_INVALID, { field: 'aliases', id: member.id })
  }
  return true
}

function validate(root = ROOT) {
  const findings = []
  const add = (code, message, details) => findings.push({ code, message, details })
  let manifest
  try {
    manifest = readManifest(root)
  } catch (err) {
    add(err.code, err.message, err.details)
    manifest = null
  }
  if (manifest) {
    const where = { path: packManifestPath(root) }
    if (manifest.schemaVersion !== 1) add(CODES.FAMILY_PACK_INVALID, 'pack.json schemaVersion must be 1', where)
    if (manifest.name !== PACK) add(CODES.FAMILY_PACK_INVALID, `pack.json name must be "${PACK}" (the directory name)`, where)
    if (typeof manifest.version !== 'string' || !/^\d+\.\d+(\.\d+)?$/.test(manifest.version)) add(CODES.FAMILY_PACK_INVALID, 'pack.json version must be dotted MAJOR.MINOR[.PATCH]', where)
    if (typeof manifest.description !== 'string' || !manifest.description.trim()) add(CODES.FAMILY_PACK_INVALID, 'pack.json description must be non-empty', where)
    if (typeof manifest.entry !== 'string' || !manifest.entry.trim()) {
      add(CODES.FAMILY_PACK_INVALID, 'pack.json entry must name a file inside the pack', where)
    } else {
      const base = path.resolve(familyDir(root)) + path.sep
      const entry = path.resolve(familyDir(root), manifest.entry)
      if (!entry.startsWith(base)) add(CODES.FAMILY_PACK_INVALID, 'pack.json entry must stay inside the pack dir', where)
      else if (!fs.existsSync(entry)) add(CODES.FAMILY_PACK_INVALID, `pack.json entry "${manifest.entry}" does not exist`, where)
    }
  }
  let config
  try {
    config = readConfig(root)
  } catch (err) {
    return { ok: false, findings: [{ code: err.code, message: err.message, details: err.details }] }
  }
  if (typeof config.family.title !== 'string' || !config.family.title.trim()) add(CODES.FAMILY_INVALID, 'family.title must be a non-empty string', { path: configPath(root) })
  if (config.family.github !== undefined && config.family.github !== null && (typeof config.family.github !== 'string' || !/^[A-Za-z0-9-]+$/.test(config.family.github))) {
    add(CODES.FAMILY_INVALID, 'family.github must be a GitHub org name or null', { path: configPath(root) })
  }
  let members
  try {
    members = readMembers(root)
  } catch (err) {
    add(err.code, err.message, err.details)
    return { ok: false, findings }
  }
  const seen = new Set()
  for (const member of members) {
    const where = { file: path.join(membersDir(root), member.__file) }
    try {
      validateMember(member)
    } catch (err) {
      add(err.code, err.message, { ...err.details, ...where })
    }
    if (typeof member.id === 'string' && KEBAB.test(member.id)) {
      if (`${member.id}.json` !== member.__file) add(CODES.FAMILY_ID_INVALID, `member id "${member.id}" does not match filename "${member.__file}"`, where)
      if (seen.has(member.id)) add(CODES.FAMILY_ID_INVALID, `duplicate member id "${member.id}"`, where)
      seen.add(member.id)
      const block = path.join(complianceDir(root), `${member.id}.json`)
      if (!fs.existsSync(block)) add(CODES.FAMILY_INVALID, `member "${member.id}" has no compliance block`, { path: block })
    }
  }
  return { ok: findings.length === 0, findings }
}

// The checksum a synced checkout can recompute on its own: the config bytes,
// then <name>\0<bytes> over sorted members/ and compliance/. The sidecar
// records it so the frame's battery can refuse a hand edit.
function workspaceChecksum(dir) {
  const hash = crypto.createHash('sha256')
  hash.update(fs.readFileSync(path.join(dir, FRAME_CONFIG)))
  for (const sub of [MEMBERS, COMPLIANCE]) {
    const d = path.join(dir, sub)
    const files = fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.json')).sort() : []
    for (const file of files) hash.update(`${file}\0${fs.readFileSync(path.join(d, file))}`)
  }
  return `sha256:${hash.digest('hex')}`
}

function checksum(root = ROOT) {
  const hash = crypto.createHash('sha256')
  hash.update(fs.readFileSync(configPath(root)))
  for (const file of memberFiles(root)) hash.update(`${file}\0${fs.readFileSync(path.join(membersDir(root), file))}`)
  const dir = complianceDir(root)
  const blocks = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : []
  for (const file of blocks) hash.update(`${file}\0${fs.readFileSync(path.join(dir, file))}`)
  return `sha256:${hash.digest('hex')}`
}

// Write a frame workspace: the config the frame reads plus the two data
// dirs. With no `dir`, a temp workspace is created (the caller cleans it).
function materialize(root = ROOT, { dir } = {}) {
  const config = readConfig(root)
  const temp = !dir
  const target = dir ? path.resolve(dir) : fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-family-'))
  if (!temp) fs.mkdirSync(target, { recursive: true })
  fs.writeFileSync(path.join(target, FRAME_CONFIG), JSON.stringify(config, null, 2) + '\n')
  const written = [FRAME_CONFIG]
  for (const sub of [MEMBERS, COMPLIANCE]) {
    const from = path.join(familyDir(root), sub)
    const to = path.join(target, sub)
    fs.mkdirSync(to, { recursive: true })
    if (!fs.existsSync(from)) continue
    for (const file of fs.readdirSync(from).filter((f) => f.endsWith('.json')).sort()) {
      fs.copyFileSync(path.join(from, file), path.join(to, file))
      written.push(path.join(sub, file))
    }
  }
  return { dir: target, temp, written }
}

// Write the family into an existing frame checkout and drop stale blocks, so
// a removed member does not linger as a phantom row.
function sync(root = ROOT, { dir } = {}) {
  if (!dir) throw refuse(CODES.INPUT_INVALID, { field: 'dir' })
  const target = path.resolve(dir)
  if (!fs.existsSync(target)) throw refuse(CODES.NOT_FOUND, { path: target })
  const { written } = materialize(root, { dir: target })
  const removed = []
  for (const sub of [MEMBERS, COMPLIANCE]) {
    const from = path.join(familyDir(root), sub)
    const to = path.join(target, sub)
    const want = new Set(fs.existsSync(from) ? fs.readdirSync(from).filter((f) => f.endsWith('.json')) : [])
    for (const file of fs.readdirSync(to).filter((f) => f.endsWith('.json'))) {
      if (!want.has(file)) {
        fs.unlinkSync(path.join(to, file))
        removed.push(path.join(sub, file))
      }
    }
  }
  const sidecar = {
    schemaVersion: 1,
    by: 'railyard',
    verb: 'family.sync',
    source: 'family/',
    algorithm: 'sha256 over govstruct.config.json, then a NUL byte and the bytes of each sorted members/*.json and compliance/*.json',
    checksum: workspaceChecksum(target),
    members: fs.readdirSync(path.join(target, MEMBERS)).filter((f) => f.endsWith('.json')).length,
    compliance: fs.readdirSync(path.join(target, COMPLIANCE)).filter((f) => f.endsWith('.json')).length,
  }
  fs.writeFileSync(path.join(target, GENERATED), JSON.stringify(sidecar, null, 2) + '\n')
  written.push(GENERATED)
  return { dir: target, written, removed, checksum: checksum(root), workspace: sidecar.checksum }
}

function cleanup(dir) {
  fs.rmSync(dir, { recursive: true, force: true })
}

module.exports = {
  ROOT,
  DIR,
  familyDir,
  packManifestPath,
  readManifest,
  configPath,
  membersDir,
  complianceDir,
  readConfig,
  readMembers,
  readCompliance,
  list,
  status,
  validateMember,
  validate,
  checksum,
  workspaceChecksum,
  materialize,
  sync,
  cleanup,
}
