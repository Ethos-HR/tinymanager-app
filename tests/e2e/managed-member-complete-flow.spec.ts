import { test, expect } from '@playwright/test';

test.describe('Managed Member Complete Flow', () => {
  let managedMemberId: string;
  let teamId: string;
  let oneOnOneId: string;

  test.beforeEach(async ({ page }) => {
    // Login como admin
    await page.goto('/login.html');
    await page.fill('#email', 'admin@admin.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');
  });

  test('should create managed member and verify complete flow', async ({ page, request }) => {
    console.log('🚀 Starting managed member complete flow test');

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

    expect(createResponse.status()).toBe(201);
    const createdMember = await createResponse.json();
    managedMemberId = createdMember.id;
    console.log('✅ Managed member created:', managedMemberId);

    // 2. Verificar se managed member tem activities
    console.log('📊 Step 2: Checking managed member activities');
    const activitiesResponse = await request.get(`/api/managed-members/${managedMemberId}/activities`);
    expect(activitiesResponse.status()).toBe(200);
    const activities = await activitiesResponse.json();
    console.log('✅ Activities found:', activities.length);

    // 3. Criar team com o managed member
    console.log('👥 Step 3: Creating team with managed member');
    const teamData = {
      name: 'Development Team',
      description: 'Team for development tasks',
      members: [managedMemberId]
    };

    const teamResponse = await request.post('/api/teams', {
      data: teamData
    });

    expect(teamResponse.status()).toBe(201);
    const createdTeam = await teamResponse.json();
    teamId = createdTeam.id;
    console.log('✅ Team created:', teamId);

    // 4. Criar 1:1 com o managed member
    console.log('🤝 Step 4: Creating 1:1 with managed member');
    const oneOnOneData = {
      memberId: managedMemberId,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      notes: 'Weekly check-in with João Silva'
    };

    const oneOnOneResponse = await request.post('/api/oneonones', {
      data: oneOnOneData
    });

    expect(oneOnOneResponse.status()).toBe(201);
    const createdOneOnOne = await oneOnOneResponse.json();
    oneOnOneId = createdOneOnOne.id;
    console.log('✅ 1:1 created:', oneOnOneId);

    // 5. Verificar se managed member aparece no dashboard
    console.log('🏠 Step 5: Checking dashboard display');
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Verificar se o managed member aparece na lista
    const memberName = page.locator(`text=${managedMemberData.name}`);
    await expect(memberName).toBeVisible();
    console.log('✅ Managed member visible on dashboard');

    // Verificar se aparece na seção de teams
    await page.goto('/teams');
    await page.waitForLoadState('networkidle');
    
    const teamName = page.locator(`text=${teamData.name}`);
    await expect(teamName).toBeVisible();
    console.log('✅ Team visible on teams page');

    // Verificar se aparece na seção de 1:1s
    await page.goto('/oneonones');
    await page.waitForLoadState('networkidle');
    
    const oneOnOneMember = page.locator(`text=${managedMemberData.name}`);
    await expect(oneOnOneMember).toBeVisible();
    console.log('✅ 1:1 visible on oneonones page');

    console.log('🎉 Complete flow test passed!');
  });

  test('should verify managed member data integrity', async ({ page, request }) => {
    console.log('🔍 Starting data integrity verification');

    // Verificar se managed member foi criado corretamente
    const memberResponse = await request.get(`/api/managed-members/${managedMemberId}`);
    expect(memberResponse.status()).toBe(200);
    const member = await memberResponse.json();
    expect(member.name).toBe('João Silva');
    expect(member.email).toBe('joao.silva@test.com');
    console.log('✅ Member data integrity verified');

    // Verificar se team contém o managed member
    const teamResponse = await request.get(`/api/teams/${teamId}`);
    expect(teamResponse.status()).toBe(200);
    const team = await teamResponse.json();
    expect(team.members).toContain(managedMemberId);
    console.log('✅ Team membership verified');

    // Verificar se 1:1 foi criado corretamente
    const oneOnOneResponse = await request.get(`/api/oneonones/${oneOnOneId}`);
    expect(oneOnOneResponse.status()).toBe(200);
    const oneOnOne = await oneOnOneResponse.json();
    expect(oneOnOne.memberId).toBe(managedMemberId);
    console.log('✅ 1:1 data integrity verified');
  });

  test('should test managed member UI interactions', async ({ page }) => {
    console.log('🖥️ Starting UI interaction tests');

    // Navegar para managed members
    await page.goto('/managed-members');
    await page.waitForLoadState('networkidle');

    // Verificar se managed member aparece na lista
    const memberRow = page.locator(`tr:has-text("${managedMemberId}")`);
    await expect(memberRow).toBeVisible();
    console.log('✅ Managed member visible in list');

    // Clicar para ver detalhes
    await memberRow.click();
    
    // Verificar se modal de detalhes abre
    const detailsModal = page.locator('#member-details-modal');
    await expect(detailsModal).toBeVisible();
    console.log('✅ Details modal opened');

    // Verificar informações do membro
    await expect(detailsModal.locator('text=João Silva')).toBeVisible();
    await expect(detailsModal.locator('text=joao.silva@test.com')).toBeVisible();
    console.log('✅ Member details displayed correctly');

    // Fechar modal
    await page.click('#close-modal');
    await expect(detailsModal).not.toBeVisible();
    console.log('✅ Modal closed successfully');
  });

  test.afterAll(async ({ request }) => {
    console.log('🧹 Cleaning up test data');
    
    // Limpar dados de teste
    if (oneOnOneId) {
      await request.delete(`/api/oneonones/${oneOnOneId}`);
    }
    if (teamId) {
      await request.delete(`/api/teams/${teamId}`);
    }
    if (managedMemberId) {
      await request.delete(`/api/managed-members/${managedMemberId}`);
    }
    
    console.log('✅ Test data cleaned up');
  });
});
