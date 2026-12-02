// check-dependabot.test.cjs - the Dependabot guard's own battery (railyard#31).
//
// Both ways, per the house rule: a broken config must fail, an honest one must
// pass. Temp dirs, no network - the guard is spawned as a subprocess over a
// fixture tree so the exit code is what CI sees.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, dirname, resolve } = require('node:path');

const REPO_ROOT = resolve(dirname(__filename), '..');
const GUARD = join(REPO_ROOT, 'scripts', 'check-dependabot.cjs');

const GOOD = `version: 2
updates:
  - package-ecosystem: npm
    directory: /
    target-branch: staging
    schedule:
      interval: weekly
      day: monday
    open-pull-requests-limit: 5
    commit-message:
      prefix: "deps"
    groups:
      npm-minor-patch:
        patterns:
          - "*"
        update-types:
          - minor
          - patch

  - package-ecosystem: github-actions
    directory: /
    target-branch: staging
    schedule:
      interval: weekly
      day: monday
    commit-message:
      prefix: "ci"
    groups:
      github-actions:
        patterns:
          - "*"
        update-types:
          - minor
          - patch
`;

function runGuard(body) {
  const dir = mkdtempSync(join(tmpdir(), 'railyard-dependabot-'));
  if (body !== null) {
    mkdirSync(join(dir, '.github'), { recursive: true });
    writeFileSync(join(dir, '.github', 'dependabot.yml'), body);
  }
  const res = spawnSync(process.execPath, [GUARD, dir], { encoding: 'utf8' });
  rmSync(dir, { recursive: true, force: true });
  return res;
}

test('the reference config passes', () => {
  const res = runGuard(GOOD);
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /DEPENDABOT: PASS/);
});

test('a missing config fails', () => {
  const res = runGuard(null);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /is missing/);
});

test('a non-2 schemaVersion fails', () => {
  const res = runGuard(GOOD.replace('version: 2', 'version: 1'));
  assert.equal(res.status, 1);
  assert.match(res.stderr, /version must be 2/);
});

test('an empty updates list fails', () => {
  const res = runGuard('version: 2\nupdates:\n');
  assert.equal(res.status, 1);
  assert.match(res.stderr, /at least one ecosystem/);
});

test('a relative directory fails', () => {
  const res = runGuard(GOOD.replace(/directory: \/(?=\n)/, 'directory: web'));
  assert.equal(res.status, 1);
  assert.match(res.stderr, /must be absolute/);
});

test('a floating schedule interval fails', () => {
  const res = runGuard(GOOD.replace('interval: weekly', 'interval: hourly'));
  assert.equal(res.status, 1);
  assert.match(res.stderr, /must be one of/);
});

test('a config with no github-actions ecosystem fails', () => {
  const res = runGuard(`version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
`);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /no github-actions ecosystem/);
});

test('a duplicate ecosystem+directory fails', () => {
  const res = runGuard(`version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
`);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /duplicate update/);
});

test('a group with no update-types fails (it would bundle majors)', () => {
  const body = GOOD.replace(
    `      github-actions:
        patterns:
          - "*"
        update-types:
          - minor
          - patch
`,
    `      github-actions:
        patterns:
          - "*"
`,
  );
  const res = runGuard(body);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /group "github-actions" has no update-types/);
});

test('a group that admits majors fails', () => {
  const body = GOOD.replace(
    `        update-types:
          - minor
          - patch
`,
    `        update-types:
          - major
          - minor
          - patch
`,
  );
  const res = runGuard(body);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /admits major updates/);
});

test('a missing target-branch fails (updates would land on main)', () => {
  const body = GOOD.split('\n').filter((l) => !/target-branch:/.test(l)).join('\n');
  const res = runGuard(body);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /missing target-branch/);
});

test('a non-staging target-branch fails', () => {
  const res = runGuard(GOOD.replaceAll('target-branch: staging', 'target-branch: main'));
  assert.equal(res.status, 1);
  assert.match(res.stderr, /target-branch "main" must be staging/);
});
