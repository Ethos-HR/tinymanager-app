import { test, expect } from '@playwright/test';

test.describe('OneOnOne Simple Test', () => {
  test('should verify 1:1s isolation between users', async ({ page }) => {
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
    
    // Check if there are existing 1:1s (luiz should have 2 from our test)
    const luizRows = await page.locator('#rows tr').count();
    console.log('Luiz 1:1s:', luizRows);
    
    // Verify luiz can see his 1:1s
    await expect(page.getByText('Test 1:1 meeting')).toBeVisible();
    
    // Now login as joao@joao.com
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
    
    // Check if there are 1:1s (joão should have 0)
    const joaoRows = await page.locator('#rows tr').count();
    console.log('João 1:1s:', joaoRows);
    
    // Verify joão can't see luiz's 1:1s
    await expect(page.getByText('Test 1:1 meeting')).not.toBeVisible();
    
    // Verify joão has no 1:1s
    expect(joaoRows).toBe(0);
  });
});
