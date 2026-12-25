# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: compatibilidad.e2e.ts >> Compatibilidad entre navegadores — Rutas públicas sin sesión >> Página 404 muestra mensaje de error
- Location: tests/e2e/compatibilidad.e2e.ts:66:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Página no encontrada')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Página no encontrada') with timeout 5000ms
  - waiting for getByText('Página no encontrada')

```

```yaml
- banner:
  - link "Tec Data — Inicio":
    - /url: /inicio
    - text: TEC DATA
  - navigation "Navegación principal":
    - link "Inicio":
      - /url: /inicio#inicio
    - link "Servicios":
      - /url: /inicio#servicios
    - link "Nosotros":
      - /url: /inicio#nosotros
    - link "Contacto":
      - /url: /inicio#contacto
  - textbox "Buscar clientes, activos y movimientos":
    - /placeholder: Buscar clientes, activos y movimientos…
  - button "Notificaciones"
  - paragraph: Invitado
  - paragraph: Sin sesión
  - button "Cerrar sesión": Salir
- complementary:
  - navigation "Menú lateral":
    - link "Dashboard":
      - /url: /
    - link "Mercado":
      - /url: /mercado
    - link "Clientes":
      - /url: /clientes
    - link "Carteras":
      - /url: /carteras
    - link "Alertas":
      - /url: /alertas
    - link "Reportes":
      - /url: /reportes
    - link "Auditoría":
      - /url: /auditoria
    - link "Preferencias":
      - /url: /ajustes
  - text: I
  - paragraph: Invitado
  - paragraph: Sin sesión
- main:
  - text: TD
  - heading "TEC DATA" [level=2]
  - paragraph: Gestión Integral de Activos Financieros
  - text: Correo electrónico
  - textbox "Correo electrónico" [required]:
    - /placeholder: nombre@tecdata.com
  - text: Contraseña
  - textbox "Contraseña" [required]:
    - /placeholder: ············
  - checkbox "Recordar sesión"
  - text: Recordar sesión
  - link "¿Olvidaste tu contraseña?":
    - /url: /login/recover
  - button "Entrar"
  - text: o continuar con
  - button "Iniciar sesión con Google Workspace": Google Workspace
  - text: Advertencia
  - strong: Sin licencia comercial vigente
  - text: Los datos de mercado se mostrarán en modo simulación.
