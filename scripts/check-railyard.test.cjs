#!/usr/bin/env node
'use strict'

// scripts/check-railyard.test.cjs - railyard's self-test, zero dependencies.
//
// The family law (monoforge's own framing): the negative test IS the
// product. A green validator on the live tree proves nothing about whether
// the validator bites. So this drives scripts/check-railyard.cjs against
// throwaway fixture trees and asserts each law FAILS when broken and PASSES
// when whole. Run in CI on every push, and locally with
// `node scripts/check-railyard.test.cjs`.

const { spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const CHECK = path.join(__dirname, 'check-railyard.cjs')
const fails = []

function run(root) {
  const r = spawnSync('node', [CHECK, '--root', root], { encoding: 'utf8' })
  return { code: r.status, out: `${r.stdout}\n${r.stderr}` }
}

function writeTree(root, overrides = {}) {
  fs.mkdirSync(path.join(root, 'mounts', 'public', 'coreforge', 'boot'), { recursive: true })
  fs.mkdirSync(path.join(root, 'mounts', 'public', 'monoforge', 'boot'), { recursive: true })
  fs.mkdirSync(path.join(root, 'mounts', 'private'), { recursive: true })
  fs.mkdirSync(path.join(root, 'mounts', 'local'), { recursive: true })
  fs.writeFileSync(path.join(root, 'factory.json'), overrides.factory ?? JSON.stringify({ name: 'railyard', species: 'the forge yard', pitch: 'p', description: 'd', siteDomain: 'https://railyard.creadev.org', version: '0.9.0' }, null, 2))
  fs.writeFileSync(path.join(root, 'mounts', 'state.json'), overrides.state ?? JSON.stringify({ schemaVersion: 1, tiers: ['public', 'private', 'local'], mounts: { coreforge: { tier: 'public', tree: 'coreforge-staging/', repo: 'dhaupin/coreforge', boot: {} }, monoforge: { tier: 'public', tree: 'monoforge-staging/', repo: 'dhaupin/monoforge', boot: {} } } }, null, 2))
  fs.writeFileSync(path.join(root, 'CHANGELOG.md'), overrides.changelog ?? '# Changelog\n\n## [0.9.0] - 2026-10-29\n\n### Added\n- x\n')
  fs.writeFileSync(path.join(root, 'mounts', 'public', 'coreforge', 'boot', 'README.md'), '# coreforge boot\n')
  fs.writeFileSync(path.join(root, 'mounts', 'public', 'monoforge', 'boot', 'README.md'), '# monoforge boot\n')
  fs.writeFileSync(path.join(root, 'README.md'), overrides.readme ?? '# railyard\n')
  if (overrides.pkg !== null) fs.writeFileSync(path.join(root, 'package.json'), overrides.pkg ?? JSON.stringify({ name: 'railyard-core', version: '0.9.0', bin: { railyard: 'bin/railyard.js' }, files: ['bin/', 'lib/', 'factory.json', 'mounts/state.json'] }, null, 2))
  if (!overrides.noFamily) {
    const pack = path.join(root, 'packs', 'public', 'family')
    fs.mkdirSync(path.join(pack, 'members'), { recursive: true })
    fs.mkdirSync(path.join(pack, 'compliance'), { recursive: true })
    fs.writeFileSync(path.join(pack, 'pack.json'), overrides.pack ?? JSON.stringify({ schemaVersion: 1, name: 'family', description: 'The acme family.', version: '1.0.0', entry: overrides.entry ?? 'index.js' }, null, 2))
    fs.writeFileSync(path.join(pack, 'index.js'), overrides.entryBody ?? "module.exports = { family: { name: 'acme' }, members: [], compliance: [] }\n")
    fs.writeFileSync(path.join(pack, 'family.json'), overrides.familyConfig ?? JSON.stringify({ schemaVersion: 1, family: { name: 'acme', title: 'The acme family' }, members: { dir: 'members' }, compliance: { dir: 'compliance' } }, null, 2))
    fs.writeFileSync(path.join(pack, 'members', 'alpha.json'), overrides.member ?? JSON.stringify({ id: 'alpha', name: 'Alpha', url: 'https://alpha.example', repo: 'acme/alpha', order: 1 }, null, 2))
    fs.writeFileSync(path.join(pack, 'compliance', 'alpha.json'), JSON.stringify({ id: 'alpha' }, null, 2))
  }
}

function fixture(overrides) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'railyard-check-'))
  writeTree(root, overrides)
  return root
}

