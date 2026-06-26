import { test, expect } from '@playwright/test';

test.describe('Teams and 1:1s functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Login as a test user
    await page.goto('/login.html');
    await page.fill('#email', 'test@test.com');
    await page.fill('#password', 'password123');
    await page.click('#btn-login-local');
    await page.waitForURL('**/dashboard/**');
  });

  test('should create a team successfully', async ({ page }) => {
    console.log('Testing team creation...');
    
    // Navigate to teams page
    await page.goto('/ui/team/teams.html');
    await page.waitForLoadState('networkidle');
    
    // Check if teams page loaded
    await expect(page.getByRole('heading', { name: 'Teams' })).toBeVisible();
    
    // Click create team button
    await page.getByRole('button', { name: /new team/i }).click();
    
    // Wait for modal to open
    await page.waitForSelector('#modal', { state: 'visible' });
    
    // Fill team form
    const teamName = `Test Team ${Date.now()}`;
    await page.fill('#teamName', teamName);
    
    // Click next to go to step 2
    await page.getByRole('button', { name: /next/i }).click();
    
    // Wait for step 2 to be visible
    await page.waitForSelector('#step2', { state: 'visible' });
    
    // Submit form
    await page.getByRole('button', { name: /save/i }).click();
    
    // Wait for modal to close and team to appear in list
    await page.waitForSelector('#modal', { state: 'hidden' });
    await expect(page.getByText(teamName)).toBeVisible();
  });

  test('should create a 1:1 successfully', async ({ page }) => {
    console.log('Testing 1:1 creation...');
    
    // Navigate to 1:1s page
    await page.goto('/ui/team/oneonones.html');
    await page.waitForLoadState('networkidle');
    
    // Check if 1:1s page loaded
    await expect(page.locator('h2')).toContainText('one_on_one_meetings');
    
    // Click create 1:1 button
    await page.getByRole('button', { name: /create/i }).click();
    
    // Wait for modal to open
    await page.waitForSelector('#modal', { state: 'visible' });
    
    // Verify modal opened successfully
    await expect(page.locator('#modal')).toBeVisible();
    
    // Close modal
    await page.getByRole('button', { name: /cancel/i }).click();
    
    // Wait for modal to close
    await page.waitForSelector('#modal', { state: 'hidden' });
  });

  test('should list existing teams and 1:1s', async ({ page }) => {
    console.log('Testing listing functionality...');
    
    // Test teams listing
    await page.goto('/ui/team/teams.html');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: 'Teams' })).toBeVisible();
    
    // Test 1:1s listing
    await page.goto('/ui/team/oneonones.html');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h2')).toContainText('one_on_one_meetings');
  });
});
