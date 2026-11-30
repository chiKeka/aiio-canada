import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const expected = {
  next: '16.4.6',
  react: '19.2.9',
  'react-dom': '19.2.9',
  'react-server-dom-webpack': '19.2.9',
};
// Official React advisory GHSA-xqc2-xf4c-x3h3 and Next.js GHSA-mfr8-8qww-v76h.
// Assert the installed graph as well as the lock, not just permissive manifest ranges.
test('both rendering targets retain the reviewed patched framework versions', () => {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  for (const [name, version] of Object.entries(expected)) {
    assert.equal(manifest.dependencies[name], version, name);
    assert.equal(lock.packages[''].dependencies[name], version, name);
    assert.equal(require(`${name}/package.json`).version, version, name);
    for (const [path, entry] of Object.entries(lock.packages)) {
      if (path.endsWith(`node_modules/${name}`))
        assert.equal(entry.version, version, path);
    }
  }
  const satori = createRequire(require.resolve('satori'));
  const lockFflate = Object.entries(lock.packages).filter(([path]) =>
    path.endsWith('node_modules/fflate'),
  );
  assert.ok(lockFflate.length > 0);
  for (const [path, entry] of lockFflate)
    assert.equal(entry.version, '0.7.5', path);
  let dir = dirname(satori.resolve('fflate'));
  while (!existsSync(join(dir, 'package.json')) && dirname(dir) !== dir)
    dir = dirname(dir);
  const fflate = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  assert.equal(fflate.name, 'fflate');
  assert.equal(fflate.version, '0.7.5');
  const sites = createRequire(import.meta.resolve('vinext'));
  assert.equal(
    sites('react-server-dom-webpack/package.json').version,
    expected['react-server-dom-webpack'],
  );
});
