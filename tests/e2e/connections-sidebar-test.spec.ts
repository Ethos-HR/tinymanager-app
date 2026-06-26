import { test, expect } from '@playwright/test';

test.describe('Connections Page Sidebar', () => {
  test('should open sidebar menu when clicking hamburger button', async ({ page }) => {
    // Navigate directly to connections page
    await page.goto('/ui/connections.html');
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check console logs for debugging
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    
    // Check if the hamburger menu button exists
    const menuButton = page.locator('#btn-menu');
    await expect(menuButton).toBeVisible();
    
    // Check if sidebar container exists
    const sidebarContainer = page.locator('#sidebar');
    await expect(sidebarContainer).toBeAttached();
    
    // Check if sidebar exists but is initially hidden
    const sidebar = page.locator('#sb');
    const sidebarExists = await sidebar.count() > 0;
    console.log('Sidebar exists:', sidebarExists);
    
    if (!sidebarExists) {
      console.log('Sidebar not found, checking if buildSidebar function is available...');
      const buildSidebarAvailable = await page.evaluate(() => typeof window.TM?.buildSidebar);
      console.log('TM.buildSidebar function available:', buildSidebarAvailable);
      
      // Try to manually call TM.buildSidebar
      await page.evaluate(() => {
        if (typeof window.TM?.buildSidebar === 'function') {
          console.log('Manually calling TM.buildSidebar...');
          window.TM.buildSidebar('connections');
        }
      });
      
      // Check again
      const sidebarExistsAfter = await sidebar.count() > 0;
      console.log('Sidebar exists after manual call:', sidebarExistsAfter);
    }
    
    await expect(sidebar).toBeAttached();
    
    // Check if sidebar is already open
    const isAlreadyOpen = await sidebar.evaluate(el => el.classList.contains('open'));
    console.log('Sidebar already open:', isAlreadyOpen);
    
    if (isAlreadyOpen) {
      // If already open, close it first
      await menuButton.click();
      await expect(sidebar).not.toHaveClass(/open/);
    }
    
    // Click the hamburger menu button to open
    await menuButton.click();
    
    // Check if sidebar is now visible (has 'open' class)
    await expect(sidebar).toHaveClass(/open/);
    
    // Click again to close
    await menuButton.click();
    
    // Check if sidebar is closed (doesn't have 'open' class)
    await expect(sidebar).not.toHaveClass(/open/);
  });
  
  test('should have sidebar navigation items', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/ui/connections.html');
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Ensure sidebar is created
    await page.evaluate(() => {
      if (typeof window.TM?.buildSidebar === 'function') {
        window.TM.buildSidebar('connections');
      }
    });
    
    // Open sidebar
    const menuButton = page.locator('#btn-menu');
    await menuButton.click();
    
    // Check if sidebar has navigation items
    const sidebar = page.locator('#sb');
    await expect(sidebar).toBeAttached();
    
    // Check for common navigation items
    await expect(sidebar.locator('a[href="/dashboard/"]')).toBeVisible();
    await expect(sidebar.locator('a[href="/ui/team/managed-members.html"]')).toBeVisible();
    await expect(sidebar.locator('a[href="/ui/connections.html"]')).toBeVisible();
  });
});
