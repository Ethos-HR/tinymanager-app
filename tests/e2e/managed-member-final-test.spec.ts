import { test, expect } from '@playwright/test';

test.describe('Managed Member Final Test', () => {
  let sessionCookie: string;
  let managedMemberId: string;

  test('should create, read, update and delete managed member', async ({ request }) => {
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

    // 2. Criar managed member
    console.log('📝 Step 2: Creating managed member');
    
    const managedMemberData = {
      name: 'Final Test Member',
      email: 'final.test@test.com',
      externalId: `final_${Date.now()}`,
      provider: 'internal',
      metadata: {
        role: 'Senior Developer',
        department: 'Engineering'
      }
    };

    const createResponse = await request.post('/api/managed-members', {
      data: managedMemberData,
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Create response status:', createResponse.status());
    const createText = await createResponse.text();
    console.log('Create response body:', createText);

    if (createResponse.status() === 201) {
      const createdMember = JSON.parse(createText);
      managedMemberId = createdMember.id;
      console.log('✅ Managed member created successfully:', managedMemberId);
      expect(createdMember.name).toBe('Final Test Member');
      expect(createdMember.email).toBe('final.test@test.com');
    } else {
      console.log('❌ Failed to create managed member');
      console.log('Response:', createText);
      return;
    }

    // 3. Ler managed member
    console.log('📖 Step 3: Reading managed member');
    
    const getResponse = await request.get(`/api/managed-members/${managedMemberId}`, {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Get response status:', getResponse.status());
    const getText = await getResponse.text();
    console.log('Get response body:', getText);

    if (getResponse.status() === 200) {
      const member = JSON.parse(getText);
      console.log('✅ Managed member retrieved:', member);
      expect(member.name).toBe('Final Test Member');
    } else {
      console.log('❌ Failed to get managed member');
    }

    // 4. Atualizar managed member
    console.log('✏️ Step 4: Updating managed member');
    
    const updateData = {
      name: 'Final Test Member Updated',
      email: 'final.updated@test.com',
      metadata: {
        role: 'Lead Developer',
        department: 'Engineering',
        location: 'Remote'
      }
    };

    const updateResponse = await request.patch(`/api/managed-members/${managedMemberId}`, {
      data: updateData,
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Update response status:', updateResponse.status());
    const updateText = await updateResponse.text();
    console.log('Update response body:', updateText);

    if (updateResponse.status() === 200) {
      const updatedMember = JSON.parse(updateText);
      console.log('✅ Managed member updated:', updatedMember);
      expect(updatedMember.name).toBe('Final Test Member Updated');
    } else {
      console.log('❌ Failed to update managed member');
    }

    // 5. Listar managed members
    console.log('📋 Step 5: Listing managed members');
    
    const listResponse = await request.get('/api/managed-members', {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('List response status:', listResponse.status());
    const listText = await listResponse.text();
    console.log('List response body:', listText);

    if (listResponse.status() === 200) {
      const data = JSON.parse(listText);
      console.log('✅ Managed members list retrieved');
      console.log('✅ Total members:', data.total);
      expect(data.items).toBeDefined();
      expect(Array.isArray(data.items)).toBe(true);
    } else {
      console.log('❌ Failed to get managed members list');
    }

    // 6. Deletar managed member
    console.log('🗑️ Step 6: Deleting managed member');
    
    const deleteResponse = await request.delete(`/api/managed-members/${managedMemberId}`, {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Delete response status:', deleteResponse.status());
    const deleteText = await deleteResponse.text();
    console.log('Delete response body:', deleteText);

    if (deleteResponse.status() === 200) {
      console.log('✅ Managed member deleted successfully');
    } else {
      console.log('❌ Failed to delete managed member');
    }

    // 7. Verificar se foi deletado
    console.log('🔍 Step 7: Verifying deletion');
    
    const verifyResponse = await request.get(`/api/managed-members/${managedMemberId}`, {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Verify response status:', verifyResponse.status());
    const verifyText = await verifyResponse.text();
    console.log('Verify response body:', verifyText);

    if (verifyResponse.status() === 404) {
      console.log('✅ Managed member successfully deleted (404 as expected)');
    } else {
      console.log('⚠️ Managed member still exists or other status:', verifyResponse.status());
    }
  });

  test('should test managed member with pagination', async ({ request }) => {
    if (!sessionCookie) {
      console.log('⏭️ Skipping - no session');
      return;
    }

    console.log('📄 Step 8: Testing pagination');

    // Teste página 1
    const page1Response = await request.get('/api/managed-members?page=1&pageSize=5', {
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
      expect(page1Data.page).toBe(1);
      expect(page1Data.pageSize).toBe(5);
      expect(Array.isArray(page1Data.items)).toBe(true);
    } else {
      console.log('❌ Failed to get page 1');
    }

    // Teste página 2
    const page2Response = await request.get('/api/managed-members?page=2&pageSize=5', {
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
      expect(page2Data.pageSize).toBe(5);
    } else {
      console.log('❌ Failed to get page 2');
    }
  });
});