- contentinfo:
  - heading "Aviso de riesgo" [level=3]
  - paragraph: Los datos de mercado pueden tener retraso y no constituyen asesoramiento financiero. Tec Data no se hace responsable por decisiones de inversión basadas en esta información. Verifique siempre con fuentes oficiales antes de operar.
  - heading "Licencia comercial de datos" [level=3]
  - paragraph: "Proveedores: Gold API · Twelve Data · Binance · Alpha Vantage · Meta Graph API. Acta de licencia comercial pendiente de archivo definitivo."
  - heading "Estado de datos" [level=3]
  - paragraph: "Modo: En vivo (14/14 activos) · Caché: hasta 15 min · Fallback: serie determinista simulada sin licencia comercial."
  - text: © 2026 Tec Data · Gestión Integral de Activos Financieros · Todos los derechos reservados
  - link "Aviso de riesgo":
    - /url: /aviso-riesgo
  - text: "|"
  - link "Preferencias":
    - /url: /ajustes
  - text: "|"
  - link "Bitácora de auditoría":
    - /url: /auditoria
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { seedSesionE2E } from './auth-seed';
  3  | 
  4  | /**
  5  |  * compatibilidad.e2e.ts
  6  |  * Pruebas T7.7 (Sprint 7) — RNF-08: Matriz de compatibilidad 4 navegadores
  7  |  * Valida que las funcionalidades críticas funcionen en Chrome, Edge, Firefox y Safari.
  8  |  *
  9  |  * Estas pruebas se ejecutan automáticamente en cada proyecto configurado en
  10 |  * playwright.config.ts (chromium-chrome, chromium-edge, firefox, webkit-safari).
  11 |  */
  12 | 
  13 | test.describe('Compatibilidad entre navegadores — Rutas con sesión', () => {
  14 |   test('Dashboard carga correctamente', async ({ page }) => {
  15 |     await seedSesionE2E(page);
  16 |     await page.goto('/');
  17 |     await expect(page.locator('h1')).toContainText('Panel de mercado');
  18 |     await expect(page.getByText('Cartera Principal')).toBeVisible();
  19 |   });
  20 | 
  21 |   test('Dashboard muestra tabla de activos con precios', async ({ page }) => {
  22 |     await seedSesionE2E(page);
  23 |     await page.goto('/');
  24 |     await expect(page.getByText('AAPL')).toBeVisible();
  25 |     await expect(page.getByText('BTC/USD')).toBeVisible();
  26 |     await expect(page.getByText('XAU/USD')).toBeVisible();
  27 |   });
  28 | 
  29 |   test('Mercado muestra tarjetas de activos', async ({ page }) => {
  30 |     await seedSesionE2E(page);
  31 |     await page.goto('/mercado');
  32 |     await expect(page.locator('h1')).toContainText('Mercado');
  33 |     const tarjetas = page.locator('div[role="button"][aria-label^="Cotización de"]');
  34 |     await expect(tarjetas.first()).toBeVisible();
  35 |   });
  36 | 
  37 |   test('Navegación por rutas principales funciona', async ({ page }) => {
  38 |     await seedSesionE2E(page);
  39 |     await page.goto('/clientes');
  40 |     await expect(page.locator('h1')).toContainText('Clientes');
  41 | 
  42 |     await page.goto('/carteras');
  43 |     await expect(page.locator('h1')).toContainText('Carteras');
  44 | 
  45 |     await page.goto('/alertas');
  46 |     await expect(page.locator('h1')).toContainText('Alertas');
  47 |   });
  48 | 
  49 |   test('Renderizado responsivo en móvil', async ({ page }) => {
  50 |     await page.setViewportSize({ width: 375, height: 667 });
  51 |     await seedSesionE2E(page);
  52 |     await page.goto('/');
  53 |     await expect(page.locator('h1')).toContainText('Panel de mercado');
  54 |   });
  55 | });
  56 | 
  57 | test.describe('Compatibilidad entre navegadores — Rutas públicas sin sesión', () => {
  58 |   test('Página de login es accesible', async ({ page }) => {
  59 |     await page.goto('/login');
  60 |     await expect(page.locator('input[type="email"]')).toBeVisible();
  61 |     await expect(page.locator('input[type="password"]')).toBeVisible();
  62 |     await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  63 |     await expect(page.getByRole('heading', { name: 'TEC DATA' })).toBeVisible();
  64 |   });
  65 | 
  66 |   test('Página 404 muestra mensaje de error', async ({ page }) => {
  67 |     await page.goto('/ruta-inexistente-xyz');
> 68 |     await expect(page.getByText('Página no encontrada')).toBeVisible();
     |                                                          ^ Error: expect(locator).toBeVisible() failed
  69 |     await expect(page.getByRole('link', { name: 'Volver al Dashboard' })).toBeVisible();
  70 |   });
  71 | });
  72 | 
  73 | test.describe('Compatibilidad entre navegadores — Reportes y Carteras', () => {
  74 |   test('Página de reportes renderiza configurador', async ({ page }) => {
  75 |     await seedSesionE2E(page);
  76 |     await page.goto('/reportes');
  77 |     await expect(page.locator('h1')).toContainText('Reportes');
  78 |     await expect(page.getByRole('button', { name: /Generar reporte/i })).toBeVisible();
  79 |     await expect(page.getByRole('button', { name: /PDF/i })).toBeVisible();
  80 |     await expect(page.getByRole('button', { name: /CSV/i })).toBeVisible();
  81 |   });
  82 | 
  83 |   test('Carteras muestra tarjetas de inversión', async ({ page }) => {
  84 |     await seedSesionE2E(page);
  85 |     await page.goto('/carteras');
  86 |     await expect(page.locator('h1')).toContainText('Carteras');
  87 |     await expect(page.getByText('Cartera Principal')).toBeVisible();
  88 |   });
  89 | 
  90 |   test('Estado de fuentes muestra proveedores', async ({ page }) => {
  91 |     await seedSesionE2E(page);
  92 |     await page.goto('/fuentes');
  93 |     await expect(page.locator('h1')).toContainText('Estado de fuentes');
  94 |     // Al menos uno de los proveedores principales debe estar visible
  95 |     const proveedores = page.locator('text=/Supabase|Gold API|Binance|Twelve Data|Finnhub/');
  96 |     await expect(proveedores.first()).toBeVisible();
  97 |   });
  98 | });
  99 | 
```