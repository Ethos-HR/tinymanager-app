import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://tinymanager-fullstack.vercel.app';
const EMAIL = process.env.PROD_EMAIL || 'demo@tinymanager.com';
const PASSWORD = process.env.PROD_PASSWORD || 'sdfadfwrpieuriweri';

function extractSid(setCookie: string | null): string | null {
  if (!setCookie) return null;
  // May contain multiple set-cookie values joined by comma
  const parts = setCookie.split(/,(?=[^;]+=[^;]+)/g);
  for (const p of parts) {
    const m = p.match(/(^|,\s*)sid=([^;]+)/i);
    if (m) return `sid=${m[2]}`;
  }
  return null;
}

test.describe('GitHub connection (prod smoke)', () => {
  test('install endpoint should redirect to github.com', async ({ request }) => {
    // Login to get sid cookie
    const login = await request.post(`${PROD_URL}/api/login`, {
      data: { email: EMAIL, password: PASSWORD },
    });
    expect(login.status()).toBe(200);
    const sid = extractSid(login.headers()['set-cookie'] || null);
    expect(sid, 'expected sid cookie from /api/login').toBeTruthy();

    const res = await request.get(`${PROD_URL}/auth/github-app/install`, {
      headers: { Cookie: sid! },
      maxRedirects: 0,
    });

    expect(res.status()).toBeGreaterThanOrEqual(300);
    expect(res.status()).toBeLessThan(400);
    const location = res.headers()['location'] || '';
    expect(location).toContain('github.com/apps/');
  });

  test('callback should accept installation_id when authenticated (smoke)', async ({ request }) => {
    const login = await request.post(`${PROD_URL}/api/login`, {
      data: { email: EMAIL, password: PASSWORD },
    });
    expect(login.status()).toBe(200);
    const sid = extractSid(login.headers()['set-cookie'] || null);
    expect(sid, 'expected sid cookie from /api/login').toBeTruthy();

    // We cannot complete real GitHub installation in an automated test.
    // This is a smoke test for our callback handler only.
    const installationId = `999${Date.now()}`;
    const cb = await request.get(
      `${PROD_URL}/auth/github-app/callback?installation_id=${encodeURIComponent(installationId)}&setup_action=install`,
      { headers: { Cookie: sid! }, maxRedirects: 0 }
    );

    // Should redirect back to connections page when handled successfully
    expect(cb.status()).toBeGreaterThanOrEqual(300);
    expect(cb.status()).toBeLessThan(400);
    const location = cb.headers()['location'] || '';
    expect(location).toContain('/configurations/connections.html');
  });
});

