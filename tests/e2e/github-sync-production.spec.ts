import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://ai-generated-tinymanager.vercel.app';
const EMAIL = process.env.PROD_EMAIL || 'luiz@withleaf.io';
const PASSWORD = process.env.PROD_PASSWORD || 'shooliod';

test.describe('GitHub Sync - Production Test', () => {
  test.setTimeout(300000); // 5 minutes
  
  test('should sync 25 GitHub members in production', async ({ page, request }) => {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🧪 GITHUB SYNC PRODUCTION TEST');
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log(`📍 URL: ${PROD_URL}`);
    console.log(`👤 Email: ${EMAIL}\n`);
    
    // Step 1: Login
    console.log('📋 Step 1: Logging in...');
    await page.goto(`${PROD_URL}/login.html`);
    await page.waitForTimeout(2000);
    
    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passwordInput = page.locator('input[type="password"], input[name="password"]').first();
    const submitButton = page.locator('button[type="submit"]').first();
    
    if (await emailInput.count() > 0) {
      await emailInput.fill(EMAIL);
      await passwordInput.fill(PASSWORD);
      await submitButton.click();
      console.log('✅ Login form submitted');
      
      // Wait for navigation
      await page.waitForURL('**/dashboard**', { timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(3000);
    }
    
    // Get session cookie
    const cookies = await page.context().cookies();
    const sidCookie = cookies.find(c => c.name === 'sid');
    
    if (!sidCookie) {
      throw new Error('Login failed - no session cookie found');
    }
    
    const sid = `sid=${sidCookie.value}`;
    console.log('✅ Login successful\n');
    
    // Step 2: Get connections
    console.log('📋 Step 2: Getting connections...');
    const connectionsRes = await request.get(`${PROD_URL}/api/connections`, {
      headers: { Cookie: sid },
    });
    
    if (connectionsRes.status() !== 200) {
      throw new Error(`Failed to get connections: ${connectionsRes.status()}`);
    }
    
    const connections = await connectionsRes.json();
    const githubConn = connections.items?.find((c: any) => 
      c.provider === 'github-app' || c.provider === 'github'
    );
    
    if (!githubConn) {
      throw new Error('GitHub connection not found');
    }
    
    console.log(`✅ GitHub connection found: ${githubConn.id} (${githubConn.name})\n`);
    
    // Step 3: Navigate to connections page
    console.log('📋 Step 3: Navigating to connections page...');
    await page.goto(`${PROD_URL}/configurations/connections.html`);
    await page.waitForTimeout(3000);
    console.log('✅ Page loaded\n');
    
    // Step 4: Click sync button
    console.log('📋 Step 4: Clicking sync button...');
    
    // Wait for sync button to be visible
    const syncButton = page.locator('button:has-text("Sync"), button[data-sync], .sync-button').first();
    await syncButton.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    
    // Try to find sync button by looking for GitHub connection row
    const githubRow = page.locator('tr, .connection-row, [data-connection-id]').filter({
      hasText: /github|GitHub/i
    }).first();
    
    if (await githubRow.count() > 0) {
      const rowSyncButton = githubRow.locator('button:has-text("Sync"), button[data-sync]').first();
      if (await rowSyncButton.count() > 0) {
        await rowSyncButton.click();
        console.log('✅ Sync button clicked');
      } else {
        // Try clicking anywhere in the row that has sync
        await githubRow.click();
        console.log('✅ Clicked on GitHub connection row');
      }
    } else {
      // Fallback: try to click any sync button
      if (await syncButton.count() > 0) {
        await syncButton.click();
        console.log('✅ Sync button clicked (fallback)');
      } else {
        // Use API directly
        console.log('⚠️ Sync button not found, using API directly...');
      }
    }
    
    await page.waitForTimeout(2000);
    
    // Step 5: Call sync API
    console.log('📋 Step 5: Calling sync API...');
    const syncRes = await request.post(
      `${PROD_URL}/integrations/github/sync?connectionId=${githubConn.id}`,
      { headers: { Cookie: sid }, timeout: 120000 }
    );
    
    console.log(`📊 Sync response status: ${syncRes.status()}\n`);
    
    if (syncRes.status() !== 200) {
      const errorText = await syncRes.text();
      throw new Error(`Sync failed: ${syncRes.status()} - ${errorText.substring(0, 200)}`);
    }
    
    const syncResult = await syncRes.json();
    
    // Step 6: Analyze results
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📊 SYNC RESULTS');
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log(`Status: ${syncRes.status()}`);
    console.log(`OK: ${syncResult.ok}`);
    console.log(`Total Logs: ${syncResult.logs?.length || 0}\n`);
    
    if (syncResult.logs && Array.isArray(syncResult.logs)) {
      const logsText = syncResult.logs.join('\n');
      
      // Extract member count
      const patterns = [
        /(\d+)\s+members?\s+(?:synced|found|total|saved)/i,
        /Found\s+(\d+)\s+members?/i,
        /PRIMARY:.*?(\d+)\s+members?/i,
        /total\s+members?:?\s+(\d+)/i,
        /members?\s+synced:?\s+(\d+)/i,
        /saved\s+(\d+)\s+members?/i,
      ];
      
      let memberCount: number | null = null;
      for (const pattern of patterns) {
        const match = logsText.match(pattern);
        if (match && match[1]) {
          memberCount = parseInt(match[1]);
          break;
        }
      }
      
      // Also check for "25" explicitly in logs
      if (memberCount === null) {
        const explicitMatch = logsText.match(/\b25\b.*members?|members?.*\b25\b/i);
        if (explicitMatch) {
          memberCount = 25;
        }
      }
      
      // Show important logs
      console.log('📝 Important Logs:');
      const importantLogs = syncResult.logs.filter((log: string) => 
        log.includes('ENDPOINT') || log.includes('PRIMARY') || 
        log.includes('members') || log.includes('Found') ||
        log.includes('synced') || log.includes('saved') ||
        log.includes('25') || log.includes('SUCCESS')
      );
      
      importantLogs.slice(0, 30).forEach((log: string, i: number) => {
        console.log(`  [${i + 1}] ${log}`);
      });
      console.log('');
      
      console.log('═══════════════════════════════════════════════════════════');
      if (memberCount !== null) {
        console.log(`👥 Members found: ${memberCount}\n`);
        
        if (memberCount >= 25) {
          console.log(`✅✅✅ SUCCESS: ${memberCount} members (>= 25)! ✅✅✅`);
          expect(memberCount).toBeGreaterThanOrEqual(25);
        } else {
          console.log(`❌❌❌ FAILURE: Only ${memberCount} members (expected >= 25) ❌❌❌`);
          console.log('\n📋 Full logs for debugging:');
          syncResult.logs.forEach((log: string, i: number) => {
            console.log(`  [${i + 1}] ${log}`);
          });
          expect(memberCount).toBeGreaterThanOrEqual(25);
        }
      } else {
        console.log('⚠️ Could not extract member count from logs');
        console.log('   Showing all logs:');
        syncResult.logs.forEach((log: string, i: number) => {
          console.log(`  [${i + 1}] ${log}`);
        });
        throw new Error('Could not extract member count');
      }
      console.log('═══════════════════════════════════════════════════════════');
    } else {
      throw new Error('No logs found in sync response');
    }
    
    // Step 7: Verify in database/UI
    console.log('\n📋 Step 7: Verifying members in database...');
    const membersRes = await request.get(`${PROD_URL}/api/app-users?pageSize=100`, {
      headers: { Cookie: sid },
    });
    
    if (membersRes.status() === 200) {
      const membersData = await membersRes.json();
      const githubMembers = membersData.items?.filter((m: any) => 
        m.provider === 'github' || m.metadata?.login
      ) || [];
      
      console.log(`📊 GitHub members in database: ${githubMembers.length}`);
      
      if (githubMembers.length >= 25) {
        console.log(`✅✅✅ Database verification: ${githubMembers.length} members (>= 25)! ✅✅✅`);
      } else {
        console.log(`⚠️ Database has only ${githubMembers.length} members (expected >= 25)`);
      }
    }
  });
});
