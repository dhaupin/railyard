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
// a missing target branch, an unfiltered group (the shape that let railyard
// PR #88 bundle two majors), and - the family rule - a config with no
// github-actions ecosystem (the ecosystem that keeps the pins moving).
//
// Two laws learned in the wild:
//   - a group with no update-types bundles majors, contradicting every
//     config's own header (poststruct#137, railyard PR #88);
//   - an update that targets `main` leaves `staging` behind and refuses the
//     staging-ff-sync push (the prestruct#146/#147 shape).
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
  const block = { ecosystem: m[1], line: i + 1, directory: null, interval: null, targetBranch: null, groups: [] };
  let end = lines.length;
  for (let j = i + 1; j < lines.length; j++) {
    if (/^\s*-\s*package-ecosystem:/.test(lines[j])) { end = j; break; }
    if (block.directory === null) {
      const d = lines[j].match(/^\s*directory:\s*(\S+)\s*$/);
      if (d) block.directory = d[1];
    }
    if (block.interval === null) {
      const iv = lines[j].match(/^\s*interval:\s*(\S+)\s*$/);
      if (iv) block.interval = iv[1];
    }
    if (block.targetBranch === null) {
      const tb = lines[j].match(/^\s*target-branch:\s*(\S+)\s*$/);
      if (tb) block.targetBranch = tb[1];
    }
  }
  block.groups = parseGroups(lines, i + 1, end);
  updates.push(block);
}

// The groups inside one update block. A group name sits at indent 6, its keys
// at indent 8, and a list item at indent 10; update-types owns the items that
// follow it until the next indent-8 key.
function parseGroups(lines, start, end) {
  const groups = [];
  let current = null;
  let inUpdateTypes = false;
  for (let j = start; j < end; j++) {
    const line = lines[j];
    const nameM = line.match(/^\s{6}([A-Za-z0-9_.-]+):\s*$/);
    if (nameM) {
      current = { name: nameM[1], line: j + 1, updateTypes: null };
      groups.push(current);
      inUpdateTypes = false;
      continue;
    }
    if (!current) continue;
    if (/^\s{8}update-types:\s*$/.test(line)) {
      current.updateTypes = [];
      inUpdateTypes = true;
      continue;
    }
    const itemM = line.match(/^\s{10}-\s*["']?([A-Za-z-]+)["']?\s*$/);
    if (inUpdateTypes && itemM) {
      current.updateTypes.push(itemM[1]);
      continue;
    }
    if (/^\s{8}\S/.test(line)) inUpdateTypes = false;
  }
  return groups;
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
  // Every update lands on the integration branch. A PR against `main` puts a
  // commit where `staging` cannot fast-forward to it, and the ff-sync job
  // fails by design (the prestruct#146/#147 shape).
  if (u.targetBranch === null) {
    problems.push(`line ${u.line}: ${u.ecosystem} is missing target-branch (updates land on staging, not main)`);
  } else if (u.targetBranch !== 'staging') {
    problems.push(`line ${u.line}: target-branch "${u.targetBranch}" must be staging`);
  }
  // A group with no update-types takes majors too, which contradicts the
  // header every family config carries (poststruct#137, railyard PR #88).
  for (const g of u.groups) {
    if (g.updateTypes === null || g.updateTypes.length === 0) {
      problems.push(`line ${g.line}: group "${g.name}" has no update-types (a group with no filter bundles majors)`);
    } else if (g.updateTypes.includes('major')) {
      problems.push(`line ${g.line}: group "${g.name}" admits major updates (majors come alone)`);
    } else if (!g.updateTypes.includes('minor') || !g.updateTypes.includes('patch')) {
      problems.push(`line ${g.line}: group "${g.name}" must carry both minor and patch in update-types`);
    }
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
