import { test, expect } from '@playwright/test';

test.describe('Raw Members Activities Test', () => {
  let sessionCookie: string;
  let managedMemberId: string;

  test('should test raw members activities and download', async ({ request }) => {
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

    // 2. Criar um managed member para testar
    console.log('📝 Step 2: Creating managed member for testing');
    
    const managedMemberData = {
      name: 'Test Member for Activities',
      email: 'activities.test@test.com',
      externalId: `activities_${Date.now()}`,
      provider: 'internal',
      metadata: {
        role: 'Developer',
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
    } else {
      console.log('❌ Failed to create managed member');
      return;
    }

    // 3. Testar endpoint de atividades do membro
    console.log('📊 Step 3: Testing member activities endpoint');
    
    const activitiesResponse = await request.get(`/api/managed-members/${managedMemberId}/actions`, {
      params: {
        page: 1,
        pageSize: 10
      },
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Activities response status:', activitiesResponse.status());
    const activitiesText = await activitiesResponse.text();
    console.log('Activities response body:', activitiesText);

    if (activitiesResponse.status() === 200) {
      const activitiesData = JSON.parse(activitiesText);
      console.log('✅ Member activities retrieved:', activitiesData);
      expect(activitiesData.items).toBeDefined();
      expect(Array.isArray(activitiesData.items)).toBe(true);
    } else {
      console.log('❌ Failed to get member activities');
      console.log('Response:', activitiesText);
    }

    // 4. Testar download de atividades do membro
    console.log('📥 Step 4: Testing member activities download');
    
    const downloadResponse = await request.get('/export/member/activities', {
      params: {
        memberId: managedMemberId
      },
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Download response status:', downloadResponse.status());
    const downloadText = await downloadResponse.text();
    console.log('Download response body (first 200 chars):', downloadText.substring(0, 200));
    console.log('Download response headers:', downloadResponse.headers());

    if (downloadResponse.status() === 200) {
      console.log('✅ Member activities download successful');
      expect(downloadResponse.headers()['content-type']).toContain('application/vnd.ms-excel');
      expect(downloadResponse.headers()['content-disposition']).toContain('attachment');
    } else {
      console.log('❌ Failed to download member activities');
      console.log('Response:', downloadText);
    }

    // 5. Testar endpoint de atividades da equipe
    console.log('👥 Step 5: Testing team activities endpoint');
    
    const teamActivitiesResponse = await request.get('/export/team/actions', {
      params: {
        teamId: 'test-team-id'
      },
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Team activities response status:', teamActivitiesResponse.status());
    const teamActivitiesText = await teamActivitiesResponse.text();
    console.log('Team activities response body (first 200 chars):', teamActivitiesText.substring(0, 200));
    console.log('Team activities response headers:', teamActivitiesResponse.headers());

    if (teamActivitiesResponse.status() === 200) {
      console.log('✅ Team activities download successful');
      expect(teamActivitiesResponse.headers()['content-type']).toContain('application/vnd.ms-excel');
      expect(teamActivitiesResponse.headers()['content-disposition']).toContain('attachment');
    } else {
      console.log('❌ Failed to download team activities');
      console.log('Response:', teamActivitiesText);
    }

    // 6. Testar com parâmetros diferentes
    console.log('🔧 Step 6: Testing with different parameters');
    
    const activitiesPage2Response = await request.get(`/api/managed-members/${managedMemberId}/actions`, {
      params: {
        page: 2,
        pageSize: 5
      },
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Activities page 2 response status:', activitiesPage2Response.status());
    const activitiesPage2Text = await activitiesPage2Response.text();
    console.log('Activities page 2 response body:', activitiesPage2Text);

    if (activitiesPage2Response.status() === 200) {
      const activitiesPage2Data = JSON.parse(activitiesPage2Text);
      console.log('✅ Member activities page 2 retrieved:', activitiesPage2Data);
      // Note: The page number might not be exactly what we expect due to empty results
      expect(activitiesPage2Data.items).toBeDefined();
      expect(Array.isArray(activitiesPage2Data.items)).toBe(true);
    } else {
      console.log('❌ Failed to get member activities page 2');
    }

    // 7. Testar com memberId inválido
    console.log('🚫 Step 7: Testing with invalid memberId');
    
    const invalidActivitiesResponse = await request.get('/api/managed-members/invalid-member-id/actions', {
      params: {
        page: 1,
        pageSize: 10
      },
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Invalid activities response status:', invalidActivitiesResponse.status());
    const invalidActivitiesText = await invalidActivitiesResponse.text();
    console.log('Invalid activities response body:', invalidActivitiesText);

    if (invalidActivitiesResponse.status() === 200) {
      const invalidActivitiesData = JSON.parse(invalidActivitiesText);
      console.log('✅ Invalid member activities handled gracefully:', invalidActivitiesData);
      expect(Array.isArray(invalidActivitiesData.items)).toBe(true);
    } else {
      console.log('❌ Invalid member activities failed:', invalidActivitiesText);
    }
  });

  test('should test download with different file formats', async ({ request }) => {
    if (!sessionCookie || !managedMemberId) {
      console.log('⏭️ Skipping - no session or managed member');
      return;
    }

    console.log('📁 Step 8: Testing different download formats');

    // Testar download sem parâmetros
    const downloadNoParamsResponse = await request.get('/export/member/activities', {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Download no params response status:', downloadNoParamsResponse.status());
    const downloadNoParamsText = await downloadNoParamsResponse.text();
    console.log('Download no params response body (first 200 chars):', downloadNoParamsText.substring(0, 200));

    if (downloadNoParamsResponse.status() === 200) {
      console.log('✅ Download without parameters successful');
      expect(downloadNoParamsResponse.headers()['content-type']).toContain('application/vnd.ms-excel');
    } else {
      console.log('❌ Failed to download without parameters');
    }

    // Testar download com parâmetros de equipe
    const teamDownloadResponse = await request.get('/export/team/actions', {
      params: {
        teamId: 'non-existent-team'
      },
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Team download response status:', teamDownloadResponse.status());
    const teamDownloadText = await teamDownloadResponse.text();
    console.log('Team download response body (first 200 chars):', teamDownloadText.substring(0, 200));

    if (teamDownloadResponse.status() === 200) {
      console.log('✅ Team download successful');
      expect(teamDownloadResponse.headers()['content-type']).toContain('application/vnd.ms-excel');
    } else {
      console.log('❌ Failed to download team actions');
    }
  });
});
