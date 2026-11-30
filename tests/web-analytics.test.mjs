import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source = readFileSync(new URL('../public/web-analytics.js', import.meta.url), 'utf8');
function run(url, opts = {}) {
  const nodes = [];
  const document = {
    querySelector: () => opts.duplicate ? {} : null,
    createElement: (tag) => ({ tag, setAttribute(k, v) { this[k] = v; } }),
    body: { appendChild: (node) => nodes.push(node) },
  };
  runInNewContext(source, { document, window: { location: new URL(url), doNotTrack: opts.windowDnt }, navigator: { doNotTrack: opts.dnt, globalPrivacyControl: opts.gpc } });
  return nodes;
}
test('loads the official manual beacon only on approved HTTPS production pages', () => {
  for (const path of ['/', '/construction', '/construction/pilot', '/project-scenario', '/research']) {
    const [node] = run('https://aiio.brunochikeka.com' + path);
    assert.equal(node.tag, 'script');
    assert.equal(node.type, 'module');
    assert.equal(node.src, 'https://static.cloudflareinsights.com/beacon.min.js');
    assert.equal(JSON.parse(node['data-cf-beacon']).spa, false);
  }
});
test('no beacon on other origins, unapproved routes, queries or fragments', () => {
  for (const url of [
    'https://aiio-canada.vercel.app/', 'https://preview.brunochikeka.com/', 'http://aiio.brunochikeka.com/',
    'https://aiio.brunochikeka.com.example.com/', 'https://aiio.brunochikeka.com/admin',
    'https://aiio.brunochikeka.com/research/private', 'https://aiio.brunochikeka.com/api/availability',
    'https://aiio.brunochikeka.com/scenario?input=test', 'https://aiio.brunochikeka.com/research#selected'
  ]) assert.deepEqual(run(url), []);
});
test('respects explicit browser privacy signals and avoids duplicate initialization', () => {
  for (const opts of [{ dnt: '1' }, { windowDnt: '1' }, { gpc: true }, { duplicate: true }]) {
    assert.deepEqual(run('https://aiio.brunochikeka.com/', opts), []);
  }
});
