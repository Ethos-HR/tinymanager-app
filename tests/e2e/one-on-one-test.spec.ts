import { test, expect } from '@playwright/test';

test.describe('1:1 Meetings Test', () => {
  test('should create 1:1 meeting and register as activity', async ({ page }) => {
    // Listen for console messages
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', err => console.log('PAGE ERROR:', err));
    
    // 1. Login as luiz@luiz.com
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Create a managed member first
    const uniqueName = `Test Member for 1:1 ${Date.now()}`;
    const createResponse = await page.request.post('http://localhost:3001/api/managed-members', {
      data: {
        name: uniqueName,
        memberIds: ['cmh4kmox4002ctjn7jromvgxi']
      }
    });
    
    expect(createResponse.status()).toBe(201);
    const createdMember = await createResponse.json();
    console.log('Created member for 1:1:', createdMember.id);
    
    // 3. Navigate to 1:1 meetings page
    await page.goto('http://localhost:3001/ui/team/oneonones.html');
    
    // 4. Wait for the page to load
    await page.waitForSelector('h2');
    
    // Wait for the table rows to load (indicates loadList() has run)
    await page.waitForSelector('#rows', { state: 'attached' });
    
    // 5. Verify the page title and CREATE button
    const title = page.locator('h2');
    await expect(title).toHaveText('1 on 1');
    
    const createButton = page.locator('button[data-i18n="new"]');
    await expect(createButton).toHaveText('New');
    
    // 5.5. Check if managed members API is working
    const membersResponse = await page.request.get('http://localhost:3001/api/managed-members');
    const membersData = await membersResponse.json();
    console.log('Managed members API response:', membersData);
    console.log('Total managed members:', membersData.items?.length || 0);
    
    // 6. Click CREATE button
    await createButton.click();
    
    // 7. Wait for modal to open
    const modal = page.locator('#modal');
    await page.waitForFunction(() => {
      const modal = document.getElementById('modal');
      return modal && modal.style.display === 'flex';
    }, { timeout: 5000 });
    
    await expect(modal).toHaveCSS('display', 'flex');
    
    // 8. Verify modal title
    const modalTitle = page.locator('#modalTitle');
    await expect(modalTitle).toHaveText('New 1 on 1');
    
    // 9. Fill in the form
    const memberSelect = page.locator('#member');
    
    // Wait for the select to have at least one option (populated by openModal)
    await page.waitForFunction(() => {
      const select = document.getElementById('member') as HTMLSelectElement;
      return select && select.options.length > 0;
    }, { timeout: 5000 });
    
    // Check if the select has options
    const options = await memberSelect.locator('option').count();
    console.log('Number of options in select:', options);
    
    await memberSelect.selectOption(createdMember.id);
    
    const dateInput = page.locator('#date');
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7); // 7 days from now
    const dateStr = futureDate.toISOString().slice(0, 16);
    await dateInput.fill(dateStr);
    
    const notesInput = page.locator('#notes');
    const notes = `Test 1:1 meeting notes for ${uniqueName}`;
    await notesInput.fill(notes);
    
    // 10. Save the 1:1
    const saveButton = page.locator('button[onclick="save()"]');
    await saveButton.click();
    
    // 11. Wait for modal to close
    await page.waitForSelector('#modal', { state: 'hidden' });
    
    // 12. Verify the 1:1 was created by checking the table
    const memberRow = page.locator(`tr:has-text("${uniqueName}")`);
    await expect(memberRow).toBeVisible();
    
    // 13. Verify the 1:1 was registered as activity for the managed member
    const activitiesResponse = await page.request.get(`http://localhost:3001/api/managed-members/${createdMember.id}/actions`);
    expect(activitiesResponse.status()).toBe(200);
    const activities = await activitiesResponse.json();
    
    // Look for the 1:1 activity
    const oneOnOneActivity = activities.items.find((activity: any) => 
      activity.type === 'one_on_one' && 
      activity.description.includes('1:1 meeting scheduled')
    );
    
    expect(oneOnOneActivity).toBeDefined();
    expect(oneOnOneActivity.description).toContain('1:1 meeting scheduled');
    expect(oneOnOneActivity.metadata).toHaveProperty('oneOnOneId');
    expect(oneOnOneActivity.metadata).toHaveProperty('scheduledDate');
    expect(oneOnOneActivity.metadata.notes).toBe(notes);
    
    console.log('✅ 1:1 meeting created and registered as activity successfully');
    
    // Clean up - delete the managed member
    await page.request.delete(`http://localhost:3001/api/managed-members/${createdMember.id}`);
  });

  test('should show internationalized labels', async ({ page }) => {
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
    
    // 4. Verify internationalized elements
    const title = page.locator('h2[data-i18n="oneon1.title"]');
    await expect(title).toBeVisible();
    
    const createButton = page.locator('button[data-i18n="new"]');
    await expect(createButton).toBeVisible();
    
    // 5. Check table headers
    const memberHeader = page.locator('th[data-i18n="member"]');
    await expect(memberHeader).toBeVisible();
    
    const dateHeader = page.locator('th[data-i18n="date"]');
    await expect(dateHeader).toBeVisible();
    
    const notesHeader = page.locator('th[data-i18n="notes"]');
    await expect(notesHeader).toBeVisible();
    
    const createdByHeader = page.locator('th[data-i18n="created_by"]');
    await expect(createdByHeader).toBeVisible();
    
    const actionsHeader = page.locator('th[data-i18n="actions"]');
    await expect(actionsHeader).toBeVisible();
    
    console.log('✅ All internationalized elements are present');
  });

  test('should open modal with correct form fields', async ({ page }) => {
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
    
    // 4. Click CREATE button
    const createButton = page.locator('button[data-i18n="new"]');
    await createButton.click();
    
    // 5. Wait for modal to open
    await page.waitForSelector('#modal', { state: 'visible' });
    
    // 6. Verify modal form elements
    const modalTitle = page.locator('#modalTitle');
    await expect(modalTitle).toHaveText('New 1 on 1');
    
    const memberSelect = page.locator('#member');
    await expect(memberSelect).toBeVisible();
    
    const dateInput = page.locator('#date');
    await expect(dateInput).toBeVisible();
    await expect(dateInput).toHaveAttribute('type', 'datetime-local');
    
    const notesInput = page.locator('#notes');
    await expect(notesInput).toBeVisible();
    
    const cancelButton = page.locator('button[data-i18n="cancel"]');
    await expect(cancelButton).toHaveText('Cancel');
    
    const saveButton = page.locator('button[data-i18n="save"]');
    await expect(saveButton).toHaveText('Save');
    
    console.log('✅ Modal form elements are correctly displayed');
  });
});
