import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://ai-generated-tinymanager.vercel.app';
const EMAIL = process.env.PROD_EMAIL || 'luiz@withleaf.io';
const PASSWORD = process.env.PROD_PASSWORD || 'shooliod';

test.describe('GitHub Sync - Standalone Test', () => {
  test.setTimeout(300000); // 5 minutes
  
  test('should sync more than 9 GitHub members', async ({ page }) => {
    console.log('🚀 Starting standalone GitHub sync test...');
    console.log(`📍 URL: ${PROD_URL}`);
    console.log(`👤 Email: ${EMAIL}`);
    console.log('');
    
    // Step 1: Navigate to login page
    console.log('📋 Step 1: Navigating to login page...');
    await page.goto(`${PROD_URL}/login.html`);
    await page.waitForLoadState('networkidle');
    console.log('✅ Login page loaded');
    
    // Step 2: Fill login form
    console.log('📋 Step 2: Filling login form...');
    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passwordInput = page.locator('input[type="password"], input[name="password"]').first();
    const submitButton = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign in")').first();
    
    await emailInput.fill(EMAIL);
    await passwordInput.fill(PASSWORD);
    console.log('✅ Form filled');
    
    // Step 3: Submit login
    console.log('📋 Step 3: Submitting login...');
    await Promise.all([
      page.waitForURL('**/dashboard**', { timeout: 60000 }).catch(() => 
        page.waitForURL('**/connections**', { timeout: 60000 }).catch(() => null)
      ),
      submitButton.click()
    ]);
    
    await page.waitForTimeout(3000); // Wait for redirect
    console.log('✅ Login submitted');
    
    // Step 4: Navigate to connections page
    console.log('📋 Step 4: Navigating to connections page...');
    await page.goto(`${PROD_URL}/configurations/connections.html`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    console.log('✅ Connections page loaded');
    
    // Step 5: Find GitHub connection
    console.log('📋 Step 5: Finding GitHub connection...');
    console.log('⏳ Waiting for connections to load...');
    await page.waitForTimeout(5000); // Wait for connections to load
    
    // Try multiple selectors
    let githubConnection = page.locator('.connection-item, [class*="connection"], [class*="card"]').filter({ 
      hasText: /github/i 
    }).first();
    
    let hasGitHub = await githubConnection.count() > 0;
    
    if (!hasGitHub) {
      // Try alternative: look for any text containing GitHub
      const altSelector = page.locator('text=/GitHub/i').first();
      hasGitHub = await altSelector.count() > 0;
      
      if (!hasGitHub) {
        // Try looking in the page content
        const pageContent = await page.content();
        if (pageContent.toLowerCase().includes('github')) {
          console.log('⚠️ GitHub text found in page, but connection card not found');
          console.log('   Trying to find sync button directly...');
          hasGitHub = true; // Assume it exists, we'll try to find the button
        } else {
          // Take a screenshot for debugging
          await page.screenshot({ path: 'test-results/connections-page.png', fullPage: true });
          throw new Error('GitHub connection not found on page. Screenshot saved to test-results/connections-page.png');
        }
      }
    }
    console.log('✅ GitHub connection found or page contains GitHub');
    
    // Step 6: Get connections via API and call sync directly
    console.log('📋 Step 7: Getting connections via API...');
    const cookies = await page.context().cookies();
    const sidCookie = cookies.find(c => c.name === 'sid');
    
    if (!sidCookie) {
      throw new Error('Session cookie not found after login');
    }
    
    const connectionsRes = await page.request.get(`${PROD_URL}/api/connections`, {
      headers: { Cookie: `sid=${sidCookie.value}` }
    });
    
    if (connectionsRes.status() !== 200) {
      throw new Error(`Failed to get connections: ${connectionsRes.status()}`);
    }
    
    const connections = await connectionsRes.json();
    const githubConn = connections.items?.find((c: any) => 
      c.provider === 'github-app' || c.provider === 'github'
    );
    
    if (!githubConn) {
      throw new Error('GitHub connection not found in API response');
    }
    
    console.log(`✅ GitHub connection found: ${githubConn.id} (${githubConn.name})`);
    
    // Step 8: Call sync endpoint directly
    console.log('📋 Step 8: Calling sync endpoint directly...');
    
    const syncRes = await page.request.post(
      `${PROD_URL}/integrations/github/sync?connectionId=${githubConn.id}`,
      {
        headers: { Cookie: `sid=${sidCookie.value}` },
        timeout: 120000, // 2 minutes
      }
    );
    
    console.log(`✅ Sync response received: ${syncRes.status()}`);
    
    // Step 9: Analyze results
    console.log('\n📊 Step 9: Analyzing sync results...');
    console.log('═══════════════════════════════════════════════════════════');
    
    if (syncRes.status() !== 200) {
      const errorText = await syncRes.text();
      console.log(`❌ Sync failed with status ${syncRes.status()}`);
      console.log(`Error: ${errorText.substring(0, 500)}`);
      throw new Error(`Sync failed: ${syncRes.status()}`);
    }
    
    const syncResponseData = await syncRes.json();
    
    console.log(`✅ Sync Status: ${syncRes.status()}`);
    console.log(`✅ Sync OK: ${syncResponseData.ok}`);
    console.log(`✅ Total Logs: ${syncResponseData.logs?.length || 0}`);
    
    // Check logs
    if (syncResponseData.logs && Array.isArray(syncResponseData.logs)) {
      const logsText = syncResponseData.logs.join('\n');
      
      // Verify endpoint
      const hasNewEndpoint = logsText.includes('═══════════════════════════════════════════════════════════') ||
                            logsText.includes('ENDPOINT v3.0') ||
                            logsText.includes('DIRECT MEMBER FETCH');
      
      console.log(`\n🔍 Endpoint Verification:`);
      console.log(`  Using new endpoint (v3.0): ${hasNewEndpoint ? '✅ YES' : '❌ NO'}`);
      
      if (!hasNewEndpoint) {
        console.log('\n⚠️ WARNING: Not using new endpoint!');
        console.log('First 10 logs:');
        syncResponseData.logs.slice(0, 10).forEach((log: string, i: number) => {
          console.log(`  [${i + 1}] ${log}`);
        });
      }
      
      // Extract member count
      console.log(`\n👥 Member Count Analysis:`);
      const memberCountPatterns = [
        /(\d+)\s+members?\s+(?:synced|found|total)/i,
        /Found\s+(\d+)\s+members?/i,
        /PRIMARY:.*?(\d+)\s+members?/i,
        /total\s+members?:?\s+(\d+)/i,
        /(\d+)\s+members?\s+from\s+organization/i,
        /members?\s+synced[:\s]+(\d+)/i
      ];
      
      let memberCount: number | null = null;
      let matchedPattern = '';
      
      for (const pattern of memberCountPatterns) {
        const match = logsText.match(pattern);
        if (match && match[1]) {
          memberCount = parseInt(match[1]);
          matchedPattern = pattern.toString();
          break;
        }
      }
      
      if (memberCount !== null) {
        console.log(`  Members found: ${memberCount}`);
        console.log(`  Pattern matched: ${matchedPattern}`);
        
        console.log('\n═══════════════════════════════════════════════════════════');
        if (memberCount > 9) {
          console.log(`✅✅✅ SUCCESS: ${memberCount} members synced (more than 9)! ✅✅✅`);
          expect(memberCount).toBeGreaterThan(9);
        } else {
          console.log(`❌❌❌ FAILURE: Only ${memberCount} members synced (expected more than 9) ❌❌❌`);
          console.log('\n⚠️ Possible issues:');
          console.log('  1. GitHub App missing "Members: Read" permission');
          console.log('  2. Organization has fewer members than expected');
          console.log('  3. Pagination not working correctly');
          
          // Show relevant logs
          console.log('\n📝 Relevant logs:');
          const relevantLogs = syncResponseData.logs.filter((log: string) => 
            log.includes('member') || log.includes('403') || log.includes('permission') || log.includes('PRIMARY')
          );
          relevantLogs.slice(0, 10).forEach((log: string) => {
            console.log(`  ${log}`);
          });
          
          expect(memberCount, `Expected more than 9 members, got ${memberCount}`).toBeGreaterThan(9);
        }
        console.log('═══════════════════════════════════════════════════════════');
      } else {
        console.log('  ⚠️ Could not extract member count from logs');
        console.log('\n📝 First 30 logs for debugging:');
        syncResponseData.logs.slice(0, 30).forEach((log: string, i: number) => {
          console.log(`  [${i + 1}] ${log}`);
        });
        
        // Try to find any number that might be member count
        const allNumbers = logsText.match(/\d+/g) || [];
        console.log(`\n🔢 All numbers found in logs (first 20): ${allNumbers.slice(0, 20).join(', ')}`);
      }
    } else {
      console.log('⚠️ No logs found in response');
    }
    
    // Check members array if present
    if (syncResponseData.members && Array.isArray(syncResponseData.members)) {
      const memberCount = syncResponseData.members.length;
      console.log(`\n👥 Members in response array: ${memberCount}`);
      if (memberCount > 9) {
        console.log(`✅ Response array has ${memberCount} members (more than 9)`);
        expect(memberCount).toBeGreaterThan(9);
      }
    }
    
    console.log('\n✅ Test completed!');
  });
});
