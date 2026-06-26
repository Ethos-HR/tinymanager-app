import { test, expect } from '@playwright/test';

test.describe('Fluxo de Convite de Organização', () => {
  test('deve criar organização e enviar convite', async ({ page }) => {
    // Login como usuário criador
    await page.goto('/login.html');
    await page.fill('#email', 'teste@teste.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');

    // Navegar para organizações
    await page.goto('/config/organizations');
    await page.waitForLoadState('networkidle');

    // Verificar se a página carregou
    await expect(page.locator('h1')).toHaveText('Organizations');

    // Criar nova organização
    await page.fill('#org-name', 'Empresa Teste LTDA');
    await page.fill('#org-description', 'Organização criada para teste de convites');
    await page.click('#create-org-btn');

    // Aguardar criação (simulada)
    await page.waitForTimeout(1000);

    // Verificar se organização aparece na lista
    await expect(page.locator('.org-card')).toContainText('Empresa Teste LTDA');
  });

  test('deve simular envio de convite', async ({ page }) => {
    // Login como usuário criador
    await page.goto('/login.html');
    await page.fill('#email', 'teste@teste.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');

    // Navegar para organizações
    await page.goto('/config/organizations');
    await page.waitForLoadState('networkidle');

    // Simular envio de convite via JavaScript
    await page.evaluate(() => {
      // Simular dados do convite
      const inviteData = {
        id: 'mock-invite-' + Date.now(),
        orgName: 'Empresa Teste LTDA',
        email: 'luiz@luiz.com',
        role: 'MEMBER',
        token: 'mock-token-' + Math.random().toString(36).substr(2, 9),
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };

      // Adicionar notificação de convite
      if (window.addNotification) {
        window.addNotification({
          type: 'invite',
          title: 'Convite Enviado',
          message: `Convite enviado para ${inviteData.email} para se juntar à "${inviteData.orgName}"`,
        });
      }

      // Armazenar dados do convite para simulação
      localStorage.setItem('mock-invite', JSON.stringify(inviteData));
    });

    // Verificar se notificação foi adicionada
    const badge = page.locator('#notification-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('1');

    // Clicar no sino para ver notificações
    await page.click('#btn-notifications');

    // Verificar se modal de notificações abre
    const modal = page.locator('.notifications-modal');
    await expect(modal).toBeVisible();

    // Verificar se notificação de convite está presente
    await expect(page.locator('.notification-title')).toHaveText('Convite Enviado');
  });

  test('deve simular recebimento de convite', async ({ page }) => {
    // Simular dados de convite recebido
    await page.evaluate(() => {
      const inviteData = {
        id: 'mock-invite-' + Date.now(),
        orgName: 'Empresa Teste LTDA',
        email: 'luiz@luiz.com',
        role: 'MEMBER',
        token: 'mock-token-' + Math.random().toString(36).substr(2, 9),
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };

      // Adicionar notificação de convite recebido
      if (window.addNotification) {
        window.addNotification({
          type: 'invite',
          title: 'Novo Convite',
          message: `Você foi convidado para se juntar à "${inviteData.orgName}"`,
        });
      }

      // Armazenar dados do convite
      localStorage.setItem('mock-invite', JSON.stringify(inviteData));
    });

    // Login como usuário convidado
    await page.goto('/login.html');
    await page.fill('input[name="email"]', 'luiz@luiz.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');

    // Verificar se notificação aparece
    const badge = page.locator('#notification-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('1');

    // Clicar no sino
    await page.click('#btn-notifications');

    // Verificar notificação
    await expect(page.locator('.notification-title')).toHaveText('Novo Convite');
    await expect(page.locator('.notification-message')).toContainText('Empresa Teste LTDA');
  });

  test('deve simular aceitação de convite', async ({ page }) => {
    // Simular dados de convite
    const inviteData = {
      id: 'mock-invite-' + Date.now(),
      orgName: 'Empresa Teste LTDA',
      email: 'luiz@luiz.com',
      role: 'MEMBER',
      token: 'mock-token-' + Math.random().toString(36).substr(2, 9),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    };

    // Navegar para página de aceitação de convite
    await page.goto(`/invite/accept?token=${inviteData.token}`);
    await page.waitForLoadState('networkidle');

    // Verificar se página carregou
    await expect(page.locator('h1')).toHaveText('Convite para Organização');

    // Verificar detalhes do convite
    await expect(page.locator('#org-name')).toHaveText(inviteData.orgName);
    await expect(page.locator('#invite-email')).toHaveText(inviteData.email);
    await expect(page.locator('#invite-role')).toHaveText(inviteData.role);

    // Clicar em aceitar convite
    await page.click('#accept-btn');

    // Verificar mensagem de sucesso
    await expect(page.locator('.status-success')).toBeVisible();
    await expect(page.locator('.status-success')).toContainText('Convite aceito com sucesso');

    // Verificar se botões foram desabilitados
    await expect(page.locator('#accept-btn')).toBeDisabled();
    await expect(page.locator('#decline-btn')).toBeDisabled();
  });

  test('deve simular recusa de convite', async ({ page }) => {
    // Simular dados de convite
    const inviteData = {
      id: 'mock-invite-' + Date.now(),
      orgName: 'Empresa Teste LTDA',
      email: 'luiz@luiz.com',
      role: 'MEMBER',
      token: 'mock-token-' + Math.random().toString(36).substr(2, 9),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    };

    // Navegar para página de aceitação de convite
    await page.goto(`/invite/accept?token=${inviteData.token}`);
    await page.waitForLoadState('networkidle');

    // Clicar em recusar convite
    await page.click('#decline-btn');

    // Confirmar recusa
    await page.on('dialog', dialog => dialog.accept());

    // Verificar mensagem de recusa
    await expect(page.locator('.status-success')).toBeVisible();
    await expect(page.locator('.status-success')).toContainText('Convite recusado');

    // Verificar se botões foram desabilitados
    await expect(page.locator('#accept-btn')).toBeDisabled();
    await expect(page.locator('#decline-btn')).toBeDisabled();
  });

  test('deve mostrar convite expirado', async ({ page }) => {
    // Simular convite expirado
    const expiredInviteData = {
      id: 'mock-invite-expired',
      orgName: 'Empresa Teste LTDA',
      email: 'luiz@luiz.com',
      role: 'MEMBER',
      token: 'expired-token',
      status: 'EXPIRED',
      createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), // 8 dias atrás
      expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1 dia atrás
    };

    // Navegar para página de aceitação de convite expirado
    await page.goto(`/invite/accept?token=${expiredInviteData.token}`);
    await page.waitForLoadState('networkidle');

    // Verificar se mensagem de expirado aparece
    await expect(page.locator('#expired-content')).toBeVisible();
    await expect(page.locator('.expired h3')).toHaveText('Convite Expirado');
    await expect(page.locator('.expired p')).toContainText('Este convite expirou');
  });

  test('deve integrar notificações com fluxo de convite', async ({ page }) => {
    // Login como usuário criador
    await page.goto('/login.html');
    await page.fill('#email', 'teste@teste.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');

    // Simular envio de convite
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'invite',
          title: 'Convite Enviado',
          message: 'Convite enviado para luiz@luiz.com para se juntar à "Empresa Teste LTDA"',
        });
      }
    });

    // Verificar notificação
    const badge = page.locator('#notification-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('1');

    // Abrir notificações
    await page.click('#btn-notifications');
    await expect(page.locator('.notifications-modal')).toBeVisible();

    // Verificar notificação de convite enviado
    await expect(page.locator('.notification-title')).toHaveText('Convite Enviado');
    await expect(page.locator('.notification-message')).toContainText('luiz@luiz.com');

    // Fechar modal
    await page.click('.close-btn');

    // Simular login como usuário convidado
    await page.goto('/login.html');
    await page.fill('input[name="email"]', 'luiz@luiz.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');

    // Simular recebimento de convite
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'invite',
          title: 'Novo Convite',
          message: 'Você foi convidado para se juntar à "Empresa Teste LTDA"',
        });
      }
    });

    // Verificar notificação recebida
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('1');

    // Abrir notificações
    await page.click('#btn-notifications');
    await expect(page.locator('.notifications-modal')).toBeVisible();

    // Verificar notificação de convite recebido
    await expect(page.locator('.notification-title')).toHaveText('Novo Convite');
    await expect(page.locator('.notification-message')).toContainText('Empresa Teste LTDA');
  });
});
