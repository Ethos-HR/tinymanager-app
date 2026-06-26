import { test, expect } from '@playwright/test';

test.describe('Fluxo Completo - Sistema de Notificações e Convites', () => {
  test('deve executar fluxo completo de convite de organização', async ({ page }) => {
    // PASSO 1: Login como usuário criador
    await page.goto('/login.html');
    await page.fill('#email', 'teste@teste.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');

    // Verificar se header carregou com sino
    await expect(page.locator('#btn-notifications')).toBeVisible();

    // PASSO 2: Navegar para organizações
    await page.goto('/config/organizations');
    await page.waitForLoadState('networkidle');

    // Verificar se página carregou
    await expect(page.locator('h1')).toHaveText('Organizations');

    // PASSO 3: Criar organização
    await page.fill('#org-name', 'Empresa Teste LTDA');
    await page.fill('#org-description', 'Organização criada para teste de convites');
    await page.click('#create-org-btn');
    await page.waitForTimeout(1000);

    // Verificar se organização foi criada
    await expect(page.locator('.org-card')).toContainText('Empresa Teste LTDA');

    // PASSO 4: Simular envio de convite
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

    // PASSO 5: Verificar notificação
    await page.click('#btn-notifications');
    await expect(page.locator('.notifications-modal')).toBeVisible();
    await expect(page.locator('.notification-title')).toHaveText('Convite Enviado');
    await expect(page.locator('.notification-message')).toContainText('luiz@luiz.com');

    // Fechar modal
    await page.click('.close-btn');

    // PASSO 6: Simular login como usuário convidado
    await page.goto('/login.html');
    await page.fill('input[name="email"]', 'luiz@luiz.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');

    // PASSO 7: Simular recebimento de convite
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

    // PASSO 8: Verificar notificação recebida
    await page.click('#btn-notifications');
    await expect(page.locator('.notifications-modal')).toBeVisible();
    await expect(page.locator('.notification-title')).toHaveText('Novo Convite');
    await expect(page.locator('.notification-message')).toContainText('Empresa Teste LTDA');

    // Marcar como lida
    await page.locator('.notification-item').first().click();
    await expect(page.locator('.notification-item').first()).toHaveClass(/read/);

    // Fechar modal
    await page.click('.close-btn');

    // PASSO 9: Simular aceitação de convite
    const inviteToken = 'mock-token-' + Math.random().toString(36).substr(2, 9);
    await page.goto(`/invite/accept?token=${inviteToken}`);
    await page.waitForLoadState('networkidle');

    // Verificar página de convite
    await expect(page.locator('h1')).toHaveText('Convite para Organização');
    await expect(page.locator('#org-name')).toHaveText('Empresa Teste LTDA');
    await expect(page.locator('#invite-email')).toHaveText('luiz@luiz.com');
    await expect(page.locator('#invite-role')).toHaveText('MEMBER');

    // Aceitar convite
    await page.click('#accept-btn');

    // Verificar sucesso
    await expect(page.locator('.status-success')).toBeVisible();
    await expect(page.locator('.status-success')).toContainText('Convite aceito com sucesso');

    // Verificar botões desabilitados
    await expect(page.locator('#accept-btn')).toBeDisabled();
    await expect(page.locator('#decline-btn')).toBeDisabled();
  });

  test('deve testar diferentes tipos de notificações', async ({ page }) => {
    // Login
    await page.goto('/login.html');
    await page.fill('#email', 'teste@teste.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');

    // Adicionar diferentes tipos de notificações
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'success',
          title: 'Sucesso!',
          message: 'Operação realizada com sucesso',
        });
        window.addNotification({
          type: 'warning',
          title: 'Atenção',
          message: 'Sistema será atualizado em breve',
        });
        window.addNotification({
          type: 'error',
          title: 'Erro',
          message: 'Falha na operação',
        });
        window.addNotification({
          type: 'info',
          title: 'Informação',
          message: 'Nova funcionalidade disponível',
        });
        window.addNotification({
          type: 'invite',
          title: 'Convite',
          message: 'Você foi convidado para uma organização',
        });
      }
    });

    // Verificar badge
    const badge = page.locator('#notification-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('5');

    // Abrir notificações
    await page.click('#btn-notifications');
    await expect(page.locator('.notifications-modal')).toBeVisible();

    // Verificar se todas as notificações estão presentes
    const notifications = page.locator('.notification-item');
    await expect(notifications).toHaveCount(5);

    // Verificar tipos de notificações
    await expect(page.locator('.notification-title').nth(0)).toHaveText('Convite');
    await expect(page.locator('.notification-title').nth(1)).toHaveText('Informação');
    await expect(page.locator('.notification-title').nth(2)).toHaveText('Erro');
    await expect(page.locator('.notification-title').nth(3)).toHaveText('Atenção');
    await expect(page.locator('.notification-title').nth(4)).toHaveText('Sucesso!');

    // Marcar algumas como lidas
    await page.locator('.notification-item').nth(0).click();
    await page.locator('.notification-item').nth(1).click();

    // Fechar modal
    await page.click('.close-btn');

    // Verificar se contador diminuiu
    await expect(badge).toHaveText('3');
  });

  test('deve testar toast notifications', async ({ page }) => {
    // Login
    await page.goto('/login.html');
    await page.fill('#email', 'teste@teste.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');

    // Adicionar notificação que deve gerar toast
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'success',
          title: 'Toast Test',
          message: 'Esta é uma notificação toast',
        });
      }
    });

    // Verificar se toast aparece
    const toast = page.locator('.notification-toast');
    await expect(toast).toBeVisible();
    await expect(toast.locator('.toast-title')).toHaveText('Toast Test');
    await expect(toast.locator('.toast-message')).toHaveText('Esta é uma notificação toast');

    // Aguardar toast desaparecer
    await expect(toast).not.toBeVisible({ timeout: 6000 });
  });

  test('deve testar responsividade do sistema de notificações', async ({ page }) => {
    // Login
    await page.goto('/login.html');
    await page.fill('#email', 'teste@teste.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');

    // Testar em mobile
    await page.setViewportSize({ width: 375, height: 667 });

    // Adicionar notificação
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'info',
          title: 'Mobile Test',
          message: 'Testando notificações em mobile',
        });
      }
    });

    // Verificar se sino ainda está visível
    await expect(page.locator('#btn-notifications')).toBeVisible();

    // Abrir notificações
    await page.click('#btn-notifications');
    await expect(page.locator('.notifications-modal')).toBeVisible();

    // Verificar se modal é responsivo
    const modal = page.locator('.notifications-panel');
    await expect(modal).toBeVisible();

    // Fechar modal
    await page.click('.close-btn');

    // Testar em tablet
    await page.setViewportSize({ width: 768, height: 1024 });

    // Verificar se sistema ainda funciona
    await expect(page.locator('#btn-notifications')).toBeVisible();
    await page.click('#btn-notifications');
    await expect(page.locator('.notifications-modal')).toBeVisible();
    await page.click('.close-btn');
  });
});
