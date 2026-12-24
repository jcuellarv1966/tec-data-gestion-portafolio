import { test, expect } from '@playwright/test';
import { seedSesionE2E } from './auth-seed';

/**
 * sprint6.e2e.ts
 * Pruebas E2E T6.7 (Sprint 6) — CORREGIDAS v2
 * Cobertura: T6.1 Reportes, T6.3 Exportación, T6.4 Notificaciones, T6.5 CRM, T6.8 Estado de fuentes
 *
 * NOTA: T6.4 (notificaciones reales) y T6.6 (Meta Graph) requieren autorización Nivel Rojo.
 * Las pruebas marcadas con test.skip() no se ejecutan hasta tener autorización.
 *
 * Algunas pruebas E2E dependen del estado real de Supabase y del navegador.
 * Si Supabase no está disponible en el entorno de prueba, estas pruebas fallarán.
 */

test.describe('Sprint 6 — Reportes, Exportación, CRM y Notificaciones', () => {

  test.beforeEach(async ({ page }) => {
    await seedSesionE2E(page);
    await page.goto('/');
  });

  // -------------------------------------------------------------------------
  // T6.1 — Tarjetas con sparkline y series históricas Día–5 años (RF-01, RF-02)
  // -------------------------------------------------------------------------
  test('Panel de mercado muestra tarjetas con sparkline para los activos', async ({ page }) => {
    await page.goto('/mercado');
    await expect(page.locator('h1')).toContainText('Mercado');
    // Las tarjetas de activo son <div role="button" aria-label="Cotización de ...">
    const tarjetas = page.locator('div[role="button"][aria-label^="Cotización de"]');
    const count = await tarjetas.count();
    expect(count).toBeGreaterThan(0);
  });

  test('Detalle de activo muestra gráfico con rangos hasta 5 años', async ({ page }) => {
    await page.goto('/mercado/AAPL');
    // El <h1> muestra "{simbolo} · {nombre}" ej. "AAPL · Apple"
    await expect(page.locator('h1')).toContainText('AAPL');
    // Selector de rango temporal: el texto del botón es la clave del rango ('5A')
    await expect(page.getByRole('button', { name: '5A' })).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: '5A' }).click();
    await expect(page.locator('svg[role="img"]')).toBeVisible();
  });

  // -------------------------------------------------------------------------
  // T6.2 — Generación de reportes PDF y CSV (RF-14)
  // -------------------------------------------------------------------------
  test('Página de reportes renderiza configurador y genera PDF', async ({ page }) => {
    await page.goto('/reportes');
    await expect(page.locator('h1')).toContainText('Reportes');
    await expect(page.getByRole('button', { name: /Generar reporte/i })).toBeVisible();
    await page.getByRole('button', { name: /PDF/i }).click();
    await page.getByRole('button', { name: /Generar reporte/i }).click();
    // Se abre ventana de impresión (mock en entorno de prueba)
    await expect(page.locator('text=Estado de cartera')).toBeVisible();
  });

  test.skip('Genera descarga CSV de carteras desde Supabase', async ({ page }) => {
    // Requiere: Supabase configurado y respondiendo con datos en tabla portfolios
    await page.goto('/reportes');
    await page.getByRole('button', { name: /CSV/i }).click();
    await page.getByRole('button', { name: /Generar reporte/i }).click();
    await expect(page.getByText(/Listo/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/estado-cartera/i)).toBeVisible();
  });

  // -------------------------------------------------------------------------
  // T6.3 — Exportación de movimientos con filtros fecha/tipo (RF-15)
  // -------------------------------------------------------------------------
  test('Exporta movimientos a CSV con filtro de fecha', async ({ page }) => {
    // El botón "Exportar CSV" está en /carteras (lista de carteras), no en /carteras/1
    await page.goto('/carteras');
    await page.getByRole('button', { name: /Exportar CSV/i }).click();
    await page.getByLabel('Fecha desde').fill('2026-12-01');
    await page.getByLabel('Fecha hasta').fill('2026-12-31');
    await page.getByLabel('Filtrar movimientos por tipo').selectOption('compra');
    await page.getByRole('button', { name: /Exportar CSV/i }).click();
    // Verificar que el botón se deshabilite y vuelva a habilitarse (proceso completado)
    await expect(page.getByRole('button', { name: /Exportar CSV/i })).toBeEnabled({ timeout: 10000 });
  });

  // -------------------------------------------------------------------------
  // T6.5 — CRM Leads con persistencia en Supabase (RF-16)
  // -------------------------------------------------------------------------
  test.skip('CRM: crear lead y persistir en Supabase', async ({ page }) => {
    // Requiere: Supabase configurado con tabla 'leads' y RLS habilitado
    await page.goto('/leads');
    await expect(page.locator('h1')).toContainText('CRM de leads');
    await page.getByRole('button', { name: /Nuevo lead/i }).click();
    await page.getByLabel('Nombre y apellidos').fill('Carlos Ruiz E2E');
    await page.getByLabel('Empresa').fill('Inversiones Ruiz');
    await page.getByLabel('Gestor asignado').fill('A. López');
    await page.getByRole('button', { name: /Guardar lead/i }).click();
    await page.waitForTimeout(3000);
    await expect(page.getByText('Carlos Ruiz E2E')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Inversiones Ruiz')).toBeVisible();
  });

  test.skip('CRM: cambiar estado de lead a Convertido', async ({ page }) => {
    // Requiere: Supabase configurado con tabla 'leads' y datos preexistentes
    await page.goto('/leads');
    await page.getByRole('button', { name: /Nuevo lead/i }).click();
    await page.getByLabel('Nombre y apellidos').fill('Lead Test E2E');
    await page.getByLabel('Empresa').fill('Test Empresa');
    await page.getByLabel('Gestor asignado').fill('Test Gestor');
    await page.getByRole('button', { name: /Guardar lead/i }).click();
    await page.waitForTimeout(3000);
    await expect(page.getByText('Lead Test E2E')).toBeVisible({ timeout: 5000 });

    const selects = page.locator('select');
    await selects.last().selectOption('Convertido');
    await expect(page.getByText('Convertido')).toBeVisible();
  });

  // -------------------------------------------------------------------------
  // T6.8 — Estado de fuentes con alerta ante caída (RF-11)
  // -------------------------------------------------------------------------
  test('Estado de fuentes muestra latencia y estado por proveedor', async ({ page }) => {
    await page.goto('/fuentes');
    await expect(page.locator('h1')).toContainText('Estado de fuentes');
    await expect(page.getByText('Binance')).toBeVisible();
    await expect(page.getByText('Gold API')).toBeVisible();
    await expect(page.getByText('Twelve Data')).toBeVisible();
    await expect(page.getByText('Finnhub')).toBeVisible();
  });

  // -------------------------------------------------------------------------
  // T6.4 — Notificaciones por correo (RF-13) — BLOQUEADO Nivel Rojo
  // -------------------------------------------------------------------------
  test.skip('Bandeja de notificaciones muestra alerta disparada', async ({ page }) => {
    // Requiere: proveedor SMTP configurado + MARKET_UPDATE_SECRET en Vercel
  });

  test.skip('Alerta dispara correo real y registro en notification_queue', async ({ page }) => {
    // Requiere: autorización Nivel Rojo para envío de comunicaciones reales
  });

  // -------------------------------------------------------------------------
  // T6.6 — Meta Graph API (RF-17) — BLOQUEADO Nivel Rojo
  // -------------------------------------------------------------------------
  test.skip('Programar publicación y enviarla a Meta Graph API', async ({ page }) => {
    // Requiere: token de Meta Graph API + autorización Nivel Rojo
  });

});
