import { test, expect } from '@playwright/test';

test.describe('Connections Page Simple Test', () => {
  test('should test theme and sidebar step by step', async ({ page }) => {
    // Navigate to connections page
    await page.goto('/ui/connections.html');
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Initialize theme and shell
    await page.evaluate(() => {
      if (typeof TM !== 'undefined') {
        TM.initTheme();
        TM.initShell('connections');
      }
    });
    
    // Check initial state
    const initialState = await page.evaluate(() => {
      const sidebar = document.getElementById('sb');
      const menuButton = document.getElementById('btn-menu');
      
      return {
        sidebarExists: !!sidebar,
        sidebarClasses: sidebar ? sidebar.className : null,
        menuButtonExists: !!menuButton,
        themeClasses: document.documentElement.className
      };
    });
    
    console.log('Initial state:', initialState);
    
    // Test menu button click
    const menuButton = page.locator('#btn-menu');
    const sidebar = page.locator('#sb');
    
    // Click to open sidebar
    await menuButton.click();
    
    const afterFirstClick = await page.evaluate(() => {
      const sidebar = document.getElementById('sb');
      return {
        sidebarClasses: sidebar ? sidebar.className : null
      };
    });
    
    console.log('After first click:', afterFirstClick);
    
    // Wait a bit
    await page.waitForTimeout(1000);
    
    // Click to close sidebar
    await menuButton.click();
    
    const afterSecondClick = await page.evaluate(() => {
      const sidebar = document.getElementById('sb');
      return {
        sidebarClasses: sidebar ? sidebar.className : null
      };
    });
    
    console.log('After second click:', afterSecondClick);
    
    // Check final state
    const finalState = await page.evaluate(() => {
      const sidebar = document.getElementById('sb');
      return {
        sidebarClasses: sidebar ? sidebar.className : null,
        hasOpenClass: sidebar ? sidebar.classList.contains('open') : false
      };
    });
    
    console.log('Final state:', finalState);
    
    // The sidebar should not have the 'open' class after the second click
    expect(finalState.hasOpenClass).toBe(false);
  });
});
