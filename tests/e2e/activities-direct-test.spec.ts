import { test, expect } from '@playwright/test';

test.describe('Activities Direct API Test', () => {
  test('should return activities for a member using direct API calls', async ({ page }) => {
    // 1. Login via API
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    const loginData = await loginResponse.json();
    expect(loginData.ok).toBe(true);
    
    // 2. Test the activities endpoint
    const response = await page.request.get('http://localhost:3001/activities/raw-member?memberId=68b843856a3ffbd0c74a1e01');
    
    expect(response.status()).toBe(200);
    
    const data = await response.json();
    
    // Verify the response structure
    expect(data).toHaveProperty('items');
    expect(data).toHaveProperty('total');
    expect(data).toHaveProperty('page');
    expect(data).toHaveProperty('pageSize');
    expect(data).toHaveProperty('memberName');
    
    // Verify we have activities
    expect(data.items).toBeInstanceOf(Array);
    expect(data.items.length).toBeGreaterThan(0);
    expect(data.total).toBeGreaterThan(0);
    expect(data.memberName).toBe('Luis Silva');
    
    // Verify activity structure
    if (data.items.length > 0) {
      const activity = data.items[0];
      expect(activity).toHaveProperty('id');
      expect(activity).toHaveProperty('type');
      expect(activity).toHaveProperty('date');
      expect(activity).toHaveProperty('text');
      // Note: source field may not be present if provider is not set in the database
    }
    
    console.log(`✅ Found ${data.items.length} activities for member ${data.memberName}`);
    console.log(`📊 Total: ${data.total}, Page: ${data.page}, PageSize: ${data.pageSize}`);
  });

  test('should handle pagination correctly', async ({ page }) => {
    // 1. Login via API
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Test pagination
    const response1 = await page.request.get('http://localhost:3001/activities/raw-member?memberId=68b843856a3ffbd0c74a1e01&page=1&pageSize=10');
    const data1 = await response1.json();
    
    expect(response1.status()).toBe(200);
    expect(data1.items.length).toBeLessThanOrEqual(10);
    expect(data1.page).toBe(1);
    expect(data1.pageSize).toBe(10);
    
    // 3. Test second page
    const response2 = await page.request.get('http://localhost:3001/activities/raw-member?memberId=68b843856a3ffbd0c74a1e01&page=2&pageSize=10');
    const data2 = await response2.json();
    
    expect(response2.status()).toBe(200);
    expect(data2.page).toBe(2);
    expect(data2.pageSize).toBe(10);
    
    console.log(`✅ Page 1: ${data1.items.length} items, Page 2: ${data2.items.length} items`);
  });

  test('should return 401 for unauthenticated requests', async ({ page }) => {
    // Test without login
    const response = await page.request.get('http://localhost:3001/activities/raw-member?memberId=68b843856a3ffbd0c74a1e01');
    
    expect(response.status()).toBe(401);
    
    const data = await response.json();
    expect(data).toHaveProperty('error', 'AUTH_REQUIRED');
  });

  test('should return 400 for missing memberId', async ({ page }) => {
    // 1. Login via API
    const loginResponse = await page.request.post('http://localhost:3001/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Test without memberId
    const response = await page.request.get('http://localhost:3001/activities/raw-member');
    
    expect(response.status()).toBe(400);
    
    const data = await response.json();
    expect(data).toHaveProperty('error', 'memberId required');
  });
});
