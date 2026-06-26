import { test, expect } from '@playwright/test';

const BASE_URL = 'https://tinymanager-fullstack.vercel.app';
const TEST_EMAIL = 'demo@tinymanager.com';
const TEST_PASSWORD = 'sdfadfwrpieuriweri';

interface LanguageIssue {
  page: string;
  element: string;
  currentText: string;
  expectedText: string;
  selector?: string;
}

const languageIssues: LanguageIssue[] = [];

function addLanguageIssue(page: string, element: string, currentText: string, expectedText: string, selector?: string) {
  languageIssues.push({
    page,
    element,
    currentText,
    expectedText,
    selector
  });
}

test.describe('Language Check - Portuguese', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto(`${BASE_URL}/login.html`);
    await page.fill('input[name="email"]', TEST_EMAIL);
    await page.fill('input[name="password"]', TEST_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL(`${BASE_URL}/`);
  });

  test('Check Login Page Language', async ({ page }) => {
    await page.goto(`${BASE_URL}/login.html`);
    
    // Check for English texts that should be in Portuguese
    const englishTexts = [
      { selector: 'button[type="submit"]', expected: 'Entrar' },
      { selector: 'input[name="email"]', expected: 'Email', attribute: 'placeholder' },
      { selector: 'input[name="password"]', expected: 'Senha', attribute: 'placeholder' },
    ];

    for (const item of englishTexts) {
      const element = page.locator(item.selector);
      if (await element.isVisible()) {
        const text = item.attribute 
          ? await element.getAttribute(item.attribute)
          : await element.textContent();
        
        if (text && (text.toLowerCase().includes('login') || text.toLowerCase().includes('email') || text.toLowerCase().includes('password'))) {
          addLanguageIssue('login.html', item.selector, text, item.expected, item.selector);
        }
      }
    }
  });

  test('Check Dashboard Language', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    
    // Check for English texts in navigation
    const navLinks = page.locator('nav a');
    const navCount = await navLinks.count();
    
    for (let i = 0; i < navCount; i++) {
      const link = navLinks.nth(i);
      const text = await link.textContent();
      
      if (text) {
        const englishPhrases = ['Dashboard', 'Raw Member', 'Managed Member', 'Team', 'Connection', 'Organization', 'Notification', 'Plan', 'User'];
        const portuguesePhrases = ['Painel', 'Membros Externos', 'Membros Gerenciados', 'Equipes', 'Conexões', 'Organizações', 'Notificações', 'Planos', 'Usuários'];
        
        englishPhrases.forEach((english, index) => {
          if (text.includes(english)) {
            addLanguageIssue('dashboard', `nav link: ${english}`, text, portuguesePhrases[index]);
          }
        });
      }
    }
  });

  test('Check FinOps Costs Page Language', async ({ page }) => {
    await page.goto(`${BASE_URL}/finops/costs.html`);
    
    // Check page title
    const title = await page.title();
    if (title.includes('Costs') || title.includes('FinOps')) {
      addLanguageIssue('finops/costs.html', 'page title', title, 'TinyManager • FinOps - Custos');
    }
    
    // Check buttons and labels
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      
      if (text) {
        const englishButtons = {
          'Add Cost': 'Adicionar Custo',
          'Edit': 'Editar',
          'Delete': 'Excluir',
          'Save': 'Salvar',
          'Cancel': 'Cancelar',
          'Clear': 'Limpar',
          'Last month': 'Último mês',
          'Last 3 months': 'Últimos 3 meses',
          'Last 6 months': 'Últimos 6 meses'
        };
        
        Object.entries(englishButtons).forEach(([english, portuguese]) => {
          if (text.trim() === english) {
            addLanguageIssue('finops/costs.html', `button: ${english}`, text, portuguese);
          }
        });
      }
    }
    
    // Check table headers
    const tableHeaders = page.locator('th');
    const headerCount = await tableHeaders.count();
    
    for (let i = 0; i < headerCount; i++) {
      const header = tableHeaders.nth(i);
      const text = await header.textContent();
      
      if (text) {
        const englishHeaders = {
          'Date': 'Data',
          'Provider': 'Provedor',
          'Amount': 'Valor',
          'Currency': 'Moeda',
          'Description': 'Descrição',
          'Actions': 'Ações'
        };
        
        Object.entries(englishHeaders).forEach(([english, portuguese]) => {
          if (text.trim() === english) {
            addLanguageIssue('finops/costs.html', `table header: ${english}`, text, portuguese);
          }
        });
      }
    }
  });

  test('Check Managed Members Page Language', async ({ page }) => {
    await page.goto(`${BASE_URL}/team/managed-members.html`);
    
    // Check page elements
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      
      if (text) {
        const englishButtons = {
          'Create': 'Criar',
          'Edit': 'Editar',
          'Delete': 'Excluir'
        };
        
        Object.entries(englishButtons).forEach(([english, portuguese]) => {
          if (text.trim() === english) {
            addLanguageIssue('team/managed-members.html', `button: ${english}`, text, portuguese);
          }
        });
      }
    }
  });

  test('Check Teams Page Language', async ({ page }) => {
    await page.goto(`${BASE_URL}/team/teams.html`);
    
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      
      if (text && ['Create Team', 'Edit Team', 'Delete Team', 'Save', 'Cancel'].includes(text.trim())) {
        const translations = {
          'Create Team': 'Criar Equipe',
          'Edit Team': 'Editar Equipe', 
          'Delete Team': 'Excluir Equipe',
          'Save': 'Salvar',
          'Cancel': 'Cancelar'
        };
        addLanguageIssue('team/teams.html', `button: ${text}`, text, translations[text.trim() as keyof typeof translations] || text);
      }
    }
  });

  test('Check Organizations Page Language', async ({ page }) => {
    await page.goto(`${BASE_URL}/configurations/organizations.html`);
    
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      
      if (text) {
        const englishButtons = {
          'Create Organization': 'Criar Organização',
          'Switch To': 'Alternar Para',
          'Delete': 'Excluir',
          'Leave': 'Sair',
          'Invite Members': 'Convidar Membros',
          'Send Invite': 'Enviar Convite'
        };
        
        Object.entries(englishButtons).forEach(([english, portuguese]) => {
          if (text.trim() === english) {
            addLanguageIssue('configurations/organizations.html', `button: ${english}`, text, portuguese);
          }
        });
      }
    }
  });

  test('Check Connections Page Language', async ({ page }) => {
    await page.goto(`${BASE_URL}/configurations/connections.html`);
    
    // Check connection provider names and buttons
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      
      if (text && ['Connect', 'Disconnect', 'Sync', 'Test Connection'].includes(text.trim())) {
        const translations = {
          'Connect': 'Conectar',
          'Disconnect': 'Desconectar',
          'Sync': 'Sincronizar',
          'Test Connection': 'Testar Conexão'
        };
        addLanguageIssue('configurations/connections.html', `button: ${text}`, text, translations[text.trim() as keyof typeof translations] || text);
      }
    }
  });

  test('Check Raw Members Page Language', async ({ page }) => {
    await page.goto(`${BASE_URL}/team/raw-members.html`);
    
    // Check table headers and content
    const headers = page.locator('th');
    const headerCount = await headers.count();
    
    for (let i = 0; i < headerCount; i++) {
      const header = headers.nth(i);
      const text = await header.textContent();
      
      if (text) {
        const englishHeaders = {
          'Name': 'Nome',
          'Email': 'Email', 
          'Provider': 'Provedor',
          'External ID': 'ID Externo',
          'Status': 'Status',
          'Actions': 'Ações'
        };
        
        Object.entries(englishHeaders).forEach(([english, portuguese]) => {
          if (text.trim() === english) {
            addLanguageIssue('team/raw-members.html', `header: ${english}`, text, portuguese);
          }
        });
      }
    }
  });

  test('Check Access Management Page Language', async ({ page }) => {
    await page.goto(`${BASE_URL}/access/index.html`);
    
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      
      if (text && ['View Details', 'Manage Access', 'Remove Access'].includes(text.trim())) {
        const translations = {
          'View Details': 'Ver Detalhes',
          'Manage Access': 'Gerenciar Acesso',
          'Remove Access': 'Remover Acesso'
        };
        addLanguageIssue('access/index.html', `button: ${text}`, text, translations[text.trim() as keyof typeof translations] || text);
      }
    }
  });

  test('Check 1:1 Page Language', async ({ page }) => {
    await page.goto(`${BASE_URL}/team/oneonones.html`);
    
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      
      if (text && ['Schedule 1:1', 'Edit', 'Cancel', 'Complete'].includes(text.trim())) {
        const translations = {
          'Schedule 1:1': 'Agendar 1:1',
          'Edit': 'Editar',
          'Cancel': 'Cancelar', 
          'Complete': 'Concluir'
        };
        addLanguageIssue('team/oneonones.html', `button: ${text}`, text, translations[text.trim() as keyof typeof translations] || text);
      }
    }
  });

  test('Generate Language Issues Report', async () => {
    console.log('📝 LANGUAGE ISSUES REPORT');
    console.log('========================');
    
    if (languageIssues.length === 0) {
      console.log('✅ No language issues found!');
      return;
    }
    
    // Group by page
    const issuesByPage = languageIssues.reduce((acc, issue) => {
      if (!acc[issue.page]) {
        acc[issue.page] = [];
      }
      acc[issue.page].push(issue);
      return acc;
    }, {} as Record<string, LanguageIssue[]>);
    
    Object.entries(issuesByPage).forEach(([page, issues]) => {
      console.log(`\n📄 ${page}:`);
      issues.forEach(issue => {
        console.log(`   ❌ ${issue.element}: "${issue.currentText}" → "${issue.expectedText}"`);
      });
    });
    
    console.log(`\n📊 Total issues found: ${languageIssues.length}`);
  });
});