// check-npm-tracking.cjs - the fleet's published-version ledger (PRD 8.6, G13).
//
// The forges own their cuts; railyard tracks them. `mounts/npm.json` is the
// one view of what the family has actually published: each package's tree
// version beside the registry latest, with a status that says whether the two
// agree. This guard keeps that ledger honest and self-consistent, offline:
//
//   - shape: every row names an owner/name repo, a tier the registry declares,
//     a semver tree version, an integer version count, and a null-or-date
//     publish stamp;
//   - the ledger law (the teeth): status must be DERIVED from the versions,
//     never asserted. latest === tree -> "published"; latest differs ->
//     "pending" (a dated cut that never shipped); no latest -> "held" (a name
//     not yet on the registry). A row that claims a status the numbers do not
//     support is refused.
//
// Offline by default (CI needs no network). `--live` fetches each package from
// the registry and refuses when the ledger disagrees with what is served - the
// refresh path: fix the ledger, not the guard.
//
// Zero dependencies, matching the battery (railyard is a service, not a
// package). Receipt for the shape: the family guard convention
// (`scripts/check-action-pins.cjs`, `--root` + a spawned self-test).

const fs = require('node:fs')
const path = require('node:path')

const rootArg = process.argv.indexOf('--root')
const ROOT = rootArg !== -1 ? path.resolve(process.argv[rootArg + 1]) : path.resolve(__dirname, '..')
const LIVE = process.argv.includes('--live')
const problems = []
const notes = []
const rel = (p) => path.relative(ROOT, p)

const SEMVER = /^\d+\.\d+\.\d+$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const STATUSES = ['published', 'pending', 'held']

function readJson(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')) } catch (e) { problems.push(`${rel(p)}: not valid JSON - ${e.message}`); return null }
}

// Package keys repeated in the raw text. JSON.parse cannot report these: it
// keeps the last occurrence and drops the rest, so a merge that lands both
// sides of one row reads as a single, stale row.
function duplicateKeys(text) {
  const seen = new Set()
  const dups = new Set()
  for (const m of text.matchAll(/^ {4}"([^"]+)"\s*:/gm)) {
    if (seen.has(m[1])) dups.add(m[1])
    else seen.add(m[1])
  }
  return [...dups]
}

// The tiers the registry declares - a ledger row's tier must be one of them.
function declaredTiers() {
  const statePath = path.join(ROOT, 'mounts', 'state.json')
  if (!fs.existsSync(statePath)) { problems.push('mounts/state.json: missing (the ledger tiers come from the registry)'); return [] }
  const state = readJson(statePath)
  return state && Array.isArray(state.tiers) ? state.tiers : []
}

// The one law: status is derived from (latest, tree), never asserted.
function deriveStatus(latest, tree) {
  if (latest === null || latest === undefined) return 'held'
  return latest === tree ? 'published' : 'pending'
}

const ledgerPath = path.join(ROOT, 'mounts', 'npm.json')
if (!fs.existsSync(ledgerPath)) {
  console.error('NPM TRACKING: FAIL (mounts/npm.json is missing)')
  process.exit(1)
}