const assert = (cond, label) => { if (!cond) fails.push(label) }

// 0. the whole tree passes
{
  const r = run(fixture({}))
  assert(r.code === 0 && /PASS/.test(r.out), `whole tree should PASS (got ${r.code}):\n${r.out}`)
}

// 1. bad factory.json refused (missing key)
{
  const r = run(fixture({ factory: JSON.stringify({ name: 'railyard', species: 's', pitch: 'p', description: 'd', version: '0.9.0' }) }))
  assert(r.code === 1 && /siteDomain/.test(r.out), `missing siteDomain should FAIL naming it:\n${r.out}`)
}

// 2. non-kebab name refused
{
  const r = run(fixture({ factory: JSON.stringify({ name: 'Railyard', species: 's', pitch: 'p', description: 'd', siteDomain: 'https://x.creadev.org', version: '0.9.0' }) }))
  assert(r.code === 1 && /kebab/.test(r.out), `non-kebab name should FAIL naming the law:\n${r.out}`)
}

// 3. a mount naming a tier not in tiers[] refused
{
  const bad = JSON.stringify({ schemaVersion: 1, tiers: ['public', 'private'], mounts: { coreforge: { tier: 'public', tree: 'coreforge-staging/', repo: 'dhaupin/coreforge', boot: {} }, monoforge: { tier: 'shadow', tree: 'monoforge-staging/', repo: 'dhaupin/monoforge', boot: {} } } })
  const r = run(fixture({ state: bad }))
  assert(r.code === 1 && /shadow/.test(r.out), `a mount with an undeclared tier should FAIL naming it:\n${r.out}`)
}

// 4. a public mount missing its boot README refused
{
  const root = fixture({})
  fs.rmSync(path.join(root, 'mounts', 'public', 'monoforge', 'boot', 'README.md'))
  const r = run(root)
  assert(r.code === 1 && /monoforge\/boot\/README\.md/.test(r.out), `a public mount with no boot README should FAIL naming the path:\n${r.out}`)
}

// 5. dash law bites
{
  const r = run(fixture({ readme: '# railyard \u2014 the yard\n' }))
  assert(r.code === 1 && /dash/.test(r.out), `an em dash should FAIL naming the law:\n${r.out}`)
}

// 5b. horcrux/ is OUT OF SCOPE - a dash in a stone README must NOT trip the law
{
  const root = fixture({})
  fs.mkdirSync(path.join(root, 'horcrux'), { recursive: true })
  fs.writeFileSync(path.join(root, 'horcrux', 'README.md'), '# stones \u2014 the brain folder\n')
  fs.writeFileSync(path.join(root, 'horcrux', 'agent-p_pw.svg'), '<svg/>\n')
  const r = run(root)
  assert(r.code === 0 && /PASS/.test(r.out), `horcrux/ prose is out of scope and must not fail the battery:\n${r.out}`)
}

// 5c. models/ is OUT OF SCOPE - the live brain is vant's output, not railyard's
// prose. The scope must hold even though the dir is NOT gitignored in the
// fixture: the walk is filesystem-based, so a scope that relied on gitignore
// would pass here for the wrong reason.
{
  const root = fixture({})
  fs.mkdirSync(path.join(root, 'models', 'private', 'flint'), { recursive: true })
  fs.writeFileSync(path.join(root, 'models', 'private', 'flint', 'lessons.md'), '# lessons \u2014 vant wrote this\n')
  fs.writeFileSync(path.join(root, 'models', 'state.json'), '{}\n')
  const r = run(root)
  assert(r.code === 0 && /PASS/.test(r.out), `models/ prose is out of scope and must not fail the battery:\n${r.out}`)
}

// 5d. the scope is a HOLE, not a blanket: prose railyard owns still bites
{
  const root = fixture({})
  fs.mkdirSync(path.join(root, 'models', 'private', 'flint'), { recursive: true })
  fs.writeFileSync(path.join(root, 'models', 'private', 'flint', 'lessons.md'), '# ok\n')
  fs.mkdirSync(path.join(root, 'labs'), { recursive: true })
  fs.writeFileSync(path.join(root, 'labs', 'TASKS.md'), '# log \u2014 mine\n')
  const r = run(root)
  assert(r.code === 1 && /labs\/TASKS\.md/.test(r.out), `an em dash in railyard's own prose must still FAIL even beside a scoped brain:\n${r.out}`)
}

