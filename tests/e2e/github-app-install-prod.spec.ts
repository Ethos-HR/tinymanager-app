import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://tinymanager-fullstack.vercel.app';
const EMAIL = process.env.PROD_EMAIL || 'demo@tinymanager.com';
const PASSWORD = process.env.PROD_PASSWORD || 'sdfadfwrpieuriweri';

async function login(page: any) {
  await page.goto(`${PROD_URL}/login.html`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[name="email"], #email').first().fill(EMAIL);
  await page.locator('input[type="password"], input[name="password"], #password').first().fill(PASSWORD);
  await page.locator('button:has-text("Sign in"), button[type="submit"]').first().click();
  await page.waitForURL(new RegExp(`${PROD_URL.replaceAll('.', '\\.')}(/|$)`), { timeout: 15_000 });
}

test.describe('GitHub connection (produção)', () => {
  test('iniciar instalação do GitHub App deve redirecionar para github.com', async ({ page }) => {
    await login(page);

    // Usa page.request (compartilha cookies com o BrowserContext)
    const res = await page.request.get(`${PROD_URL}/auth/github-app/install`, { maxRedirects: 0 });
    expect(res.status(), await res.text()).toBeGreaterThanOrEqual(300);
    expect(res.status(), await res.text()).toBeLessThan(400);

    const location = res.headers()['location'] || res.headers()['Location'];
    expect(location, 'Location header ausente no redirect').toBeTruthy();

    // Deve apontar para a página de instalação do GitHub App
    expect(location!).toMatch(/^https:\/\/github\.com\/apps\/[^/]+\/installations\/new/);
  });

  test('UI: clicar no card GitHub deve iniciar redirect (sem completar OAuth)', async ({ page }) => {
    await login(page);
    await page.goto(`${PROD_URL}/configurations/connections.html`, { waitUntil: 'domcontentloaded' });

    // Ao clicar, a página tenta navegar para /auth/github-app/install (e então para github.com)
    const githubCard = page.locator('#provider-grid .provider-card', { hasText: 'GitHub' }).first();
    await expect(githubCard).toBeVisible({ timeout: 15_000 });

    // A navegação final pode variar (GitHub pode redirecionar para /login),
    // então validamos o ponto estável: o endpoint /auth/github-app/install respondeu 302 com Location.
    const [installRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/auth/github-app/install') && r.status() >= 300 && r.status() < 400, { timeout: 20_000 }),
      githubCard.click(),
    ]);

    const location = installRes.headers()['location'] || installRes.headers()['Location'];
    expect(location).toBeTruthy();
    expect(location!).toMatch(/^https:\/\/github\.com\/apps\/[^/]+\/installations\/new/);
  });
});

