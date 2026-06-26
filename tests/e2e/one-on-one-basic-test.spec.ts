import { test, expect } from '@playwright/test';

test.describe('1:1 Meetings Basic Test', () => {
  test('should create 1:1 meeting via API', async ({ page }) => {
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
    
    // 3. Create a 1:1 meeting via API
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const dateStr = futureDate.toISOString();
    const notes = `Test 1:1 meeting notes for ${uniqueName}`;
    
    const oneOnOneResponse = await page.request.post('http://localhost:3001/api/oneonones', {
      data: {
        memberId: createdMember.id,
        date: dateStr,
        notes: notes
      }
    });
    
    expect(oneOnOneResponse.status()).toBe(201);
    const oneOnOne = await oneOnOneResponse.json();
    console.log('Created 1:1 meeting:', oneOnOne.id);
    
    // 4. Verify the 1:1 was registered as activity for the managed member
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
});