// 6. version drift refused
{
  const r = run(fixture({ changelog: '# Changelog\n\n## [0.8.0] - 2026-01-01\n\n### Added\n- x\n' }))
  assert(r.code === 1 && /0\.8\.0/.test(r.out), `a changelog/factory version drift should FAIL naming both:\n${r.out}`)
}

// 7. a rename split (both old and new id registered) refused (PRD 8)
{
  const both = JSON.stringify({ schemaVersion: 1, tiers: ['public', 'private', 'local'], mounts: { flowforge: { tier: 'public', tree: 'flowforge-staging/', repo: 'dhaupin/flowforge', boot: {} }, coreforge: { tier: 'public', tree: 'coreforge-staging/', repo: 'dhaupin/coreforge', boot: {} }, monoforge: { tier: 'public', tree: 'monoforge-staging/', repo: 'dhaupin/monoforge', boot: {} } } }, null, 2)
  const root = fixture({ state: both })
  // Give the retired id its boot README too, so the ONLY failure is the split.
  fs.mkdirSync(path.join(root, 'mounts', 'public', 'flowforge', 'boot'), { recursive: true })
  fs.writeFileSync(path.join(root, 'mounts', 'public', 'flowforge', 'boot', 'README.md'), '# flowforge boot\n')
  const r = run(root)
  assert(r.code === 1 && /rename in progress/.test(r.out), `a flowforge/coreforge split should FAIL naming the rename:\n${r.out}`)
}

// 8. a mount name that is not kebab-case refused: the name is a directory key
//    (mounts/<tier>/<name>/boot) and a repo id, so a separator or dot in it
//    can escape the tier dir or drift from the repo it claims. The boot README
//    is planted at the escaped path so the ONLY failure is the name law.
{
  const bad = JSON.stringify({ schemaVersion: 1, tiers: ['public', 'private', 'local'], mounts: { 'Weird_Name': { tier: 'public', tree: 'weird-staging/', repo: 'dhaupin/weird', boot: {} }, coreforge: { tier: 'public', tree: 'coreforge-staging/', repo: 'dhaupin/coreforge', boot: {} }, monoforge: { tier: 'public', tree: 'monoforge-staging/', repo: 'dhaupin/monoforge', boot: {} } } }, null, 2)
  const root = fixture({ state: bad })
  fs.mkdirSync(path.join(root, 'mounts', 'public', 'Weird_Name', 'boot'), { recursive: true })
  fs.writeFileSync(path.join(root, 'mounts', 'public', 'Weird_Name', 'boot', 'README.md'), '# weird boot\n')
  const r = run(root)
  assert(r.code === 1 && /Weird_Name/.test(r.out) && /kebab/.test(r.out), `a non-kebab mount name should FAIL naming the law:\n${r.out}`)
}
// 8b. a mount name carrying a path separator refused
{
  const bad = JSON.stringify({ schemaVersion: 1, tiers: ['public', 'private', 'local'], mounts: { 'a/b': { tier: 'public', tree: 'ab-staging/', repo: 'dhaupin/ab', boot: {} }, coreforge: { tier: 'public', tree: 'coreforge-staging/', repo: 'dhaupin/coreforge', boot: {} }, monoforge: { tier: 'public', tree: 'monoforge-staging/', repo: 'dhaupin/monoforge', boot: {} } } }, null, 2)
  const root = fixture({ state: bad })
  fs.mkdirSync(path.join(root, 'mounts', 'public', 'a', 'b', 'boot'), { recursive: true })
  fs.writeFileSync(path.join(root, 'mounts', 'public', 'a', 'b', 'boot', 'README.md'), '# ab boot\n')
  const r = run(root)
  assert(r.code === 1 && /a\/b/.test(r.out) && /kebab/.test(r.out), `a mount name with a path separator should FAIL naming the law:\n${r.out}`)
}

