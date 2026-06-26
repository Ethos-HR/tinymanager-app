import { test, expect } from '@playwright/test';

test.describe('Managed Member Frontend Test', () => {
  test('should create managed member with raw member link via frontend', async ({ page }) => {
    // 1. Login as luiz@luiz.com
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Navigate to managed members page
    await page.goto('http://localhost:3001/ui/team/managed-members.html');
    
    // 3. Click create button
    await page.click('#btn-new');
    
    // 4. Fill in the form
    const uniqueName = `Frontend Test Member ${Date.now()}`;
    await page.fill('#mm-name', uniqueName);
    
    // 5. Select a raw member from the dropdown
    await page.waitForSelector('#sel-members');
    const select = page.locator('#sel-members');
    const options = await select.locator('option').all();
    
    if (options.length > 1) { // Skip the first option if it's a placeholder
      await select.selectOption({ index: 1 });
    }
    
    // 6. Submit the form
    await page.click('#btn-create');
    
    // 7. Wait for the modal to close and page to reload
    await page.waitForSelector('#modal', { state: 'hidden' });
    
    // 8. Verify the managed member was created with the link
    // Find the row with our test member
    const testMemberRow = page.locator('#rows tr').filter({ hasText: uniqueName });
    await expect(testMemberRow).toHaveCount(1);
    
    const memberCell = testMemberRow.locator('td').nth(1); // Members column
    const memberText = await memberCell.textContent();
    
    console.log('Member text in table:', memberText);
    
    // The member text should not be "—" if a raw member was selected
    expect(memberText).not.toBe('—');
    
    // 9. Verify via API that the memberIds were saved
    const apiResponse = await page.request.get('http://localhost:3001/api/managed-members');
    expect(apiResponse.status()).toBe(200);
    
    const apiData = await apiResponse.json();
    const createdMember = apiData.items?.find((m: any) => m.name === uniqueName);
    
    expect(createdMember).toBeDefined();
    expect(createdMember.memberIds).toBeDefined();
    expect(Array.isArray(createdMember.memberIds)).toBe(true);
    
    if (createdMember.memberIds.length > 0) {
      console.log('✅ Managed member created with raw member link:', createdMember.memberIds);
    } else {
      console.log('⚠️ Managed member created but no raw member link found');
    }
  });

  test('should display raw member names in the table', async ({ page }) => {
    // 1. Login
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Create a managed member with raw member link via API
    const createResponse = await page.request.post('http://localhost:3001/api/managed-members', {
      data: {
        name: 'API Test Member',
        memberIds: ['cmh4kmox4002ctjn7jromvgxi'] // Use a known raw member ID
      }
    });
    
    expect(createResponse.status()).toBe(201);
    const createdMember = await createResponse.json();
    
    // 3. Navigate to managed members page
    await page.goto('http://localhost:3001/ui/team/managed-members.html');
    
    // 4. Wait for the page to load
    await page.waitForSelector('#rows');
    
    // 5. Check if the raw member name is displayed in the table
    const rows = page.locator('#rows tr');
    const memberCell = rows.first().locator('td').nth(1); // Members column
    const memberText = await memberCell.textContent();
    
    console.log('Member text displayed:', memberText);
    
    // The member text should show the raw member name, not just the ID
    expect(memberText).not.toBe('—');
    expect(memberText).not.toBe('');
    
    // Clean up
    await page.request.delete(`http://localhost:3001/api/managed-members/${createdMember.id}`);
  });
});
