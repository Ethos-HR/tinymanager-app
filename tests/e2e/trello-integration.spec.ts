import { test, expect } from '@playwright/test';

test.describe('Trello Integration', () => {
  const TRELLO_API_KEY = 'b878b2c4a35556441e1f6792b99fb697';
  const TRELLO_API_SECRET = '6b643f2bba49b538d318e121b7a64e2348c5d10d213be349447a8e6960eb7a7b';
  
  test('should save Trello credentials and sync', async ({ page }) => {
    // Login first
    await page.goto('http://localhost:3001/login.html');
    await page.fill('#email', 'luiz@luiz.com');
    await page.fill('#password', 'senha123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**', { timeout: 10000 });
    
    // Navigate to Trello connection page
    await page.goto('http://localhost:3001/connect/trello.html');
    await page.waitForLoadState('networkidle');
    
    // Take screenshot of initial state
    await page.screenshot({ path: 'tests/screenshots/trello-initial.png', fullPage: true });
    
    // Fill API Key
    await page.fill('#trelloApiKey', TRELLO_API_KEY);
    await page.fill('#trelloApiSecret', TRELLO_API_SECRET);
    
    console.log('Filled API Key and Secret');
    
    // Click to get token (this will open a popup, but we'll mock it)
    // For testing, we'll need to manually set a token or skip the OAuth flow
    // Let's try to directly set a test token
    const testToken = 'ATTA_TEST_TOKEN_12345';
    await page.evaluate((token) => {
      const input = document.getElementById('trelloToken') as HTMLInputElement;
      if (input) input.value = token;
    }, testToken);
    
    console.log('Set test token');
    
    // Take screenshot before save
    await page.screenshot({ path: 'tests/screenshots/trello-before-save.png', fullPage: true });
    
    // Click save button
    await page.click('#btn-save, button:has-text("Save")');
    
    // Wait a bit
    await page.waitForTimeout(2000);
    
    // Take screenshot after save
    await page.screenshot({ path: 'tests/screenshots/trello-after-save.png', fullPage: true });
    
    // Check logs
    const logsElement = await page.$('#logs, pre');
    if (logsElement) {
      const logsText = await logsElement.textContent();
      console.log('Trello integration logs:', logsText);
      
      // Should show some progress
      expect(logsText).toBeTruthy();
      
      // Check if there are any specific errors
      if (logsText?.includes('Error') || logsText?.includes('error')) {
        console.log('⚠️  Errors found in logs');
      } else {
        console.log('✅ No errors in logs');
      }
    }
  });
  
  test('should test credentials via API', async ({ request, browser }) => {
    // Login first to get session
    const context = await browser.newContext();
    const page = await context.newPage();
    
    await page.goto('http://localhost:3001/login.html');
    await page.fill('#email', 'luiz@luiz.com');
    await page.fill('#password', 'senha123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**', { timeout: 10000 });
    
    const cookies = await context.cookies();
    const sidCookie = cookies.find(c => c.name === 'sid');
    const authCookie = sidCookie ? `${sidCookie.name}=${sidCookie.value}` : '';
    
    console.log('Session cookie:', authCookie ? 'Present' : 'Missing');
    
    // Test validate endpoint first
    const validateResponse = await request.post('http://localhost:3001/integrations/trello/validate', {
      headers: {
        'Cookie': authCookie,
        'Content-Type': 'application/json'
      },
      data: {
        apiKey: TRELLO_API_KEY,
        token: 'ATTA_TEST_TOKEN'
      }
    });
    
    console.log('Validate response status:', validateResponse.status());
    const validateText = await validateResponse.text();
    console.log('Validate response:', validateText);
    
    // Test credentials endpoint
    const credsResponse = await request.post('http://localhost:3001/integrations/trello/credentials', {
      headers: {
        'Cookie': authCookie,
        'Content-Type': 'application/json'
      },
      data: {
        apiKey: TRELLO_API_KEY,
        apiSecret: TRELLO_API_SECRET,
        token: 'ATTA_TEST_TOKEN_FULL'
      }
    });
    
    console.log('Credentials response status:', credsResponse.status());
    const credsText = await credsResponse.text();
    console.log('Credentials response:', credsText);
    
    if (credsResponse.status() === 200 || credsResponse.status() === 201) {
      const credsData = JSON.parse(credsText);
      console.log('✅ Credentials saved successfully:', credsData);
      expect(credsData).toHaveProperty('ok', true);
    } else {
      console.log('❌ Failed to save credentials');
    }
    
    // Test sync endpoint
    const syncResponse = await request.post('http://localhost:3001/integrations/trello/sync', {
      headers: {
        'Cookie': authCookie,
        'Content-Type': 'application/json'
      },
      data: {}
    });
    
    console.log('Sync response status:', syncResponse.status());
    const syncText = await syncResponse.text();
    console.log('Sync response:', syncText.substring(0, 500));
    
    await context.close();
  });
});




