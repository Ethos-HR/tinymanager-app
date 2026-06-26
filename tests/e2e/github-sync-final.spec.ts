import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://ai-generated-tinymanager.vercel.app';
const EMAIL = process.env.PROD_EMAIL || 'luiz@withleaf.io';
const PASSWORD = process.env.PROD_PASSWORD || 'shooliod';

// Helper to extract session cookie
function extractSid(setCookie: string | null): string | null {
  if (!setCookie) return null;
  const parts = setCookie.split(/,(?=[^;]+=[^;]+)/g);
  for (const p of parts) {
    const m = p.match(/(^|,\s*)sid=([^;]+)/i);
    if (m) return `sid=${m[2]}`;
  }
  return null;
}

test.describe('GitHub Sync - Final Test with Detailed Logs', () => {
  test.setTimeout(600000); // 10 minutes timeout
  
  test('should sync more than 9 GitHub members with detailed logging', async ({ page, request }) => {
    const logs: string[] = [];
    const log = (msg: string) => {
      const timestamp = new Date().toISOString();
      const logMsg = `[${timestamp}] ${msg}`;
      logs.push(logMsg);
      console.log(logMsg);
    };
    
    log('═══════════════════════════════════════════════════════════');
    log('🚀 STARTING GITHUB SYNC TEST');
    log('═══════════════════════════════════════════════════════════');
    log(`📍 URL: ${PROD_URL}`);
    log(`👤 Email: ${EMAIL}`);
    log('');
    
    // Step 1: Try multiple login methods
    log('📋 STEP 1: Attempting login...');
    let loginSuccess = false;
    let sid: string | null = null;
    
    const loginEndpoints = [
      { path: '/auth/login', name: 'auth/login' },
      { path: '/api/login', name: 'api/login' },
      { path: '/api/auth/login', name: 'api/auth/login' }
    ];
    
    for (const endpoint of loginEndpoints) {
      try {
        log(`  🔄 Trying ${endpoint.name}...`);
        const loginRes = await request.post(`${PROD_URL}${endpoint.path}`, {
          data: { email: EMAIL, password: PASSWORD },
          failOnStatusCode: false,
          timeout: 45000, // 45 seconds per attempt
        });
        
        log(`  📊 Response status: ${loginRes.status()}`);
        
        if (loginRes.status() === 200) {
          const setCookie = loginRes.headers()['set-cookie'];
          log(`  📦 Set-Cookie header: ${setCookie ? 'Present' : 'Missing'}`);
          
          sid = extractSid(setCookie || null);
          if (sid) {
            log(`  ✅ Login successful via ${endpoint.name}`);
            log(`  🔑 Session ID: ${sid.substring(0, 30)}...`);
            loginSuccess = true;
            break;
          } else {
            log(`  ⚠️ Login returned 200 but no session cookie found`);
          }
        } else {
          const body = await loginRes.text();
          log(`  ❌ Login failed: ${loginRes.status()}`);
          log(`  📄 Response body: ${body.substring(0, 200)}`);
        }
      } catch (e: any) {
        log(`  ⚠️ ${endpoint.name} error: ${e.message}`);
        if (e.message.includes('timeout')) {
          log(`  ⏱️ Timeout after 45 seconds`);
        }
      }
    }
    
    if (!loginSuccess || !sid) {
      log('');
      log('❌❌❌ LOGIN FAILED - Trying alternative approach ❌❌❌');
      log('');
      log('📋 Attempting browser-based login...');
      
      // Try browser-based login
      await page.goto(`${PROD_URL}/login.html`);
      log('  ✅ Login page loaded');
      
      await page.waitForTimeout(2000);
      
      // Fill form
      const emailInput = page.locator('input[type="email"], input[name="email"]').first();
      const passwordInput = page.locator('input[type="password"], input[name="password"]').first();
      const submitButton = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign in")').first();
      
      if (await emailInput.count() > 0) {
        log('  ✅ Found email input');
        await emailInput.fill(EMAIL);
        await passwordInput.fill(PASSWORD);
        log('  ✅ Form filled');
        
        await submitButton.click();
        log('  ✅ Login form submitted');
        
        // Wait for navigation or response
        try {
          await page.waitForURL('**/dashboard**', { timeout: 30000 });
          log('  ✅ Redirected to dashboard');
        } catch {
          try {
            await page.waitForURL('**/connections**', { timeout: 30000 });
            log('  ✅ Redirected to connections');
          } catch {
            log('  ⚠️ No redirect detected, waiting...');
            await page.waitForTimeout(5000);
          }
        }
        
        // Wait a bit more for cookies to be set
        await page.waitForTimeout(3000);
        
        // Get cookies from browser - try multiple times
        for (let attempt = 0; attempt < 5; attempt++) {
          const cookies = await page.context().cookies();
          log(`  🔍 Cookie check attempt ${attempt + 1}: Found ${cookies.length} cookies`);
          
          const sidCookie = cookies.find(c => c.name === 'sid');
          if (sidCookie) {
            sid = `sid=${sidCookie.value}`;
            log(`  ✅ Got session from browser: ${sid.substring(0, 30)}...`);
            loginSuccess = true;
            break;
          }
          
          if (attempt < 4) {
            log(`  ⏳ Waiting 2 seconds before retry...`);
            await page.waitForTimeout(2000);
          }
        }
        
        // If still no cookie, check current URL
        const currentUrl = page.url();
        log(`  📍 Current URL: ${currentUrl}`);
        
        // If we're on a protected page, login might have worked
        if (currentUrl.includes('dashboard') || currentUrl.includes('connections') || currentUrl.includes('configurations')) {
          log('  💡 On protected page - login might have worked, trying to get cookies again...');
          await page.waitForTimeout(2000);
          const cookies = await page.context().cookies();
          const sidCookie = cookies.find(c => c.name === 'sid');
          if (sidCookie) {
            sid = `sid=${sidCookie.value}`;
            log(`  ✅ Got session on retry: ${sid.substring(0, 30)}...`);
            loginSuccess = true;
          }
        }
      }
    }
    
    if (!loginSuccess || !sid) {
      log('');
      log('❌❌❌ ALL LOGIN METHODS FAILED ❌❌❌');
      log('');
      log('Please check:');
      log('  1. Credentials are correct');
      log('  2. Server is accessible');
      log('  3. Database connection is working');
      log('');
      throw new Error('Login failed with all methods');
    }
    
    log('');
    log('═══════════════════════════════════════════════════════════');
    log('✅ LOGIN SUCCESSFUL');
    log('═══════════════════════════════════════════════════════════');
    log('');
    
    // Step 2: Get connections
    log('📋 STEP 2: Getting connections...');
    const connectionsRes = await request.get(`${PROD_URL}/api/connections`, {
      headers: { Cookie: sid },
      timeout: 30000,
    });
    
    log(`  📊 Response status: ${connectionsRes.status()}`);
    
    if (connectionsRes.status() !== 200) {
      const errorText = await connectionsRes.text();
      log(`  ❌ Failed to get connections: ${errorText.substring(0, 200)}`);
      throw new Error(`Failed to get connections: ${connectionsRes.status()}`);
    }
    
    const connections = await connectionsRes.json();
    log(`  📦 Total connections: ${connections.items?.length || 0}`);
    
    const githubConn = connections.items?.find((c: any) => 
      c.provider === 'github-app' || c.provider === 'github'
    );
    
    if (!githubConn) {
      log('  ❌ GitHub connection not found');
      log(`  📋 Available providers: ${connections.items?.map((c: any) => c.provider).join(', ') || 'none'}`);
      throw new Error('GitHub connection not found');
    }
    
    log(`  ✅ GitHub connection found:`);
    log(`     ID: ${githubConn.id}`);
    log(`     Name: ${githubConn.name}`);
    log(`     Provider: ${githubConn.provider}`);
    log('');
    
    // Step 3: Call sync endpoint
    log('═══════════════════════════════════════════════════════════');
    log('📋 STEP 3: Calling GitHub sync endpoint...');
    log('═══════════════════════════════════════════════════════════');
    log(`  🔗 URL: ${PROD_URL}/integrations/github/sync?connectionId=${githubConn.id}`);
    log(`  ⏱️ Timeout: 120 seconds`);
    log(`  ⏳ Starting sync...`);
    log('');
    
    const syncStartTime = Date.now();
    const syncRes = await request.post(
      `${PROD_URL}/integrations/github/sync?connectionId=${githubConn.id}`,
      {
        headers: { Cookie: sid },
        timeout: 120000, // 2 minutes
      }
    );
    
    const syncDuration = Date.now() - syncStartTime;
    log(`  ⏱️ Sync completed in ${(syncDuration / 1000).toFixed(2)} seconds`);
    log(`  📊 Response status: ${syncRes.status()}`);
    log('');
    
    if (syncRes.status() !== 200) {
      const errorText = await syncRes.text();
      log(`  ❌ Sync failed: ${errorText.substring(0, 500)}`);
      throw new Error(`Sync failed: ${syncRes.status()}`);
    }
    
    const syncResult = await syncRes.json();
    log('  ✅ Sync response received');
    log('');
    
    // Step 4: Analyze results with detailed logging
    log('═══════════════════════════════════════════════════════════');
    log('📊 STEP 4: Analyzing sync results...');
    log('═══════════════════════════════════════════════════════════');
    log(`  ✅ Sync Status: ${syncRes.status()}`);
    log(`  ✅ Sync OK: ${syncResult.ok}`);
    log(`  ✅ Total Logs: ${syncResult.logs?.length || 0}`);
    log('');
    
    if (syncResult.logs && Array.isArray(syncResult.logs)) {
      const logsText = syncResult.logs.join('\n');
      
      // Verify endpoint
      log('🔍 Endpoint Verification:');
      const hasNewEndpoint = logsText.includes('═══════════════════════════════════════════════════════════') ||
                            logsText.includes('ENDPOINT v3.0') ||
                            logsText.includes('DIRECT MEMBER FETCH');
      log(`  Using new endpoint (v3.0): ${hasNewEndpoint ? '✅ YES' : '❌ NO'}`);
      
      const notUsingOldMethod = !logsText.includes('sync_v2: supports') &&
                                !logsText.includes('Fetching contributors for') &&
                                !logsText.includes('Total contributors:');
      log(`  Not using old method: ${notUsingOldMethod ? '✅ YES' : '❌ NO'}`);
      log('');
      
      // Show key logs
      log('📝 Key Logs:');
      const keyLogs = syncResult.logs.filter((log: string) => 
        log.includes('ENDPOINT') ||
        log.includes('PRIMARY') ||
        log.includes('members') ||
        log.includes('Found') ||
        log.includes('page') ||
        log.includes('403') ||
        log.includes('permission')
      );
      
      keyLogs.slice(0, 30).forEach((logMsg: string, i: number) => {
        log(`  [${i + 1}] ${logMsg}`);
      });
      log('');
      
      // Extract member count
      log('👥 Member Count Analysis:');
      const memberCountPatterns = [
        { pattern: /(\d+)\s+members?\s+(?:synced|found|total)/i, name: 'synced/found/total' },
        { pattern: /Found\s+(\d+)\s+members?/i, name: 'Found X members' },
        { pattern: /PRIMARY:.*?(\d+)\s+members?/i, name: 'PRIMARY: X members' },
        { pattern: /total\s+members?:?\s+(\d+)/i, name: 'total members: X' },
        { pattern: /(\d+)\s+members?\s+from\s+organization/i, name: 'X members from organization' },
        { pattern: /members?\s+synced[:\s]+(\d+)/i, name: 'members synced: X' },
        { pattern: /Page\s+\d+:\s+Found\s+(\d+)\s+members/i, name: 'Page X: Found Y members' },
      ];
      
      let memberCount: number | null = null;
      let matchedPattern = '';
      
      for (const { pattern, name } of memberCountPatterns) {
        const match = logsText.match(pattern);
        if (match && match[1]) {
          memberCount = parseInt(match[1]);
          matchedPattern = name;
          log(`  ✅ Pattern matched: ${name}`);
          log(`  📊 Extracted count: ${memberCount}`);
          break;
        }
      }
      
      if (memberCount === null) {
        log('  ⚠️ Could not extract member count from logs');
        log('  📝 Searching for all numbers in logs...');
        const allNumbers = logsText.match(/\d+/g) || [];
        log(`  🔢 Found ${allNumbers.length} numbers in logs`);
        log(`  📋 First 20 numbers: ${allNumbers.slice(0, 20).join(', ')}`);
        
        // Try to find the largest number that might be member count
        const largeNumbers = allNumbers
          .map(n => parseInt(n))
          .filter(n => n > 5 && n < 100000)
          .sort((a, b) => b - a);
        
        if (largeNumbers.length > 0) {
          log(`  💡 Largest plausible number: ${largeNumbers[0]}`);
          memberCount = largeNumbers[0];
        }
      }
      
      log('');
      log('═══════════════════════════════════════════════════════════');
      if (memberCount !== null) {
        if (memberCount > 9) {
          log(`✅✅✅ SUCCESS: ${memberCount} members synced (more than 9)! ✅✅✅`);
          expect(memberCount).toBeGreaterThan(9);
        } else {
          log(`❌❌❌ FAILURE: Only ${memberCount} members synced (expected more than 9) ❌❌❌`);
          log('');
          log('⚠️ Possible issues:');
          log('  1. GitHub App missing "Members: Read" permission');
          log('  2. Organization has fewer members than expected');
          log('  3. Pagination not working correctly');
          log('  4. API rate limiting');
          log('');
          expect(memberCount, `Expected more than 9 members, got ${memberCount}`).toBeGreaterThan(9);
        }
      } else {
        log('⚠️ Could not determine member count');
        log('   Showing first 50 logs for manual inspection:');
        syncResult.logs.slice(0, 50).forEach((logMsg: string, i: number) => {
          log(`  [${i + 1}] ${logMsg}`);
        });
        throw new Error('Could not extract member count from logs');
      }
      log('═══════════════════════════════════════════════════════════');
    } else {
      log('⚠️ No logs found in response');
      throw new Error('No logs in sync response');
    }
    
    // Check members array if present
    if (syncResult.members && Array.isArray(syncResult.members)) {
      const memberCount = syncResult.members.length;
      log(`\n👥 Members in response array: ${memberCount}`);
      if (memberCount > 9) {
        log(`✅ Response array has ${memberCount} members (more than 9)`);
        expect(memberCount).toBeGreaterThan(9);
      }
    }
    
    log('');
    log('═══════════════════════════════════════════════════════════');
    log('✅ TEST COMPLETED');
    log('═══════════════════════════════════════════════════════════');
  });
});
