# findings.md — Investigación, descubrimientos y restricciones

** Piloto del Sistema · Proyecto Tec Data · 2026-12-19**
Fuente principal: `Plan_Trabajo_TecData_Gestion_Integral.pdf` (25 páginas; 50.598 caracteres extraídos a `.tmp/plan_texto.txt`).

---

## 1. Qué es el adjunto

Un Plan de Trabajo de 25 páginas para desarrollar una aplicación web de **gestión integral de activos financieros** para Tec Data. Contiene 15 capítulos, 13 figuras (gráficos y mapas conceptuales), 24 requisitos funcionales, 14 no funcionales, cronograma de 16 semanas, matriz de riesgos, presupuesto y glosario.

> Nota de trazabilidad: el attachment apunta a `/private/var/folders/.../Plan_Trabajo_TecData_Gestion_Integral.pdf`; se trabajó con la copia idéntica ubicada en el directorio actual para cumplir la regla de lectura local.

---

## 2. Stack tecnológico validado (según el PDF, fuentes oficiales consultadas el 19/12/2026)

| Tecnología | Versión | Rol |
|---|---|---|
| React | 19.3.1 | UI declarativa |
| Vite | 8.4.4 | Dev server + build (Rolldown); exige Node 20.19+ / 22.12+ |
| Tailwind CSS | 4.3.5 | Utility-first; plugin `@tailwindcss/vite`; `@import "tailwindcss"` |
| Lucide React | 1.94.0 | Iconos SVG tree-shakeable; soporta color, tamaño, trazo y accesibilidad |
| Supabase | Postgres + Auth + RLS + Realtime + Edge Functions + Storage | Backend unificado |

** Regla derivada:** fijar versiones exactas y lockfile. Cualquier actualización debe registrarse aquí antes de tocar código.

---

## 3. Datos y fuentes (Sección 4.3 y 10.3 del PDF)

| Proveedor | Datos | Acceso | Restricción crítica |
|---|---|---|---|
| Binance WebSocket | BTC/USDT | Sin clave | Stream público; sin límite declarado |
| Gold Price API | XAU, XAG, Cu, BTC, ETH | Sin clave, CORS | Hasta 6 peticiones/segundo |
| Twelve Data | Acciones, ETFs, forex, cripto, materias primas | Clave | **Plan Basic: 8 créditos/min, 800/día y NO licenciado para uso comercial.** Planes de pago: Grow 55+, Pro 610+, Ultra 2.584+ créditos/min; sin límite diario |
| Alpha Vantage | WTI, índices, fundamentales, 50+ indicadores | Clave | Uso comercial requiere contactar con ventas; intradía premium |

** Hallazgo crítico R1:** el plan gratuito de Twelve Data no puede usarse para mostrar datos a clientes de Tec Data. Bloquea el go-live; debe contratarse plan business antes del Sprint 4.

** Cotización citada como ejemplo:** oro US$ 3.657,75/oz (+0,27% 24 h; -15,85% 1 año) — dato de referencia del momento de consulta, no precio vigente.

** Catálogo inicial:** 14 activos (4 materias primas, 1 cripto, 2 índices, 7 acciones del grupo "Magníficas"). Serie determinista de 1.300 sesiones + 27 pasos intradía en `marketData.js`.

---

## 4. Arquitectura y modelo de datos (Secciones 5 y 6)

- **4 capas:** fuentes → Edge Functions (Deno/TypeScript) → Postgres/Auth/Realtime/Storage → SPA React.
- **Seguridad por diseño:** RLS en **todas** las tablas; `service_role` solo en Edge Functions; secretos como *project secrets*, nunca en cliente ni repositorio.
- **14 tablas núcleo:** `profiles`, `clients`, `accounts`, `assets`, `quotes`, `portfolios`, `holdings`, `transactions`, `alerts`, `alert_events`, `reports`, `integrations`, `audit_log`, `notification_queue`.
- **Ingesta:** UPSERT en `quotes` por `(asset_id, timestamp)`; fallback determinista cuando falla el proveedor; `pg_cron` cada 15 min; caché y rate limiting.
- **Aviso legal visible:** los datos pueden tener retraso y no constituyen asesoramiento financiero.

---

## 5. Plan de ejecución (Sección 9)

- **8 sprints · 16 semanas · 120 puntos · velocidad media 15 puntos/sprint.**
- Hitos: H1 arquitectura (semana 4), H2 seguridad (8), H3 datos (10), H4 producto (14), GO-LIVE (16).
- Equipo: 7 roles, 31,4 personas-semana.
- **Presupuesto referencial: US$ 215.261** (incluye 10% de contingencia). No es una cotización real.

