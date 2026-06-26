import { Page, Locator } from '@playwright/test';

/**
 * Helper para substituir waitForTimeout por esperas condicionais
 * Evita sleeps arbitrários que tornam os testes lentos
 */

/**
 * Aguarda até que um elemento esteja visível e pronto para interação
 * Substitui: await page.waitForTimeout(500) + await page.waitForSelector(...)
 */
export async function waitForElementReady(
  locator: Locator,
  options?: { timeout?: number }
): Promise<void> {
  await locator.waitFor({ state: 'visible', timeout: options?.timeout || 5000 });
  // Pequeno delay apenas para garantir que animações/transições terminaram
  await locator.waitFor({ state: 'attached' });
}

/**
 * Aguarda até que a página esteja completamente carregada
 * Substitui: await page.waitForLoadState('networkidle') + waitForTimeout
 */
export async function waitForPageReady(page: Page): Promise<void> {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {
    // Se networkidle demorar muito, pelo menos garantir que DOM está pronto
    console.log('⚠️ networkidle timeout, continuando...');
  });
}

/**
 * Aguarda até que uma ação seja completada (ex: form submit)
 * Substitui: waitForTimeout após cliques/submits
 */
export async function waitForActionComplete(
  page: Page,
  expectedUrl?: string | RegExp
): Promise<void> {
  if (expectedUrl) {
    await page.waitForURL(expectedUrl, { timeout: 15000 }).catch(() => {
      // Se não redirecionar, pelo menos garantir que a ação foi processada
      console.log('⚠️ URL não mudou como esperado, continuando...');
    });
  } else {
    // Aguardar um pouco para garantir que a ação foi processada
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  }
}

/**
 * Aguarda até que um elemento desapareça (loading, spinners, etc)
 */
export async function waitForElementGone(
  locator: Locator,
  timeout = 10000
): Promise<void> {
  await locator.waitFor({ state: 'hidden', timeout }).catch(() => {
    // Se não desaparecer, continuar mesmo assim
    console.log('⚠️ Elemento não desapareceu, continuando...');
  });
}

/**
 * Aguarda até que uma requisição seja completada
 */
export async function waitForAPIResponse(
  page: Page,
  urlPattern: string | RegExp,
  timeout = 15000
): Promise<void> {
  await page.waitForResponse(
    (response) => {
      const url = response.url();
      if (typeof urlPattern === 'string') {
        return url.includes(urlPattern);
      }
      return urlPattern.test(url);
    },
    { timeout }
  );
}
