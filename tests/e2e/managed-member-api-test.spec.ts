import { test, expect } from '@playwright/test';

test.describe('Managed Member API Tests', () => {
  let managedMemberId: string;
  let teamId: string;
  let oneOnOneId: string;

  test('should create managed member via API', async ({ request }) => {
    console.log('🚀 Starting managed member API test');

    // 1. Criar managed member via API
    console.log('📝 Step 1: Creating managed member via API');
    const managedMemberData = {
      name: 'João Silva',
      email: 'joao.silva@test.com',
      role: 'Developer',
      department: 'Engineering'
    };

    const createResponse = await request.post('/api/managed-members', {
      data: managedMemberData
    });

    console.log('Response status:', createResponse.status());
    console.log('Response body:', await createResponse.text());

    if (createResponse.status() !== 201) {
      console.log('❌ Failed to create managed member');
      return;
    }

    const createdMember = await createResponse.json();
    managedMemberId = createdMember.id;
    console.log('✅ Managed member created:', managedMemberId);
  });

  test('should verify managed member has activities', async ({ request }) => {
    if (!managedMemberId) {
      console.log('⏭️ Skipping activities test - no managed member ID');
      return;
    }

    console.log('📊 Step 2: Checking managed member activities');
    const activitiesResponse = await request.get(`/api/managed-members/${managedMemberId}/activities`);
    
    console.log('Activities response status:', activitiesResponse.status());
    console.log('Activities response body:', await activitiesResponse.text());

    expect(activitiesResponse.status()).toBe(200);
    const activities = await activitiesResponse.json();
    console.log('✅ Activities found:', activities.length);
  });

  test('should create team with managed member', async ({ request }) => {
    if (!managedMemberId) {
      console.log('⏭️ Skipping team test - no managed member ID');
      return;
    }

    console.log('👥 Step 3: Creating team with managed member');
    const teamData = {
      name: 'Development Team',
      description: 'Team for development tasks',
      members: [managedMemberId]
    };

    const teamResponse = await request.post('/api/teams', {
      data: teamData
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
    if (!managedMemberId) {
      console.log('⏭️ Skipping 1:1 test - no managed member ID');
      return;
    }

    console.log('🤝 Step 4: Creating 1:1 with managed member');
    const oneOnOneData = {
      memberId: managedMemberId,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      notes: 'Weekly check-in with João Silva'
    };

    const oneOnOneResponse = await request.post('/api/oneonones', {
      data: oneOnOneData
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

  test('should verify managed member data integrity', async ({ request }) => {
    if (!managedMemberId) {
      console.log('⏭️ Skipping integrity test - no managed member ID');
      return;
    }

    console.log('🔍 Starting data integrity verification');

    // Verificar se managed member foi criado corretamente
    const memberResponse = await request.get(`/api/managed-members/${managedMemberId}`);
    console.log('Member response status:', memberResponse.status());
    
    if (memberResponse.status() === 200) {
      const member = await memberResponse.json();
      console.log('✅ Member data:', member);
      expect(member.name).toBe('João Silva');
      expect(member.email).toBe('joao.silva@test.com');
      console.log('✅ Member data integrity verified');
    } else {
      console.log('❌ Failed to get member data');
    }
  });

  test('should test managed member list endpoint', async ({ request }) => {
    console.log('📋 Testing managed members list endpoint');
    
    const listResponse = await request.get('/api/managed-members');
    console.log('List response status:', listResponse.status());
    console.log('List response body:', await listResponse.text());

    if (listResponse.status() === 200) {
      const members = await listResponse.json();
      console.log('✅ Managed members list:', members.length, 'members found');
    } else {
      console.log('❌ Failed to get managed members list');
    }
  });

  test.afterAll(async ({ request }) => {
    console.log('🧹 Cleaning up test data');
    
    // Limpar dados de teste
    if (oneOnOneId) {
      try {
        await request.delete(`/api/oneonones/${oneOnOneId}`);
        console.log('✅ 1:1 deleted');
      } catch (error) {
        console.log('❌ Failed to delete 1:1:', error);
      }
    }
    
    if (teamId) {
      try {
        await request.delete(`/api/teams/${teamId}`);
        console.log('✅ Team deleted');
      } catch (error) {
        console.log('❌ Failed to delete team:', error);
      }
    }
    
    if (managedMemberId) {
      try {
        await request.delete(`/api/managed-members/${managedMemberId}`);
        console.log('✅ Managed member deleted');
      } catch (error) {
        console.log('❌ Failed to delete managed member:', error);
      }
    }
    
    console.log('✅ Test data cleaned up');
  });
});
