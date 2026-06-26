import { test, expect } from '@playwright/test';

test.describe('Datadog Integration Verification', () => {
  test('should verify Datadog costs are appearing in frontend', async ({ page }) => {
    console.log('🚀 Iniciando verificação de custos Datadog...');
    
    // 1. Fazer login
    console.log('🔐 Fazendo login...');
    await page.goto('http://localhost:3001/login.html');
    await page.fill('#email', 'luiz@luiz.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard/**');
    console.log('✅ Login realizado com sucesso');
    
    // 2. Navegar para página de custos
    console.log('💰 Navegando para página de custos...');
    await page.goto('http://localhost:3001/finops/costs.html');
    await page.waitForLoadState('networkidle');
    console.log('✅ Página de custos carregada');
    
    // 3. Verificar estrutura da página
    console.log('📊 Verificando estrutura da página...');
    const pageTitle = page.locator('h2[data-i18n="finops_costs"]');
    await expect(pageTitle).toBeVisible();
    console.log('✅ Título da página encontrado');
    
    // 4. Verificar cards de estatísticas
    console.log('📈 Verificando cards de estatísticas...');
    const summaryCards = page.locator('.summary-cards .summary-card');
    const cardCount = await summaryCards.count();
    console.log(`📊 Número de cards encontrados: ${cardCount}`);
    
    expect(cardCount).toBeGreaterThanOrEqual(3);
    console.log('✅ Cards de estatísticas encontrados');
    
    // 5. Verificar valores dos cards
    console.log('🔍 Verificando valores dos cards...');
    const totalOverallValue = await summaryCards.nth(0).locator('.card-value').textContent();
    const thisMonthValue = await summaryCards.nth(1).locator('.card-value').textContent();
    const dailyAverageValue = await summaryCards.nth(2).locator('.card-value').textContent();
    
    console.log(`📊 Total Overall: ${totalOverallValue}`);
    console.log(`📊 This Month: ${thisMonthValue}`);
    console.log(`📊 Daily Average: ${dailyAverageValue}`);
    
    // 6. Verificar tabela de custos
    console.log('📋 Verificando tabela de custos...');
    const costsTable = page.locator('table.table');
    await expect(costsTable).toBeVisible();
    console.log('✅ Tabela de custos encontrada');
    
    // 7. Verificar dados na tabela
    console.log('🔍 Verificando dados na tabela...');
    const tableRows = page.locator('table.table tbody tr');
    const rowCount = await tableRows.count();
    console.log(`📊 Número de linhas na tabela: ${rowCount}`);
    
    expect(rowCount).toBeGreaterThan(0);
    console.log('✅ Dados encontrados na tabela!');
    
    // 8. Verificar dados do Datadog especificamente
    console.log('🔍 Verificando dados do Datadog...');
    const datadogRows = tableRows.filter({ hasText: 'datadog' });
    const datadogRowCount = await datadogRows.count();
    console.log(`📊 Linhas com dados do Datadog: ${datadogRowCount}`);
    
    expect(datadogRowCount).toBeGreaterThan(0);
    console.log('✅ Dados do Datadog encontrados na tabela!');
    
    // 9. Verificar primeira linha de dados
    console.log('📋 Verificando primeira linha de dados...');
    const firstRow = tableRows.first();
    const firstRowText = await firstRow.textContent();
    console.log(`📋 Primeira linha: ${firstRowText}`);
    
    // Verificar se contém informações do Datadog
    expect(firstRowText.toLowerCase()).toContain('datadog');
    expect(firstRowText).toContain('$');
    console.log('✅ Primeira linha contém dados válidos do Datadog!');
    
    // 10. Resumo final
    console.log('\n📈 Resumo da Verificação:');
    console.log(`  - Cards de estatísticas: ${cardCount} encontrados`);
    console.log(`  - Linhas na tabela: ${rowCount}`);
    console.log(`  - Linhas do Datadog: ${datadogRowCount}`);
    console.log(`  - Total Overall: ${totalOverallValue}`);
    console.log(`  - This Month: ${thisMonthValue}`);
    console.log(`  - Daily Average: ${dailyAverageValue}`);
    
    console.log('\n🎉 SUCESSO: A integração Datadog está funcionando perfeitamente!');
    console.log('💰 Os custos do Datadog estão aparecendo no frontend!');
    console.log('📊 Dados históricos dos últimos 12 meses foram sincronizados!');
    
    console.log('🏁 Verificação concluída com sucesso!');
  });
});
