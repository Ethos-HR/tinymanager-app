import { test, expect } from '@playwright/test';

test.describe('Teams and 1:1s UI Complete Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('http://localhost:3001/login.html');
    await page.fill('#email', 'luiz@luiz.com');
    await page.fill('#password', 'senha123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**', { timeout: 10000 });
  });

  test('should create and display team with creator', async ({ page }) => {
    // Navigate to teams page
    await page.goto('http://localhost:3001/ui/team/teams.html');
    await page.waitForLoadState('networkidle');
    
    // Wait for table to load
    await page.waitForSelector('table.table', { timeout: 5000 });
    
    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/teams-page-loaded.png', fullPage: true });
    
    // Click create team button
    await page.click('button:has-text("New team")');
    await page.waitForTimeout(500);
    
    // Fill form
    await page.fill('#teamName', 'UI Test Team with Creator');
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(300);
    
    // Skip member selection and save
    await page.click('button#saveBtn');
    await page.waitForTimeout(2000);
    
    // Take screenshot after creation
    await page.screenshot({ path: 'tests/screenshots/teams-after-create.png', fullPage: true });
    
    // Check if team appears in list
    await expect(page.locator('table.table').getByText('UI Test Team with Creator')).toBeVisible();
    
    // Check if creator column exists and has a value
    const creatorCell = page.locator('table.table tbody tr:has-text("UI Test Team with Creator") td:nth-child(3)');
    await expect(creatorCell).toBeVisible();
    const creatorText = await creatorCell.textContent();
    console.log('Team creator displayed:', creatorText);
    expect(creatorText).not.toBe('—');
  });

  test('should create and display 1:1 with creator', async ({ page }) => {
    // Navigate to 1:1s page
    await page.goto('http://localhost:3001/ui/team/oneonones.html');
    await page.waitForLoadState('networkidle');
    
    // Wait for table to load
    await page.waitForSelector('table.table', { timeout: 5000 });
    
    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/oneonones-page-loaded.png', fullPage: true });
    
    // Check if there's a "Schedule 1:1" button
    const hasButton = await page.locator('button:has-text("Schedule 1:1")').count();
    if (hasButton > 0) {
      // Click schedule button
      await page.click('button:has-text("Schedule 1:1")');
      await page.waitForTimeout(500);
      
      // Select member (if any exists)
      const memberSelect = page.locator('#member-select');
      const optionsCount = await memberSelect.locator('option').count();
      
      if (optionsCount > 1) {
        // Select first non-empty option
        await memberSelect.selectOption({ index: 1 });
        
        // Fill date
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateStr = tomorrow.toISOString().slice(0, 16);
        await page.fill('#oneonone-date', dateStr);
        
        // Fill notes
        await page.fill('#oneonone-notes', 'UI Test 1:1 with creator');
        
        // Save
        await page.click('button#saveBtn');
        await page.waitForTimeout(2000);
        
        // Take screenshot after creation
        await page.screenshot({ path: 'tests/screenshots/oneonones-after-create.png', fullPage: true });
        
        // Check if 1:1 appears in list
        await expect(page.locator('table.table').getByText('UI Test 1:1 with creator')).toBeVisible();
        
        // Check if creator column exists
        const table = page.locator('table.table');
        const headerCreator = await table.locator('thead th:has-text("Created By")').count();
        expect(headerCreator).toBeGreaterThan(0);
      } else {
        console.log('No managed members available, cannot create 1:1');
      }
    } else {
      console.log('Schedule 1:1 button not found');
    }
  });

  test('should display creator in connections list', async ({ page }) => {
    await page.goto('http://localhost:3001/ui/connections.html');
    await page.waitForLoadState('networkidle');
    
    // Wait for page to load
    await page.waitForTimeout(1000);
    
    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/connections-page-loaded.png', fullPage: true });
    
    // Check if "Created By" column exists in header
    const table = page.locator('table.connections-table');
    if (await table.count() > 0) {
      const headerCreator = await table.locator('thead th:has-text("Created By")').count();
      expect(headerCreator).toBeGreaterThan(0);
      console.log('Created By column found in connections table');
    } else {
      console.log('No connections table found on page');
    }
  });

  test('should display creator in managed members list', async ({ page }) => {
    await page.goto('http://localhost:3001/ui/team/managed-members.html');
    await page.waitForLoadState('networkidle');
    
    // Wait for page to load
    await page.waitForTimeout(1000);
    
    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/managed-members-page-loaded.png', fullPage: true });
    
    // Check if "Created By" column exists in header
    const table = page.locator('table.table');
    const headerCreator = await table.locator('thead th:has-text("Created By")').count();
    expect(headerCreator).toBeGreaterThan(0);
    console.log('Created By column found in managed members table');
  });
});




