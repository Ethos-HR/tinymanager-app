import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://ai-generated-tinymanager.vercel.app';

test.describe('GitHub Sync - Production Direct Test', () => {
  test.setTimeout(300000); // 5 minutes
  
  test('should sync 25 GitHub members in production (direct API)', async ({ request }) => {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🧪 GITHUB SYNC PRODUCTION TEST (DIRECT API)');
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log(`📍 URL: ${PROD_URL}\n`);
    
    // Step 1: Call auto-fix endpoint (finds correct installation and syncs)
    console.log('📋 Step 1: Calling auto-fix endpoint...');
    console.log(`   POST ${PROD_URL}/api/github/test-sync-fix\n`);
    
    const syncRes = await request.post(
      `${PROD_URL}/api/github/test-sync-fix`,
      { 
        headers: { 'Content-Type': 'application/json' },
        data: {},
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
    
    // Step 2: Analyze results
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📊 SYNC RESULTS');
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log(`Status: ${syncRes.status()}`);
    console.log(`OK: ${syncResult.ok}`);
    console.log(`Total Logs: ${syncResult.logs?.length || 0}\n`);
    
    if (syncResult.summary) {
      console.log('📋 Summary:');
      console.log(`   Organization: ${syncResult.summary.organization || 'N/A'}`);
      console.log(`   Account Type: ${syncResult.summary.accountType || 'N/A'}`);
      console.log(`   Installation ID: ${syncResult.summary.installationId || 'N/A'}`);
      console.log(`   Total Members: ${syncResult.summary.totalMembers || 0}`);
      console.log(`   Pages Fetched: ${syncResult.summary.pagesFetched || 0}`);
      console.log(`   Duration: ${syncResult.summary.duration || 'N/A'}\n`);
    }
    
    if (syncResult.logs && Array.isArray(syncResult.logs)) {
      const logsText = syncResult.logs.join('\n');
      
      // Extract member count
      const patterns = [
        /(\d+)\s+members?\s+(?:synced|found|total)/i,
        /Found\s+(\d+)\s+members?/i,
        /PRIMARY:.*?(\d+)\s+members?/i,
        /total\s+members?:?\s+(\d+)/i,
        /Total\s+members?\s+found:?\s+(\d+)/i,
      ];
      
      let memberCount: number | null = null;
      for (const pattern of patterns) {
        const match = logsText.match(pattern);
        if (match && match[1]) {
          memberCount = parseInt(match[1]);
          break;
        }
      }
      
      // Use summary if available
      if (memberCount === null && syncResult.summary?.totalMembers) {
        memberCount = syncResult.summary.totalMembers;
      }
      
      // Show important logs
      console.log('📝 Important Logs:');
      const importantLogs = syncResult.logs.filter((log: string) => 
        log.includes('SUCCESS') || log.includes('members') || 
        log.includes('Found') || log.includes('25') ||
        log.includes('Testing Installation') || log.includes('Installation ID')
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
          console.log('\n📋 Full logs for debugging:');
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
    
    // Step 3: Verify members list
    if (syncResult.members && Array.isArray(syncResult.members)) {
      console.log(`\n📋 Sample members (first 10):`);
      syncResult.members.slice(0, 10).forEach((m: any, i: number) => {
        console.log(`   ${i + 1}. ${m.login} (ID: ${m.id})`);
      });
      
      if (syncResult.members.length >= 25) {
        console.log(`\n✅✅✅ Verified: ${syncResult.members.length} members in response (>= 25)! ✅✅✅`);
      }
    }
  });
});
