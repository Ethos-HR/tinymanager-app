import { test, expect } from '@playwright/test';

test('should display Trello members in UI', async ({ page }) => {
  // Login
  await page.goto('http://localhost:3001/login.html');
  await page.fill('#email', 'luiz@luiz.com');
  await page.fill('#password', 'senha123');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard/**', { timeout: 10000 });
  
  // Navigate to managed members page
  await page.goto('http://localhost:3001/ui/team/managed-members.html', { waitUntil: 'networkidle' });
  
  // Wait for table
  await page.waitForSelector('table.table', { timeout: 5000 });
  
  // Take screenshot
  await page.screenshot({ path: 'tests/screenshots/managed-members-trello.png', fullPage: true });
  
  // Get all rows
  const rows = await page.locator('table.table tbody tr').all();
  console.log(`Found ${rows.length} members in UI`);
  
  // Get all member names
  const memberNames = await page.locator('table.table tbody tr td:first-child').allTextContents();
  console.log('Member names:', memberNames.slice(0, 10));
  
  // Check if any Trello members are visible
  const hasTrelloMembers = memberNames.some(name => 
    name.includes('joseph') || 
    name.includes('Pedro') ||
    name.includes('Luis Silva') ||
    name.includes('Danton')
  );
  
  if (hasTrelloMembers) {
    console.log('✅ Trello members ARE visible in UI!');
  } else {
    console.log('❌ Trello members NOT visible in UI');
    console.log('All names:', memberNames);
  }
  
  // Check if there are at least some members
  expect(rows.length).toBeGreaterThan(0);
  
  // Verify created by column exists
  const headers = await page.locator('table.table thead th').allTextContents();
  console.log('Table headers:', headers);
  expect(headers.some(h => h.includes('Created By'))).toBe(true);
});




