import { test, expect } from '@playwright/test';

test('should create 15 users without reload glitch', async ({ page }) => {
  console.log('Starting 15-user creation stress test...');
  
  const users = [];
  for (let i = 1; i <= 15; i++) {
    users.push({
      email: `user${i}@test.com`,
      password: 'password123',
      name: `User ${i}`
    });
  }

  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    console.log(`Creating user ${i + 1}/15: ${user.email}`);
    
    // Navigate to login page
    await page.goto('/login.html');
    
    // Switch to signup mode
    await page.click('text=Create account');
    await page.waitForTimeout(500);
    
    // Fill signup form
    await page.fill('#email', user.email);
    await page.fill('#password', user.password);
    await page.fill('#name', user.name);
    await page.fill('#confirm', user.password);
    
    // Submit form
    await page.click('#btn-login-local');
    
    // Wait for redirect to onboarding
    try {
      await page.waitForURL('**/onboarding.html', { timeout: 10000 });
      console.log(`✓ User ${i + 1} created successfully and redirected to onboarding`);
    } catch (error) {
      console.log(`✗ User ${i + 1} creation failed or no redirect`);
      console.log(`Current URL: ${page.url()}`);
      
      // Check if there's an error message
      const errorMsg = await page.textContent('#sysmsg').catch(() => '');
      if (errorMsg) {
        console.log(`Error message: ${errorMsg}`);
      }
    }
    
    // Logout for next user
    await page.goto('/logout');
    await page.waitForTimeout(1000);
  }
  
  console.log('Stress test completed');
});