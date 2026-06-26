import { test, expect } from '@playwright/test';

const BASE = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001';

test.describe('Unauthenticated redirect', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('protected team page redirects to login with next param', async ({ page }) => {
    await page.goto(`${BASE}/team/teams.html`);
    await page.waitForURL(/\/login\.html/, { timeout: 15000 });
    expect(page.url()).toContain('/login.html');
    expect(page.url()).toContain('next=');
    expect(decodeURIComponent(new URL(page.url()).searchParams.get('next') || '')).toContain('/team/teams.html');
  });

  test('dashboard redirects to login when not authenticated', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await page.waitForURL(/\/login\.html/, { timeout: 15000 });
    expect(page.url()).toContain('/login.html');
  });
});
