import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://ai-generated-tinymanager.vercel.app';
const EMAIL = process.env.PROD_EMAIL || 'luiz@withleaf.io';
const PASSWORD = process.env.PROD_PASSWORD || 'shooliod';

test.describe('GitHub Sync - Production Main Endpoint', () => {
  test.setTimeout(300000); // 5 minutes
  
  test('should sync 25 GitHub members using main sync endpoint', async ({ page, request }) => {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🧪 GITHUB SYNC PRODUCTION TEST (MAIN ENDPOINT)');
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log(`📍 URL: ${PROD_URL}`);
    console.log(`👤 Email: ${EMAIL}\n`);
    
    // Step 1: Try API login first
    console.log('📋 Step 1: Attempting API login...');
    let sid: string | null = null;
    
    const loginEndpoints = [
      `${PROD_URL}/auth/login`,
      `${PROD_URL}/api/login`,
      `${PROD_URL}/api/auth/login`
    ];
    
    for (const endpoint of loginEndpoints) {
      try {
        console.log(`   Trying ${endpoint}...`);
        const loginRes = await request.post(endpoint, {
          data: { email: EMAIL, password: PASSWORD },
          timeout: 60000, // Increased to 60 seconds
        });
        
        if (loginRes.status() === 200) {
          const setCookie = loginRes.headers()['set-cookie'];
          if (setCookie) {
            const sidMatch = Array.isArray(setCookie) 
              ? setCookie.find(c => c.includes('sid='))?.match(/sid=([^;]+)/)
              : setCookie.match(/sid=([^;]+)/);
            if (sidMatch) {
              sid = `sid=${sidMatch[1]}`;
              console.log(`   ✅ Login successful via ${endpoint}\n`);
              break;
            }
          }
        }
      } catch (e: any) {
        console.log(`   ⚠️ ${endpoint} failed: ${e.message}`);
      }
    }
    
    // Step 2: If API login failed, try browser login
    if (!sid) {
      console.log('📋 Step 2: Attempting browser login...');
      await page.goto(`${PROD_URL}/login.html`);
      await page.waitForTimeout(2000);
      
      const emailInput = page.locator('input[type="email"], input[name="email"]').first();
      const passwordInput = page.locator('input[type="password"], input[name="password"]').first();
      const submitButton = page.locator('button[type="submit"]').first();
      
      if (await emailInput.count() > 0) {
        await emailInput.fill(EMAIL);
        await passwordInput.fill(PASSWORD);
        await submitButton.click();
        console.log('   ✅ Login form submitted');
        
        // Wait for navigation or check for error
        await page.waitForURL('**/dashboard**', { timeout: 60000 }).catch(() => {});
        await page.waitForTimeout(10000); // Increased wait time
        
        // Check for error message
        const errorMsg = await page.textContent('#sysmsg').catch(() => null);
        if (errorMsg) {
          console.log(`   ⚠️ Login error message: ${errorMsg}`);
        }
        
        // Get cookies
        const cookies = await page.context().cookies();
        const sidCookie = cookies.find(c => c.name === 'sid');
        if (sidCookie) {
          sid = `sid=${sidCookie.value}`;
          console.log('   ✅ Browser login successful\n');
        }
      }
    }
    
    if (!sid) {
      throw new Error('Could not obtain session. Login failed.');
    }
    
    // Step 3: Get connections
    console.log('📋 Step 3: Getting connections...');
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
    
    // Step 4: Call main sync endpoint
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📋 Step 4: Calling main sync endpoint...');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`   POST ${PROD_URL}/integrations/github/sync?connectionId=${githubConn.id}\n`);
    
    const syncRes = await request.post(
      `${PROD_URL}/integrations/github/sync?connectionId=${githubConn.id}`,
      { 
        headers: { Cookie: sid },
        timeout: 120000 
      }
    );
    
    console.log(`📊 Response status: ${syncRes.status()}\n`);
    
    if (syncRes.status() !== 200) {
      const errorText = await syncRes.text();
      console.log(`❌ Error: ${errorText.substring(0, 500)}\n`);
      throw new Error(`Sync failed: ${syncRes.status()}`);
    }
    
    const syncResult = await syncRes.json();
    
    // Step 5: Analyze results
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📊 SYNC RESULTS');
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log(`Status: ${syncRes.status()}`);
    console.log(`OK: ${syncResult.ok}`);
    console.log(`Total Logs: ${syncResult.logs?.length || 0}\n`);
    
    if (syncResult.logs && Array.isArray(syncResult.logs)) {
      const logsText = syncResult.logs.join('\n');
      
      // Check endpoint version
      const hasNewEndpoint = logsText.includes('ENDPOINT v3.0') || 
                            logsText.includes('DIRECT MEMBER FETCH');
      console.log(`Using new endpoint (v3.0): ${hasNewEndpoint ? '✅ YES' : '❌ NO'}\n`);
      
      // Extract member count
      const patterns = [
        /(\d+)\s+members?\s+(?:synced|found|total|saved)/i,
        /Found\s+(\d+)\s+members?/i,
        /PRIMARY:.*?(\d+)\s+members?/i,
        /total\s+members?:?\s+(\d+)/i,
        /members?\s+synced:?\s+(\d+)/i,
        /saved\s+(\d+)\s+members?/i,
        /✅\s+PRIMARY:\s+Found\s+(\d+)/i,
      ];
      
      let memberCount: number | null = null;
      for (const pattern of patterns) {
        const match = logsText.match(pattern);
        if (match && match[1]) {
          memberCount = parseInt(match[1]);
          break;
        }
      }
      
      // Show important logs
      console.log('📝 Important Logs:');
      const importantLogs = syncResult.logs.filter((log: string) => 
        log.includes('ENDPOINT') || log.includes('PRIMARY') || 
        log.includes('members') || log.includes('Found') ||
        log.includes('synced') || log.includes('saved') ||
        log.includes('25') || log.includes('SUCCESS') ||
        log.includes('Organization') || log.includes('Leaf-Agriculture')
      );
      
      importantLogs.slice(0, 40).forEach((log: string, i: number) => {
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
          console.log('\n📋 Last 50 logs for debugging:');
          syncResult.logs.slice(-50).forEach((log: string, i: number) => {
            console.log(`  [${i + 1}] ${log}`);
          });
          expect(memberCount).toBeGreaterThanOrEqual(25);
        }
      } else {
        console.log('⚠️ Could not extract member count');
        console.log('   Showing last 50 logs:');
        syncResult.logs.slice(-50).forEach((log: string, i: number) => {
          console.log(`  [${i + 1}] ${log}`);
        });
        throw new Error('Could not extract member count');
      }
      console.log('═══════════════════════════════════════════════════════════');
    } else {
      throw new Error('No logs found in sync response');
    }
  });
});
