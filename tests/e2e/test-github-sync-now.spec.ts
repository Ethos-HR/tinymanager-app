import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'https://ai-generated-tinymanager.vercel.app';
const EMAIL = process.env.EMAIL || 'luiz@withleaf.io';
const PASSWORD = process.env.PASSWORD || 'shooliod';

test.describe('GitHub Sync - Test Now', () => {
  test.setTimeout(300000); // 5 minutes
  
  test('should sync 25 GitHub members', async ({ page, request }) => {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🧪 TESTE GITHUB SYNC - AGORA');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`📍 URL: ${BASE_URL}`);
    console.log(`👤 Email: ${EMAIL}\n`);
    
    // Step 1: Login via browser
    console.log('📋 Step 1: Fazendo login via browser...');
    await page.goto(`${BASE_URL}/auth/login`);
    await page.fill('input[type="email"]', EMAIL);
    await page.fill('input[type="password"]', PASSWORD);
    await page.click('button[type="submit"]');
    
    // Wait for login to complete
    await page.waitForURL('**/dashboard**', { timeout: 30000 }).catch(() => {
      console.log('⚠️ Login may have completed, continuing...');
    });
    
    // Get session cookie
    const cookies = await page.context().cookies();
    const sidCookie = cookies.find(c => c.name === 'sid');
    
    if (!sidCookie) {
      throw new Error('Session cookie not found after login');
    }
    
    const sid = `sid=${sidCookie.value}`;
    console.log(`✅ Login successful! Session: ${sid.substring(0, 30)}...\n`);
    
    // Step 2: Call sync endpoint
    console.log('📋 Step 2: Chamando endpoint de sync...');
    const syncRes = await request.post(`${BASE_URL}/integrations/github/sync`, {
      headers: {
        'Cookie': sid,
        'Content-Type': 'application/json',
      },
      timeout: 120000,
    });
    
    console.log(`📊 Status: ${syncRes.status()}\n`);
    
    if (syncRes.status() !== 200) {
      const errorText = await syncRes.text();
      console.log(`❌ Sync failed: ${errorText.substring(0, 500)}\n`);
      throw new Error(`Sync failed: ${syncRes.status()}`);
    }
    
    const syncResult = await syncRes.json();
    console.log('✅ Sync response received\n');
    
    // Step 3: Analyze results
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📊 RESULTADOS DO SYNC');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`✅ OK: ${syncResult.ok}`);
    console.log(`✅ Total Logs: ${syncResult.logs?.length || 0}\n`);
    
    if (syncResult.logs && Array.isArray(syncResult.logs)) {
      // Show all logs
      console.log('📋 LOGS COMPLETOS:');
      console.log('═══════════════════════════════════════════════════════════');
      syncResult.logs.forEach((log: string, i: number) => {
        console.log(`[${i + 1}] ${log}`);
      });
      console.log('═══════════════════════════════════════════════════════════\n');
      
      // Extract member count
      const logsText = syncResult.logs.join('\n');
      const patterns = [
        /Found (\d+) total members/,
        /(\d+) members synced/,
        /Total members found: (\d+)/,
        /PRIMARY: Found (\d+) total members/,
        /GUARD RAIL.*?(\d+) members/,
        /Page \d+: \d+ members \(total: (\d+)\)/,
      ];
      
      let memberCount = null;
      for (const pattern of patterns) {
        const matches = logsText.matchAll(new RegExp(pattern, 'g'));
        for (const match of matches) {
          const count = parseInt(match[1]);
          if (count > (memberCount || 0)) {
            memberCount = count;
          }
        }
      }
      
      // Check members array
      if (syncResult.members && Array.isArray(syncResult.members)) {
        const membersCount = syncResult.members.length;
        console.log(`👥 Members in response array: ${membersCount}`);
        
        if (membersCount > (memberCount || 0)) {
          memberCount = membersCount;
        }
      }
      
      console.log('\n═══════════════════════════════════════════════════════════');
      if (memberCount !== null) {
        console.log(`📊 MEMBERS FOUND: ${memberCount}`);
        
        if (memberCount >= 25) {
          console.log(`✅✅✅ SUCCESS: ${memberCount} members (>= 25)! ✅✅✅`);
          expect(memberCount).toBeGreaterThanOrEqual(25);
        } else {
          console.log(`❌❌❌ FAILURE: Only ${memberCount} members (expected >= 25) ❌❌❌`);
          expect(memberCount).toBeGreaterThanOrEqual(25);
        }
      } else {
        console.log('⚠️ Could not determine member count');
        throw new Error('Could not extract member count from logs');
      }
      console.log('═══════════════════════════════════════════════════════════');
    } else {
      console.log('❌ No logs found in response');
      throw new Error('No logs in sync response');
    }
  });
});
