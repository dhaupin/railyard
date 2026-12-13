#!/usr/bin/env node
'use strict'

// scripts/check-railyard.cjs - railyard's own battery, zero dependencies.
//
// railyard ships one package (railyard-core, AGENTS.md "Release"), and the
// battery still needs no install step: the tree has no runtime dependencies
// and every check is node's own. What it carries is three machine-readable
// truth surfaces (factory.json, mounts/state.json, package.json) and a prose
// tree, so the battery validates exactly those and refuses to pretend about
// the rest. Shape receipts: the mounts proto-spec
// (mounts/README.md + mounts/state.json, dhaupin/gistory@main) and the
// family's version-truth rule (flowforge#28, eyestruct@3d8a822).
//
//   1. factory.json parses; required keys present, non-empty; name kebab;
//      siteDomain an absolute https URL.
//   2. mounts/state.json parses; schemaVersion present; tiers is a non-empty
//      array; every registered mount name is kebab-case (it is a directory key
//      and a repo id), names a tier that is in tiers, and carries a non-empty
//      tree + repo; boot is an object.
//   3. every registered PUBLIC mount has mounts/public/<mount>/boot/README.md
//      on disk, and the three tier directories exist.
//   3b. no rename split: the old and new id of a known rename (PRD 8) must
//      not both be registered - a rename lands as one id, not two.
//   4. dash law: no em/en dash in any committed prose (house law, none ever).
//   5. family truth: the family pack (packs/public/family/pack.json plus
//      family.json, members/, and compliance/) validates. The manifest holds
//      the /packs shape (schemaVersion 1, name == dir, dotted version,
//      description, an entry inside the pack) and the entry imports with a
//      default export. The data checks are kebab id, filename match, https
//      url, order, aliases, and a block per member.
//   6. version truth: factory.json version == the newest `## [x.y.z]`
//      heading in CHANGELOG.md.
//   7. package surface (when package.json exists): its version agrees with
//      factory.json, it declares the `railyard` bin, and its `files`
//      allowlist is explicit and never carries what the tree keeps out of the
//      public repo (the stone, the log, the live brain, the per-install mount
//      tiers, the runtime ledger).
//
// Exit 1 on any violation, evidence inline (file:line where a line exists).

const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')
const { pathToFileURL } = require('url')

// --root <dir> lets the self-test point the same checks at a fixture tree
// (the family gate convention, coreforge lib/root.*). Default: this repo.
const rootArg = process.argv.indexOf('--root')
const ROOT = rootArg !== -1 ? path.resolve(process.argv[rootArg + 1]) : path.resolve(__dirname, '..')
const problems = []
const notes = []
const rel = (p) => path.relative(ROOT, p)

function readJson(p) {
  const text = fs.readFileSync(p, 'utf8')
  try { return JSON.parse(text) } catch (e) { problems.push(`${rel(p)}: not valid JSON - ${e.message}`); return null }
}

// --- 1. factory.json ------------------------------------------------------
const factoryPath = path.join(ROOT, 'factory.json')
let factory = null
if (!fs.existsSync(factoryPath)) {
  problems.push('factory.json: missing (the product identity is the first truth surface)')
} else {
  factory = readJson(factoryPath)
  if (factory) {
    const required = ['name', 'species', 'pitch', 'description', 'siteDomain', 'version']
    for (const k of required) {
      const v = factory[k]
      if (typeof v !== 'string' || !v.trim()) problems.push(`factory.json: missing or empty "${k}"`)
    }
    if (typeof factory.name === 'string' && !/^[a-z0-9][a-z0-9-]*$/.test(factory.name)) {
      problems.push(`factory.json: name "${factory.name}" is not kebab-case`)
    }
    if (typeof factory.siteDomain === 'string' && !/^https:\/\//.test(factory.siteDomain)) {
      problems.push(`factory.json: siteDomain "${factory.siteDomain}" is not an absolute https URL`)
    }
    if (typeof factory.version === 'string' && !/^\d+\.\d+(\.\d+)?$/.test(factory.version)) {
      problems.push(`factory.json: version "${factory.version}" is not semver`)
    }
  }
}

