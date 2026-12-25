# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.e2e.ts >> TEC Data App — E2E (navegador real) >> Sprint 5: alta de cliente KYC y estado real de fuentes
- Location: tests/e2e/app.e2e.ts:61:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Gold API')
Expected: visible
Error: strict mode violation: getByText('Gold API') resolved to 2 elements:
    1) <td class="py-3 text-sm font-medium text-tec-text">Gold API</td> aka getByRole('cell', { name: 'Gold API' })
    2) <p class="text-xs text-tec-muted leading-relaxed">Proveedores: Gold API · Twelve Data · Binance · A…</p> aka getByText('Proveedores: Gold API ·')

Call log:
  - Expect "toBeVisible" getByText('Gold API') with timeout 5000ms
  - waiting for getByText('Gold API')

```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - banner [ref=f1e4]:
    - link "Tec Data — Inicio" [ref=f1e5] [cursor=pointer]:
      - /url: /inicio
      - generic [ref=f1e7]: TD
      - generic [ref=f1e8]: TEC DATA
    - navigation "Navegación principal" [ref=f1e9]:
      - link "Inicio" [ref=f1e10] [cursor=pointer]:
        - /url: /inicio#inicio
      - link "Servicios" [ref=f1e11] [cursor=pointer]:
        - /url: /inicio#servicios
      - link "Nosotros" [ref=f1e12] [cursor=pointer]:
        - /url: /inicio#nosotros
      - link "Contacto" [ref=f1e13] [cursor=pointer]:
        - /url: /inicio#contacto
    - generic [ref=f1e14]:
      - textbox "Buscar clientes, activos y movimientos" [ref=f1e19]:
        - /placeholder: Buscar clientes, activos y movimientos…
      - button "Notificaciones" [ref=f1e20]
      - generic [ref=f1e25]:
        - generic [ref=f1e26]:
          - paragraph [ref=f1e27]: Invitado
          - paragraph [ref=f1e28]: Sin sesión
        - button "Cerrar sesión" [ref=f1e29]:
          - generic [ref=f1e33]: Salir
  - generic [ref=f1e34]:
    - complementary [ref=f1e35]:
      - navigation "Menú lateral" [ref=f1e36]:
        - link "Dashboard" [ref=f1e37] [cursor=pointer]:
          - /url: /
        - link "Mercado" [ref=f1e42] [cursor=pointer]:
          - /url: /mercado
        - link "Clientes" [ref=f1e49] [cursor=pointer]:
          - /url: /clientes
        - link "Carteras" [ref=f1e56] [cursor=pointer]:
          - /url: /carteras
        - link "Alertas" [ref=f1e63] [cursor=pointer]:
          - /url: /alertas
        - link "Reportes" [ref=f1e68] [cursor=pointer]:
          - /url: /reportes
        - link "Auditoría" [ref=f1e73] [cursor=pointer]:
          - /url: /auditoria
        - link "Preferencias" [ref=f1e77] [cursor=pointer]:
          - /url: /ajustes
      - generic [ref=f1e83]:
        - generic "Avatar de usuario" [ref=f1e84]: I
        - generic [ref=f1e86]:
          - paragraph [ref=f1e87]: Invitado
          - paragraph [ref=f1e88]: Sin sesión
    - main [ref=f1e89]:
      - generic [ref=f1e91]:
        - generic [ref=f1e92]:
          - generic [ref=f1e93]:
            - heading "Estado de fuentes de mercado" [level=1] [ref=f1e94]
            - paragraph [ref=f1e95]: Conectividad y latencia reales de proveedores de datos (RF-11)
          - button "Verificando…" [disabled] [ref=f1e97]
        - generic [ref=f1e98]:
          - generic [ref=f1e99]:
            - generic [ref=f1e100]:
              - heading "Estado general" [level=3] [ref=f1e101]
              - paragraph [ref=f1e102]: 4 de 6 fuentes operativas
            - generic [ref=f1e103]: "Última sincronización: 10:47:48"
          - table [ref=f1e105]:
            - rowgroup [ref=f1e106]:
              - row [ref=f1e107]:
                - columnheader "Proveedor" [ref=f1e108]
                - columnheader "Tipo" [ref=f1e109]
                - columnheader "Estado" [ref=f1e110]
                - columnheader "Latencia" [ref=f1e111]
            - rowgroup [ref=f1e112]:
              - row [ref=f1e113]:
                - cell "Supabase" [ref=f1e114]
                - cell "Backend y autenticación" [ref=f1e115]
                - cell "No disponible" [ref=f1e116]
                - cell "186 ms" [ref=f1e117]
              - row [ref=f1e118]:
                - cell "Gold API" [ref=f1e119]
                - cell "Metales y materias primas" [ref=f1e120]
                - cell "Operativa" [ref=f1e121]
                - cell "581 ms" [ref=f1e122]
              - row [ref=f1e123]:
                - cell "Binance" [ref=f1e124]
                - cell "Criptomonedas (tiempo real)" [ref=f1e125]
                - cell "Operativa" [ref=f1e126]
                - cell "434 ms" [ref=f1e127]
              - row [ref=f1e128]:
                - cell "Twelve Data" [ref=f1e129]
                - cell "Acciones y divisas" [ref=f1e130]
                - cell "Operativa" [ref=f1e131]
                - cell "555 ms" [ref=f1e132]
              - row [ref=f1e133]:
                - cell "Alpha Vantage" [ref=f1e134]
                - cell "Datos fundamentales" [ref=f1e135]
                - cell "Sin credenciales" [ref=f1e136]
                - cell "—" [ref=f1e137]
              - row [ref=f1e138]:
                - cell "Finnhub" [ref=f1e139]
                - cell "Acciones e índices" [ref=f1e140]
                - cell "Operativa" [ref=f1e141]
                - cell "547 ms" [ref=f1e142]
  - contentinfo [ref=f1e143]:
    - generic [ref=f1e144]:
      - generic [ref=f1e145]:
        - generic [ref=f1e151]:
          - heading "Aviso de riesgo" [level=3] [ref=f1e152]
          - paragraph [ref=f1e153]: Los datos de mercado pueden tener retraso y no constituyen asesoramiento financiero. Tec Data no se hace responsable por decisiones de inversión basadas en esta información. Verifique siempre con fuentes oficiales antes de operar.
        - generic [ref=f1e161]:
          - heading "Licencia comercial de datos" [level=3] [ref=f1e162]
          - paragraph [ref=f1e163]: "Proveedores: Gold API · Twelve Data · Binance · Alpha Vantage · Meta Graph API. Acta de licencia comercial pendiente de archivo definitivo."
        - generic [ref=f1e170]:
          - heading "Estado de datos" [level=3] [ref=f1e171]
          - paragraph [ref=f1e172]: "Modo: En vivo (14/14 activos) · Caché: hasta 15 min · Fallback: serie determinista simulada sin licencia comercial."
      - generic [ref=f1e173]:
        - generic [ref=f1e174]: © 2026 Tec Data · Gestión Integral de Activos Financieros · Todos los derechos reservados
        - generic [ref=f1e175]:
          - link "Aviso de riesgo" [ref=f1e176] [cursor=pointer]:
            - /url: /aviso-riesgo
          - generic [ref=f1e177]: "|"
          - link "Preferencias" [ref=f1e178] [cursor=pointer]:
            - /url: /ajustes
          - generic [ref=f1e179]: "|"
          - link "Bitácora de auditoría" [ref=f1e180] [cursor=pointer]:
            - /url: /auditoria
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { seedSesionE2E } from './auth-seed';
  3  | 
  4  | test.describe('TEC Data App — E2E (navegador real)', () => {
  5  |   test.beforeEach(async ({ page }) => {
  6  |     await seedSesionE2E(page);
  7  |   });
  8  | 
  9  |   test('Dashboard carga y muestra carteras y activos', async ({ page }) => {
  10 |     await page.goto('/');
  11 |     await expect(page.locator('h1')).toContainText('Panel de mercado');
  12 |     await expect(page.getByText('Cartera Principal')).toBeVisible();
  13 |     await expect(page.getByText('Cartera Conservadora')).toBeVisible();
  14 |     await expect(page.getByText('Cartera Agresiva')).toBeVisible();
  15 |     await expect(page.getByText('AAPL')).toBeVisible();
  16 |     await expect(page.getByText('BTC/USD')).toBeVisible();
  17 |   });
  18 | 
  19 |   test('Página de login muestra formulario', async ({ page }) => {
  20 |     await page.goto('/login');
  21 |     await expect(page.locator('input[type="email"]')).toBeVisible();
  22 |     await expect(page.locator('input[type="password"]')).toBeVisible();
  23 |     await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  24 |     await expect(page.getByRole('heading', { name: 'TEC DATA' })).toBeVisible();
  25 |   });
  26 | 
  27 |   test('Página 404 muestra mensaje y enlace al Dashboard', async ({ page }) => {
  28 |     await page.goto('/ruta-inexistente-xyz');
  29 |     await expect(page.getByText('Página no encontrada')).toBeVisible();
  30 |     await expect(page.getByRole('link', { name: 'Volver al Dashboard' })).toBeVisible();
  31 |   });
  32 | 
  33 |   test('Navegación: Dashboard → Mercado', async ({ page }) => {
  34 |     await page.goto('/');
  35 |     // Usar el enlace del Sidebar (el header ahora muestra menú tipo landing)
  36 |     await page.locator('aside a[href="/mercado"]').first().click();
  37 |     await expect(page).toHaveURL('/mercado');
  38 |     await expect(page.locator('h1')).toContainText('Mercado');
  39 |   });
  40 | 
  41 |   test('Navegación entre rutas principales', async ({ page }) => {
  42 |     await page.goto('/clientes');
  43 |     await expect(page.locator('h1')).toContainText('Clientes');
  44 |     await page.goto('/carteras');
  45 |     await expect(page.locator('h1')).toContainText('Carteras');
  46 |     await page.goto('/alertas');
  47 |     await expect(page.locator('h1')).toContainText('Alertas');
  48 |   });
  49 | 
  50 |   test('Sprint 5: alta de cartera con objetivo, benchmark y horizonte', async ({ page }) => {
  51 |     await page.goto('/carteras');
  52 |     await page.getByRole('link', { name: 'Nueva cartera' }).click();
  53 |     await expect(page).toHaveURL('/carteras/nueva');
  54 |     await expect(page.locator('h1')).toContainText('Nueva cartera');
  55 |     await expect(page.getByLabel('Nombre de la cartera')).toBeVisible();
  56 |     await expect(page.getByLabel('Objetivo (USD)')).toBeVisible();
  57 |     await expect(page.getByLabel('Benchmark')).toBeVisible();
  58 |     await expect(page.getByLabel('Horizonte')).toBeVisible();
  59 |   });
  60 | 
  61 |   test('Sprint 5: alta de cliente KYC y estado real de fuentes', async ({ page }) => {
  62 |     await page.goto('/clientes');
  63 |     await page.getByRole('link', { name: 'Nuevo cliente' }).click();
  64 |     await expect(page).toHaveURL('/clientes/nuevo');
  65 |     await expect(page.getByRole('heading', { name: 'Nuevo cliente' })).toBeVisible();
  66 |     await expect(page.getByLabel('Documento de identidad')).toBeVisible();
  67 | 
  68 |     await page.goto('/fuentes');
  69 |     await expect(page.locator('h1')).toContainText('Estado de fuentes');
  70 |     await expect(page.getByText('Supabase')).toBeVisible();
> 71 |     await expect(page.getByText('Gold API')).toBeVisible();
     |                                              ^ Error: expect(locator).toBeVisible() failed
  72 |   });
  73 | 
  74 |   test('Sprint 5: recuperar contraseña y preferencias con cambio de contraseña', async ({ page }) => {
  75 |     await page.goto('/login/recover');
  76 |     await expect(page.locator('input[type="email"]')).toBeVisible();
  77 |     await expect(page.getByRole('button', { name: 'Enviar enlace de recuperación' })).toBeVisible();
  78 | 
  79 |     await page.goto('/ajustes');
  80 |     await expect(page.getByLabel('Nueva contraseña')).toBeVisible();
  81 |     await expect(page.getByLabel('Confirmar contraseña')).toBeVisible();
  82 |   });
  83 | });
  84 | 
  85 | test.describe('Rutas protegidas — sin sesión', () => {
  86 |   test('redirige / y /mercado a /login', async ({ page }) => {
  87 |     await page.goto('/');
  88 |     await expect(page).toHaveURL('/login');
  89 |     await expect(page.locator('input[type="email"]')).toBeVisible();
  90 | 
  91 |     await page.goto('/mercado');
  92 |     await expect(page).toHaveURL('/login');
  93 |   });
  94 | });
  95 | 
```