### KPI objetivo (Sección 12.1)
Disponibilidad 99,5% · datos en vivo 90% · LCP < 2,5 s · cobertura de pruebas 85% · satisfacción 90% · trazabilidad 100% · reporte < 30 s · 0 incidentes críticos/mes.

---

## 6. Riesgos declarados (Sección 10.4)

| ID | Riesgo | Prob. | Impacto |
|---|---|---|---|
| R1 | Licencia de datos insuficiente para uso comercial | Baja | Alto |
| R2 | Latencia/caída de APIs | Media | Medio |
| R3 | Brecha de seguridad o fuga | Posible | Crítico |
| R4 | Datos incorrectos o desactualizados | Media | Medio |
| R5 | Cambios normativos | Baja | Medio |
| R6 | Crecimiento de alcance | Media | Bajo |
| R7 | Baja adopción | Media | Bajo |
| R8 | Dependencia de proveedor | Baja | Alto |

---

## 7. Adjuntos y artefactos locales detectados

| Ruta | Uso potencial |
|---|---|
| `_dashbard-activos-financieros/` | Prototipo AURUM: 14 activos, gráficas, proveedores y fallback |
| `_tec-data-marketing-digital/dashboard-publish-rrss/` | App de programación de videos (Meta Graph API), sprints y actas |
| `tmp_listado_urls.json` | 60 URLs de páginas institucionales (lead sourcing) |
| `recursos/generar_graficos.py`, `generar_pdf.py` | Generadores deterministas del PDF y sus 14 imágenes |
| `.tmp/plan_texto.txt` | Texto extraído del PDF (intermedio; **no persistente**) |

---

## 8. Estado del entorno (verificado)

- No existe `tools/`, `architecture/` ni `tests/` en el directorio de trabajo.
- No se encontraron credenciales `.env` en la carpeta actual (sí en el proyecto `_dashbard-activos-financieros/`, con claves de ejemplo/configuración).
- Python 3.9 con `reportlab 4.5.1`, `matplotlib 3.9.4`, `PIL 11.3.0`, `pypdf` disponibles.
- La generación de imágenes vía modelo de IA falló por saldo insuficiente en una sesión anterior; las ilustraciones se generaron con matplotlib. **Aprendizaje:** no depender de servicios de pago para artefactos del proyecto.
- `pdftoppm` disponible para inspección visual.

---

## 9. Restricciones e invariantes descubiertos

1. **No se adivina lógica de negocio.** El PDF define la forma, pero las reglas operativas concretas (umbrales, comisiones, perfiles de riesgo) quedan para confirmación del usuario.
2. **Licencia antes que datos.** Sin plan comercial vigente no hay datos en vivo para clientes.
3. **Series simuladas ≠ verdad.** La serie determinista es fallback de UI, no fuente para valoración financiera real.
4. **Dinero con decimales:** usar `Decimal`/centavos, nunca `float` para importes (inferido de la criticidad financiera; confirmar en Fase E).
5. **Zona horaria:** timestamps UTC ISO-8601; formato `es-ES` solo en presentación.

---

## 10. Respuestas de Fase E (registradas 2026-12-19)

| ID | Pregunta | Respuesta del usuario |
|---|---|---|
| E-1 | Directriz principal | **Construir la app completa** (sistema integral React/Vite/Supabase del PDF) |
| E-2 | Integraciones | Supabase (URL + anon + service_role), Twelve Data / Alpha Vantage, Gold API / Binance WS |
| E-3 | Fuente de la verdad | Supabase Postgres + APIs de mercado en vivo + archivos locales/`.tmp` + PDF y adjuntos |
| E-4 | Carga útil | Tabla en Supabase + PDF como entregable + Markdown/HTML en el proyecto + JSON validado en `.tmp/` |
| E-5 | Reglas de comportamiento | Español neutro y sin secretos · compliance antes que datos en vivo · Rojo = confirmación explícita · sin emojis en JSON |

** Implicaciones detectadas**

