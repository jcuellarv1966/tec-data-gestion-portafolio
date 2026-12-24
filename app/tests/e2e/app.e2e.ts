import { test, expect } from '@playwright/test';
import { seedSesionE2E } from './auth-seed';

test.describe('TEC Data App — E2E (navegador real)', () => {
  test.beforeEach(async ({ page }) => {
    await seedSesionE2E(page);
  });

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
    // Usar el enlace del Sidebar (el header ahora muestra menú tipo landing)
    await page.locator('aside a[href="/mercado"]').first().click();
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

  test('Sprint 5: alta de cartera con objetivo, benchmark y horizonte', async ({ page }) => {
    await page.goto('/carteras');
    await page.getByRole('link', { name: 'Nueva cartera' }).click();
    await expect(page).toHaveURL('/carteras/nueva');
    await expect(page.locator('h1')).toContainText('Nueva cartera');
    await expect(page.getByLabel('Nombre de la cartera')).toBeVisible();
    await expect(page.getByLabel('Objetivo (USD)')).toBeVisible();
    await expect(page.getByLabel('Benchmark')).toBeVisible();
    await expect(page.getByLabel('Horizonte')).toBeVisible();
  });

  test('Sprint 5: alta de cliente KYC y estado real de fuentes', async ({ page }) => {
    await page.goto('/clientes');
    await page.getByRole('link', { name: 'Nuevo cliente' }).click();
    await expect(page).toHaveURL('/clientes/nuevo');
    await expect(page.getByRole('heading', { name: 'Nuevo cliente' })).toBeVisible();
    await expect(page.getByLabel('Documento de identidad')).toBeVisible();

    await page.goto('/fuentes');
    await expect(page.locator('h1')).toContainText('Estado de fuentes');
    await expect(page.getByText('Supabase')).toBeVisible();
    await expect(page.getByText('Gold API')).toBeVisible();
  });

  test('Sprint 5: recuperar contraseña y preferencias con cambio de contraseña', async ({ page }) => {
    await page.goto('/login/recover');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Enviar enlace de recuperación' })).toBeVisible();

    await page.goto('/ajustes');
    await expect(page.getByLabel('Nueva contraseña')).toBeVisible();
    await expect(page.getByLabel('Confirmar contraseña')).toBeVisible();
  });
});

test.describe('Rutas protegidas — sin sesión', () => {
  test('redirige / y /mercado a /login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/login');
    await expect(page.locator('input[type="email"]')).toBeVisible();

    await page.goto('/mercado');
    await expect(page).toHaveURL('/login');
  });
});
