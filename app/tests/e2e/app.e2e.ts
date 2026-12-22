import { test, expect } from '@playwright/test';

test.describe('TEC Data App — E2E (navegador real)', () => {

  test('Dashboard carga y muestra carteras y activos', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Panel de mercado');
    await expect(page.getByText('Cartera Principal')).toBeVisible();
    await expect(page.getByText('Cartera Conservadora')).toBeVisible();
    await expect(page.getByText('Cartera Agresiva')).toBeVisible();
    await expect(page.getByText('AAPL')).toBeVisible();
    await expect(page.getByText('BTC/USD')).toBeVisible();
  });

  test('Página de login muestra formulario', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'TEC DATA' })).toBeVisible();
  });

  test('Página 404 muestra mensaje y enlace al Dashboard', async ({ page }) => {
    await page.goto('/ruta-inexistente-xyz');
    await expect(page.getByText('Página no encontrada')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Volver al Dashboard' })).toBeVisible();
  });

  test('Navegación: Dashboard → Mercado', async ({ page }) => {
    await page.goto('/');
    // Usar el enlace del header (primera ocurrencia en el DOM)
    await page.locator('header a[href="/mercado"]').first().click();
    await expect(page).toHaveURL('/mercado');
    await expect(page.locator('h1')).toContainText('Mercado');
  });

  test('Navegación entre rutas principales', async ({ page }) => {
    await page.goto('/clientes');
    await expect(page.locator('h1')).toContainText('Clientes');
    await page.goto('/carteras');
    await expect(page.locator('h1')).toContainText('Carteras');
    await page.goto('/alertas');
    await expect(page.locator('h1')).toContainText('Alertas');
  });
});
