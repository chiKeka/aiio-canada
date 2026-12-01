import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
function isolated(source) {
  const child = spawnSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `import assert from 'node:assert/strict';\n${source}`,
    ],
    { cwd: process.cwd(), encoding: 'utf8', timeout: 10000 },
  );
  assert.equal(child.error, undefined);
  assert.equal(child.status, 0, child.stderr);
}
function resolvedVersion(parent, dependency) {
  let parentEntry;
  try {
    parentEntry = require.resolve(`${parent}/package.json`);
  } catch {
    parentEntry = require.resolve(parent);
  }
  const consumer = createRequire(parentEntry);
  const entry =
    dependency === '@modelcontextprotocol/sdk'
      ? `${dependency}/server/index.js`
      : dependency;
  let directory = dirname(consumer.resolve(entry));
  while (directory !== dirname(directory)) {
    const manifest = join(directory, 'package.json');
    if (existsSync(manifest)) {
      const json = JSON.parse(readFileSync(manifest, 'utf8'));
      if (json.name === dependency) return json.version;
    }
    directory = dirname(directory);
  }
  throw new Error(`No resolved package identity for ${dependency}`);
}
// Removed consumers must stay absent. Absence requires the lock and installed
// graph to agree, not merely an import that happens to fail.
function assertRemovedPackage(dependency, entry = dependency) {
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  assert.ok(
    !Object.keys(lock.packages).some((key) =>
      key.endsWith(`node_modules/${dependency}`),
    ),
    dependency,
  );
  assert.ok(
    !existsSync(join('node_modules', dependency, 'package.json')),
    `Removed package still installed: ${dependency}`,
  );
  assert.throws(
    () => require.resolve(entry),
    { code: 'MODULE_NOT_FOUND' },
    dependency,
  );
}
void test('each actual dependency consumer resolves the official same-major patched release', () => {
  assertRemovedPackage(
    '@modelcontextprotocol/sdk',
    '@modelcontextprotocol/sdk/server/index.js',
  );
  assertRemovedPackage('express');
  assertRemovedPackage('proxy-addr');
  for (const [parent, dependency, version] of [
    ['next', 'sharp', '0.35.5'],
    ['miniflare', 'sharp', '0.35.5'],
    ['@tailwindcss/node', 'source-map-js', '1.2.2'],
    ['postcss', 'source-map-js', '1.2.2'],
    ['oxfmt', 'tinypool', '2.1.2'],
  ])
    assert.equal(
      resolvedVersion(parent, dependency),
      version,
      `${parent} -> ${dependency}`,
    );
});
void test('unused shadcn CLI and its advisory chain are absent', () => {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.equal(manifest.dependencies.shadcn, undefined);
  assert.equal(manifest.devDependencies?.shadcn, undefined);
  assert.equal(manifest.dependencies['@shadcn/react'], '0.3.0');
  for (const dependency of [
    'shadcn', '@shadcn/registry', '@dotenvx/dotenvx', 'execa', 'cross-spawn',
    '@modelcontextprotocol/server', 'postcss-selector-parser',
  ]) assertRemovedPackage(dependency);
});
void test('the local shadcn stylesheet and MIT license retain reviewed upstream bytes', () => {
  const vendor = 'vendor/shadcn-styles';
  const provenance = JSON.parse(readFileSync(join(vendor, 'provenance.json'), 'utf8'));
  assert.equal(provenance.upstream, 'shadcn@4.23.1');
  assert.equal(provenance.resolved, 'https://registry.npmjs.org/shadcn/-/shadcn-4.23.1.tgz');
  assert.equal(provenance.integrity, 'sha512-ijHmN8Ji9ff2aTlI2dgOl2ZBrnmgNMv5B0wNAViWFgwCHnFAgsebHUN70fx06fe4poyqKQ6UUy5hJvj+fA986w==');
  assert.equal(provenance.license, 'MIT');
  const expected = {
    'tailwind.css': ['dist/tailwind.css', '4c371f7a1ff5d219ae2f7ff28bd256b4346fd546fe46fbae22092e57db2f0fae'],
    'LICENSE.md': ['LICENSE.md', '1564074e13439397221ffd522e2e504d56561994a23d371aa5e3ad43e4f5423f'],
  };
  assert.deepEqual(Object.keys(provenance.files).sort(), Object.keys(expected).sort());
  for (const [file, [upstreamPath, sha256]] of Object.entries(expected)) {
    assert.deepEqual(provenance.files[file], { upstreamPath, sha256 });
    assert.equal(createHash('sha256').update(readFileSync(join(vendor, file))).digest('hex'), sha256);
  }
  const css = readFileSync('app/globals.css', 'utf8');
  assert.ok(css.includes("@import '../vendor/shadcn-styles/tailwind.css';"));
  assert.ok(!css.includes('@import \'shadcn/tailwind.css\''));
});
void test('proxy subnet handling rejects spoofable mapped prefixes and preserves valid IPv4 trust', () => {
  // The historical behavior test stays available if this dependency returns.
  if (
    !Object.keys(
      JSON.parse(readFileSync('package-lock.json', 'utf8')).packages,
    ).some((key) => key.endsWith('node_modules/proxy-addr'))
  ) {
    assertRemovedPackage('proxy-addr', 'proxy-addr');
    return;
  }
  isolated(`import proxyaddr from 'proxy-addr';
  assert.equal(proxyaddr.compile('::ffff:10.0.0.0/8')('203.0.113.4'), false);
  const trusted = proxyaddr.compile('10.0.0.0/8');
  assert.equal(trusted('10.1.2.3'), true);
  assert.equal(trusted('203.0.113.4'), false);`);
});
void test('indexed source maps reject excessive offsets and preserve ordinary mapping', () => {
  isolated(`import { SourceMapConsumer } from 'source-map-js';
  const map = {version: 3, sources: ['fixture.js'], names: [], mappings: 'AAAA'};
  assert.throws(() => new SourceMapConsumer({version: 3, sections: [{offset: {line: Number.MAX_SAFE_INTEGER, column: 0}, map}]}), /offset line/);
  const consumer = new SourceMapConsumer({version: 3, sections: [{offset: {line: 2, column: 0}, map}]});
  assert.equal(consumer.originalPositionFor({line: 3, column: 1}).source, 'fixture.js');`);
});
void test(
  'long flat selectors preserve parsing without the quadratic input path',
  { timeout: 5000 },
  () => {
    // Retain the historical behavioral check if a future reviewed consumer returns.
    if (!Object.keys(JSON.parse(readFileSync('package-lock.json', 'utf8')).packages)
      .some((key) => key.endsWith('node_modules/postcss-selector-parser'))) {
      assertRemovedPackage('postcss-selector-parser');
      return;
    }
    isolated(`import selectorParser from 'postcss-selector-parser';
  const selector = '.a'.repeat(10000);
  const ast = selectorParser().astSync(selector);
  assert.equal(ast.toString(), selector);
  assert.equal(ast.first.nodes.length, 10000);`);
  },
);
void test('OAuth tokens retain issuer provenance instead of discarding the binding', () => {
  // The historical behavior test stays available if this dependency returns.
  if (
    !Object.keys(
      JSON.parse(readFileSync('package-lock.json', 'utf8')).packages,
    ).some((key) => key.endsWith('node_modules/@modelcontextprotocol/sdk'))
  ) {
    assertRemovedPackage(
      '@modelcontextprotocol/sdk',
      '@modelcontextprotocol/sdk/server/index.js',
    );
    return;
  }
  const child = spawnSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `
    import { OAuthTokensSchema } from '@modelcontextprotocol/sdk/shared/auth.js';
    console.log(JSON.stringify(OAuthTokensSchema.parse({access_token: 'synthetic-fixture', token_type: 'Bearer', issuer: 'https://issuer.example.test'})));
  `,
    ],
    { cwd: process.cwd(), encoding: 'utf8', timeout: 10000 },
  );
  assert.equal(child.status, 0, child.stderr);
  assert.equal(JSON.parse(child.stdout).issuer, 'https://issuer.example.test');
});
void test('sharp uses patched librsvg and still renders an ordinary local SVG', () => {
  isolated(`import sharp from 'sharp';
  assert.equal(sharp.versions.sharp, '0.35.5');
  assert.equal(sharp.versions.rsvg, '2.63.2');
  const result = await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2" fill="red"/></svg>')).png().toBuffer({resolveWithObject: true});
  assert.equal(result.info.width, 2);
  assert.equal(result.info.height, 2);
  assert.equal(result.info.format, 'png');`);
});
void test('tinypool ignores inherited worker environment and run filename in an isolated process', () => {
  const worker = fileURLToPath(
    new URL('./fixtures/security/tinypool-worker.mjs', import.meta.url),
  );
  const alternate = fileURLToPath(
    new URL('./fixtures/security/tinypool-alternate.mjs', import.meta.url),
  );
  const script = `
    import Tinypool from 'tinypool';
    Object.prototype.env = {AIIO_SECURITY_FIXTURE_INJECTED: 'unexpected'};
    Object.prototype.filename = ${JSON.stringify(alternate)};
    const pool = new Tinypool({filename: ${JSON.stringify(worker)}, minThreads: 1, maxThreads: 1, execArgv: []});
    try { console.log(JSON.stringify(await pool.run(42, {}))); }
    finally { delete Object.prototype.env; delete Object.prototype.filename; await pool.destroy(); }
  `;
  const child = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', script],
    { cwd: process.cwd(), encoding: 'utf8', timeout: 10000 },
  );
  assert.equal(child.error, undefined);
  assert.equal(child.status, 0, child.stderr);
  assert.deepEqual(JSON.parse(child.stdout.trim()), {
    value: 42,
    injected: null,
  });
});
