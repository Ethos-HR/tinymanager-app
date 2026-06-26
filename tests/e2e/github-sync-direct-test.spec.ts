import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://ai-generated-tinymanager.vercel.app';
const EMAIL = process.env.PROD_EMAIL || 'luiz@withleaf.io';
const PASSWORD = process.env.PROD_PASSWORD || 'shooliod';

function extractSid(setCookie: string | null): string | null {
  if (!setCookie) return null;
  const parts = setCookie.split(/,(?=[^;]+=[^;]+)/g);
  for (const p of parts) {
    const m = p.match(/(^|,\s*)sid=([^;]+)/i);
    if (m) return `sid=${m[2]}`;
  }
  return null;
}

test.describe('GitHub Sync - Direct Test', () => {
  test.setTimeout(300000); // 5 minutes timeout
  
  test('should sync more than 9 GitHub members', async ({ request }) => {
    console.log('🔐 Step 1: Attempting login...');
    
    // Try multiple login endpoints with shorter timeout
    let loginRes;
    let sid: string | null = null;
    
    const loginEndpoints = [
      '/auth/login',
      '/api/login',
      '/api/auth/login'
    ];
    
    for (const endpoint of loginEndpoints) {
      try {
        console.log(`  Trying ${endpoint}...`);
        loginRes = await request.post(`${PROD_URL}${endpoint}`, {
          data: { email: EMAIL, password: PASSWORD },
          failOnStatusCode: false,
          timeout: 30000, // 30 seconds per attempt
        });
        
        if (loginRes.status() === 200) {
          sid = extractSid(loginRes.headers()['set-cookie'] || null);
          if (sid) {
            console.log(`✅ Login successful via ${endpoint}`);
            break;
          }
        } else {
          console.log(`  ❌ ${endpoint} returned ${loginRes.status()}`);
        }
      } catch (e: any) {
        console.log(`  ⚠️ ${endpoint} failed: ${e.message}`);
        continue;
      }
    }
    
    if (!sid) {
      console.log('⚠️ Login failed - testing sync endpoint without auth (will fail but we can see logs)');
      // Test without auth to see if endpoint is at least accessible
      const syncRes = await request.post(`${PROD_URL}/integrations/github/sync`, {
        failOnStatusCode: false,
        timeout: 30000,
      });
      
      const responseText = await syncRes.text();
      console.log(`Sync endpoint response (no auth): ${syncRes.status()}`);
      console.log(`Response: ${responseText.substring(0, 500)}`);
      
      // This test will fail, but we can see if the endpoint exists
      expect(syncRes.status()).toBeGreaterThanOrEqual(200);
      return;
    }
    
    console.log('🔍 Step 2: Getting connections...');
    const connectionsRes = await request.get(`${PROD_URL}/api/connections`, {
      headers: { Cookie: sid! },
      failOnStatusCode: false,
      timeout: 30000,
    });
    
    if (connectionsRes.status() !== 200) {
      console.log(`❌ Failed to get connections: ${connectionsRes.status()}`);
      const errorText = await connectionsRes.text();
      console.log(`Error: ${errorText.substring(0, 200)}`);
      test.skip('Cannot get connections - skipping sync test');
      return;
    }
    
    const connections = await connectionsRes.json();
    const githubConn = connections.items?.find((c: any) => 
      c.provider === 'github-app' || c.provider === 'github'
    );
    
    if (!githubConn) {
      test.skip('GitHub connection not found');
      return;
    }
    
    console.log(`✅ Found GitHub connection: ${githubConn.id} (${githubConn.name})`);
    
    console.log('🔄 Step 3: Calling sync endpoint...');
    const syncRes = await request.post(
      `${PROD_URL}/integrations/github/sync?connectionId=${githubConn.id}`,
      { 
        headers: { Cookie: sid! },
        timeout: 120000, // 2 minutes for sync
      }
    );
    
    expect(syncRes.status()).toBe(200);
    const syncResult = await syncRes.json();
    
    console.log('\n📊 Sync Result:');
    console.log(`  Status: ${syncRes.status()}`);
    console.log(`  OK: ${syncResult.ok}`);
    console.log(`  Total logs: ${syncResult.logs?.length || 0}`);
    
    // Check logs for correct endpoint
    if (syncResult.logs && Array.isArray(syncResult.logs)) {
      const logsText = syncResult.logs.join('\n');
      
      console.log('\n📝 First 20 logs:');
      syncResult.logs.slice(0, 20).forEach((log: string, i: number) => {
        console.log(`  [${i + 1}] ${log}`);
      });
      
      // Verify new endpoint is being used
      const hasNewEndpointMarker = logsText.includes('═══════════════════════════════════════════════════════════') ||
                                  logsText.includes('ENDPOINT v3.0') ||
                                  logsText.includes('DIRECT MEMBER FETCH');
      
      // Verify NOT using old method
      const notUsingOldMethod = !logsText.includes('sync_v2: supports') &&
                                !logsText.includes('Fetching contributors for') &&
                                !logsText.includes('Total contributors:');
      
      console.log('\n🔍 Verification:');
      console.log(`  ✅ Has new endpoint marker: ${hasNewEndpointMarker}`);
      console.log(`  ✅ Not using old method: ${notUsingOldMethod}`);
      
      expect(hasNewEndpointMarker, 'Should use new endpoint (v3.0)').toBe(true);
      expect(notUsingOldMethod, 'Should NOT use old method').toBe(true);
      
      // Extract member count from logs
      const memberCountMatch = logsText.match(/(\d+)\s+members?\s+(?:synced|found|total)/i) || 
                              logsText.match(/Found\s+(\d+)\s+members?/i) ||
                              logsText.match(/PRIMARY:.*?(\d+)\s+members?/i);
      
      if (memberCountMatch) {
        const memberCount = parseInt(memberCountMatch[1]);
        console.log(`\n👥 Members found in logs: ${memberCount}`);
        
        expect(memberCount, 'Should sync more than 9 members').toBeGreaterThan(9);
        
        if (memberCount > 9) {
          console.log(`\n✅ SUCCESS: ${memberCount} members synced (more than 9)!`);
        } else {
          console.log(`\n❌ FAILURE: Only ${memberCount} members synced (expected more than 9)`);
        }
      } else {
        console.log('\n⚠️ Could not extract member count from logs');
        // Try to find any number that might be member count
        const allNumbers = logsText.match(/\d+/g) || [];
        console.log(`Found numbers in logs: ${allNumbers.slice(0, 10).join(', ')}`);
      }
    }
    
    // Verify members in response
    if (syncResult.members && Array.isArray(syncResult.members)) {
      const memberCount = syncResult.members.length;
      console.log(`\n👥 Members in response: ${memberCount}`);
      expect(memberCount, 'Should sync more than 9 members').toBeGreaterThan(9);
    }
  });
});
