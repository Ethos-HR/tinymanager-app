import { test, expect } from '@playwright/test';

test.describe('Sistema de Notificações', () => {
  test.beforeEach(async ({ page }) => {
    // Navegar para a página de login
    await page.goto('/login.html');
    
    // Fazer login com usuário de teste
    await page.fill('#email', 'teste@teste.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    
    // Aguardar redirecionamento
    await page.waitForURL('**/dashboard/**');
  });

  test('deve exibir o ícone de sino no header', async ({ page }) => {
    // Verificar se o ícone de sino está presente
    const bellIcon = page.locator('#btn-notifications');
    await expect(bellIcon).toBeVisible();
    
    // Verificar se o ícone tem o símbolo correto
    const iconSymbol = bellIcon.locator('.material-symbols-outlined');
    await expect(iconSymbol).toHaveText('notifications');
  });

  test('deve mostrar badge quando há notificações não lidas', async ({ page }) => {
    // Adicionar uma notificação via JavaScript
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'invite',
          title: 'Novo Convite',
          message: 'Você foi convidado para uma organização',
        });
      }
    });
    
    // Verificar se o badge aparece
    const badge = page.locator('#notification-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('1');
  });

  test('deve abrir modal de notificações ao clicar no sino', async ({ page }) => {
    // Adicionar algumas notificações
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'invite',
          title: 'Convite para Organização',
          message: 'Você foi convidado para se juntar à "Empresa Teste"',
        });
        window.addNotification({
          type: 'info',
          title: 'Sistema Atualizado',
          message: 'Nova versão disponível',
        });
      }
    });
    
    // Clicar no sino
    await page.click('#btn-notifications');
    
    // Verificar se o modal aparece
    const modal = page.locator('.notifications-modal');
    await expect(modal).toBeVisible();
    
    // Verificar se as notificações são exibidas
    const notifications = page.locator('.notification-item');
    await expect(notifications).toHaveCount(2);
    
    // Verificar conteúdo das notificações (ordem pode variar)
    const titles = await page.locator('.notification-title').allTextContents();
    expect(titles).toContain('Convite para Organização');
    expect(titles).toContain('Sistema Atualizado');
  });

  test('deve marcar notificação como lida ao clicar', async ({ page }) => {
    // Adicionar notificação
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'invite',
          title: 'Novo Convite',
          message: 'Você foi convidado para uma organização',
        });
      }
    });
    
    // Abrir modal
    await page.click('#btn-notifications');
    
    // Clicar na primeira notificação
    const firstNotification = page.locator('.notification-item').first();
    await firstNotification.click();
    
    // Verificar se a notificação foi marcada como lida
    await expect(firstNotification).toHaveClass(/read/);
    
    // Verificar se o dot de não lida foi removido
    const dot = firstNotification.locator('.notification-dot');
    await expect(dot).not.toBeVisible();
  });

  test('deve fechar modal ao clicar no overlay', async ({ page }) => {
    // Adicionar notificação
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'info',
          title: 'Teste',
          message: 'Notificação de teste',
        });
      }
    });
    
    // Abrir modal
    await page.click('#btn-notifications');
    
    // Verificar se modal está aberto
    const modal = page.locator('.notifications-modal');
    await expect(modal).toBeVisible();
    
    // Clicar no overlay
    await page.click('.notifications-overlay');
    
    // Verificar se modal foi fechado
    await expect(modal).not.toBeVisible();
  });

  test('deve fechar modal ao clicar no botão X', async ({ page }) => {
    // Adicionar notificação
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'info',
          title: 'Teste',
          message: 'Notificação de teste',
        });
      }
    });
    
    // Abrir modal
    await page.click('#btn-notifications');
    
    // Verificar se modal está aberto
    const modal = page.locator('.notifications-modal');
    await expect(modal).toBeVisible();
    
    // Clicar no botão X
    await page.click('.close-btn');
    
    // Verificar se modal foi fechado
    await expect(modal).not.toBeVisible();
  });

  test('deve exibir toast ao adicionar notificação', async ({ page }) => {
    // Adicionar notificação
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({
          type: 'success',
          title: 'Sucesso!',
          message: 'Operação realizada com sucesso',
        });
      }
    });
    
    // Verificar se o toast aparece
    const toast = page.locator('.notification-toast');
    await expect(toast).toBeVisible();
    
    // Verificar conteúdo do toast
    await expect(toast.locator('.toast-title')).toHaveText('Sucesso!');
    await expect(toast.locator('.toast-message')).toHaveText('Operação realizada com sucesso');
    
    // Aguardar toast desaparecer
    await expect(toast).not.toBeVisible({ timeout: 6000 });
  });

  test('deve atualizar contador do badge corretamente', async ({ page }) => {
    // Adicionar uma notificação
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({ type: 'info', title: 'Notificação 1', message: 'Mensagem 1' });
      }
    });
    
    // Verificar badge
    const badge = page.locator('#notification-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('1');
    
    // Adicionar mais uma notificação
    await page.evaluate(() => {
      if (window.addNotification) {
        window.addNotification({ type: 'info', title: 'Notificação 2', message: 'Mensagem 2' });
      }
    });
    
    // Verificar se contador aumentou
    await expect(badge).toHaveText('2');
    
    // Abrir modal e marcar uma como lida
    await page.click('#btn-notifications');
    await page.locator('.notification-item').first().click();
    
    // Fechar modal para verificar contador
    await page.click('.close-btn');
    
    // Aguardar um pouco para o contador atualizar
    await page.waitForTimeout(500);
    
    // Verificar se contador diminuiu (de 2 para 1)
    await expect(badge).toHaveText('1');
  });
});
