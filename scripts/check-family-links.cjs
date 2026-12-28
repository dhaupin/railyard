// check-family-links.cjs - every family tree's README reaches its three faces.
//
// A published tree ships up to three public surfaces: its own site
// (<tree>.creadev.org), its docs lane (docs.creadev.org/<tree>), and the shop
// (creadev.org). A reader who lands on the repo should reach all three without
// guessing a URL, and a tree that ships a surface but does not link it is
// invisible from the one place people start.
//
// The guard reads a family checkout (--dir, or $FAMILY_DIR, or ../../family
// from this repo), so it runs where the trees are. A railyard checkout without
// them says so and passes: there is nothing to check, and a guard that refuses
// on absence would train people to skip it. Every face a tree legitimately does
// not ship is declared in SKIP with the receipt, so the next tree cannot
// silently opt out.
//
// No dependencies: reads README.md, matches the URLs.

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

// Faces a tree does not ship, with the receipt. A skip is a fact about the
// tree, not a preference: stegoframe is unpublished (the registry returns 404
// and docs.creadev.org/stegoframe is 404 too), so it has no docs lane to link.
const SKIP = {
  stegoframe: { docs: 'unpublished - docs.creadev.org/stegoframe returns 404' },
};

// A directory under the family checkout that is not a tree: it has a README,
// but it does not ship a site, docs, or a package. Listed so the scan stays a
// scan (every new tree is checked by default) instead of a hand-kept roster.
const NOT_A_TREE = {
  'dhaupin.github.io': 'the GitHub Pages deploy repo, not a family tree',
};

// The three faces, derived from the tree's name. A site link may carry a
// trailing slash or a path (tresridge writes https://tresridge.creadev.org/).
const FACES = {
  site: (tree) => `https://${tree}.creadev.org`,
  docs: (tree) => `https://docs.creadev.org/${tree}`,
  shop: () => 'https://creadev.org',
};

function argDir() {
  const i = process.argv.indexOf('--dir');
  if (i !== -1 && process.argv[i + 1]) return path.resolve(process.argv[i + 1]);
  const positional = process.argv[2];
  if (positional && !positional.startsWith('-')) return path.resolve(positional);
  return path.resolve(process.env.FAMILY_DIR || path.join(ROOT, '..', '..', 'family'));
}

const DIR = argDir();

if (!fs.existsSync(DIR)) {
  console.log(`FAMILY LINKS: SKIP (no family checkout at ${DIR} - pass --dir <path>)`);
  process.exit(0);
}

const trees = fs
  .readdirSync(DIR, { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith('.') && !NOT_A_TREE[e.name] && fs.existsSync(path.join(DIR, e.name, 'README.md')))
  .map((e) => e.name)
  .sort();

if (trees.length === 0) {
  console.error(`FAMILY LINKS: FAIL (no tree with a README under ${DIR})`);
  process.exit(1);
}

const problems = [];
const skipped = [];

for (const tree of trees) {
  const readme = fs.readFileSync(path.join(DIR, tree, 'README.md'), 'utf8');
  for (const [face, url] of Object.entries(FACES)) {
    const target = url(tree);
    const skip = SKIP[tree]?.[face];
    if (skip) {
      skipped.push(`${tree}: ${face} skipped (${skip})`);
      continue;
    }
    // A site link may be written with a trailing slash or a path after it.
    const present = readme.includes(target);
    if (!present) problems.push(`${tree}: README has no ${face} link (${target})`);
  }
}

for (const s of skipped) console.log('  note: ' + s);

if (problems.length > 0) {
  console.error(`FAMILY LINKS: FAIL (${problems.length} missing link(s) over ${trees.length} tree(s))`);
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}

console.log(`FAMILY LINKS: PASS (${trees.length} tree(s) link their site, docs, and shop)`);
