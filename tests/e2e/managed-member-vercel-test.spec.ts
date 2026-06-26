import { test, expect } from '@playwright/test';

const REMOTE_URL = 'https://tinymanager-fullstack.vercel.app';
const TEST_EMAIL = 'demo@tinymanager.com';
const TEST_PASSWORD = 'sdfadfwrpieuriweri';

test.describe('Managed Member Creation - Vercel', () => {
  test('should create a managed member on Vercel', async ({ page }) => {
    // Navigate to login page
    await page.goto(`${REMOTE_URL}/login.html`);
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Fill login form
    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passwordInput = page.locator('input[type="password"]').first();
    const loginButton = page.locator('button:has-text("Sign in"), button[type="submit"]').first();
    
    await emailInput.fill(TEST_EMAIL);
    await passwordInput.fill(TEST_PASSWORD);
    
    // Click login button
    await loginButton.click();
    
    // Wait for navigation after login
    await page.waitForURL(/\/$|\/dashboard|\/index\.html/, { timeout: 10000 });
    
    // Navigate to managed members page
    await page.goto(`${REMOTE_URL}/team/managed-members.html`);
    await page.waitForLoadState('networkidle');
    
    // Wait for the Create button to be visible
    const createButton = page.locator('button:has-text("Create"), #btn-new').first();
    await createButton.waitFor({ state: 'visible', timeout: 10000 });
    
    // Click Create button to open modal
    await createButton.click();
    
    // Wait for modal to appear
    const modal = page.locator('#modal');
    await modal.waitFor({ state: 'visible', timeout: 5000 });
    
    // Fill the name field
    const nameInput = page.locator('#mm-name');
    await nameInput.waitFor({ state: 'visible', timeout: 5000 });
    const testName = `Test Member ${Date.now()}`;
    await nameInput.fill(testName);
    
    // Wait a bit to ensure the value is set
    await page.waitForTimeout(500);
    
    // Verify the name was filled
    const nameValue = await nameInput.inputValue();
    console.log('Name input value:', nameValue);
    expect(nameValue).toBe(testName);
    
    // Click the Create button in the modal
    const modalCreateButton = page.locator('#btn-create');
    await modalCreateButton.waitFor({ state: 'visible', timeout: 5000 });
    
    // Listen for console messages (including errors)
    const consoleMessages: string[] = [];
    const errorMessages: string[] = [];
    
    page.on('console', msg => {
      const text = msg.text();
      consoleMessages.push(text);
      console.log('Browser console:', text);
      if (msg.type() === 'error') {
        errorMessages.push(text);
      }
    });
    
    // Listen for page errors
    page.on('pageerror', error => {
      console.log('❌ Page error:', error.message);
      errorMessages.push(error.message);
    });
    
    // Listen for request failures
    page.on('requestfailed', request => {
      if (request.url().includes('/api/managed-members')) {
        console.log('❌ Request failed:', request.url(), request.failure()?.errorText);
        errorMessages.push(`Request failed: ${request.failure()?.errorText}`);
      }
    });
    
    // Listen for network requests - both request and response
    let requestMade = false;
    let responseReceived = false;
    let responseData: any = null;
    
    page.on('request', request => {
      if (request.url().includes('/api/managed-members') && request.method() === 'POST') {
        console.log('✅ POST request detected:', request.url());
        requestMade = true;
      }
    });
    
    page.on('response', response => {
      if (response.url().includes('/api/managed-members') && response.request().method() === 'POST') {
        console.log('✅ POST response received:', response.status(), response.url());
        responseReceived = true;
        responseData = response;
      }
    });
    
    // Click Create button in modal
    console.log('Clicking Create button...');
    await modalCreateButton.click();
    
    // Wait for response with longer timeout
    let attempts = 0;
    while (!responseReceived && attempts < 30) {
      await page.waitForTimeout(1000);
      attempts++;
      console.log(`Waiting for response... (${attempts}/30)`);
    }
    
    // Check console messages
    console.log('Console messages after click:', consoleMessages);
    
    if (!requestMade) {
      console.log('❌ No POST request was made');
      await page.screenshot({ path: 'test-results/managed-member-no-request.png', fullPage: true });
      throw new Error('POST request was not made. Check screenshot.');
    }
    
    if (!responseReceived) {
      console.log('❌ POST request was made but no response received');
      console.log('This might be a CORS issue, network timeout, or server error');
      await page.screenshot({ path: 'test-results/managed-member-no-response.png', fullPage: true });
      
      // Check for any error messages
      if (errorMessages.length > 0) {
        console.log('❌ Error messages found:', errorMessages);
        throw new Error(`POST request failed: ${errorMessages.join(', ')}`);
      }
      
      // Check console for error-related messages
      const errorConsoleMessages = consoleMessages.filter(msg => 
        msg.toLowerCase().includes('error') || 
        msg.toLowerCase().includes('failed') ||
        msg.toLowerCase().includes('network') ||
        msg.toLowerCase().includes('cors') ||
        msg.toLowerCase().includes('timeout')
      );
      
      if (errorConsoleMessages.length > 0) {
        console.log('❌ Error console messages found:', errorConsoleMessages);
        throw new Error(`POST request failed: ${errorConsoleMessages.join(', ')}`);
      }
      
      // Check if we're still authenticated
      const currentUrl = page.url();
      console.log('Current URL:', currentUrl);
      
      // Try to check if we're still logged in
      const meResponse = await page.goto(`${REMOTE_URL}/api/me`, { waitUntil: 'networkidle' }).catch(() => null);
      if (meResponse && meResponse.status() === 401) {
        throw new Error('Authentication expired. Please login again.');
      }
      
      throw new Error('POST request was made but no response received. Check screenshot and network tab. Error messages: ' + errorMessages.join(', '));
    }
    
    // Verify the response
    expect(responseData).not.toBeNull();
    const status = await responseData.status();
    console.log('Response status:', status);
    
    if (status === 201) {
      const responseBody = await responseData.json();
      expect(responseBody).toHaveProperty('id');
      expect(responseBody.name).toBe(testName);
      console.log('✅ Managed member created successfully:', responseBody);
    } else {
      const responseText = await responseData.text();
      console.log('❌ Response error:', status, responseText);
      throw new Error(`POST request failed with status ${status}: ${responseText}`);
    }
    
    // Wait for modal to close
    await modal.waitFor({ state: 'hidden', timeout: 5000 });
    
    // Verify the managed member appears in the list
    await page.waitForTimeout(2000); // Wait for list to refresh
    const memberName = page.locator(`text=${testName}`).first();
    await memberName.waitFor({ state: 'visible', timeout: 10000 });
    
    if (status === 201) {
      const responseBody = await responseData.json();
      console.log('✅ Managed member created successfully:', responseBody);
    }
  });
  
  test('should show error when name is empty', async ({ page }) => {
    // Navigate to login page
    await page.goto(`${REMOTE_URL}/login.html`);
    await page.waitForLoadState('networkidle');
    
    // Fill login form
    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passwordInput = page.locator('input[type="password"]').first();
    const loginButton = page.locator('button:has-text("Sign in"), button[type="submit"]').first();
    
    await emailInput.fill(TEST_EMAIL);
    await passwordInput.fill(TEST_PASSWORD);
    await loginButton.click();
    
    // Wait for navigation after login
    await page.waitForURL(/\/$|\/dashboard|\/index\.html/, { timeout: 10000 });
    
    // Navigate to managed members page
    await page.goto(`${REMOTE_URL}/team/managed-members.html`);
    await page.waitForLoadState('networkidle');
    
    // Wait for the Create button to be visible
    const createButton = page.locator('button:has-text("Create"), #btn-new').first();
    await createButton.waitFor({ state: 'visible', timeout: 10000 });
    
    // Click Create button to open modal
    await createButton.click();
    
    // Wait for modal to appear
    const modal = page.locator('#modal');
    await modal.waitFor({ state: 'visible', timeout: 5000 });
    
    // Don't fill the name field - leave it empty
    
    // Click the Create button in the modal
    const modalCreateButton = page.locator('#btn-create');
    await modalCreateButton.waitFor({ state: 'visible', timeout: 5000 });
    
    // Listen for alert dialog
    page.on('dialog', async dialog => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toContain('name_required');
      await dialog.accept();
    });
    
    // Click Create button in modal
    await modalCreateButton.click();
    
    // Modal should still be visible (not closed)
    await expect(modal).toBeVisible();
  });
});
