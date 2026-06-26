import { test, expect } from '@playwright/test';

test.describe('Managed Members Edit and Delete Test', () => {
  test('should edit managed member', async ({ page }) => {
    // 1. Login as luiz@luiz.com
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Create a managed member first
    const uniqueName = `Test Member for Edit ${Date.now()}`;
    const createResponse = await page.request.post('http://localhost:3001/api/managed-members', {
      data: {
        name: uniqueName,
        memberIds: ['cmh4kmox4002ctjn7jromvgxi'] // Use a known raw member ID
      }
    });
    
    expect(createResponse.status()).toBe(201);
    const createdMember = await createResponse.json();
    console.log('Created member for edit:', createdMember.id);
    
    // 3. Navigate to managed members page
    await page.goto('http://localhost:3001/ui/team/managed-members.html');
    
    // 4. Wait for the page to load
    await page.waitForSelector('#rows');
    
    // 5. Find the edit button for our test member
    const editButton = page.locator(`button[data-edit="${createdMember.id}"]`);
    await expect(editButton).toBeVisible();
    
    // 6. Click edit button
    await editButton.click();
    
    // 7. Wait for modal to open
    await page.waitForSelector('#modal', { state: 'visible' });
    
    // 8. Verify modal title
    const modalTitle = page.locator('#modalTitle');
    await expect(modalTitle).toHaveText('Edit Managed Member');
    
    // 9. Verify name field is disabled
    const nameInput = page.locator('#mm-name');
    await expect(nameInput).toBeDisabled();
    
    // 10. Verify button text is UPDATE
    const updateButton = page.locator('#btn-create');
    await expect(updateButton).toHaveText('UPDATE');
    
    // 11. Select different raw members
    const memberSelect = page.locator('#sel-members');
    await memberSelect.selectOption(['cmh4kmox4002ctjn7jromvgxi', 'cmh4kmox3002atjn7tdxc9p1i']);
    
    // 12. Click update button
    await updateButton.click();
    
    // 13. Wait for modal to close
    await page.waitForSelector('#modal', { state: 'hidden' });
    
    // 14. Verify the member was updated by checking the table
    const memberRow = page.locator(`tr:has-text("${uniqueName}")`);
    await expect(memberRow).toBeVisible();
    
    // 15. Verify the memberIds were updated via API
    const getResponse = await page.request.get(`http://localhost:3001/api/managed-members/${createdMember.id}`);
    expect(getResponse.status()).toBe(200);
    const updatedMember = await getResponse.json();
    expect(updatedMember.memberIds).toContain('cmh4kmox4002ctjn7jromvgxi');
    expect(updatedMember.memberIds).toContain('cmh4kmox3002atjn7tdxc9p1i');
    
    console.log('✅ Managed member edited successfully');
    
    // Clean up
    await page.request.delete(`http://localhost:3001/api/managed-members/${createdMember.id}`);
  });

  test('should delete managed member', async ({ page }) => {
    // 1. Login as luiz@luiz.com
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Create a managed member first
    const uniqueName = `Test Member for Delete ${Date.now()}`;
    const createResponse = await page.request.post('http://localhost:3001/api/managed-members', {
      data: {
        name: uniqueName,
        memberIds: ['cmh4kmox4002ctjn7jromvgxi']
      }
    });
    
    expect(createResponse.status()).toBe(201);
    const createdMember = await createResponse.json();
    console.log('Created member for delete:', createdMember.id);
    
    // 3. Navigate to managed members page
    await page.goto('http://localhost:3001/ui/team/managed-members.html');
    
    // 4. Wait for the page to load
    await page.waitForSelector('#rows');
    
    // 5. Find the delete button for our test member
    const deleteButton = page.locator(`button[data-del="${createdMember.id}"]`);
    await expect(deleteButton).toBeVisible();
    
    // 6. Handle confirmation dialog before clicking
    page.on('dialog', async dialog => {
      expect(dialog.message()).toBe('Delete this managed member?');
      await dialog.accept();
    });
    
    // 7. Click delete button
    await deleteButton.click();
    
    // 8. Wait for the member to be removed from the table
    await page.waitForTimeout(2000); // Wait for the page to reload
    await expect(deleteButton).not.toBeVisible();
    
    // 9. Verify the member was deleted via API
    const getResponse = await page.request.get(`http://localhost:3001/api/managed-members/${createdMember.id}`);
    expect(getResponse.status()).toBe(404);
    
    console.log('✅ Managed member deleted successfully');
  });

  test('should cancel delete operation', async ({ page }) => {
    // 1. Login as luiz@luiz.com
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Create a managed member first
    const uniqueName = `Test Member for Cancel Delete ${Date.now()}`;
    const createResponse = await page.request.post('http://localhost:3001/api/managed-members', {
      data: {
        name: uniqueName,
        memberIds: ['cmh4kmox4002ctjn7jromvgxi']
      }
    });
    
    expect(createResponse.status()).toBe(201);
    const createdMember = await createResponse.json();
    console.log('Created member for cancel delete:', createdMember.id);
    
    // 3. Navigate to managed members page
    await page.goto('http://localhost:3001/ui/team/managed-members.html');
    
    // 4. Wait for the page to load
    await page.waitForSelector('#rows');
    
    // 5. Find the delete button for our test member
    const deleteButton = page.locator(`button[data-del="${createdMember.id}"]`);
    await expect(deleteButton).toBeVisible();
    
    // 6. Click delete button
    await deleteButton.click();
    
    // 7. Cancel confirmation dialog
    page.on('dialog', async dialog => {
      expect(dialog.message()).toBe('Delete this managed member?');
      await dialog.dismiss();
    });
    
    // 8. Verify the member still exists
    await expect(deleteButton).toBeVisible();
    
    // 9. Verify the member still exists via API
    const getResponse = await page.request.get(`http://localhost:3001/api/managed-members/${createdMember.id}`);
    expect(getResponse.status()).toBe(200);
    
    console.log('✅ Delete operation cancelled successfully');
    
    // Clean up
    await page.request.delete(`http://localhost:3001/api/managed-members/${createdMember.id}`);
  });

  test('should show edit and delete buttons in table', async ({ page }) => {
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
    
    // 3. Wait for the page to load
    await page.waitForSelector('#rows');
    
    // 4. Check if there are any managed members
    const rows = page.locator('#rows tr');
    const rowCount = await rows.count();
    
    if (rowCount > 0) {
      // 5. Check that each row has edit, activities, and delete buttons
      for (let i = 0; i < rowCount; i++) {
        const row = rows.nth(i);
        const editButton = row.locator('button[data-edit]');
        const activitiesButton = row.locator('button[data-activities]');
        const deleteButton = row.locator('button[data-del]');
        
        await expect(editButton).toBeVisible();
        await expect(activitiesButton).toBeVisible();
        await expect(deleteButton).toBeVisible();
        
        // Check button titles
        await expect(editButton).toHaveAttribute('title', 'Edit managed member');
        await expect(activitiesButton).toHaveAttribute('title', 'Show activities');
        await expect(deleteButton).toHaveAttribute('title', 'Delete managed member');
      }
      
      console.log('✅ All action buttons are present and correctly labeled');
    } else {
      console.log('ℹ️ No managed members found to test buttons');
    }
  });
});
