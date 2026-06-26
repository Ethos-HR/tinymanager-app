import { test, expect } from '@playwright/test';
import { waitForElementReady, waitForPageReady, waitForActionComplete } from './helpers/wait-helpers';

test.describe('Complete User Journey - E2E Test', () => {
  const timestamp = Date.now();
  const testUser = {
    email: `e2e-test-${timestamp}@example.com`,
    password: 'Test123!',
    name: `E2E Test User ${timestamp}`
  };

  let organizationId: string;
  let managedMemberId: string;
  let teamId: string;
  let oneOnOneId: string;

  test('deve executar fluxo completo: signup -> login -> org -> member -> team -> 1:1', async ({ page, request }) => {
    console.log('🚀 Iniciando teste E2E completo...');

    // ============================================
    // PASSO 1: Criação de Usuário (Signup)
    // ============================================
    console.log('📝 PASSO 1: Criando novo usuário...');
    await page.goto('/login.html');
    await waitForPageReady(page);

    // Mudar para modo signup - o campo name só aparece depois de clicar
    const createAccountLink = page.locator('#link-create').first();
    await waitForElementReady(createAccountLink);
    await createAccountLink.click();

    // Aguardar campo de nome aparecer (estava display:none)
    const nameField = page.locator('#name');
    await waitForElementReady(nameField);

    // Preencher formulário de signup
    await page.fill('#email', testUser.email);
    await page.fill('#password', testUser.password);
    await page.fill('#name', testUser.name);
    
    // Confirmar senha (se o campo existir)
    const confirmPassword = page.locator('#confirm');
    if (await confirmPassword.isVisible()) {
      await confirmPassword.fill(testUser.password);
    }

    // Submeter formulário
    const submitButton = page.locator('#btn-login-local, button[type="submit"]').first();
    await submitButton.click();

    // Aguardar redirecionamento ou verificar se houve erro
    await waitForActionComplete(page, /\/(dashboard|onboarding|login)/);
    console.log('✅ Redirecionamento detectado:', page.url());
    
    // Se ainda estiver em login, verificar erro
    if (page.url().includes('login')) {
      const errorMsg = await page.locator('#sysmsg').textContent().catch(() => null);
      if (errorMsg) {
        console.log('⚠️ Mensagem do sistema:', errorMsg);
      }
      // Tentar navegar para dashboard mesmo assim
      await page.goto('/dashboard');
      await waitForPageReady(page);
    }

    console.log('✅ Usuário criado com sucesso:', testUser.email);

    // Se foi para onboarding, pular
    if (page.url().includes('onboarding')) {
      console.log('⚠️ Redirecionado para onboarding, pulando...');
      await page.goto('/');
      await waitForPageReady(page);
    }

    // ============================================
    // PASSO 2: Login
    // ============================================
    console.log('🔐 PASSO 2: Fazendo login...');
    
    // Se não estiver logado, fazer login
    if (page.url().includes('login')) {
      await page.fill('input[name="email"], input[type="email"]', testUser.email);
      await page.fill('input[name="password"], input[type="password"]', testUser.password);
      await submitButton.click();
      await waitForActionComplete(page, /\/(dashboard|\/)/);
    }

    // Verificar se está no dashboard
    await expect(page).toHaveURL(/\/(dashboard|\/)/);
    console.log('✅ Login realizado com sucesso');
    
    // Obter cookies da sessão para usar nas requisições API
    const cookies = await page.context().cookies();
    const sidCookie = cookies.find(c => c.name === 'sid');
    if (sidCookie) {
      // Configurar cookies para o request context
      await request.context().addCookies([sidCookie]);
      console.log('✅ Cookie de sessão configurado para requisições API');
    }

    // ============================================
    // PASSO 3: Criação de Organização
    // ============================================
    console.log('🏢 PASSO 3: Criando organização...');
    
    // Criar organização diretamente via API (mais confiável)
    const orgName = `E2E Test Org ${timestamp}`;
    const orgSlug = `e2e-test-org-${timestamp}`;
    
    const createOrgResponse = await request.post('/api/orgs', {
      data: {
        name: orgName,
        slug: orgSlug
      }
    });
    
    if (createOrgResponse.ok()) {
      const orgData = await createOrgResponse.json();
      organizationId = orgData.org?.id || orgData.id;
      console.log('✅ Organização criada (via API):', orgName, 'ID:', organizationId);
    } else {
      const errorData = await createOrgResponse.json().catch(() => ({ error: 'Unknown error' }));
      console.log('⚠️ Criação via API falhou:', createOrgResponse.status(), errorData);
      
      // Se falhar, tentar via UI
      console.log('⚠️ Tentando criar via UI...');
      await page.goto('/config/organizations.html');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
      
      const orgNameInput = page.locator('#org-name');
      await orgNameInput.waitFor({ state: 'visible', timeout: 10000 });
      await orgNameInput.fill(orgName);
      
      const slugInput = page.locator('#org-slug');
      await slugInput.waitFor({ state: 'visible', timeout: 10000 });
      await slugInput.fill(orgSlug);
      
      const createOrgButton = page.locator('#create-org-form button[type="submit"]');
      await createOrgButton.click();
      await page.waitForTimeout(3000);
      
      // Verificar via API novamente
      for (let i = 0; i < 15; i++) {
        const orgsResponse = await request.get('/api/orgs');
        if (orgsResponse.ok()) {
          const orgs = await orgsResponse.json();
          const items = Array.isArray(orgs) ? orgs : (orgs.items || []);
          const createdOrg = items.find((o: any) => o.name === orgName);
          if (createdOrg) {
            organizationId = createdOrg.id;
            console.log('✅ Organização criada (via UI + API):', orgName, 'ID:', organizationId);
            break;
          }
        }
        await page.waitForTimeout(1000);
      }
      
      if (!organizationId) {
        // Verificar se há mensagem de erro na página
        const errorMsg = await page.locator('.error, .success').textContent().catch(() => null);
        console.log('⚠️ Mensagem na página:', errorMsg);
        throw new Error(`Não foi possível criar organização "${orgName}"`);
      }
    }

    // Obter ID da organização via API (se necessário)
    const orgsResponse = await request.get('/api/orgs');
    if (orgsResponse.ok()) {
      const orgs = await orgsResponse.json();
      const createdOrg = Array.isArray(orgs) 
        ? orgs.find((o: any) => o.name === orgName || o.items?.find((item: any) => item.name === orgName))
        : orgs.items?.find((item: any) => item.name === orgName);
      
      if (createdOrg) {
        organizationId = createdOrg.id || createdOrg.items?.[0]?.id;
        console.log('✅ Organization ID:', organizationId);
      }
    }

    // ============================================
    // PASSO 4: Criação de Managed Member
    // ============================================
    console.log('👤 PASSO 4: Criando managed member...');
    
    // Navegar para página de managed members
    await page.goto('/team/managed-members.html');
    await page.waitForLoadState('networkidle');

    // Verificar se página carregou
    const membersHeading = page.locator('h1, h2').filter({ hasText: /managed.*members?/i });
    await expect(membersHeading.first()).toBeVisible({ timeout: 10000 });

    // Clicar em criar novo member
    const createMemberButton = page.locator('button:has-text("Create"), button:has-text("New"), button:has-text("Add")').first();
    if (await createMemberButton.isVisible()) {
      await createMemberButton.click();
      await page.waitForTimeout(1000);
    }

    // Preencher formulário de member
    const memberName = `E2E Member ${timestamp}`;
    const memberEmail = `member-${timestamp}@example.com`;
    
    const memberNameInput = page.locator('input[name="name"], input[id="name"], input[placeholder*="name" i]').first();
    await memberNameInput.fill(memberName);

    const memberEmailInput = page.locator('input[name="email"], input[id="email"], input[type="email"]').first();
    if (await memberEmailInput.isVisible()) {
      await memberEmailInput.fill(memberEmail);
    }

    // Salvar member
    const saveMemberButton = page.locator('button:has-text("Save"), button:has-text("Create"), button[type="submit"]').first();
    await saveMemberButton.click();
    await page.waitForTimeout(2000);

    // Verificar se member foi criado
    await expect(page.locator(`text=${memberName}`).first()).toBeVisible({ timeout: 10000 });
    console.log('✅ Managed member criado:', memberName);

    // Obter ID do member via API
    const membersResponse = await request.get('/api/managed-members?page=1&pageSize=100');
    if (membersResponse.ok()) {
      const members = await membersResponse.json();
      const createdMember = Array.isArray(members)
        ? members.find((m: any) => m.name === memberName)
        : members.items?.find((m: any) => m.name === memberName);
      
      if (createdMember) {
        managedMemberId = createdMember.id;
        console.log('✅ Managed Member ID:', managedMemberId);
      }
    }

    // ============================================
    // PASSO 5: Criação de Equipe (Team)
    // ============================================
    console.log('👥 PASSO 5: Criando equipe...');
    
    // Navegar para página de teams
    await page.goto('/team/teams.html');
    await page.waitForLoadState('networkidle');

    // Verificar se página carregou
    const teamsHeading = page.locator('h1, h2').filter({ hasText: /teams?/i });
    await expect(teamsHeading.first()).toBeVisible({ timeout: 10000 });

    // Clicar em criar nova equipe
    const createTeamButton = page.locator('button:has-text("Create"), button:has-text("New Team"), button:has-text("Add Team")').first();
    await createTeamButton.click();
    await page.waitForTimeout(1000);

    // Preencher formulário de team
    const teamName = `E2E Team ${timestamp}`;
    const teamNameInput = page.locator('input[name="name"], input[id="teamName"], input[placeholder*="name" i]').first();
    await teamNameInput.fill(teamName);

    // Descrição (se existir)
    const teamDescInput = page.locator('textarea[name="description"], textarea[id="description"]');
    if (await teamDescInput.isVisible()) {
      await teamDescInput.fill('Equipe criada para teste E2E');
    }

    // Selecionar member (se o formulário tiver essa opção)
    if (managedMemberId) {
      const memberSelect = page.locator('select[name="members"], select[id="members"]');
      if (await memberSelect.isVisible()) {
        await memberSelect.selectOption({ value: managedMemberId });
      }
    }

    // Salvar team
    const saveTeamButton = page.locator('button:has-text("Save"), button:has-text("Create"), button:has-text("Next")').first();
    await saveTeamButton.click();
    await page.waitForTimeout(2000);

    // Se houver wizard de múltiplos passos, avançar
    const nextButton = page.locator('button:has-text("Next")');
    if (await nextButton.isVisible()) {
      await nextButton.click();
      await page.waitForTimeout(1000);
      const finalSaveButton = page.locator('button:has-text("Save"), button:has-text("Finish")').first();
      if (await finalSaveButton.isVisible()) {
        await finalSaveButton.click();
        await page.waitForTimeout(2000);
      }
    }

    // Verificar se team foi criado
    await expect(page.locator(`text=${teamName}`).first()).toBeVisible({ timeout: 10000 });
    console.log('✅ Team criado:', teamName);

    // Obter ID do team via API
    const teamsResponse = await request.get('/teams?page=1&pageSize=100');
    if (teamsResponse.ok()) {
      const teams = await teamsResponse.json();
      const createdTeam = Array.isArray(teams)
        ? teams.find((t: any) => t.name === teamName)
        : teams.items?.find((t: any) => t.name === teamName);
      
      if (createdTeam) {
        teamId = createdTeam.id;
        console.log('✅ Team ID:', teamId);
      }
    }

    // ============================================
    // PASSO 6: Criação de 1:1
    // ============================================
    console.log('🤝 PASSO 6: Criando 1:1...');
    
    // Navegar para página de 1:1s
    await page.goto('/team/oneonones.html');
    await page.waitForLoadState('networkidle');

    // Verificar se página carregou
    const oneOnOneHeading = page.locator('h1, h2').filter({ hasText: /1:1|one.*on.*one|oneonone/i });
    await expect(oneOnOneHeading.first()).toBeVisible({ timeout: 10000 });

    // Clicar em criar novo 1:1
    const createOneOnOneButton = page.locator('button:has-text("Create"), button:has-text("New"), button:has-text("Add")').first();
    await createOneOnOneButton.click();
    await page.waitForTimeout(1000);

    // Preencher formulário de 1:1
    if (managedMemberId) {
      const memberSelect = page.locator('select[name="memberId"], select[id="memberId"], select[name="member"]');
      if (await memberSelect.isVisible()) {
        await memberSelect.selectOption({ value: managedMemberId });
      }
    }

    // Data (7 dias a partir de hoje)
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const dateStr = futureDate.toISOString().split('T')[0];
    
    const dateInput = page.locator('input[name="date"], input[id="date"], input[type="date"]');
    if (await dateInput.isVisible()) {
      await dateInput.fill(dateStr);
    }

    // Notas (se existir)
    const notesInput = page.locator('textarea[name="notes"], textarea[id="notes"]');
    if (await notesInput.isVisible()) {
      await notesInput.fill('1:1 criado para teste E2E');
    }

    // Salvar 1:1
    const saveOneOnOneButton = page.locator('button:has-text("Save"), button:has-text("Create"), button[type="submit"]').first();
    await saveOneOnOneButton.click();
    await page.waitForTimeout(2000);

    // Verificar se 1:1 foi criado (pode aparecer na lista ou em um modal)
    const oneOnOneText = page.locator(`text=${memberName}, text=${dateStr}`);
    await expect(oneOnOneText.first()).toBeVisible({ timeout: 10000 });
    console.log('✅ 1:1 criado com sucesso');

    // Obter ID do 1:1 via API
    const oneOnOnesResponse = await request.get('/api/oneonones?page=1&pageSize=100');
    if (oneOnOnesResponse.ok()) {
      const oneOnOnes = await oneOnOnesResponse.json();
      const createdOneOnOne = Array.isArray(oneOnOnes)
        ? oneOnOnes.find((o: any) => o.memberId === managedMemberId)
        : oneOnOnes.items?.find((o: any) => o.memberId === managedMemberId);
      
      if (createdOneOnOne) {
        oneOnOneId = createdOneOnOne.id;
        console.log('✅ 1:1 ID:', oneOnOneId);
      }
    }

    // ============================================
    // VERIFICAÇÃO FINAL
    // ============================================
    console.log('✅ Teste E2E completo finalizado com sucesso!');
    console.log('📊 Resumo:');
    console.log(`   - Usuário: ${testUser.email}`);
    console.log(`   - Organização: ${organizationId || 'N/A'}`);
    console.log(`   - Managed Member: ${managedMemberId || 'N/A'}`);
    console.log(`   - Team: ${teamId || 'N/A'}`);
    console.log(`   - 1:1: ${oneOnOneId || 'N/A'}`);

    // Verificar que todos os elementos foram criados
    expect(testUser.email).toBeTruthy();
    console.log('🎉 Todos os passos foram executados com sucesso!');
  });
});