- El objetivo pasa de "orquestar el plan" a **"construir la app completa"**: el alcance es ahora el sistema descrito en las 25 páginas del PDF.
- Las respuestas E-3 y E-4 seleccionan **múltiples** fuentes y **múltiples** formatos de entrega. El usuario **autorizó explícitamente (🔴)** la enmienda: `gemini.md` pasó a v1.1.0 con `fuentes_verdad[]` y `payloads[]`.
- El plano fue **aprobado con un ajuste**: ampliar S1 para entregar el scaffold completo de la app (React 19 + Vite 8 + Tailwind 4 + Lucide + estructura de módulos). Registrado en `task_plan.md` §7.
- La existencia real de credenciales válidas **no fue confirmada**; solo se eligieron los servicios. Se verificará en Fase T sin imprimir secretos.
- Se mantiene la restricción crítica: sin licencia comercial de datos, no se muestran precios a clientes (R1).

---

## 11. Registro de auto-templado (self-annealing)

| Fecha | Error | Causa | Parche | Prevención documentada |
|---|---|---|---|---|
| 2026-12-19 | Generación de imágenes con IA rechazada (HTTP 402, saldo agotado) | Dependencia de créditos externos | Ilustraciones generadas con matplotlib | No reintroducir dependencias de pago sin aprobación |
| 2026-12-19 | `TableOfContents` no importable desde `reportlab.platypus` | Ubicación real en submódulo | Importar desde `reportlab.platypus.tableofcontents` | Verificar índice de módulos antes de importar |
| 2026-12-19 | Ancho de tabla negativo en ReportLab | `CONTENT_W` calculado con márgenes de 4 cm | Márgenes corregidos a 2 cm | Toda tabla debe validar `sum(colWidths) <= CONTENT_W` |

---

## 12. Resultado de Fase T — Handshake de conectividad (2026-12-19)

** Script:** `tools/test_api.py` · **SOP:** `architecture/T_handshake.md` · **Artefacto:** `.tmp/test_api_result.json`

| Servicio | Estado | HTTP | Latencia | Detalle |
|---|---|---|---|---|
| Supabase Auth | skipped | — | — | Faltan `SUPABASE_URL` / `SUPABASE_ANON_KEY` |
| Twelve Data | skipped | — | — | Falta `TWELVE_DATA_API_KEY` |
| Alpha Vantage | skipped | — | — | Falta `ALPHA_VANTAGE_API_KEY` |
| Gold API | ok | 200 | 828 ms | `price` de XAU presente (3657,75) |
| Binance REST | ok | 200 | 708 ms | `/api/v3/ping` responde |

- **Exit code 2** → según el SOP, **Fase A queda bloqueada** hasta completar credenciales.
- El artefacto cumple el Envelope v1.0.0 con `checksum_sha256` y `fingerprints` nulos para claves ausentes; no se imprimió ningún secreto.
- La red funciona: los fallos son de credenciales, no de conectividad.
- Nota: el WebSocket de Binance no se cubre con el ping REST; se verificará en el Sprint 4 cuando se implemente el adaptador.
- **Licencia comercial de Twelve Data:** el usuario declaró que **está contratada** (2026-12-19). Se registra como resuelta por declaración, pero **queda pendiente el acta/evidencia** antes del go-live (R1). No se reanuda el uso en vivo hasta completar `.env` y volver a pasar el handshake.
- **Acción acordada:** se creó `.env.example` (solo nombres, sin valores) para que el usuario complete las credenciales y se repita `python3 tools/test_api.py`.

---

## 12.1 Resultado de Fase T — Pruebas unitarias (2026-12-19)

**Script:** `tools/test_unitarias.py`

**Resultado: 25/25 pruebas pasaron**

| Categoría | Pruebas | Estado |
|-----------|---------|--------|
| Esquemas JSON Input/Output | 6 (Envelope, QuoteRequest, QuoteBatch, PortfolioValuation In/Out, ToolRunResult) | ✅ Todas |
| Fórmulas de cálculo | 6 (P&L posición, valor mercado, valor cartera, rentabilidad YTD, variación 24h, rentabilidad ponderada) | ✅ Todas |
| Umbrales de alerta | 1 (precio > umbral) | ✅ |
| Validación de campos | 6 (correo, contraseña, TOTP, monto, fecha, decimales) | ✅ Todas |
| Invariantes arquitectónicas | 6 (I-01 RLS, I-03 no secretos, I-04 Decimal, I-05 timestamps, I-06 procedencia, I-07 fallback) | ✅ Todas |

**Nota:** El handshake completo (RF de conectividad a proveedores externos) permanece bloqueado por credenciales faltantes (Supabase, Twelve Data, Alpha Vantage). Las pruebas unitarias son independientes de credenciales externas y validan exclusivamente la lógica interna del sistema.

