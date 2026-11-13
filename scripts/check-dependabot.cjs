// check-dependabot.cjs - the family Dependabot flow (dhaupin/railyard#31).
//
// Every struct-family repo carries .github/dependabot.yml so its dev toolchain
// moves as upstream releases land, and so the SHA-pinned Action refs
// (packstruct#69) move without a hand-edit. The shape is the one dhaupin/creadev
// proved (PR #38, fca49c6): weekly, grouped minor/patch, majors alone.
//
// This guard makes the shape mechanical over any repo tree: it refuses a
// missing config, a wrong schemaVersion, an empty update list, a floating
// schedule, a non-absolute directory, a duplicate (ecosystem, directory) pair,
// and - the family rule - a config with no github-actions ecosystem (the
// ecosystem that keeps the pins moving).
//
// No dependencies: reads the YAML file, matches the shape (the same approach
// as check-action-pins.cjs). argv[2] overrides the repo root so the guard's
// own battery can drive it over temp fixtures (both ways), per the house rule.

const fs = require('node:fs');
const path = require('node:path');

const ROOT = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..');
const CONFIG = path.join(ROOT, '.github', 'dependabot.yml');
const INTERVALS = ['daily', 'weekly', 'monthly'];

const problems = [];

if (!fs.existsSync(CONFIG)) {
  console.error('DEPENDABOT: FAIL (.github/dependabot.yml is missing - the family flow, railyard#31)');
  process.exit(1);
}

const text = fs.readFileSync(CONFIG, 'utf8');
const lines = text.split('\n');

if (!/^version:\s*2\s*$/.test(lines.find((l) => /^version:/.test(l)) || '')) {
  problems.push('version must be 2 (the Dependabot schema railyard#31 adopts)');
}

// Parse the updates list: each item begins `  - package-ecosystem: <eco>` and
// owns the indented lines until the next item.
const updates = [];
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^\s*-\s*package-ecosystem:\s*(\S+)\s*$/);
  if (!m) continue;
  const block = { ecosystem: m[1], line: i + 1, directory: null, interval: null };
  for (let j = i + 1; j < lines.length; j++) {
    if (/^\s*-\s*package-ecosystem:/.test(lines[j])) break;
    if (block.directory === null) {
      const d = lines[j].match(/^\s*directory:\s*(\S+)\s*$/);
      if (d) block.directory = d[1];
    }
    if (block.interval === null) {
      const iv = lines[j].match(/^\s*interval:\s*(\S+)\s*$/);
      if (iv) block.interval = iv[1];
    }
  }
  updates.push(block);
}

if (updates.length === 0) {
  problems.push('updates: must declare at least one ecosystem');
}

const seen = new Set();
for (const u of updates) {
  if (u.directory === null) {
    problems.push(`line ${u.line}: ${u.ecosystem} is missing a directory`);
  } else if (!u.directory.startsWith('/')) {
    problems.push(`line ${u.line}: directory "${u.directory}" must be absolute (leading /)`);
  }
  if (u.interval === null) {
    problems.push(`line ${u.line}: ${u.ecosystem} is missing schedule.interval`);
  } else if (!INTERVALS.includes(u.interval)) {
    problems.push(`line ${u.line}: interval "${u.interval}" must be one of ${INTERVALS.join(' | ')}`);
  }
  const key = `${u.ecosystem} ${u.directory}`;
  if (seen.has(key)) {
    problems.push(`line ${u.line}: duplicate update for ${key}`);
  }
  seen.add(key);
}

if (!updates.some((u) => u.ecosystem === 'github-actions')) {
  problems.push('no github-actions ecosystem - the pins (packstruct#69) would never move');
}

if (problems.length > 0) {
  console.error(`DEPENDABOT: FAIL (${problems.length} problem(s))`);
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}

console.log(`DEPENDABOT: PASS (${updates.length} ecosystem(s): ${updates.map((u) => u.ecosystem + u.directory).join(', ')})`);
