import { test, expect } from '@playwright/test';

const PROD_URL = process.env.PROD_URL || 'https://ai-generated-tinymanager.vercel.app';
const EMAIL = process.env.PROD_EMAIL || 'luiz@withleaf.io';
const PASSWORD = process.env.PROD_PASSWORD || 'shooliod';

test.describe('GitHub Sync - Production Test NOW', () => {
  test.setTimeout(300000); // 5 minutes
  
  test('should sync 25 GitHub members in production', async ({ page, request }) => {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🧪 GITHUB SYNC PRODUCTION TEST - AGORA');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`📍 URL: ${PROD_URL}`);
    console.log(`👤 Email: ${EMAIL}\n`);
    
    // Step 1: Login via browser
    console.log('📋 Step 1: Fazendo login via browser...');
    await page.goto(`${PROD_URL}/login.html`);
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Fill login form
    await page.fill('input[type="email"]', EMAIL);
    await page.fill('input[type="password"]', PASSWORD);
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Wait for login to complete (redirect to dashboard or stay on page)
    await page.waitForTimeout(3000);
    
    // Check if we're logged in by trying to get cookies
    const cookies = await page.context().cookies();
    const sidCookie = cookies.find(c => c.name === 'sid');
    
    if (!sidCookie) {
      // Try to see if there's an error message
      const errorMsg = await page.textContent('#sysmsg').catch(() => null);
      if (errorMsg) {
        console.log(`❌ Login error: ${errorMsg}`);
      }
      throw new Error('Session cookie not found after login');
    }
    
    const sid = `sid=${sidCookie.value}`;
    console.log(`✅ Login successful! Session: ${sid.substring(0, 30)}...\n`);
    
    // Step 2: Navigate to connections page
    console.log('📋 Step 2: Navegando para página de conexões...');
    await page.goto(`${PROD_URL}/configurations/connections.html`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    console.log('✅ Página de conexões carregada\n');
    
    // Step 3: Find GitHub connection and click sync
    console.log('📋 Step 3: Procurando conexão GitHub e clicando em Sync...');
    
    // Wait for connections to load
    await page.waitForSelector('[data-provider="github-app"], [data-provider="github"]', { timeout: 10000 }).catch(() => {
      console.log('⚠️ GitHub connection not found in UI, trying API...');
    });
    
    // Try to click sync button
    const syncButton = page.locator('button:has-text("Sync"), button:has-text("Sincronizar")').first();
    const syncButtonCount = await syncButton.count();
    
    if (syncButtonCount > 0) {
      console.log('✅ Botão Sync encontrado, clicando...');
      await syncButton.click();
      await page.waitForTimeout(5000); // Wait for sync to start
    } else {
      console.log('⚠️ Botão Sync não encontrado na UI, tentando via API...');
    }
    
    // Step 4: Call sync endpoint directly via API
    console.log('📋 Step 4: Chamando endpoint de sync via API...');
    const syncRes = await request.post(`${PROD_URL}/integrations/github/sync`, {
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
    
    // Step 5: Analyze results
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📊 RESULTADOS DO SYNC');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`✅ OK: ${syncResult.ok}`);
    console.log(`✅ Total Logs: ${syncResult.logs?.length || 0}\n`);
    
    if (syncResult.logs && Array.isArray(syncResult.logs)) {
      // Show key logs
      console.log('📋 LOGS PRINCIPAIS:');
      console.log('═══════════════════════════════════════════════════════════');
      
      // Show first 30 and last 30 logs
      const firstLogs = syncResult.logs.slice(0, 30);
      const lastLogs = syncResult.logs.slice(-30);
      
      firstLogs.forEach((log: string, i: number) => {
        console.log(`[${i + 1}] ${log}`);
      });
      
      if (syncResult.logs.length > 60) {
        console.log(`\n... (${syncResult.logs.length - 60} logs omitidos) ...\n`);
      }
      
      lastLogs.forEach((log: string, i: number) => {
        const idx = syncResult.logs.length - 30 + i + 1;
        console.log(`[${idx}] ${log}`);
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
        /✅ PRIMARY: Found (\d+) total members from organization/,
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
          console.log('\n📋 Mostrando todos os logs para debug:');
          syncResult.logs.forEach((log: string, i: number) => {
            console.log(`   [${i + 1}] ${log}`);
          });
          expect(memberCount).toBeGreaterThanOrEqual(25);
        }
      } else {
        console.log('⚠️ Could not determine member count');
        console.log('\n📋 Mostrando todos os logs para debug:');
        syncResult.logs.forEach((log, i) => {
          console.log(`   [${i + 1}] ${log}`);
        });
        throw new Error('Could not extract member count from logs');
      }
      console.log('═══════════════════════════════════════════════════════════');
    } else {
      console.log('❌ No logs found in response');
      console.log('Response:', JSON.stringify(syncResult, null, 2));
      throw new Error('No logs in sync response');
    }
  });
});
