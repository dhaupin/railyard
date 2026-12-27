// check-census.cjs - the completeness half of the family's joins.
//
// tresridge proves a reference resolves (a member that names a package the
// ledger does not carry is refused there). It cannot prove the reverse, and the
// reverse is what let a published tree stay invisible: a package the registry
// serves, on a repo the roster never named, with no row anywhere. This guard
// reads the three surfaces in the order that catches that: the trees say what
// they publish, the ledger must carry it, and every ledger row must belong to a
// tree the roster names.
//
//   node scripts/check-census.cjs                 # ledger -> roster only
//   node scripts/check-census.cjs --dir <root>    # ...and every tree's declared
//                                                 # packages -> ledger
//   node scripts/check-census.cjs --dir <root> --live  # ...and the registry agrees
//
// The published set is declared, not guessed: a tree names its packages in
// site.config.js `release.packages[]`, each entry a directory holding a
// package.json, and a tree that declares none publishes its root package (the
// single-package shape every forge uses). The module is imported when it loads
// (the identity is data, not code) and read as text when it does not, and a
// tree that cannot be read is named unchecked rather than passed.
//
// Zero dependencies, matching the battery. Exit 1 on a violation, 0 otherwise.

const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const argOf = (flag) => {
  const i = process.argv.indexOf(flag)
  return i !== -1 ? process.argv[i + 1] : null
}
const ROOT = path.resolve(argOf('--root') || path.join(__dirname, '..'))
const DIR = argOf('--dir')
const LIVE = process.argv.includes('--live')

const PACK = path.join(ROOT, 'packs', 'public', 'family')
const LEDGER = path.join(ROOT, 'mounts', 'npm.json')

const violations = []
const unchecked = []
const notes = []

const readJson = (p) => {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')) } catch { return null }
}
const readMembers = () => {
  const dir = path.join(PACK, 'members')
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()
    .map((f) => readJson(path.join(dir, f))).filter(Boolean)
}
const dirsIn = (root) => {
  try { return fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) } catch { return [] }
}

// The packages a tree declares in its identity file. Importing is the honest
// read (the file is an object literal); the text fallback exists because a
// checkout may be CommonJS or mid-edit, and a named unchecked beats a guess.
async function declaredPackages(tree) {
  const file = path.join(tree, 'site.config.js')
  if (!fs.existsSync(file)) return { dirs: null, how: 'no site.config.js' }
  try {
    const mod = await import(pathToFileURL(file).href)
    const cfg = mod.default || mod.site || {}
    const list = cfg.release && Array.isArray(cfg.release.packages) ? cfg.release.packages : null
    if (!list) return { dirs: null, how: 'no release.packages' }
    return { dirs: list.map((p) => (typeof p === 'string' ? p : p && p.dir)).filter((d) => typeof d === 'string'), how: 'imported' }
  } catch {
    const text = fs.readFileSync(file, 'utf8')
    const block = text.match(/release\s*:\s*\{[\s\S]*?packages\s*:\s*\[([\s\S]*?)\]/)
    if (!block) return { dirs: null, how: 'unparseable' }
    const dirs = [...block[1].matchAll(/dir\s*:\s*['"]([^'"]+)['"]/g)].map((m) => m[1])
    return { dirs, how: 'read as text' }
  }
}

async function main() {
  const members = readMembers()
  const ledger = readJson(LEDGER)
  if (!ledger || typeof ledger.packages !== 'object') {
    console.error('check-census: mounts/npm.json is missing or carries no packages')
    process.exit(2)
  }

  // 1. every ledger row belongs to a tree the roster names.
  const repos = new Map()
  for (const m of members) if (typeof m.repo === 'string') repos.set(m.repo.toLowerCase(), m.id)
  for (const [name, row] of Object.entries(ledger.packages)) {
    if (typeof row.repo !== 'string') continue
    if (!repos.has(row.repo.toLowerCase())) {
      violations.push(`ledger "${name}" publishes from "${row.repo}", and no member names that repo (a package from a tree the roster does not carry)`)
    }
  }

  // 2. every package a checked-out tree declares has a ledger row.
  let treesRead = 0
  if (DIR) {
    const names = dirsIn(DIR)
    const seenTree = new Map()
    for (const m of members) {
      let tree = null
      if (m.id === 'railyard') tree = ROOT
      else {
        const base = typeof m.repo === 'string' ? m.repo.split('/').pop() : m.id
        const hit = names.find((n) => n.toLowerCase() === String(base).toLowerCase())
        if (hit) tree = path.join(DIR, hit)
      }
      if (!tree) { unchecked.push(`${m.id} (no checkout)`); continue }
      if (seenTree.has(tree)) { unchecked.push(`${m.id} (same checkout as ${seenTree.get(tree)}; read there)`); continue }
      seenTree.set(tree, m.id)
      const { dirs, how } = await declaredPackages(tree)
      const list = dirs || (fs.existsSync(path.join(tree, 'package.json')) ? ['.'] : null)
      if (!list) { unchecked.push(`${m.id} (${how}, no package.json)`); continue }
      let read = 0
      let missing = 0
      for (const dir of list) {
        const pkg = readJson(path.join(tree, dir, 'package.json'))
        if (!pkg || typeof pkg.name !== 'string') { unchecked.push(`${m.id}: ${dir}/package.json unreadable`); continue }
        read++
        if (pkg.private === true) continue
        if (!ledger.packages[pkg.name]) {
          missing++
          violations.push(`tree "${m.id}" declares "${pkg.name}" at ${dir}/ (version ${pkg.version || '?'}) with no ledger row`)
        }
      }
      if (read) treesRead++
      if (!read && !missing) unchecked.push(`${m.id} (${how}, no package.json under any declared dir)`)
      if (read && process.env.CENSUS_VERBOSE) console.log(`  read  ${m.id}: ${read} package(s) via ${how}`)
    }
  } else {
    notes.push('no --dir, so the trees were not read (ledger -> roster only)')
  }

  // 3. the registry agrees with the row, when asked.
  if (LIVE) {
    for (const [name, row] of Object.entries(ledger.packages)) {
      const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}`).catch(() => null)
      if (!res || res.status !== 200) {
        if (row.latest !== null) violations.push(`ledger "${name}" claims latest ${row.latest}, and the registry serves no document`)
        continue
      }
      const doc = await res.json()
      const latest = doc['dist-tags']?.latest ?? null
      if (latest !== row.latest) violations.push(`ledger "${name}" latest ${row.latest ?? 'none'} vs registry ${latest ?? 'none'}`)
    }
  }

  for (const v of violations) console.log(`  FAIL  ${v}`)
  for (const u of unchecked) console.log(`  unchecked  ${u}`)
  for (const n of notes) console.log(`  note  ${n}`)
  const scope = `${members.length} member(s), ${Object.keys(ledger.packages).length} ledger row(s), ${DIR ? `${treesRead} tree(s) read` : 'trees not read'}${LIVE ? ', registry checked' : ''}`
  if (violations.length) {
    console.log(`CENSUS: FAIL (${violations.length} violation(s), ${unchecked.length} unchecked; ${scope})`)
    process.exit(1)
  }
  console.log(`CENSUS: PASS (${unchecked.length} unchecked; ${scope})`)
}

main()
