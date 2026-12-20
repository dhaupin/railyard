// check-family-links.test.cjs - the link guard's own battery.
//
// Both ways, per the house rule: a README that links all three faces passes, a
// README that drops one fails naming the tree and the URL. The guard is spawned
// as a subprocess over a temp family checkout so the exit code is what CI sees.
// No network: the guard only reads README.md files.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, dirname, resolve } = require('node:path');

const REPO_ROOT = resolve(dirname(__filename), '..');
const GUARD = join(REPO_ROOT, 'scripts', 'check-family-links.cjs');

const links = (tree, faces = ['site', 'docs', 'shop']) => {
  const out = [];
  if (faces.includes('site')) out.push(`Site: <https://${tree}.creadev.org>.`);
  if (faces.includes('docs')) out.push(`Docs: <https://docs.creadev.org/${tree}>.`);
  if (faces.includes('shop')) out.push('Built by [Creadev.org](https://creadev.org).');
  return `# ${tree}\n\n${out.join(' ')}\n`;
};

function runGuard(trees) {
  const dir = mkdtempSync(join(tmpdir(), 'railyard-links-'));
  for (const [name, body] of Object.entries(trees)) {
    mkdirSync(join(dir, name), { recursive: true });
    writeFileSync(join(dir, name, 'README.md'), body);
  }
  const res = spawnSync(process.execPath, [GUARD, '--dir', dir], { encoding: 'utf8' });
  rmSync(dir, { recursive: true, force: true });
  return res;
}

test('a tree that links its site, docs, and shop passes', () => {
  const res = runGuard({ alpha: links('alpha') });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /FAMILY LINKS: PASS \(1 tree/);
});

test('a missing docs link fails and names the tree and the URL', () => {
  const res = runGuard({ alpha: links('alpha', ['site', 'shop']) });
  assert.equal(res.status, 1);
  assert.match(res.stderr, /alpha: README has no docs link \(https:\/\/docs\.creadev\.org\/alpha\)/);
});

test('a missing site link fails', () => {
  const res = runGuard({ alpha: links('alpha', ['docs', 'shop']) });
  assert.equal(res.status, 1);
  assert.match(res.stderr, /alpha: README has no site link/);
});

test('a missing shop link fails', () => {
  const res = runGuard({ alpha: links('alpha', ['site', 'docs']) });
  assert.equal(res.status, 1);
  assert.match(res.stderr, /alpha: README has no shop link/);
});

test('a trailing slash on the site link is still the site', () => {
  const body = '# alpha\n\n[Site](https://alpha.creadev.org/) · [Docs](https://docs.creadev.org/alpha/) · [Creadev.org](https://creadev.org)\n';
  const res = runGuard({ alpha: body });
  assert.equal(res.status, 0, res.stderr);
});

test('a declared skip is honored and printed', () => {
  const res = runGuard({ stegoframe: links('stegoframe', ['site', 'shop']) });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /stegoframe: docs skipped/);
});

test('a declared non-tree is not checked', () => {
  const res = runGuard({ 'dhaupin.github.io': '# pages\n\nnothing here\n', alpha: links('alpha') });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /PASS \(1 tree/);
});

test('a checkout with no trees at all fails (a broken --dir is not a pass)', () => {
  const res = runGuard({});
  assert.equal(res.status, 1);
  assert.match(res.stderr, /no tree with a README/);
});

test('a missing checkout is a skip, not a pass-by-luck failure', () => {
  const res = spawnSync(process.execPath, [GUARD, '--dir', join(tmpdir(), 'railyard-links-absent-xyz')], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /FAMILY LINKS: SKIP/);
});
