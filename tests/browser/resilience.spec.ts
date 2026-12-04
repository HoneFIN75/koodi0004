import { test, expect } from '@playwright/test';

const data = {
  metadata: { generatedAt: '2026-01-01T00:00:00Z', lastUpdatedAt: '2025-12-31T10:00:00Z', recordCount: 1, source: 'test' },
  data: [{ seura: 'Testiseura', paikkakunta: 'Kouvola', latitude: 60.8, longitude: 26.7, jasenmaara: 20, aanimaara: 10 }],
};

test.beforeEach(async ({ page }) => {
  await page.route('https://*.tile.openstreetmap.org/**', (route) => route.fulfill({
    contentType: 'image/png',
    body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=', 'base64'),
  }));
  await page.route('**/api/clubs.php', (route) => route.fulfill({ json: data }));
  await page.route('**/api/planner.php**', (route) => route.fulfill({ json: { document: null, backups: [], revision: null } }));
});

test('dashboard renders when browser storage throws', async ({ page }) => {
  await page.addInitScript(() => {
    const blocked = () => { throw new DOMException('Storage is disabled', 'SecurityError'); };
    Object.defineProperty(window, 'localStorage', { configurable: true, get: blocked });
  });
  await page.goto('/koodi0004/');
  await expect(page.locator('.map-title p')).toContainText('1 /');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('a view whose code cannot be loaded shows a reload prompt instead of a blank page', async ({ page }) => {
  await page.goto('/koodi0004/');
  await expect(page.locator('.map-title p')).toContainText('1 /');
  // Simulate a deployment that removed the lazily loaded chunk of an open page.
  await page.route('**/assets/PlannerApp-*.js', (route) => route.fulfill({ status: 404, body: 'Not found' }));
  await page.evaluate(() => { window.location.hash = '#/alueet'; });
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('Sovellus on päivitetty');
  await expect(alert.getByRole('button', { name: 'Lataa sivu uudelleen' })).toBeVisible();
  // Returning to the dashboard clears the error.
  await page.evaluate(() => { window.location.hash = ''; });
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('.map-title p')).toContainText('1 /');
});
