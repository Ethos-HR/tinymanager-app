import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://ai-generated-tinymanager.vercel.app';
const EMAIL = process.env.PROD_EMAIL || 'luiz@withleaf.io';
const PASSWORD = process.env.PROD_PASSWORD || 'shooliod';

test.describe('GitHub Sync - Working Test (Hybrid Login)', () => {
  test.setTimeout(600000); // 10 minutes
  
  test('should sync more than 9 GitHub members', async ({ page, request }) => {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🚀 GITHUB SYNC TEST - HYBRID LOGIN APPROACH');
    console.log('═══════════════════════════════════════════════════════════\n');
    
    let sid: string | null = null;
    
    // Try API login first (quick)
    console.log('📋 Attempting API login...');
    try {
      const loginRes = await request.post(`${PROD_URL}/auth/login`, {
        data: { email: EMAIL, password: PASSWORD },
        timeout: 10000, // Short timeout
      });
      
      if (loginRes.status() === 200) {
        const setCookie = loginRes.headers()['set-cookie'];
        const sidMatch = setCookie?.match(/sid=([^;]+)/);
        if (sidMatch) {
          sid = `sid=${sidMatch[1]}`;
          console.log('✅ API login successful\n');
        }
      }
    } catch (e) {
      console.log('⚠️ API login failed, trying browser login...\n');
    }
    
    // If API login failed, use browser with longer wait
    if (!sid) {
      console.log('📋 Opening browser for login...');
      console.log('   Attempting automatic login, then waiting for manual if needed\n');
      
      await page.goto(`${PROD_URL}/login.html`);
      await page.waitForTimeout(2000);
      
      // Try automatic login
      const emailInput = page.locator('input[type="email"], input[name="email"]').first();
      const passwordInput = page.locator('input[type="password"], input[name="password"]').first();
      const submitButton = page.locator('button[type="submit"]').first();
      
      if (await emailInput.count() > 0) {
        console.log('📝 Filling login form...');
        await emailInput.fill(EMAIL);
        await passwordInput.fill(PASSWORD);
        await submitButton.click();
        console.log('✅ Form submitted, waiting for response...\n');
        
        // Wait up to 60 seconds for login to complete
        for (let i = 0; i < 12; i++) {
          await page.waitForTimeout(5000);
          const cookies = await page.context().cookies();
          const sidCookie = cookies.find(c => c.name === 'sid');
          
          if (sidCookie) {
            sid = `sid=${sidCookie.value}`;
            console.log('✅ Login successful!\n');
            break;
          }
          
          const currentUrl = page.url();
          if (!currentUrl.includes('login')) {
            // We're on a different page, might be logged in
            await page.waitForTimeout(2000);
            const cookies2 = await page.context().cookies();
            const sidCookie2 = cookies2.find(c => c.name === 'sid');
            if (sidCookie2) {
              sid = `sid=${sidCookie2.value}`;
              console.log('✅ Login successful (detected via URL change)!\n');
              break;
            }
          }
          
          if (i < 11) {
            console.log(`⏳ Waiting for login... (${(i + 1) * 5}s)`);
          }
        }
      }
      
      // If still no session, navigate to connections and wait
      if (!sid) {
        console.log('⚠️ Automatic login did not work');
        console.log('   Navigating to connections page...');
        console.log('   If you see login page, please login manually\n');
        
        await page.goto(`${PROD_URL}/configurations/connections.html`);
        
        // Wait up to 2 minutes for manual login
        for (let i = 0; i < 24; i++) {
          await page.waitForTimeout(5000);
          const cookies = await page.context().cookies();
          const sidCookie = cookies.find(c => c.name === 'sid');
          
          if (sidCookie) {
            sid = `sid=${sidCookie.value}`;
            console.log('✅ Manual login detected!\n');
            break;
          }
          
          if (i < 23 && (i + 1) % 4 === 0) {
            console.log(`⏳ Still waiting for login... (${(i + 1) * 5}s)`);
            console.log('   Please login manually in the browser if needed\n');
          }
        }
      }
    }
    
    if (!sid) {
      console.log('\n❌ Could not obtain session after all attempts');
      console.log('   The browser window will stay open - please login manually');
      console.log('   Then press Enter in the terminal to continue...\n');
      
      // In headed mode, wait for user input
      await page.waitForTimeout(30000); // Wait 30 more seconds
      
      const cookies = await page.context().cookies();
      const sidCookie = cookies.find(c => c.name === 'sid');
      if (sidCookie) {
        sid = `sid=${sidCookie.value}`;
        console.log('✅ Session found after extended wait!\n');
      } else {
        throw new Error('Could not obtain session. Please ensure you are logged in.');
      }
    }
    
    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ SESSION OBTAINED');
    console.log('═══════════════════════════════════════════════════════════\n');
    
    // Get connections
    console.log('📋 Getting connections...');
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
    
    console.log(`✅ GitHub connection: ${githubConn.id} (${githubConn.name})\n`);
    
    // Call sync
    console.log('═══════════════════════════════════════════════════════════');
    console.log('🔄 Calling GitHub sync...');
    console.log('═══════════════════════════════════════════════════════════\n');
    
    const syncRes = await request.post(
      `${PROD_URL}/integrations/github/sync?connectionId=${githubConn.id}`,
      { headers: { Cookie: sid }, timeout: 120000 }
    );
    
    if (syncRes.status() !== 200) {
      throw new Error(`Sync failed: ${syncRes.status()}`);
    }
    
    const syncResult = await syncRes.json();
    
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📊 SYNC RESULTS');
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log(`Status: ${syncRes.status()}`);
    console.log(`OK: ${syncResult.ok}`);
    console.log(`Total Logs: ${syncResult.logs?.length || 0}\n`);
    
    if (syncResult.logs && Array.isArray(syncResult.logs)) {
      const logsText = syncResult.logs.join('\n');
      
      // Check endpoint
      const hasNewEndpoint = logsText.includes('ENDPOINT v3.0') || 
                            logsText.includes('DIRECT MEMBER FETCH');
      console.log(`Using new endpoint: ${hasNewEndpoint ? '✅' : '❌'}\n`);
      
      // Show important logs
      console.log('📝 Important Logs:');
      const importantLogs = syncResult.logs.filter((log: string) => 
        log.includes('ENDPOINT') || log.includes('PRIMARY') || 
        log.includes('members') || log.includes('Found') ||
        log.includes('page') || log.includes('403')
      );
      
      importantLogs.slice(0, 30).forEach((log: string, i: number) => {
        console.log(`  [${i + 1}] ${log}`);
      });
      console.log('');
      
      // Extract member count
      const patterns = [
        /(\d+)\s+members?\s+(?:synced|found|total)/i,
        /Found\s+(\d+)\s+members?/i,
        /PRIMARY:.*?(\d+)\s+members?/i,
        /total\s+members?:?\s+(\d+)/i,
      ];
      
      let memberCount: number | null = null;
      for (const pattern of patterns) {
        const match = logsText.match(pattern);
        if (match && match[1]) {
          memberCount = parseInt(match[1]);
          break;
        }
      }
      
      console.log('═══════════════════════════════════════════════════════════');
      if (memberCount !== null) {
        console.log(`👥 Members found: ${memberCount}\n`);
        if (memberCount > 9) {
          console.log(`✅✅✅ SUCCESS: ${memberCount} members (more than 9)! ✅✅✅`);
          expect(memberCount).toBeGreaterThan(9);
        } else {
          console.log(`❌❌❌ FAILURE: Only ${memberCount} members (expected > 9) ❌❌❌`);
          expect(memberCount).toBeGreaterThan(9);
        }
      } else {
        console.log('⚠️ Could not extract member count');
        console.log('   Showing all logs:');
        syncResult.logs.forEach((log: string, i: number) => {
          console.log(`  [${i + 1}] ${log}`);
        });
        throw new Error('Could not extract member count');
      }
      console.log('═══════════════════════════════════════════════════════════');
    }
  });
});
