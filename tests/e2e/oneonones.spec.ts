import { test, expect } from '@playwright/test';

test.describe('OneOnOne Management', () => {
  test('should create and manage 1:1s with luiz@luiz.com', async ({ page }) => {
    // Login as luiz@luiz.com
    await page.goto('/login.html');
    await page.fill('#email', 'luiz@luiz.com');
    await page.fill('#password', 'luiz123');
    await page.click('button[type="submit"]');
    
    // Wait for redirect to dashboard
    await page.waitForURL('/dashboard/');
    
    // Navigate to 1:1s page
    await page.goto('/ui/team/oneonones.html');
    
    // Wait for page to load
    await expect(page.getByRole('heading', { name: '1 on 1' })).toBeVisible();
    
    // Check if there are existing 1:1s
    const existingRows = await page.locator('#rows tr').count();
    console.log('Existing 1:1s:', existingRows);
    
    // Create a new 1:1
    await page.click('button[onclick="openModal(\'new\')"]');
    
    // Fill the form
    await page.selectOption('#member', { index: 1 }); // Select first member
    await page.fill('#date', '2025-10-23T10:00');
    await page.fill('#notes', 'Test 1:1 meeting with Luiz');
    
    // Save
    await page.click('button[onclick="save()"]');
    
    // Wait for modal to close and list to update
    await page.waitForTimeout(1000);
    
    // Verify the 1:1 was created
    await expect(page.locator('#rows tr')).toHaveCount(existingRows + 1);
    
    // Check if the new 1:1 appears in the list
    await expect(page.getByText('Test 1:1 meeting with Luiz')).toBeVisible();
  });

  test('should not see 1:1s from other users (joao@joao.com)', async ({ page }) => {
    // Login as joao@joao.com
    await page.goto('/login.html');
    await page.fill('#email', 'joao@joao.com');
    await page.fill('#password', 'joao123');
    await page.click('button[type="submit"]');
    
    // Wait for redirect to dashboard
    await page.waitForURL('/dashboard/');
    
    // Navigate to 1:1s page
    await page.goto('/ui/team/oneonones.html');
    
    // Wait for page to load
    await expect(page.getByRole('heading', { name: '1 on 1' })).toBeVisible();
    
    // Check that there are no 1:1s from luiz@luiz.com
    await expect(page.getByText('Test 1:1 meeting with Luiz')).not.toBeVisible();
    
    // The list should be empty or only show joao's 1:1s
    const rows = await page.locator('#rows tr').count();
    console.log('João\'s 1:1s:', rows);
  });

  test('should create 1:1 for joao@joao.com and verify isolation', async ({ page }) => {
    // Login as joao@joao.com
    await page.goto('/login.html');
    await page.fill('#email', 'joao@joao.com');
    await page.fill('#password', 'joao123');
    await page.click('button[type="submit"]');
    
    // Wait for redirect to dashboard
    await page.waitForURL('/dashboard/');
    
    // Navigate to 1:1s page
    await page.goto('/ui/team/oneonones.html');
    
    // Wait for page to load
    await expect(page.getByRole('heading', { name: '1 on 1' })).toBeVisible();
    
    // Create a new 1:1 for João
    await page.click('button[onclick="openModal(\'new\')"]');
    
    // Fill the form
    await page.selectOption('#member', { index: 1 }); // Select first member
    await page.fill('#date', '2025-10-23T14:00');
    await page.fill('#notes', 'Test 1:1 meeting with João');
    
    // Save
    await page.click('button[onclick="save()"]');
    
    // Wait for modal to close and list to update
    await page.waitForTimeout(1000);
    
    // Verify the 1:1 was created
    await expect(page.getByText('Test 1:1 meeting with João')).toBeVisible();
    
    // Now login as luiz@luiz.com and verify he can't see João's 1:1
    await page.goto('/login.html');
    await page.fill('#email', 'luiz@luiz.com');
    await page.fill('#password', 'luiz123');
    await page.click('button[type="submit"]');
    
    // Wait for redirect to dashboard
    await page.waitForURL('/dashboard/');
    
    // Navigate to 1:1s page
    await page.goto('/ui/team/oneonones.html');
    
    // Wait for page to load
    await expect(page.getByRole('heading', { name: '1 on 1' })).toBeVisible();
    
    // Verify luiz can't see joão's 1:1
    await expect(page.getByText('Test 1:1 meeting with João')).not.toBeVisible();
    
    // But luiz should see his own 1:1s
    await expect(page.getByText('Test 1:1 meeting with Luiz')).toBeVisible();
  });
});
