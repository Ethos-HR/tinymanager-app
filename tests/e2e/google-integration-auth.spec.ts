import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3001';

test.describe('Google Workspace integration auth', () => {
  test('connections page shows Google Workspace and auth URL is reachable', async ({ page, request }) => {
    await page.goto(`${BASE_URL}/configurations/connections.html`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('text=Google Workspace').first()).toBeVisible({ timeout: 10000 });
    const authRes = await request.get(`${BASE_URL}/integrations/google/auth`, { maxRedirects: 0 });
    expect(authRes.status(), 'Google auth endpoint must not be 404').not.toBe(404);
  });

  test('GET /integrations/google/auth should not return 404', async ({ request }) => {
    // Request without auth - route must be reached (we may get 401 or redirect, but not 404)
    const response = await request.get(`${BASE_URL}/integrations/google/auth`, {
      maxRedirects: 0,
      headers: { Accept: 'text/html,application/json' },
    });

    expect(response.status(), 'Google auth endpoint must not be 404').not.toBe(404);

    // If we get 302, redirect should point to Google OAuth
    if (response.status() === 302) {
      const location = response.headers()['location'] || '';
      expect(location).toMatch(/accounts\.google\.com/);
    }
  });

  test('GET /integrations/google/callback without params should not return 404', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/integrations/google/callback`, {
      maxRedirects: 0,
    });

    expect(response.status(), 'Google callback endpoint must not be 404').not.toBe(404);
    // Without code/state we expect 200 with error HTML or 400
    expect([200, 400]).toContain(response.status());
  });
});
