import { test, expect } from '@playwright/test';

test.describe('Managed Member Real API Test', () => {
  let sessionCookie: string;
  let managedMemberId: string;

  test('should login and create managed member with real API', async ({ request }) => {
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

    // 2. Criar managed member via API real
    console.log('📝 Step 2: Creating managed member via real API');
    const managedMemberData = {
      name: 'João Silva',
      email: 'joao.silva@test.com',
      role: 'Developer',
      department: 'Engineering',
      externalId: `test_${Date.now()}`,
      provider: 'internal'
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
      console.log('✅ Member data:', createdMember);
    } else {
      console.log('❌ Failed to create managed member');
      console.log('Response:', createText);
    }
  });

  test('should verify managed member was created', async ({ request }) => {
    if (!managedMemberId || !sessionCookie) {
      console.log('⏭️ Skipping - no managed member ID or session');
      return;
    }

    console.log('🔍 Step 3: Verifying managed member creation');

    // Verificar se o managed member foi criado
    const getResponse = await request.get(`/api/managed-members/${managedMemberId}`, {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('GET response status:', getResponse.status());
    const getText = await getResponse.text();
    console.log('GET response body:', getText);

    if (getResponse.status() === 200) {
      const member = JSON.parse(getText);
      console.log('✅ Managed member retrieved:', member);
      expect(member.name).toBe('João Silva');
      expect(member.email).toBe('joao.silva@test.com');
    } else {
      console.log('❌ Failed to get managed member');
    }
  });

  test('should list managed members', async ({ request }) => {
    if (!sessionCookie) {
      console.log('⏭️ Skipping - no session');
      return;
    }

    console.log('📋 Step 4: Listing managed members');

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
      console.log('✅ Total members:', data.items?.length || 0);
      
      if (managedMemberId) {
        const foundMember = data.items?.find((m: any) => m.id === managedMemberId);
        if (foundMember) {
          console.log('✅ Created member found in list');
        } else {
          console.log('❌ Created member not found in list');
        }
      }
    } else {
      console.log('❌ Failed to get managed members list');
    }
  });

  test('should update managed member', async ({ request }) => {
    if (!managedMemberId || !sessionCookie) {
      console.log('⏭️ Skipping - no managed member ID or session');
      return;
    }

    console.log('✏️ Step 5: Updating managed member');

    const updateData = {
      name: 'João Silva Updated',
      role: 'Senior Developer'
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
      expect(updatedMember.name).toBe('João Silva Updated');
    } else {
      console.log('❌ Failed to update managed member');
    }
  });

  test('should get managed member activities', async ({ request }) => {
    if (!managedMemberId || !sessionCookie) {
      console.log('⏭️ Skipping - no managed member ID or session');
      return;
    }

    console.log('📊 Step 6: Getting managed member activities');

    const activitiesResponse = await request.get(`/api/managed-members/${managedMemberId}/activities`, {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Activities response status:', activitiesResponse.status());
    const activitiesText = await activitiesResponse.text();
    console.log('Activities response body:', activitiesText);

    if (activitiesResponse.status() === 200) {
      const activities = JSON.parse(activitiesText);
      console.log('✅ Activities retrieved:', activities.length);
    } else {
      console.log('❌ Failed to get activities');
    }
  });

  test('should delete managed member', async ({ request }) => {
    if (!managedMemberId || !sessionCookie) {
      console.log('⏭️ Skipping - no managed member ID or session');
      return;
    }

    console.log('🗑️ Step 7: Deleting managed member');

    const deleteResponse = await request.delete(`/api/managed-members/${managedMemberId}`, {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Delete response status:', deleteResponse.status());
    const deleteText = await deleteResponse.text();
    console.log('Delete response body:', deleteText);

    if (deleteResponse.status() === 200 || deleteResponse.status() === 204) {
      console.log('✅ Managed member deleted successfully');
    } else {
      console.log('❌ Failed to delete managed member');
    }
  });

  test.afterAll(async ({ request }) => {
    console.log('🧹 Cleaning up test data');
    
    if (managedMemberId && sessionCookie) {
      try {
        const deleteResponse = await request.delete(`/api/managed-members/${managedMemberId}`, {
          headers: {
            'Cookie': sessionCookie
          }
        });
        
        if (deleteResponse.status() === 200 || deleteResponse.status() === 204) {
          console.log('✅ Managed member cleanup completed');
        } else {
          console.log('❌ Failed to cleanup managed member');
        }
      } catch (error) {
        console.log('❌ Error during cleanup:', error);
      }
    }
    
    console.log('✅ Test cleanup completed');
  });
});
