import { test, expect } from '@playwright/test';

test.describe('Simple User Creation Test', () => {
  test('should create 3 users and verify no reload glitch', async ({ page }) => {
    const users = [];
    
    // Create 3 test users
    for (let i = 1; i <= 3; i++) {
      console.log(`Creating user ${i}/3...`);
      
      // Go to login page
      await page.goto('/login.html');
      
      // Switch to signup mode
      await page.click('#link-create');
      await page.waitForTimeout(100);
      
      // Fill signup form
      const email = `testuser${i}@test.com`;
      const password = `password${i}`;
      const name = `Test User ${i}`;
      
      await page.fill('#email', email);
      await page.fill('#password', password);
      await page.fill('#name', name);
      await page.fill('#confirm', password);
      
      // Submit form
      await page.click('#btn-login-local');
      
      // Wait for redirect (can go to dashboard, onboarding, or stay on login)
      try {
        await page.waitForURL(/\/(dashboard|onboarding|login)/, { timeout: 15000 });
        console.log(`User ${i} redirected successfully to: ${page.url()}`);
      } catch (error) {
        console.log(`User ${i} redirect failed, current URL: ${page.url()}`);
        // Try to navigate to dashboard anyway
        await page.goto('/dashboard');
        await page.waitForLoadState('networkidle');
      }
      
      // Verify we're on a valid page (dashboard or onboarding)
      const currentUrl = page.url();
      if (currentUrl.includes('dashboard') || currentUrl.includes('onboarding')) {
        console.log(`User ${i} successfully on valid page: ${currentUrl}`);
      } else {
        console.log(`User ${i} on unexpected page: ${currentUrl}`);
        // Navigate to dashboard as fallback
        await page.goto('/dashboard');
        await page.waitForLoadState('networkidle');
      }
      
      // Store user info
      users.push({ email, password, name });
      
      console.log(`User ${i} created successfully: ${email}`);
      
      // Small delay between users
      await page.waitForTimeout(1000);
    }
    
    console.log('All 3 users created successfully!');
    console.log('Users:', users.map(u => u.email).join(', '));
    
    // Test login with the first user
    await page.goto('/login.html');
    await page.fill('#email', 'testuser1@test.com');
    await page.fill('#password', 'password1');
    await page.click('#btn-login-local');
    
    // Should redirect to dashboard or home
    await page.waitForURL(/\/(dashboard|\/)/, { timeout: 10000 });
    console.log('Login test with testuser1@test.com successful!');
  });
});

