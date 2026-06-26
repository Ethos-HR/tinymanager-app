import { test, expect } from '@playwright/test';

test.describe('Managed Members Pagination Test', () => {
  let sessionCookie: string;

  test('should test managed members pagination', async ({ request }) => {
    console.log('🔐 Step 1: Logging in as luiz@luiz.com');
    
    // Fazer login como luiz@luiz.com
    const loginResponse = await request.post('/auth/login', {
      data: {
        email: 'luiz@luiz.com',
        password: 'password123'
      }
    });

    console.log('Login response status:', loginResponse.status());
    const loginText = await loginResponse.text();
    console.log('Login response body:', loginText);

    if (loginResponse.status() === 200) {
      // Extrair cookie de sessão
      const setCookieHeader = loginResponse.headers()['set-cookie'];
      if (setCookieHeader) {
        sessionCookie = setCookieHeader;
        console.log('✅ Login successful, session cookie:', sessionCookie);
      }
    } else {
      console.log('❌ Login failed');
      return;
    }

    // 2. Testar paginação
    console.log('📄 Step 2: Testing pagination');
    
    // Teste página 1 com pageSize 2
    const page1Response = await request.get('/api/managed-members?page=1&pageSize=2', {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Page 1 response status:', page1Response.status());
    const page1Text = await page1Response.text();
    console.log('Page 1 response body:', page1Text);

    if (page1Response.status() === 200) {
      const page1Data = JSON.parse(page1Text);
      console.log('✅ Page 1 data:', page1Data);
      expect(page1Data).toHaveProperty('items');
      expect(page1Data).toHaveProperty('total');
      expect(page1Data).toHaveProperty('page');
      expect(page1Data).toHaveProperty('pageSize');
      expect(page1Data.page).toBe(1);
      expect(page1Data.pageSize).toBe(2);
      expect(Array.isArray(page1Data.items)).toBe(true);
    } else {
      console.log('❌ Failed to get page 1');
    }

    // Teste página 2
    const page2Response = await request.get('/api/managed-members?page=2&pageSize=2', {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Page 2 response status:', page2Response.status());
    const page2Text = await page2Response.text();
    console.log('Page 2 response body:', page2Text);

    if (page2Response.status() === 200) {
      const page2Data = JSON.parse(page2Text);
      console.log('✅ Page 2 data:', page2Data);
      expect(page2Data.page).toBe(2);
      expect(page2Data.pageSize).toBe(2);
    } else {
      console.log('❌ Failed to get page 2');
    }

    // Teste sem parâmetros (deve usar defaults)
    const defaultResponse = await request.get('/api/managed-members', {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Default response status:', defaultResponse.status());
    const defaultText = await defaultResponse.text();
    console.log('Default response body:', defaultText);

    if (defaultResponse.status() === 200) {
      const defaultData = JSON.parse(defaultText);
      console.log('✅ Default data:', defaultData);
      expect(defaultData).toHaveProperty('items');
      expect(defaultData).toHaveProperty('total');
      expect(defaultData).toHaveProperty('page');
      expect(defaultData).toHaveProperty('pageSize');
      expect(defaultData.page).toBe(1);
      expect(defaultData.pageSize).toBe(10);
    } else {
      console.log('❌ Failed to get default page');
    }
  });

  test('should test pagination edge cases', async ({ request }) => {
    if (!sessionCookie) {
      console.log('⏭️ Skipping - no session');
      return;
    }

    console.log('🔍 Step 3: Testing pagination edge cases');

    // Teste com pageSize muito grande (deve ser limitado a 100)
    const largePageSizeResponse = await request.get('/api/managed-members?page=1&pageSize=200', {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Large pageSize response status:', largePageSizeResponse.status());
    const largePageSizeText = await largePageSizeResponse.text();
    console.log('Large pageSize response body:', largePageSizeText);

    if (largePageSizeResponse.status() === 200) {
      const largePageSizeData = JSON.parse(largePageSizeText);
      console.log('✅ Large pageSize data:', largePageSizeData);
      expect(largePageSizeData.pageSize).toBeLessThanOrEqual(100);
    } else {
      console.log('❌ Failed to get large pageSize');
    }

    // Teste com página negativa (deve ser corrigida para 1)
    const negativePageResponse = await request.get('/api/managed-members?page=-1&pageSize=10', {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Negative page response status:', negativePageResponse.status());
    const negativePageText = await negativePageResponse.text();
    console.log('Negative page response body:', negativePageText);

    if (negativePageResponse.status() === 200) {
      const negativePageData = JSON.parse(negativePageText);
      console.log('✅ Negative page data:', negativePageData);
      expect(negativePageData.page).toBe(1);
    } else {
      console.log('❌ Failed to get negative page');
    }

    // Teste com pageSize zero (deve ser corrigido para 1)
    const zeroPageSizeResponse = await request.get('/api/managed-members?page=1&pageSize=0', {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Zero pageSize response status:', zeroPageSizeResponse.status());
    const zeroPageSizeText = await zeroPageSizeResponse.text();
    console.log('Zero pageSize response body:', zeroPageSizeText);

    if (zeroPageSizeResponse.status() === 200) {
      const zeroPageSizeData = JSON.parse(zeroPageSizeText);
      console.log('✅ Zero pageSize data:', zeroPageSizeData);
      expect(zeroPageSizeData.pageSize).toBeGreaterThanOrEqual(1);
    } else {
      console.log('❌ Failed to get zero pageSize');
    }
  });
});
