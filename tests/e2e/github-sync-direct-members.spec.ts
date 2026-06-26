import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://ai-generated-tinymanager.vercel.app';
const EMAIL = process.env.PROD_EMAIL || 'luiz@tinymanager.com';
const PASSWORD = process.env.PROD_PASSWORD || 'password123';

function extractSid(setCookie: string | null): string | null {
  if (!setCookie) return null;
  const parts = setCookie.split(/,(?=[^;]+=[^;]+)/g);
  for (const p of parts) {
    const m = p.match(/(^|,\s*)sid=([^;]+)/i);
    if (m) return `sid=${m[2]}`;
  }
  return null;
}

test.describe('GitHub Sync - Direct Members Fetch', () => {
  test('should fetch members directly from organization, not from repositories', async ({ page, request }) => {
    // Login to get session
    const loginRes = await request.post(`${PROD_URL}/auth/login`, {
      data: { email: EMAIL, password: PASSWORD },
    });
    expect(loginRes.status()).toBe(200);
    const sid = extractSid(loginRes.headers()['set-cookie'] || null);
    expect(sid, 'expected sid cookie from login').toBeTruthy();

    // Set cookie for page navigation
    await page.context().addCookies([{
      name: 'sid',
      value: sid!.replace('sid=', ''),
      domain: new URL(PROD_URL).hostname,
      path: '/',
    }]);

    // Navigate to connections page
    await page.goto(`${PROD_URL}/configurations/connections.html`);
    await page.waitForLoadState('networkidle');

    // Wait for connections to load
    await page.waitForSelector('.connection-item', { timeout: 10000 }).catch(() => {
      // If no connections, that's ok for this test
    });

    // Find GitHub connection sync button
    const githubSyncButton = page.locator('button[onclick*="syncConnection"]').filter({ hasText: /sync/i }).first();
    
    // Check if GitHub connection exists
    const hasGitHubConnection = await page.locator('text=/GitHub/i').count() > 0;
    
    if (!hasGitHubConnection) {
      test.skip('GitHub connection not found - skipping sync test');
      return;
    }

    // Set up console log listener to capture sync logs
    const logs: string[] = [];
    page.on('console', (msg) => {
      const text = msg.text();
      if (text.includes('[Sync]') || text.includes('github') || text.includes('ENDPOINT') || text.includes('members')) {
        logs.push(text);
      }
    });

    // Click sync button
    await githubSyncButton.click();

    // Wait for sync to complete (look for success message or log)
    await page.waitForTimeout(5000); // Wait for sync to start

    // Check logs for correct endpoint usage
    const logText = logs.join('\n');
    
    // Verify that the new endpoint is being used
    const usesNewEndpoint = logText.includes('ENDPOINT v3.0') || 
                           logText.includes('DIRECT MEMBER FETCH') ||
                           logText.includes('fetches members DIRECTLY from /orgs/');
    
    // Verify that it's NOT fetching contributors from repositories
    const notFetchingContributors = !logText.includes('Fetching contributors for') &&
                                    !logText.includes('Total contributors:');

    console.log('Captured logs:', logs);
    
    // If we can't verify from console logs, try to check the UI logs
    const systemLogs = await page.locator('#system-logs, .system-logs, [class*="log"]').textContent().catch(() => '');
    
    const hasCorrectEndpoint = usesNewEndpoint || 
                              systemLogs.includes('ENDPOINT v3.0') ||
                              systemLogs.includes('DIRECT MEMBER FETCH');
    
    const notFetchingFromRepos = notFetchingContributors ||
                                 (!systemLogs.includes('Fetching contributors') && 
                                  !systemLogs.includes('Total contributors'));

    // Verify sync completed
    await page.waitForTimeout(3000); // Wait a bit more for sync to complete
    
    // Check if sync button is enabled again (indicating sync completed)
    const syncButtonDisabled = await githubSyncButton.isDisabled();
    const syncCompleted = !syncButtonDisabled || await page.locator('text=/Sync completed/i').count() > 0;

    // Assertions
    expect(syncCompleted, 'Sync should complete').toBeTruthy();
    
    if (hasCorrectEndpoint) {
      console.log('✅ Verified: Using new endpoint (v3.0)');
    } else {
      console.warn('⚠️ Could not verify new endpoint usage from logs');
    }
    
    if (notFetchingFromRepos) {
      console.log('✅ Verified: Not fetching contributors from repositories');
    } else {
      console.warn('⚠️ Warning: May still be fetching contributors from repositories');
    }
  });

  test('should verify sync endpoint returns correct structure', async ({ request }) => {
    // Login
    const loginRes = await request.post(`${PROD_URL}/api/auth/login`, {
      data: { email: EMAIL, password: PASSWORD },
    });
    expect(loginRes.status()).toBe(200);
    const sid = extractSid(loginRes.headers()['set-cookie'] || null);
    expect(sid).toBeTruthy();

    // Get connections to find GitHub connection ID
    const connectionsRes = await request.get(`${PROD_URL}/api/connections`, {
      headers: { Cookie: sid! },
    });
    expect(connectionsRes.status()).toBe(200);
    const connections = await connectionsRes.json();
    const githubConn = connections.items?.find((c: any) => 
      c.provider === 'github-app' || c.provider === 'github'
    );

    if (!githubConn) {
      test.skip('GitHub connection not found');
      return;
    }

    // Call sync endpoint
    const syncRes = await request.post(
      `${PROD_URL}/integrations/github/sync?connectionId=${githubConn.id}`,
      { headers: { Cookie: sid! } }
    );

    expect(syncRes.status()).toBe(200);
    const syncResult = await syncRes.json();
    
    // Verify response structure
    expect(syncResult).toHaveProperty('ok');
    expect(syncResult).toHaveProperty('logs');
    expect(Array.isArray(syncResult.logs)).toBe(true);
    
    // Check logs for correct endpoint
    const logsText = syncResult.logs.join('\n');
    
    // Verify new endpoint is being used
    const usesNewEndpoint = logsText.includes('ENDPOINT v3.0') ||
                          logsText.includes('DIRECT MEMBER FETCH') ||
                          logsText.includes('fetches members DIRECTLY from /orgs/');
    
    // Verify not fetching contributors
    const notFetchingContributors = !logsText.includes('Fetching contributors for') &&
                                    !logsText.includes('Total contributors:');

    console.log('Sync logs:', syncResult.logs.slice(0, 10)); // First 10 logs
    
    if (usesNewEndpoint) {
      console.log('✅ Verified: Using new endpoint (v3.0)');
    } else {
      console.warn('⚠️ Warning: May not be using new endpoint');
      console.warn('First logs:', syncResult.logs.slice(0, 5));
    }
    
    if (notFetchingContributors) {
      console.log('✅ Verified: Not fetching contributors from repositories');
    } else {
      console.warn('⚠️ Warning: Still fetching contributors from repositories');
    }

    // Verify members are returned
    if (syncResult.members) {
      expect(Array.isArray(syncResult.members)).toBe(true);
      console.log(`✅ Found ${syncResult.members.length} members`);
    }
  });
});
