import { test, expect } from '@playwright/test';
import { seedSesionE2E } from './auth-seed';

/**
 * compatibilidad.e2e.ts
 * Pruebas T7.7 (Sprint 7) — RNF-08: Matriz de compatibilidad 4 navegadores
 * Valida que las funcionalidades críticas funcionen en Chrome, Edge, Firefox y Safari.
 *
 * Estas pruebas se ejecutan automáticamente en cada proyecto configurado en
 * playwright.config.ts (chromium-chrome, chromium-edge, firefox, webkit-safari).
 */

test.describe('Compatibilidad entre navegadores — Rutas con sesión', () => {
  test('Dashboard carga correctamente', async ({ page }) => {
    await seedSesionE2E(page);
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Panel de mercado');
    await expect(page.getByText('Cartera Principal')).toBeVisible();
  });

  test('Dashboard muestra tabla de activos con precios', async ({ page }) => {
    await seedSesionE2E(page);
    await page.goto('/');
    await expect(page.getByText('AAPL')).toBeVisible();
    await expect(page.getByText('BTC/USD')).toBeVisible();
    await expect(page.getByText('XAU/USD')).toBeVisible();
  });

  test('Mercado muestra tarjetas de activos', async ({ page }) => {
    await seedSesionE2E(page);
    await page.goto('/mercado');
    await expect(page.locator('h1')).toContainText('Mercado');
    const tarjetas = page.locator('div[role="button"][aria-label^="Cotización de"]');
    await expect(tarjetas.first()).toBeVisible();
  });

  test('Navegación por rutas principales funciona', async ({ page }) => {
    await seedSesionE2E(page);
    await page.goto('/clientes');
    await expect(page.locator('h1')).toContainText('Clientes');

    await page.goto('/carteras');
    await expect(page.locator('h1')).toContainText('Carteras');

    await page.goto('/alertas');
    await expect(page.locator('h1')).toContainText('Alertas');
  });

  test('Renderizado responsivo en móvil', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await seedSesionE2E(page);
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Panel de mercado');
  });
});

test.describe('Compatibilidad entre navegadores — Rutas públicas sin sesión', () => {
  test('Página de login es accesible', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'TEC DATA' })).toBeVisible();
  });

  test('Página 404 muestra mensaje de error', async ({ page }) => {
    await page.goto('/ruta-inexistente-xyz');
    await expect(page.getByText('Página no encontrada')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Volver al Dashboard' })).toBeVisible();
  });
});

test.describe('Compatibilidad entre navegadores — Reportes y Carteras', () => {
  test('Página de reportes renderiza configurador', async ({ page }) => {
    await seedSesionE2E(page);
    await page.goto('/reportes');
    await expect(page.locator('h1')).toContainText('Reportes');
    await expect(page.getByRole('button', { name: /Generar reporte/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /PDF/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /CSV/i })).toBeVisible();
  });

  test('Carteras muestra tarjetas de inversión', async ({ page }) => {
    await seedSesionE2E(page);
    await page.goto('/carteras');
    await expect(page.locator('h1')).toContainText('Carteras');
    await expect(page.getByText('Cartera Principal')).toBeVisible();
  });

  test('Estado de fuentes muestra proveedores', async ({ page }) => {
    await seedSesionE2E(page);
    await page.goto('/fuentes');
    await expect(page.locator('h1')).toContainText('Estado de fuentes');
    // Al menos uno de los proveedores principales debe estar visible
    const proveedores = page.locator('text=/Supabase|Gold API|Binance|Twelve Data|Finnhub/');
    await expect(proveedores.first()).toBeVisible();
  });
});