const ledger = readJson(ledgerPath)
const rows = []
if (ledger) {
  if (typeof ledger.schemaVersion !== 'number') problems.push('mounts/npm.json: schemaVersion must be a number')
  if (typeof ledger.registry !== 'string' || !/^https:\/\//.test(ledger.registry)) problems.push('mounts/npm.json: registry must be an absolute https URL')
  // A duplicate key is invisible to JSON.parse - the last one silently wins -
  // so it must be read off the raw text. A merge that keeps both sides of a row
  // leaves the stale one in charge while the corrected one sits above it.
  for (const name of duplicateKeys(fs.readFileSync(ledgerPath, 'utf8'))) {
    problems.push(`mounts/npm.json: "${name}" appears more than once (JSON keeps the last; delete the stale row)`)
  }
  const tiers = declaredTiers()
  const packages = ledger.packages
  if (!packages || typeof packages !== 'object' || Array.isArray(packages)) {
    problems.push('mounts/npm.json: packages must be an object keyed by package name')
  } else {
    const names = Object.keys(packages)
    if (!names.length) problems.push('mounts/npm.json: no packages tracked')
    for (const name of names) {
      const row = packages[name]
      if (!row || typeof row !== 'object') { problems.push(`mounts/npm.json: "${name}" is not an object`); continue }
      if (typeof row.repo !== 'string' || !/^[^/]+\/[^/]+$/.test(row.repo)) problems.push(`mounts/npm.json: "${name}" repo "${row.repo}" is not owner/name`)
      if (!tiers.includes(row.tier)) problems.push(`mounts/npm.json: "${name}" tier "${row.tier}" is not one of [${tiers.join(', ')}]`)
      if (typeof row.tree !== 'string' || !SEMVER.test(row.tree)) problems.push(`mounts/npm.json: "${name}" tree "${row.tree}" is not semver`)
      if (row.latest !== null && (typeof row.latest !== 'string' || !SEMVER.test(row.latest))) problems.push(`mounts/npm.json: "${name}" latest "${row.latest}" must be semver or null`)
      if (!Number.isInteger(row.versions) || row.versions < 0) problems.push(`mounts/npm.json: "${name}" versions "${row.versions}" must be a non-negative integer`)
      if (row.published !== null && (typeof row.published !== 'string' || !DATE.test(row.published))) problems.push(`mounts/npm.json: "${name}" published "${row.published}" must be YYYY-MM-DD or null`)
      if (!STATUSES.includes(row.status)) { problems.push(`mounts/npm.json: "${name}" status "${row.status}" is not one of [${STATUSES.join(', ')}]`); continue }

      // The teeth: the status must agree with the versions, and held/pending
      // rows must carry a note saying why (an honest ledger explains itself).
      const derived = deriveStatus(row.latest, row.tree)
      if (row.status !== derived) {
        problems.push(`mounts/npm.json: "${name}" claims status "${row.status}" but the versions say "${derived}" (latest ${row.latest === null ? 'none' : row.latest} vs tree ${row.tree})`)
      }
      if (derived !== 'published' && (typeof row.note !== 'string' || !row.note.trim())) {
        problems.push(`mounts/npm.json: "${name}" is "${derived}" but carries no note saying why`)
      }
      if (derived === 'held' && row.versions !== 0) {
        problems.push(`mounts/npm.json: "${name}" is "held" but reports ${row.versions} published version(s)`)
      }
      if (derived !== 'held' && row.versions < 1) {
        problems.push(`mounts/npm.json: "${name}" is "${derived}" but reports ${row.versions} published version(s)`)
      }
      rows.push({ name, ...row })
    }
  }
}

// --live: ask the registry and refuse a ledger that disagrees with what is
// served. Network is the point of this mode; the default path stays offline.
async function live() {
  for (const row of rows) {
    let doc
    try {
      const res = await fetch(`${ledger.registry}/${row.name}`)
      doc = res.status === 404 ? null : await res.json()
    } catch (e) {
      problems.push(`mounts/npm.json: "${row.name}" live lookup failed - ${e.message}`)
      continue
    }
    if (!doc) {
      if (row.status !== 'held' || row.latest !== null) problems.push(`mounts/npm.json: "${row.name}" is not on the registry but the ledger says status "${row.status}" latest "${row.latest}"`)
      else notes.push(`${row.name}: unclaimed (held) - confirmed`)
      continue
    }
    const latest = (doc['dist-tags'] && doc['dist-tags'].latest) || null
    const count = Object.keys(doc.versions || {}).length
    const published = latest && doc.time && doc.time[latest] ? String(doc.time[latest]).slice(0, 10) : null
    if (latest !== row.latest) problems.push(`mounts/npm.json: "${row.name}" ledger latest "${row.latest}" != registry latest "${latest}"`)
    if (count !== row.versions) problems.push(`mounts/npm.json: "${row.name}" ledger versions ${row.versions} != registry ${count}`)
    if (published !== row.published) problems.push(`mounts/npm.json: "${row.name}" ledger published "${row.published}" != registry "${published}"`)
    if (latest === row.latest && count === row.versions && published === row.published) notes.push(`${row.name}: ${latest} live`)
  }
}

;(async () => {
  if (LIVE) await live()

  if (problems.length) {
    console.error(`NPM TRACKING: FAIL (${problems.length} issue${problems.length === 1 ? '' : 's'})`)
    for (const p of problems) console.error('  ' + p)
    process.exit(1)
  }
  const published = rows.filter((r) => r.status === 'published').length
  const pending = rows.filter((r) => r.status === 'pending').length
  const held = rows.filter((r) => r.status === 'held').length
  const head = `${rows.length} package(s): ${published} published, ${pending} pending, ${held} held`
  const tail = LIVE ? `; live: ${notes.join(', ')}` : '; offline (--live to check the registry)'
  console.log(`NPM TRACKING: PASS (${head}${tail})`)
})()
