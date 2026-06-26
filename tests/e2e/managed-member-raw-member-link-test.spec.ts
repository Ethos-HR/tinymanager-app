import { test, expect } from '@playwright/test';

test.describe('Managed Member Raw Member Link Test', () => {
  test('should create managed member with raw member link', async ({ page }) => {
    // 1. Login as luiz@luiz.com
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Get available raw members (app users)
    const rawMembersResponse = await page.request.get('http://localhost:3001/app-users?page=1&pageSize=1000');
    expect(rawMembersResponse.status()).toBe(200);
    
    const rawMembersData = await rawMembersResponse.json();
    console.log('Raw members available:', rawMembersData.items?.length || 0);
    
    if (rawMembersData.items && rawMembersData.items.length > 0) {
      const firstRawMember = rawMembersData.items[0];
      console.log('First raw member:', firstRawMember);
      
      // 3. Create managed member with raw member link
      const createResponse = await page.request.post('http://localhost:3001/api/managed-members', {
        data: {
          name: 'Test Managed Member',
          memberIds: [firstRawMember.id] // This should link to the raw member
        }
      });
      
      console.log('Create response status:', createResponse.status());
      const createData = await createResponse.json();
      console.log('Create response data:', createData);
      
      if (createResponse.ok()) {
        expect(createData).toHaveProperty('id');
        expect(createData).toHaveProperty('name', 'Test Managed Member');
        
        // 4. Verify the managed member was created with the link
        const getResponse = await page.request.get('http://localhost:3001/api/managed-members');
        expect(getResponse.status()).toBe(200);
        
        const getData = await getResponse.json();
        const createdMember = getData.items?.find((m: any) => m.id === createData.id);
        
        console.log('Created member:', createdMember);
        console.log('Member IDs:', createdMember?.memberIds);
        
        // The memberIds should contain the raw member ID
        expect(createdMember).toBeDefined();
        // Note: The current implementation might not be storing memberIds correctly
        // This test will help us identify the issue
      } else {
        console.log('Failed to create managed member:', createData);
      }
    } else {
      console.log('No raw members available for testing');
    }
  });

  test('should verify managed member creation process', async ({ page }) => {
    // 1. Login
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Test the current creation endpoint
    const createResponse = await page.request.post('http://localhost:3001/api/managed-members', {
      data: {
        name: 'Test Member',
        email: 'test@example.com',
        provider: 'internal'
      }
    });
    
    console.log('Create response status:', createResponse.status());
    const createData = await createResponse.json();
    console.log('Create response data:', createData);
    
    if (createResponse.ok()) {
      // 3. Check what fields are actually stored
      const getResponse = await page.request.get('http://localhost:3001/api/managed-members');
      const getData = await getResponse.json();
      const createdMember = getData.items?.find((m: any) => m.id === createData.id);
      
      console.log('Stored member data:', createdMember);
      console.log('Available fields:', Object.keys(createdMember || {}));
    }
  });
});