// --- 2. mounts/state.json -------------------------------------------------
const statePath = path.join(ROOT, 'mounts', 'state.json')
let state = null
if (!fs.existsSync(statePath)) {
  problems.push('mounts/state.json: missing (the registry is the single source of truth for the mounts)')
} else {
  state = readJson(statePath)
  if (state) {
    if (typeof state.schemaVersion !== 'number') problems.push('mounts/state.json: schemaVersion must be a number')
    const tiers = state.tiers
    if (!Array.isArray(tiers) || !tiers.length) {
      problems.push('mounts/state.json: tiers must be a non-empty array')
    } else {
      const mounts = state.mounts
      if (!mounts || typeof mounts !== 'object' || Array.isArray(mounts)) {
        problems.push('mounts/state.json: mounts must be an object keyed by mount name')
      } else {
        const names = Object.keys(mounts)
        if (!names.length) problems.push('mounts/state.json: no mounts registered')
        for (const name of names) {
          const m = mounts[name]
          if (!m || typeof m !== 'object') { problems.push(`mounts/state.json: mount "${name}" is not an object`); continue }
          // The mount name is BOTH a directory key (mounts/<tier>/<name>/boot)
          // and a repo suffix (dhaupin/<name>). A name that is not kebab-case
          // can carry a path separator or a dot, so a registry row can escape
          // its tier dir or drift from the repo id it claims - refused by name,
          // the same law factory.json's name already carries.
          if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
            problems.push(`mounts/state.json: mount name "${name}" is not kebab-case (a mount name is a directory key and a repo id)`)
          }
          if (!tiers.includes(m.tier)) problems.push(`mounts/state.json: mount "${name}" tier "${m.tier}" is not one of [${tiers.join(', ')}]`)
          if (typeof m.tree !== 'string' || !m.tree.trim()) problems.push(`mounts/state.json: mount "${name}" has no tree`)
          if (typeof m.repo !== 'string' || !/^[^/]+\/[^/]+$/.test(m.repo)) problems.push(`mounts/state.json: mount "${name}" repo "${m.repo}" is not owner/name`)
          if (!m.boot || typeof m.boot !== 'object' || Array.isArray(m.boot)) problems.push(`mounts/state.json: mount "${name}" boot must be an object`)
        }
      }
    }
  }
}

// --- 2b. the rename split (PRD 8) -----------------------------------------
// A rename lands as ONE id. The window where both the old and the new name
// are registered is a rename in progress, refused (the old id retires when
// the new one lands). Receipt: govstruct PRD 16.5 (flowforge -> coreforge);
// railyard's registry is where the operational half of the rename lands.
const RENAME_PAIRS = [['flowforge', 'coreforge']]
if (state && state.mounts && typeof state.mounts === 'object' && !Array.isArray(state.mounts)) {
  const registered = new Set(Object.keys(state.mounts))
  for (const [oldName, newName] of RENAME_PAIRS) {
    if (registered.has(oldName) && registered.has(newName)) {
      problems.push(`mounts/state.json: rename in progress - both "${oldName}" and "${newName}" are registered (retire the old id when the new one lands)`)
    }
  }
}

// --- 3. tier dirs + public boot READMEs -----------------------------------
for (const tier of ['public', 'private', 'local']) {
  const dir = path.join(ROOT, 'mounts', tier)
  if (!fs.existsSync(dir)) problems.push(`mounts/${tier}/: tier directory missing`)
}
if (state && state.mounts && typeof state.mounts === 'object' && !Array.isArray(state.mounts)) {
  for (const [name, m] of Object.entries(state.mounts)) {
    if (m && m.tier === 'public') {
      const boot = path.join(ROOT, 'mounts', 'public', name, 'boot', 'README.md')
      if (!fs.existsSync(boot)) problems.push(`mounts/public/${name}/boot/README.md: missing (a registered public mount lands its boot README)`)
    }
  }
}

// --- 4. dash law ----------------------------------------------------------
// horcrux/ is the shared engineering brain folder: a root-level drop zone for
// continuance stones (vant `horcrux create` output, monoforge's tar-to-mount
// payloads). It is OUTSIDE railyard's product scope - stones are vant's
// output, not railyard prose - so the dash law does not police it. Its own
// README is maintained by the carrying agent, not this battery.
//
// models/ is the same ruling applied to the live brain: a vant brain is vant's
// output, written by the agent that wakes in it, and its stock files carry
// em dashes vant authored. Policing them would red the battery for a file
// railyard does not own. The battery still polices every .md railyard authors.
const OUT_OF_SCOPE = new Set(['horcrux', 'models'])
function walk(dir) {
  const out = []
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.name === '.git' || f.name === 'node_modules') continue
    const p = path.join(dir, f.name)
    if (f.isDirectory()) {
      if (dir === ROOT && OUT_OF_SCOPE.has(f.name)) continue
      out.push(...walk(p))
    } else if (f.name.endsWith('.md')) out.push(p)
  }
  return out
}
let proseFiles = 0
for (const p of walk(ROOT)) {
  proseFiles++
  const lines = fs.readFileSync(p, 'utf8').split('\n')
  lines.forEach((line, i) => {
    if (/[\u2014\u2013]/.test(line)) problems.push(`${rel(p)}:${i + 1}: em/en dash in prose (house law: none, ever)`)
  })
}

