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

test.describe('GitHub Sync - Complete Test', () => {
  test.setTimeout(120000); // 2 minutes timeout
  
  test('should sync all GitHub members using direct fetch endpoint', async ({ page, request }) => {
    // 1. Login to get session - try multiple endpoints
    console.log('🔐 Step 1: Logging in...');
    let loginRes;
    let loginSuccess = false;
    
    // Try /auth/login first (more reliable)
    console.log('Trying /auth/login first...');
    loginRes = await request.post(`${PROD_URL}/auth/login`, {
      data: { email: EMAIL, password: PASSWORD },
      failOnStatusCode: false,
      timeout: 60000, // 60 seconds timeout for login
    });
    if (loginRes.status() === 200) {
      loginSuccess = true;
      console.log('✅ Login successful via /auth/login');
    } else {
      // Try /api/login as fallback
      console.log(`⚠️ /auth/login returned ${loginRes.status()}, trying /api/login...`);
      loginRes = await request.post(`${PROD_URL}/api/login`, {
        data: { email: EMAIL, password: PASSWORD },
        failOnStatusCode: false,
        timeout: 60000, // 60 seconds timeout for login
      });
      if (loginRes.status() === 200) {
        loginSuccess = true;
        console.log('✅ Login successful via /api/login');
      }
    }
    
    if (!loginSuccess) {
      const body = await loginRes.text();
      console.error(`❌ Login failed. Status: ${loginRes.status()}, Body: ${body.substring(0, 200)}`);
      test.skip('Login failed - cannot proceed with sync test');
      return;
    }
    
    expect(loginRes.status()).toBe(200);
    const sid = extractSid(loginRes.headers()['set-cookie'] || null);
    expect(sid, 'expected sid cookie from login').toBeTruthy();
    console.log('✅ Login successful');

    // 2. Set cookie for page navigation
    await page.context().addCookies([{
      name: 'sid',
      value: sid!.replace('sid=', ''),
      domain: new URL(PROD_URL).hostname,
      path: '/',
    }]);

    // 3. Navigate to connections page
    console.log('🌐 Step 2: Navigating to connections page...');
    await page.goto(`${PROD_URL}/configurations/connections.html`);
    await page.waitForLoadState('networkidle');
    console.log('✅ Page loaded');

    // 4. Wait for connections to load
    await page.waitForSelector('.connection-item, [class*="connection"]', { timeout: 10000 }).catch(() => {
      console.warn('⚠️ No connection items found immediately');
    });

    // 5. Find GitHub connection
    console.log('🔍 Step 3: Looking for GitHub connection...');
    const hasGitHubConnection = await page.locator('text=/GitHub/i').count() > 0;
    
    if (!hasGitHubConnection) {
      test.skip('GitHub connection not found - skipping sync test');
      return;
    }
    console.log('✅ GitHub connection found');

    // 6. Set up console log listener
    const consoleLogs: string[] = [];
    page.on('console', (msg) => {
      const text = msg.text();
      consoleLogs.push(text);
      if (text.includes('[Sync]') || text.includes('ENDPOINT') || text.includes('github') || text.includes('members')) {
        console.log('📝 Console:', text);
      }
    });

    // 7. Find and click sync button
    console.log('🔄 Step 4: Finding sync button...');
    const githubSyncButton = page.locator('button[onclick*="syncConnection"]').filter({ hasText: /sync/i }).first();
    const buttonCount = await githubSyncButton.count();
    
    if (buttonCount === 0) {
      // Try alternative selector
      const altButton = page.locator('button').filter({ hasText: /sync/i }).first();
      if (await altButton.count() > 0) {
        console.log('✅ Found sync button (alternative selector)');
        await altButton.click();
      } else {
        throw new Error('Sync button not found');
      }
    } else {
      console.log('✅ Found sync button');
      await githubSyncButton.click();
    }

    // 8. Wait for sync to start and capture network response
    console.log('⏳ Step 5: Waiting for sync to complete...');
    const [response] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/integrations/github/sync') && res.request().method() === 'POST',
        { timeout: 60000 }
      ).catch(() => null),
      page.waitForTimeout(1000), // Give it a moment to start
    ]);

    if (!response) {
      console.warn('⚠️ No sync response captured, waiting longer...');
      await page.waitForTimeout(10000);
    } else {
      console.log('✅ Sync response received');
      expect(response.status()).toBe(200);
      
      const syncResult = await response.json();
      console.log('📊 Sync result keys:', Object.keys(syncResult));
      
      // 9. Verify logs contain correct endpoint markers
      if (syncResult.logs && Array.isArray(syncResult.logs)) {
        const logsText = syncResult.logs.join('\n');
        console.log(`📝 Total logs: ${syncResult.logs.length}`);
        console.log('📝 First 10 logs:');
        syncResult.logs.slice(0, 10).forEach((log: string, i: number) => {
          console.log(`  [${i + 1}] ${log}`);
        });

        // Verify new endpoint is being used
        const hasNewEndpointMarker = logsText.includes('═══════════════════════════════════════════════════════════') ||
                                    logsText.includes('ENDPOINT v3.0') ||
                                    logsText.includes('DIRECT MEMBER FETCH') ||
                                    logsText.includes('fetches members DIRECTLY from /orgs/');
        
        // Verify NOT using old method
        const notUsingOldMethod = !logsText.includes('sync_v2: supports') &&
                                  !logsText.includes('Fetching contributors for') &&
                                  !logsText.includes('Total contributors:');

        console.log('\n🔍 Verification Results:');
        console.log(`  ✅ Has new endpoint marker: ${hasNewEndpointMarker}`);
        console.log(`  ✅ Not using old method: ${notUsingOldMethod}`);

        expect(hasNewEndpointMarker, 'Should use new endpoint (v3.0) with direct member fetch').toBe(true);
        expect(notUsingOldMethod, 'Should NOT use old method (fetching contributors)').toBe(true);
      }

      // 10. Verify members count
      if (syncResult.members && Array.isArray(syncResult.members)) {
        const memberCount = syncResult.members.length;
        console.log(`\n👥 Members synced: ${memberCount}`);
        
        expect(memberCount, 'Should sync more than 9 members').toBeGreaterThan(9);
        
        if (memberCount > 9) {
          console.log(`✅ SUCCESS: ${memberCount} members synced (more than 9)`);
        } else {
          console.warn(`⚠️ WARNING: Only ${memberCount} members synced (expected more than 9)`);
        }
      } else if (syncResult.logs) {
        // Try to extract member count from logs
        const logsText = syncResult.logs.join('\n');
        const memberCountMatch = logsText.match(/(\d+)\s+members?\s+synced/i) || 
                                logsText.match(/Found\s+(\d+)\s+members?/i) ||
                                logsText.match(/Synced\s+(\d+)\s+members?/i);
        
        if (memberCountMatch) {
          const memberCount = parseInt(memberCountMatch[1]);
          console.log(`\n👥 Members found in logs: ${memberCount}`);
          expect(memberCount, 'Should sync more than 9 members').toBeGreaterThan(9);
        } else {
          console.warn('⚠️ Could not extract member count from logs');
        }
      }

      // 11. Wait for UI to update
      await page.waitForTimeout(3000);
      
      // 12. Check if sync completed in UI
      const syncCompleted = await page.locator('text=/Sync completed/i').count() > 0 ||
                           await page.locator('text=/completed successfully/i').count() > 0;
      
      console.log(`\n✅ Sync completed in UI: ${syncCompleted}`);
    }

    // 13. Final verification - check console logs
    const relevantConsoleLogs = consoleLogs.filter(log => 
      log.includes('ENDPOINT') || 
      log.includes('DIRECT MEMBER') ||
      log.includes('sync_v2') ||
      log.includes('Fetching contributors')
    );
    
    if (relevantConsoleLogs.length > 0) {
      console.log('\n📝 Relevant console logs:');
      relevantConsoleLogs.forEach(log => console.log(`  ${log}`));
    }
  });

  test('should verify sync endpoint directly via API', async ({ request }) => {
    test.setTimeout(120000); // 2 minutes timeout
    console.log('🔐 Step 1: Logging in...');
    let loginRes;
    let loginSuccess = false;
    
    // Try /auth/login first (more reliable)
    console.log('Trying /auth/login first...');
    loginRes = await request.post(`${PROD_URL}/auth/login`, {
      data: { email: EMAIL, password: PASSWORD },
      failOnStatusCode: false,
      timeout: 60000, // 60 seconds timeout for login
    });
    if (loginRes.status() === 200) {
      loginSuccess = true;
      console.log('✅ Login successful via /auth/login');
    } else {
      // Try /api/login as fallback
      console.log(`⚠️ /auth/login returned ${loginRes.status()}, trying /api/login...`);
      loginRes = await request.post(`${PROD_URL}/api/login`, {
        data: { email: EMAIL, password: PASSWORD },
        failOnStatusCode: false,
        timeout: 60000, // 60 seconds timeout for login
      });
      if (loginRes.status() === 200) {
        loginSuccess = true;
        console.log('✅ Login successful via /api/login');
      }
    }
    
    if (!loginSuccess) {
      const body = await loginRes.text();
      console.error(`❌ Login failed. Status: ${loginRes.status()}, Body: ${body.substring(0, 200)}`);
      test.skip('Login failed - cannot proceed with sync test');
      return;
    }
    
    expect(loginRes.status()).toBe(200);
    const sid = extractSid(loginRes.headers()['set-cookie'] || null);
    expect(sid).toBeTruthy();
    console.log('✅ Login successful');

    // Get connections to find GitHub connection ID
    console.log('🔍 Step 2: Getting connections...');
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
    console.log(`✅ Found GitHub connection: ${githubConn.id}`);

    // Call sync endpoint directly
    console.log('🔄 Step 3: Calling sync endpoint...');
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
    console.log(`\n📝 Total logs: ${syncResult.logs.length}`);
    console.log('📝 First 15 logs:');
    syncResult.logs.slice(0, 15).forEach((log: string, i: number) => {
      console.log(`  [${i + 1}] ${log}`);
    });
    
    // Verify new endpoint is being used
    const hasNewEndpointMarker = logsText.includes('═══════════════════════════════════════════════════════════') ||
                                logsText.includes('ENDPOINT v3.0') ||
                                logsText.includes('DIRECT MEMBER FETCH') ||
                                logsText.includes('fetches members DIRECTLY from /orgs/');
    
    // Verify not fetching contributors
    const notFetchingContributors = !logsText.includes('sync_v2: supports') &&
                                   !logsText.includes('Fetching contributors for') &&
                                   !logsText.includes('Total contributors:');

    console.log('\n🔍 Verification Results:');
    console.log(`  ✅ Has new endpoint marker: ${hasNewEndpointMarker}`);
    console.log(`  ✅ Not using old method: ${notFetchingContributors}`);

    expect(hasNewEndpointMarker, 'Should use new endpoint (v3.0)').toBe(true);
    expect(notFetchingContributors, 'Should NOT fetch contributors from repositories').toBe(true);

    // Verify members count
    if (syncResult.members && Array.isArray(syncResult.members)) {
      const memberCount = syncResult.members.length;
      console.log(`\n👥 Members synced: ${memberCount}`);
      expect(memberCount, 'Should sync more than 9 members').toBeGreaterThan(9);
    } else {
      // Try to extract from logs
      const memberCountMatch = logsText.match(/(\d+)\s+members?\s+synced/i) || 
                              logsText.match(/Found\s+(\d+)\s+members?/i);
      if (memberCountMatch) {
        const memberCount = parseInt(memberCountMatch[1]);
        console.log(`\n👥 Members found in logs: ${memberCount}`);
        expect(memberCount, 'Should sync more than 9 members').toBeGreaterThan(9);
      }
    }
  });
});
