// refresh-compliance.cjs - the family's declared version, read from the tree.
//
// The compliance records under packs/public/family/compliance/ declare each
// member's repo version and node floor. They are hand-kept, so they lag: at
// 2026-12-05 fifteen of them named a version the tree had left behind (the
// coreforge record said 0.9.0 while coreforge shipped 1.7.0), and govstruct's
// fleet meter refused every one (E_FLEET_VERSION_DRIFT, E_FLEET_FLOOR_DRIFT).
//
// The tree is the truth (house rule: when a doc and the tree disagree, the tree
// wins and the doc moves). This script reads each member's checkout and writes
// the declared facts from package.json, touching only version.repo and the two
// floor fields - a record's prose, grants, and CI shape are not its business.
//
// Dry run by default (prints what would change); --write lands it; --check is
// the gate form (exit 1 when anything is stale, so a CI leg can refuse without
// mutating). A member with no checkout is skipped and named - never guessed.
//
// Zero dependencies, matching the battery.

const fs = require('node:fs')
const path = require('node:path')

const argOf = (flag) => {
  const i = process.argv.indexOf(flag)
  return i !== -1 ? process.argv[i + 1] : null
}
// --root lets the self-test point at a fixture pack; the yard itself is default.
const ROOT = path.resolve(argOf('--root') || path.join(__dirname, '..'))
const PACK = path.join(ROOT, 'packs', 'public', 'family')
const DIR = argOf('--dir')
const WRITE = process.argv.includes('--write')
const CHECK = process.argv.includes('--check')

const problems = []
const changed = []
const skipped = []
const same = []

const readJson = (p) => {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')) } catch (e) { problems.push(`${path.relative(ROOT, p)}: not valid JSON - ${e.message}`); return null }
}

// Case-insensitive directory match: the family's checkouts are named for the
// repo (Creadev), the ids are kebab (creadev), and a case-sensitive join would
// silently skip the tree it was asked to read.
const dirsIn = (root) => {
  try { return fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) } catch { return [] }
}

const main = () => {
  if (!DIR) { console.error('refresh-compliance: --dir <family checkout root> is required (the trees are the truth)'); process.exit(2) }
  const membersDir = path.join(PACK, 'members')
  const complianceDir = path.join(PACK, 'compliance')
  if (!fs.existsSync(complianceDir)) { console.error(`refresh-compliance: no compliance dir at ${path.relative(ROOT, complianceDir)}`); process.exit(2) }

  const names = dirsIn(DIR)
  for (const file of fs.readdirSync(complianceDir).filter((f) => f.endsWith('.json')).sort()) {
    const id = path.basename(file, '.json')
    const recPath = path.join(complianceDir, file)
    const rec = readJson(recPath)
    if (!rec) continue

    // The checkout: the yard's own record resolves to this repo; everyone else
    // to <dir>/<repo basename>, matched case-insensitively.
    let tree = null
    if (id === 'railyard') tree = ROOT
    else {
      const member = readJson(path.join(membersDir, `${id}.json`)) || {}
      const base = typeof member.repo === 'string' ? member.repo.split('/').pop() : id
      const hit = names.find((n) => n.toLowerCase() === String(base).toLowerCase())
      if (hit) tree = path.join(DIR, hit)
    }
    const pkgPath = tree ? path.join(tree, 'package.json') : null
    if (!pkgPath || !fs.existsSync(pkgPath)) { skipped.push(id); continue }
    const pkg = readJson(pkgPath)
    if (!pkg) continue

    const live = {
      version: typeof pkg.version === 'string' ? pkg.version : null,
      floor: typeof pkg.engines?.node === 'string' ? pkg.engines.node : null,
    }
    const next = JSON.parse(JSON.stringify(rec))
    next.version = { ...(next.version || {}) }
    next.floors = { ...(next.floors || {}) }
    const diffs = []
    if (live.version && next.version.repo !== live.version) {
      diffs.push(`version.repo ${next.version.repo ?? '(none)'} -> ${live.version}`)
      next.version.repo = live.version
    }
    if (live.floor) {
      for (const k of ['consumer', 'battery']) {
        if (next.floors[k] !== live.floor) {
          diffs.push(`floors.${k} ${next.floors[k] ?? '(none)'} -> ${live.floor}`)
          next.floors[k] = live.floor
        }
      }
    }
    if (!diffs.length) { same.push(id); continue }
    changed.push({ id, diffs })
    if (WRITE) fs.writeFileSync(recPath, JSON.stringify(next, null, 2) + '\n')
  }

  for (const c of changed) console.log(`  ${WRITE ? 'wrote' : 'stale'}  ${c.id}: ${c.diffs.join('; ')}`)
  if (skipped.length) console.log(`  skip   ${skipped.length} member(s) with no checkout under ${DIR}: ${skipped.join(', ')}`)
  const verb = WRITE ? 'refreshed' : CHECK ? 'stale' : 'would change'
  console.log(`refresh-compliance: ${changed.length} ${verb}, ${same.length} already true, ${skipped.length} unreadable`)
  if (problems.length) for (const p of problems) console.error(`  ${p}`)
  if (problems.length || (CHECK && changed.length)) process.exit(1)
}

main()