// --- 5. family truth (the canonical roster) -------------------------------
// railyard governs who the family is; govstruct is the frame that doctors the
// data. The roster is a truth surface, so the battery validates it here
// rather than trusting a hand-edited block.
try {
  const family = require(path.join(__dirname, '..', 'lib', 'family'))
  const v = family.validate(ROOT)
  if (!v.ok) {
    for (const f of v.findings) {
      const where = f.details && f.details.file ? ` (${rel(f.details.file)})` : ''
      problems.push(`family: [${f.code}] ${f.message}${where}`)
    }
  } else {
    const manifest = family.readManifest(ROOT)
    const entry = path.resolve(family.familyDir(ROOT), manifest.entry)
    const probe = spawnSync(process.execPath, [
      '-e',
      'import(process.argv[1]).then((m) => process.exit(m && m.default ? 0 : 1)).catch(() => process.exit(1))',
      pathToFileURL(entry).href,
    ], { encoding: 'utf8', timeout: 10000 })
    if (probe.status !== 0) problems.push(`family: pack entry "${manifest.entry}" does not import with a default export`)
    else notes.push(`family: pack family@${manifest.version} with ${family.list(ROOT).count} member(s) validated`)
  }
} catch (err) {
  problems.push(`family/: cannot validate (${err.code || err.message})`)
}

// --- 6. version truth -----------------------------------------------------
const changelogPath = path.join(ROOT, 'CHANGELOG.md')
if (!factory || typeof factory.version !== 'string') {
  problems.push('CHANGELOG.md: version truth not checked (factory.json version unreadable)')
} else if (!fs.existsSync(changelogPath)) {
  problems.push('CHANGELOG.md: missing (factory.json version has nothing to agree with)')
} else {
  const headings = fs.readFileSync(changelogPath, 'utf8').match(/^##\s+\[(\d+\.\d+\.\d+)\]/gm) || []
  const newest = headings.length ? headings[0].match(/\[(\d+\.\d+\.\d+)\]/)[1] : null
  if (!newest) problems.push('CHANGELOG.md: no `## [x.y.z]` release heading found')
  else if (newest !== factory.version) problems.push(`CHANGELOG.md: newest release ${newest} disagrees with factory.json ${factory.version}`)
  else notes.push(`version truth: factory.json ${factory.version} == CHANGELOG newest heading`)
}

// --- 7. package surface ---------------------------------------------------
const pkgPath = path.join(ROOT, 'package.json')
if (!fs.existsSync(pkgPath)) {
  notes.push('package: no package.json (a tree that does not publish)')
} else {
  const pkg = readJson(pkgPath)
  if (pkg) {
    if (pkg.version !== factory.version) problems.push(`package.json: version ${pkg.version} disagrees with factory.json ${factory.version}`)
    if (!pkg.bin || typeof pkg.bin.railyard !== 'string') problems.push('package.json: bin.railyard is missing (the door needs its CLI face)')
    const files = Array.isArray(pkg.files) ? pkg.files : []
    if (!files.length) problems.push('package.json: `files` must be an explicit allowlist (an absent list ships the whole tree)')
    const BANNED = ['horcrux', 'labs', 'models', 'web', 'docs', 'tests', 'mounts/private', 'mounts/local', 'mounts/ledger.json']
    for (const entry of files) {
      const hit = BANNED.find((b) => entry === b || entry === `${b}/` || entry.startsWith(`${b}/`))
      if (hit) problems.push(`package.json: files entry "${entry}" ships ${hit} (kept out of the tarball)`)
    }
    if (!problems.some((p) => p.startsWith('package.json'))) notes.push(`package: ${pkg.name}@${pkg.version}, ${files.length} files entr${files.length === 1 ? 'y' : 'ies'}`)
  }
}

notes.unshift(`prose: ${proseFiles} markdown file(s) scanned`)
if (problems.length) {
  console.error(`RAILYARD: FAIL (${problems.length} issue${problems.length === 1 ? '' : 's'})`)
  for (const p of problems) console.error('  ' + p)
  process.exit(1)
}
console.log('RAILYARD: PASS (' + notes.join('; ') + ')')
