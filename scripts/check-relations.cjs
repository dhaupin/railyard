// check-relations.cjs - the referential half of the family's joins, run by
// tresridge rather than by another hand-written join.
//
// The census owns completeness (every package a tree declares has a ledger row).
// This owns the reference: every member's `npm` must name a package the ledger
// carries, and no record may carry an `_id`-shaped field nobody declared. Both
// laws are tresridge's, so this script stages a clean tree root rather than
// restating them:
//
//   members/<id>.json   the roster record, with npm rewritten to an id
//   packages/<id>.json  one record per ledger row (its registry name is a plain
//                       field, not "npm": the declaration matches on field name,
//                       so a package carrying "npm" would reference itself)
//   relations.json      the declaration: members.npm -> packages, required
//
// Two shapes need care. tresridge refuses to run on packs/public/family because
// pack.json and family.json sit beside the members, so the root is staged in a
// temp dir and thrown away. And a scoped npm name can never be an id ("not
// id-shaped"), so both sides are sanitized the same way: @creadev.org/qos and
// its ledger row both become creadev.org-qos, which keeps the join exact instead
// of skipping it.
//
// tresridge is optional: the battery runs on a fresh clone with no install, so
// this resolves the CLI from --tresridge, then node_modules, then a family
// checkout, and says "unchecked" when it finds none - a named state, not a pass.

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const argOf = (flag) => {
  const i = process.argv.indexOf(flag)
  return i !== -1 ? process.argv[i + 1] : null
}
const ROOT = path.resolve(argOf('--root') || path.join(__dirname, '..'))
const FAMILY = argOf('--dir') || '/workspace/family'

const candidates = [
  argOf('--tresridge') && path.resolve(argOf('--tresridge')),
  path.join(ROOT, 'node_modules', 'tresridge', 'bin', 'cli.mjs'),
  path.join(FAMILY, 'tresridge', 'bin', 'cli.mjs'),
].filter(Boolean)
const cli = candidates.find((p) => fs.existsSync(p))
if (!cli) {
  console.log('relations: unchecked (no tresridge CLI - pass --tresridge <checkout>, install it, or keep a family checkout)')
  process.exit(0)
}

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'))
// One sanitizer for both sides of the edge: an npm name becomes an id the same
// way whether it is read from a member or from the ledger.
const idOf = (name) => String(name).replace(/^@/, '').replace(/[^A-Za-z0-9._-]+/g, '-')

const pack = path.join(ROOT, 'packs', 'public', 'family')
const membersDir = path.join(pack, 'members')
const ledger = readJson(path.join(ROOT, 'mounts', 'npm.json'))
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-relations-'))

try {
  fs.mkdirSync(path.join(stage, 'members'), { recursive: true })
  fs.mkdirSync(path.join(stage, 'packages'), { recursive: true })

  for (const file of fs.readdirSync(membersDir).filter((f) => f.endsWith('.json'))) {
    const member = readJson(path.join(membersDir, file))
    const record = { ...member }
    if (typeof member.npm === 'string') record.npm = idOf(member.npm)
    fs.writeFileSync(path.join(stage, 'members', file), JSON.stringify(record, null, 2) + '\n')
  }
  for (const [name, row] of Object.entries(ledger.packages)) {
    fs.writeFileSync(path.join(stage, 'packages', `${idOf(name)}.json`), JSON.stringify({ id: idOf(name), registry: name, repo: row.repo }, null, 2) + '\n')
  }
  fs.writeFileSync(path.join(stage, 'relations.json'), JSON.stringify({
    schemaVersion: 1,
    families: [{ key: 'members', schema: '', idPrefix: '' }, { key: 'packages', schema: '', idPrefix: '' }],
    edges: [{ family: 'members', field: 'npm', target: 'packages', kind: 'ref', required: true }],
  }, null, 2) + '\n')

  const run = spawnSync(process.execPath, [cli, 'lint', stage, '--reader', 'json', '--decl', path.join(stage, 'relations.json')], { encoding: 'utf8' })
  process.stdout.write(run.stdout || '')
  process.stderr.write(run.stderr || '')
  if (run.status !== 0) {
    console.log(`RELATIONS: FAIL (${path.basename(path.dirname(path.dirname(cli)))} lint refused the roster->ledger join)`)
    process.exit(1)
  }
  console.log('RELATIONS: PASS (every member npm resolves to a ledger row; no undeclared _id)')
} finally {
  fs.rmSync(stage, { recursive: true, force: true })
}
