import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { baseUrl, browserOptions } from './browser-config.mjs';

const output = process.env.AIIO_ATLAS_SCREENSHOTS ?? '/tmp/aiio-atlas-browser';
await mkdir(output, { recursive: true });
const { baseline } = JSON.parse(
  await readFile('public/data/latest.json', 'utf8'),
);
const browser = await chromium.launch(browserOptions());
const routes = [
  '/',
  '/overview',
  '/project-scenario?view=walkthrough',
  '/delivery',
  '/construction',
  '/pressure',
  '/scenario',
  '/historical-analog',
  '/research',
  '/evidence',
  '/methods',
  '/digest',
  '/downloads',
  '/status',
  '/project-scenario?view=assessment',
  '/project-scenario',
  '/construction/pilot',
];
const page = await browser.newPage({ reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
try {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    for (const route of routes) {
      const response = await page.goto(baseUrl + route, {
        waitUntil: 'domcontentloaded',
      });
      assert.equal(response.status(), 200, route);
      await page.getByRole('main').waitFor();
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      assert.equal(overflow, false, `${route}: ${width}px overflow`);
      const name =
        route === '/'
          ? 'atlas'
          : route.slice(1).replaceAll(/[^a-z0-9-]/gi, '-');
      await page.screenshot({ path: `${output}/${name}-${width}.png` });
    }
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    assert.equal(
      await page
        .getByRole('navigation', { name: 'Atlas exhibits' })
        .getByRole('link')
        .count(),
      13,
    );
    const atlas = page.getByRole('region', { name: 'Explore the atlas.' });
    assert.equal(
      await atlas.locator('.atlas-number').textContent(),
      String(baseline.projects.length),
    );
    await atlas
      .getByRole('button', { name: 'Construction', exact: true })
      .click();
    await page.waitForFunction(
      (n) => document.querySelector('.atlas-number')?.textContent === String(n),
      baseline.projects.filter((p) => p.stage === 'Under Construction').length,
    );
    await atlas.getByRole('button', { name: 'All', exact: true }).click();
    await page.waitForFunction(
      (n) => document.querySelector('.atlas-number')?.textContent === String(n),
      baseline.projects.length,
    );
    await atlas
      .getByRole('button', { name: 'List records', exact: true })
      .click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    assert.equal(
      await dialog.locator('.atlas-records button').count(),
      baseline.projects.length,
    );
    await dialog.locator('.atlas-records button').first().click();
    assert.equal(
      await dialog.getByRole('heading').textContent(),
      baseline.projects[0].name,
    );
    assert.ok(
      await dialog
        .getByRole('link', { name: 'Alberta Major Projects inventory' })
        .isVisible(),
    );
    await page.screenshot({ path: `${output}/project-source-${width}.png` });
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    const marker = atlas.locator('.terrain-pin').first();
    await marker.focus();
    await marker.press('Enter');
    await dialog.waitFor();
    assert.equal(
      await dialog.getByRole('heading').textContent(),
      baseline.projects.find((p) => p.latitude != null && p.longitude != null)
        .name,
    );
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await atlas.getByRole('button', { name: 'Source & method' }).click();
    await dialog.waitFor();
    assert.ok(
      await dialog
        .getByRole('link', { name: 'Methods & limitations' })
        .isVisible(),
    );
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    // Verify new desktop/mobile atlas gallery navigation resolves the actual destination.
    await atlas
      .getByRole('link', { name: 'Research observatory', exact: true })
      .click();
    await page.waitForURL('**/research');
    const coverage = page.locator('#canada-coverage');
    await coverage.waitFor();
    const cells = coverage.getByRole('button');
    assert.ok((await cells.count()) > 0);
    await cells.first().click();
    assert.ok(
      (await coverage.getByText(/source-specific records.*role:/i).count()) > 0,
    );
    console.log('Atlas and all route rendering passed:', width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
