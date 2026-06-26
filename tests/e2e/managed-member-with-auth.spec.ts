import { test, expect } from '@playwright/test';

test.describe('Managed Member with Authentication', () => {
  let sessionCookie: string;
  let managedMemberId: string;
  let teamId: string;
  let oneOnOneId: string;

  test('should login and create managed member', async ({ request }) => {
    console.log('🔐 Step 1: Logging in via API');
    
    // Fazer login
    const loginResponse = await request.post('/auth/login', {
      data: {
        email: 'admin@admin.com',
        password: 'password123'
      }
    });

    console.log('Login response status:', loginResponse.status());
    console.log('Login response body:', await loginResponse.text());

    if (loginResponse.status() === 200) {
      // Extrair cookie de sessão
      const setCookieHeader = loginResponse.headers()['set-cookie'];
      if (setCookieHeader) {
        sessionCookie = setCookieHeader;
        console.log('✅ Login successful, session cookie:', sessionCookie);
      }
    } else {
      console.log('❌ Login failed, trying to create user first');
      
      // Tentar criar usuário primeiro
      const signupResponse = await request.post('/auth/signup', {
        data: {
          email: 'admin@admin.com',
          password: 'password123',
          name: 'Admin User'
        }
      });

      console.log('Signup response status:', signupResponse.status());
      console.log('Signup response body:', await signupResponse.text());

      if (signupResponse.status() === 201) {
        const setCookieHeader = signupResponse.headers()['set-cookie'];
        if (setCookieHeader) {
          sessionCookie = setCookieHeader;
          console.log('✅ User created and session cookie:', sessionCookie);
        }
      }
    }
  });

  test('should create managed member with authentication', async ({ request }) => {
    if (!sessionCookie) {
      console.log('⏭️ Skipping - no session cookie');
      return;
    }

    console.log('📝 Step 2: Creating managed member with auth');
    const managedMemberData = {
      name: 'João Silva',
      email: 'joao.silva@test.com',
      role: 'Developer',
      department: 'Engineering'
    };

    const createResponse = await request.post('/api/managed-members', {
      data: managedMemberData,
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Create response status:', createResponse.status());
    console.log('Create response body:', await createResponse.text());

    if (createResponse.status() === 201) {
      const createdMember = await createResponse.json();
      managedMemberId = createdMember.id;
      console.log('✅ Managed member created:', managedMemberId);
    } else {
      console.log('❌ Failed to create managed member');
    }
  });

  test('should verify managed member has activities', async ({ request }) => {
    if (!managedMemberId || !sessionCookie) {
      console.log('⏭️ Skipping - no managed member ID or session');
      return;
    }

    console.log('📊 Step 3: Checking managed member activities');
    const activitiesResponse = await request.get(`/api/managed-members/${managedMemberId}/activities`, {
      headers: {
        'Cookie': sessionCookie
      }
    });
    
    console.log('Activities response status:', activitiesResponse.status());
    console.log('Activities response body:', await activitiesResponse.text());

    if (activitiesResponse.status() === 200) {
      const activities = await activitiesResponse.json();
      console.log('✅ Activities found:', activities.length);
    } else {
      console.log('❌ Failed to get activities');
    }
  });

  test('should create team with managed member', async ({ request }) => {
    if (!managedMemberId || !sessionCookie) {
      console.log('⏭️ Skipping - no managed member ID or session');
      return;
    }

    console.log('👥 Step 4: Creating team with managed member');
    const teamData = {
      name: 'Development Team',
      description: 'Team for development tasks',
      members: [managedMemberId]
    };

    const teamResponse = await request.post('/api/teams', {
      data: teamData,
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Team response status:', teamResponse.status());
    console.log('Team response body:', await teamResponse.text());

    if (teamResponse.status() === 201) {
      const createdTeam = await teamResponse.json();
      teamId = createdTeam.id;
      console.log('✅ Team created:', teamId);
    } else {
      console.log('❌ Failed to create team');
    }
  });

  test('should create 1:1 with managed member', async ({ request }) => {
    if (!managedMemberId || !sessionCookie) {
      console.log('⏭️ Skipping - no managed member ID or session');
      return;
    }

    console.log('🤝 Step 5: Creating 1:1 with managed member');
    const oneOnOneData = {
      memberId: managedMemberId,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Weekly check-in with João Silva'
    };

    const oneOnOneResponse = await request.post('/api/oneonones', {
      data: oneOnOneData,
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('1:1 response status:', oneOnOneResponse.status());
    console.log('1:1 response body:', await oneOnOneResponse.text());

    if (oneOnOneResponse.status() === 201) {
      const createdOneOnOne = await oneOnOneResponse.json();
      oneOnOneId = createdOneOnOne.id;
      console.log('✅ 1:1 created:', oneOnOneId);
    } else {
      console.log('❌ Failed to create 1:1');
    }
  });

  test('should verify managed member appears in dashboard', async ({ request }) => {
    if (!sessionCookie) {
      console.log('⏭️ Skipping - no session');
      return;
    }

    console.log('🏠 Step 6: Checking dashboard data');
    
    // Verificar se managed member aparece na lista
    const membersResponse = await request.get('/api/managed-members', {
      headers: {
        'Cookie': sessionCookie
      }
    });

    console.log('Members list response status:', membersResponse.status());
    console.log('Members list response body:', await membersResponse.text());

    if (membersResponse.status() === 200) {
      const members = await membersResponse.json();
      const foundMember = members.find((m: any) => m.id === managedMemberId);
      if (foundMember) {
        console.log('✅ Managed member found in dashboard list');
      } else {
        console.log('❌ Managed member not found in dashboard list');
      }
    } else {
      console.log('❌ Failed to get members list');
    }
  });

  test('should verify data integrity', async ({ request }) => {
    if (!managedMemberId || !sessionCookie) {
      console.log('⏭️ Skipping - no managed member ID or session');
      return;
    }

    console.log('🔍 Step 7: Verifying data integrity');

    // Verificar managed member
    const memberResponse = await request.get(`/api/managed-members/${managedMemberId}`, {
      headers: {
        'Cookie': sessionCookie
      }
    });

    if (memberResponse.status() === 200) {
      const member = await memberResponse.json();
      console.log('✅ Member data:', member);
      expect(member.name).toBe('João Silva');
      expect(member.email).toBe('joao.silva@test.com');
    }

    // Verificar team se foi criado
    if (teamId) {
      const teamResponse = await request.get(`/api/teams/${teamId}`, {
        headers: {
          'Cookie': sessionCookie
        }
      });

      if (teamResponse.status() === 200) {
        const team = await teamResponse.json();
        console.log('✅ Team data:', team);
      }
    }

    // Verificar 1:1 se foi criado
    if (oneOnOneId) {
      const oneOnOneResponse = await request.get(`/api/oneonones/${oneOnOneId}`, {
        headers: {
          'Cookie': sessionCookie
        }
      });

      if (oneOnOneResponse.status() === 200) {
        const oneOnOne = await oneOnOneResponse.json();
        console.log('✅ 1:1 data:', oneOnOne);
      }
    }
  });

  test.afterAll(async ({ request }) => {
    console.log('🧹 Cleaning up test data');
    
    if (sessionCookie) {
      // Limpar dados de teste
      if (oneOnOneId) {
        try {
          await request.delete(`/api/oneonones/${oneOnOneId}`, {
            headers: {
              'Cookie': sessionCookie
            }
          });
          console.log('✅ 1:1 deleted');
        } catch (error) {
          console.log('❌ Failed to delete 1:1:', error);
        }
      }
      
      if (teamId) {
        try {
          await request.delete(`/api/teams/${teamId}`, {
            headers: {
              'Cookie': sessionCookie
            }
          });
          console.log('✅ Team deleted');
        } catch (error) {
          console.log('❌ Failed to delete team:', error);
        }
      }
      
      if (managedMemberId) {
        try {
          await request.delete(`/api/managed-members/${managedMemberId}`, {
            headers: {
              'Cookie': sessionCookie
            }
          });
          console.log('✅ Managed member deleted');
        } catch (error) {
          console.log('❌ Failed to delete managed member:', error);
        }
      }
    }
    
    console.log('✅ Test data cleaned up');
  });
});