if (fails.length) {
  console.error('RAILYARD SELF-TEST FAIL:\n  ' + fails.join('\n  '))
  process.exit(1)
}
console.log('railyard self-test: whole tree PASS, missing key / non-kebab / bad tier / missing boot README / rename split / em dash / version drift / non-kebab mount name / family id-filename mismatch / missing compliance block / non-https url / missing family pack / missing pack entry / pack name-dir mismatch / entry with no default export / package version drift / a tarball shipping horcrux / an absent files allowlist / a package with no CLI face all refused, horcrux + models out-of-scope honored (own prose still bites) - PASS')

// 12. a member id that does not match its filename refused
{
  const r = run(fixture({ member: JSON.stringify({ id: 'beta', name: 'Beta', url: 'https://beta.example', repo: 'acme/beta', order: 1 }) }))
  assert(r.code === 1 && /family_id_invalid/.test(r.out), `an id/filename mismatch should FAIL naming the code:\n${r.out}`)
}

// 13. a member with no compliance block refused
{
  const root = fixture({})
  fs.rmSync(path.join(root, 'packs', 'public', 'family', 'compliance', 'alpha.json'))
  const r = run(root)
  assert(r.code === 1 && /compliance block/.test(r.out), `a missing compliance block should FAIL:\n${r.out}`)
}

// 14. a member url that is not https refused
{
  const r = run(fixture({ member: JSON.stringify({ id: 'alpha', name: 'Alpha', url: 'http://alpha.example', repo: 'acme/alpha', order: 1 }) }))
  assert(r.code === 1 && /family_invalid/.test(r.out), `a non-https url should FAIL naming the code:\n${r.out}`)
}

// 15. a tree with no family pack refused
{
  const r = run(fixture({ noFamily: true }))
  assert(r.code === 1 && /family_pack_invalid/.test(r.out), `a missing family pack should FAIL naming the code:\n${r.out}`)
}

// 16. a pack entry that does not exist refused
{
  const r = run(fixture({ entry: 'missing.js' }))
  assert(r.code === 1 && /does not exist/.test(r.out), `a missing pack entry should FAIL naming it:\n${r.out}`)
}

// 17. a pack name that disagrees with its directory refused
{
  const r = run(fixture({ pack: JSON.stringify({ schemaVersion: 1, name: 'other', description: 'x', version: '1.0.0', entry: 'index.js' }) }))
  assert(r.code === 1 && /name must be/.test(r.out), `a pack name/dir mismatch should FAIL:\n${r.out}`)
}

// 18. a pack entry with no default export refused
{
  const r = run(fixture({ entryBody: 'module.exports = null\n' }))
  assert(r.code === 1 && /default export/.test(r.out), `an entry with no default export should FAIL:\n${r.out}`)
}

// 19. a package version that disagrees with factory.json refused
{
  const r = run(fixture({ pkg: JSON.stringify({ name: 'railyard-core', version: '0.8.0', bin: { railyard: 'bin/railyard.js' }, files: ['bin/'] }) }))
  assert(r.code === 1 && /package\.json: version 0\.8\.0 disagrees/.test(r.out), `a package version that disagrees with factory.json should FAIL naming both:\n${r.out}`)
}

// 20. a tarball allowlist that ships a private surface refused
{
  const r = run(fixture({ pkg: JSON.stringify({ name: 'railyard-core', version: '0.9.0', bin: { railyard: 'bin/railyard.js' }, files: ['bin/', 'horcrux/'] }) }))
  assert(r.code === 1 && /ships horcrux/.test(r.out), `a files entry that ships horcrux/ should FAIL naming it:\n${r.out}`)
}

// 20b. an absent allowlist refused (it would ship the whole tree)
{
  const r = run(fixture({ pkg: JSON.stringify({ name: 'railyard-core', version: '0.9.0', bin: { railyard: 'bin/railyard.js' } }) }))
  assert(r.code === 1 && /explicit allowlist/.test(r.out), `a package with no files list should FAIL naming the law:\n${r.out}`)
}

// 20c. a package with no CLI face refused
{
  const r = run(fixture({ pkg: JSON.stringify({ name: 'railyard-core', version: '0.9.0', files: ['bin/'] }) }))
  assert(r.code === 1 && /bin\.railyard/.test(r.out), `a package with no railyard bin should FAIL naming it:\n${r.out}`)
}

// 21. a whole tree with a correct package.json passes
{
  const r = run(fixture({}))
  assert(r.code === 0 && /package: railyard-core@0\.9\.0/.test(r.out), `a correct package.json should PASS and be reported:\n${r.out}`)
}
