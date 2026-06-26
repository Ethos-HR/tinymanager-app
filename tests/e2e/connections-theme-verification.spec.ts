import { test, expect } from '@playwright/test';

test.describe('Connections Page Theme Verification', () => {
  test('should have proper light theme and working sidebar', async ({ page }) => {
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
    
    // Check if theme is working (should be light theme)
    const themeInfo = await page.evaluate(() => {
      const doc = document.documentElement;
      const computedStyle = getComputedStyle(doc);
      
      return {
        hasLightTheme: doc.classList.contains('theme-light'),
        hasDarkTheme: doc.classList.contains('theme-dark'),
        textColor: computedStyle.getPropertyValue('--text'),
        backgroundColor: computedStyle.getPropertyValue('--bg'),
        cardColor: computedStyle.getPropertyValue('--card'),
        systemPrefersDark: window.matchMedia('(prefers-color-scheme: dark)').matches,
        savedTheme: localStorage.getItem('tm_theme')
      };
    });
    
    console.log('Theme information:', themeInfo);
    
    // Verify light theme is applied
    expect(themeInfo.hasLightTheme).toBe(true);
    expect(themeInfo.hasDarkTheme).toBe(false);
    
    // Check if sidebar exists and works
    const sidebarInfo = await page.evaluate(() => {
      const sidebar = document.getElementById('sb');
      const menuButton = document.getElementById('btn-menu');
      
      return {
        sidebarExists: !!sidebar,
        menuButtonExists: !!menuButton,
        sidebarClasses: sidebar ? sidebar.className : null
      };
    });
    
    console.log('Sidebar information:', sidebarInfo);
    
    // Verify sidebar exists
    expect(sidebarInfo.sidebarExists).toBe(true);
    expect(sidebarInfo.menuButtonExists).toBe(true);
    
    // Test sidebar functionality
    const menuButton = page.locator('#btn-menu');
    const sidebar = page.locator('#sb');
    
    // Click to open sidebar
    await menuButton.click();
    await expect(sidebar).toHaveClass(/open/);
    
    // Click to close sidebar
    await menuButton.click();
    await expect(sidebar).not.toHaveClass(/open/);
  });
});
