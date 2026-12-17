import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const APP = '/taipei-free-wifi-map/';
test.beforeEach(async ({ page }) => {
  // Deterministic, offline tile responses; no user's location is sent externally.
  await page.route('https://*.tile.openstreetmap.org/**', (r) => r.abort());
});
test('explorer, localization, filters, mobile and accessibility', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto(APP);
  await expect(page.locator('.map-frame')).toBeVisible();
  expect(requests.filter((u) => u.includes('/data/wifi-policy/'))).toEqual([]);
  await page.getByRole('button', { name: 'English' }).click();
  await page.getByRole('button', { name: 'Hotspot Directory' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('searchbox').fill('Tianmu');
  await expect(page.locator('.hotspot-card').first()).toBeVisible();
  await page.getByRole('searchbox').fill('');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBeTruthy();
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(
    result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      targets: v.nodes.map((n) => n.target),
    })),
  ).toEqual([]);
});
test('policy modes, exports and independent Mode A failure', async ({ page }) => {
  await page.route('**/data/wifi-policy/snapshot.json', (r) =>
    r.fulfill({ status: 503, body: 'unavailable' }),
  );
  await page.goto(APP);
  await page.getByRole('button', { name: 'English' }).click();
  await page.getByRole('button', { name: 'Wi-Fi Allocation & Digital Inclusion' }).click();
  await expect(
    page.getByText('Unable to load a compatible policy snapshot.', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: /B · Facility/ }).click();
  await expect(page.locator('.geographic-dashboard')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'JSON', exact: true }).click();
  expect((await download).suggestedFilename()).toMatch(/\.json$/);
  await page.getByRole('button', { name: /C ·/ }).click();
  await expect(page.locator('.policy-field-steps')).toBeVisible();
  await page.getByRole('button', { name: /A · Hotspot/ }).click();
  await page.unroute('**/data/wifi-policy/snapshot.json');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(
    page.getByRole('heading', { name: 'Actual source-derived investigation shortlist' }),
  ).toBeVisible();
  const csv = page.waitForEvent('download');
  await page.getByRole('button', { name: 'CSV', exact: true }).click();
  expect((await csv).suggestedFilename()).toMatch(/\.csv$/);
});
test('corrupt explorer data is rejected with recovery and policy access', async ({ page }) => {
  await page.route('**/data/wifi-hotspots.json', (r) =>
    r.fulfill({ contentType: 'application/json', body: '[{"coordinateStatus":"valid"}]' }),
  );
  await page.goto(APP);
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: 'English' }).click();
  await page.getByRole('button', { name: 'Wi-Fi Allocation & Digital Inclusion' }).click();
  await expect(
    page.getByRole('heading', { name: 'Actual source-derived investigation shortlist' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Wi-Fi Map', exact: true }).click();
  await page.unroute('**/data/wifi-hotspots.json');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.locator('.map-frame')).toBeVisible();
});
test('nearby permission and privacy boundary', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 25.0454321, longitude: 121.5234567 });
  const outbound: string[] = [];
  page.on('request', (r) => outbound.push(r.url() + (r.postData() ?? '')));
  await page.goto(APP);
  await page.getByRole('button', { name: 'English' }).click();
  await page.getByRole('button', { name: 'Nearby Hotspots', exact: true }).click();
  await page.locator('button[aria-describedby="location-privacy"]').click();
  await expect(page.locator('.location-ready')).toBeVisible();
  expect(outbound.filter((u) => u.includes('25.0454321') || u.includes('121.5234567'))).toEqual([]);
});
test('worker activates verified shell, supports offline reload without mixing editions', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, serviceWorkers: 'allow' });
  try {
    const page = await context.newPage();
    await page.route('https://*.tile.openstreetmap.org/**', (r) => r.abort());
    await page.goto(APP);
    await expect(page.locator('.map-frame')).toBeVisible();
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await expect(page.locator('.map-frame')).toBeVisible();
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBeTruthy();
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('.map-frame')).toBeVisible();
  } finally {
    await context.close();
  }
});
