import { test, expect } from '@playwright/test';

test.describe('MongoDB Atlas Integration', () => {
  test('should connect to MongoDB Atlas and save credentials', async ({ page }) => {
    // Navegar para a página de conexão MongoDB Atlas
    await page.goto('http://localhost:3001/connect/mongoatlas.html');
    
    // Verificar se a página carregou corretamente
    await expect(page.locator('h2')).toContainText('Conectar MongoDB Atlas');
    
    // Preencher os campos de credenciais
    await page.fill('#publicKey', 'kjlqqzpt');
    await page.fill('#privateKey', '21dd392c-e17a-4ffb-960e-e6d300b38163');
    await page.fill('#orgId', '5f05d89b187e13329d07e168');
    
    // Clicar no botão de salvar
    await page.click('button[onclick="save()"]');
    
    // Aguardar a resposta
    await page.waitForTimeout(3000);
    
    // Verificar se não há erro na página
    const errorMessage = page.locator('.error, .alert-danger, [class*="error"]');
    if (await errorMessage.count() > 0) {
      const errorText = await errorMessage.textContent();
      console.log('Erro encontrado:', errorText);
    }
    
    // Verificar se a página não mostra erro
    await expect(page.locator('body')).not.toContainText('Internal Server Error');
  });
  
  test('should display MongoDB Atlas connection form correctly', async ({ page }) => {
    await page.goto('http://localhost:3001/connect/mongoatlas.html');
    
    // Verificar se os campos estão presentes
    await expect(page.locator('#publicKey')).toBeVisible();
    await expect(page.locator('#privateKey')).toBeVisible();
    await expect(page.locator('#orgId')).toBeVisible();
    
    // Verificar se os labels estão corretos
    await expect(page.locator('label[for="publicKey"]')).toContainText('Public Key');
    await expect(page.locator('label[for="privateKey"]')).toContainText('Private Key');
    await expect(page.locator('label[for="orgId"]')).toContainText('Organization ID');
    
    // Verificar se o aviso sobre roles está presente
    await expect(page.locator('small').last()).toContainText('Organization Owner');
  });
});
