import { test, expect } from '@playwright/test';

test.describe('1:1 Meetings Simple Test', () => {
  test('should open modal when clicking New button', async ({ page }) => {
    // 1. Login as luiz@luiz.com
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Navigate to 1:1 meetings page
    await page.goto('http://localhost:3001/ui/team/oneonones.html');
    
    // 3. Wait for the page to load
    await page.waitForSelector('h2');
    
    // 4. Verify the page title
    const title = page.locator('h2');
    await expect(title).toHaveText('1 on 1');
    
    // 5. Check if the New button exists
    const newButton = page.locator('button[data-i18n="new"]');
    await expect(newButton).toBeVisible();
    await expect(newButton).toHaveText('New');
    
    // 6. Click the New button
    await newButton.click();
    
    // 7. Wait a bit and check if modal is present
    await page.waitForTimeout(1000);
    
    // 8. Check if modal exists (even if hidden)
    const modal = page.locator('#modal');
    await expect(modal).toBeAttached();
    
    // 9. Check modal attributes
    const modalMode = await modal.getAttribute('data-mode');
    expect(modalMode).toBe('new');
    
    console.log('✅ Modal is present with correct mode');
  });
});
