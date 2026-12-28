# -*- coding: utf-8 -*-
"""
Genera PDFs actualizados a partir de los archivos Markdown de diseno_tecdat/.

PDFs que genera:
  1. GO_LIVE_CHECKLIST.pdf              (desde GO_LIVE_CHECKLIST_actualizado.md)
  2. Sprint7_Acta_Execucion.pdf         (desde Sprint7_Acta_Execucion_actualizado.md)
  3. Sprint0_Ejecucion_y_Cierre_Gate_E.pdf  (desde Sprint0_Acta_Execucion.md)
  4. Sprint6_Ejecucion_y_Cierre.pdf     (desde Sprint6_Acta_Execucion.md)
  5. Acta_Solicitud_Credenciales_y_Licencia_TecData.pdf  (desde ACTA_LICENCIA_TWELVE_DATA.md)
  6. Sprint8_Acta_Execucion.pdf                         (desde Sprint8_Acta_Execucion.md, incluye S8_EXT3)
  7. TABLA_ALINEACION_MD_PDF.pdf                        (desde TABLA_ALINEACION_MD_PDF.md, incluye §9 S8_EXT3)

Todos usan reportlab con tablas formateadas para mejorar la legibilidad.

Es IDEMPOTENTE: puede ejecutarse múltiples veces sin error.
"""

import os
import re
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle,
    PageBreak, HRFlowable
)

BASE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE, "documentos")
os.makedirs(OUT_DIR, exist_ok=True)

# Colores Tec Data
TEC_PRI   = colors.HexColor("#064e73")
TEC_PRI_L = colors.HexColor("#dbeaf7")
TEC_BORD  = colors.HexColor("#e2e8f0")
TEC_TEXT  = colors.HexColor("#0f172a")
TEC_MUT   = colors.HexColor("#64748b")
TEC_SUCC  = colors.HexColor("#10b981")
TEC_WARN  = colors.HexColor("#f59e0b")
TEC_SURF  = colors.HexColor("#f8fafc")

PAGE_W, PAGE_H = A4
MARGEN = 16 * mm
CONTENT_W = PAGE_W - 2 * MARGEN


def st(name, **kw):
    base = dict(fontName="Helvetica", fontSize=9.5, leading=13.5,
                textColor=TEC_TEXT, alignment=TA_JUSTIFY)
    base.update(kw)
    return ParagraphStyle(name, **base)


S_TITLE = st("title", fontName="Helvetica-Bold", fontSize=20, leading=26,
             textColor=TEC_PRI, alignment=TA_LEFT)
S_H1 = st("h1", fontName="Helvetica-Bold", fontSize=13.5, leading=17,
          textColor=TEC_PRI, spaceBefore=12, spaceAfter=6, alignment=TA_LEFT)
S_H2 = st("h2", fontName="Helvetica-Bold", fontSize=11, leading=14,
          textColor=TEC_TEXT, spaceBefore=8, spaceAfter=4, alignment=TA_LEFT)
S_BODY = st("body")
S_CELL = st("cell", fontSize=8, leading=10.5, alignment=TA_LEFT)
S_CELL_B = st("cellb", fontName="Helvetica-Bold", fontSize=8, leading=10.5,
              textColor=TEC_PRI, alignment=TA_LEFT)
S_CELL_H = st("cellh", fontName="Helvetica-Bold", fontSize=8.5, leading=11,
              textColor=colors.white, alignment=TA_LEFT)
S_NOTE = st("note", fontSize=8, leading=11, textColor=TEC_MUT)


def P(txt, style=S_BODY):
    return Paragraph(txt, style)


def md_table_to_rows(md_table_text):
    """Convierte una tabla Markdown simple a lista de filas para reportlab."""
    lines = [l.strip() for l in md_table_text.strip().splitlines() if l.strip()]
    rows = []
    for line in lines:
        if line.startswith("|") and line.endswith("|"):
            cells = [c.strip() for c in line.strip("|").split("|")]
            # Saltar filas de separador (---)
            if all(set(c) <= set("-: ") for c in cells):
                continue
            rows.append([P(c, S_CELL) for c in cells])
        elif line.startswith("|") and not line.endswith("|"):
            # Tabla sin cierre (raro, pero manejar)
            cells = [c.strip() for c in line.strip("|").split("|")]
            if all(set(c) <= set("-: ") for c in cells):
                continue
            rows.append([P(c, S_CELL) for c in cells])
    return rows


def tabla_desde_filas(filas, col_widths=None, header_bg=TEC_PRI,
                      padding=4, align_center_cols=None):
    """Construye una tabla reportlab a partir de filas de Paragraph."""
    t = Table(filas, colWidths=col_widths, repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), header_bg),
        ("GRID", (0, 0), (-1, -1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, TEC_SURF]),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), padding),
        ("BOTTOMPADDING", (0, 0), (-1, -1), padding),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]
    if align_center_cols:
        for c in align_center_cols:
            style.append(("ALIGN", (c, 0), (c, -1), "CENTER"))
    t.setStyle(TableStyle(style))
    return t


def cabecera_pie(canv, doc, subtitulo):
    canv.saveState()
    canv.setFillColor(TEC_PRI)
    canv.rect(0, PAGE_H - 13 * mm, PAGE_W, 13 * mm, stroke=0, fill=1)
    canv.setFillColor(colors.white)
    canv.setFont("Helvetica-Bold", 8.5)
    canv.drawString(MARGEN, PAGE_H - 8 * mm, "TEC DATA  ·  Gestión Integral de Activos Financieros")
    canv.setFont("Helvetica", 7.5)
    canv.drawRightString(PAGE_W - MARGEN, PAGE_H - 8 * mm, subtitulo)
    canv.setStrokeColor(TEC_BORD)
    canv.setLineWidth(0.5)
    canv.line(MARGEN, 13 * mm, PAGE_W - MARGEN, 13 * mm)
    canv.setFillColor(TEC_MUT)
    canv.setFont("Helvetica", 7.5)
    canv.drawString(MARGEN, 8.5 * mm, "Tec Data · Documento generado desde Markdown · 24/12/2026")
    canv.drawRightString(PAGE_W - MARGEN, 8.5 * mm, f"Página {doc.page}")
    canv.restoreState()


def banda_titulo(titulo, subtitulo, meta):
    rows = [
        [P(titulo, st("bt", fontName="Helvetica-Bold", fontSize=20, leading=26,
                      textColor=colors.white, alignment=TA_LEFT))],
        [P(subtitulo, st("bs", fontSize=11.5, leading=16,
                         textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))],
        [P(meta, st("bt3", fontSize=8.5, leading=12,
                    textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))],
    ]
    t = Table(rows, colWidths=[CONTENT_W])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), TEC_PRI),
        ("TOPPADDING", (0, 0), (-1, 0), 12),
        ("BOTTOMPADDING", (0, -1), (-1, -1), 12),
        ("TOPPADDING", (0, 1), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -2), 2),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 12),
    ]))
    return t


def generar_pdf_desde_md(md_path, pdf_path, titulo_pdf, subtitulo_pdf, meta_pdf,
                         tablas_md, secciones_texto):
    """
    Genera un PDF a partir de contenido MD estructurado.
    
    tablas_md: lista de (titulo_seccion, texto_tabla_md, col_widths_mm, align_center_cols)
    secciones_texto: lista de (titulo_seccion, texto_texto)
    """
    doc = BaseDocTemplate(pdf_path, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18 * mm, bottomMargin=16 * mm,
                          title=titulo_pdf, author="Tec Data")
    frame = Frame(MARGEN, 16 * mm, CONTENT_W, PAGE_H - 34 * mm, id="f")
    on_page = lambda c, d: cabecera_pie(c, d, subtitulo_pdf)
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame], onPage=on_page)])

    E = []
    E.append(Spacer(1, 15 * mm))
    E.append(banda_titulo(titulo_pdf, subtitulo_pdf, meta_pdf))
    E.append(Spacer(1, 10 * mm))

    for seccion_titulo, seccion_texto in secciones_texto:
        E.append(P(seccion_titulo, S_H1))
        E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
        E.append(P(seccion_texto, S_BODY))
        E.append(Spacer(1, 3 * mm))

    for tabla_titulo, tabla_md, col_widths_mm, align_center in tablas_md:
        E.append(P(tabla_titulo, S_H2))
        E.append(HRFlowable(width="100%", thickness=0.8, color=TEC_PRI_L, spaceAfter=4))
        filas = md_table_to_rows(tabla_md)
        if filas:
            col_widths = [w * mm for w in col_widths_mm]
            t = tabla_desde_filas(filas, col_widths,
                                  align_center_cols=align_center)
            E.append(t)
        E.append(Spacer(1, 4 * mm))

    E.append(Spacer(1, 5 * mm))
    E.append(P("Fin del documento · Tec Data · Generado desde Markdown · 24 de diciembre de 2026", S_NOTE))

    doc.build(E)
    print("PDF generado:", pdf_path, os.path.getsize(pdf_path), "bytes")


# =====================================================================
# 1. GO_LIVE_CHECKLIST.pdf
# =====================================================================
def generar_go_live_checklist():
    md_path = os.path.join(BASE, "documentos", "GO_LIVE_CHECKLIST_actualizado.md")
    pdf_path = os.path.join(OUT_DIR, "GO_LIVE_CHECKLIST.pdf")
    titulo = "GO-LIVE CHECKLIST — TEC DATA"
    subtitulo = "Gestión Integral de Activos Financieros · Producción (Vercel)"
    meta = "Versión 1.5 · URL: https://tec-data-gestion-portafolio-r1ym.vercel.app/ · 27/12/2026 · S8_EXT3"

    secciones_texto = [
        ("1. Checklist de despliegue",
         "Verificación de cada ruta y componente antes del despliegue a producción."),
        ("2. Checklist de licencias y cumplimiento",
         "Verificación de actas de licencia, aviso de riesgo y proveedores de mercado."),
        ("3. Checklist de seguridad",
         "Verificación de RLS, MFA, manejo de errores y ErrorBoundary."),
        ("4. Firma de aceptación",
         "Firma del Product Owner, Arquitecto y Desarrollador principal."),
        ("5. Alineación con commits del repositorio",
         "Traceabilidad entre commits, tareas y evidencias de auditoría."),
        ("6. Estado de cierre y pendientes para firma definitiva",
         "Ítems pendientes antes del go-live definitivo."),
        ("7. Verificaciones añadidas — Sprint 8 (Carteras y trigger 008)",
         "Verificaciones 27-31: migración 008 aplicada, precio medio ponderado verificado, seed por cliente y limpieza de legacy, corrección centavos a USD y build/pruebas en verde. Detalle en Sprint8_Acta_Execucion.md."),
        ("8. Verificaciones añadidas — Ganancias Realizadas (T8.9-T8.10)",
         "Verificaciones 32-34: lectura de realized_pnl bajo RLS con sesion admin (4 registros en Cartera Inicial), historial visible directamente en /carteras con total +USD 18.460,00 y build sin regresiones nuevas. Detalle en Sprint8_Acta_Execucion.md."),
        ("9. Verificaciones añadidas — S8_EXT2 (27/12/2026, T8.11-T8.22)",
         "Verificaciones 35-42: proxy nasdaq-history, cotizaciones progresivas, columnas OHLC sin errores SVG, filtro de ventas por holdings, /api/prices 14/14 live, /api/alpha-history con cache agresiva, /api/market-update con quotes y cache versionada 2026-12-27-v2."),
        ("10. Verificaciones añadidas — S8_EXT3 (27/12/2026, T8.23-T8.30)",
         "Verificaciones 43-48: proxy finnhub-history con breaker 403/429 a 503 (clave sin acceso a candles), cache compartida market_history_cache pendiente de activar (SQL 010 + SUPABASE_SERVICE_ROLE_KEY), breakers Finnhub/Nasdaq 5 min, filtro Acciones dinamico con ANT/SHOP y conCustoms, despliegue Production y Preview con 6 variables."),
    ]

    tablas_md = [
        ("Tabla de despliegue",
         """| # | Verificación | Estado | Evidencia | Responsable | Commit |
|---|--------------|--------|-----------|-------------|--------|
| 1 | Build de producción exitoso (`npm run build`) | ✅ | `dist/` generado sin errores | Desarrollador | — |
| 2 | Variables de entorno configuradas en Vercel | ✅ | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_FINNHUB_API_KEY` | DevOps | — |
| 3 | Todas las rutas responden HTTP 200 | ✅ | 27/27 rutas auditadas (producción) | QA | — |
| 4 | Stress test ejecutado | ✅ | 150 peticiones, 25 concurrentes; 100 % éxito producción | QA | — |
| 5 | Datos de muestra válidos | ✅ | 24/24 verificaciones mockData | QA | — |
| 6 | Supabase conectado (REST API HTTP 200) | ✅ | 4/4 verificaciones | Backend | — |
| 7 | Pruebas E2E en Chromium aprobadas | ✅ | 5/5 pruebas | QA | — |
| 8 | Pruebas de renderizado DOM (vitest) | ✅ | 4/4 pruebas | QA | — |
| 9 | Supabase RLS habilitado en tablas núcleo | ✅ | 14/14 tablas con políticas | Backend | — |
| 10 | Cotizaciones en vivo (Gold API, Binance, Finnhub, TradingView) | ✅ | 14/14 tarjetas (Live) verificadas 24/12/2026 | Frontend | `1eb2309` |
| 11 | Página 404 dedicada funcional | ✅ | `/ruta-inexistente-xyz` retorna 200 | Frontend | — |
| 12 | ErrorBoundary implementado | ✅ | Captura errores de renderizado | Frontend | — |
| 13 | Sin credenciales hardcodeadas en el código | ✅ | Revisión de `src/` completada | Seguridad | — |
| 14 | Archivo `.env` no versionado en Git | ✅ | En `.gitignore` | DevOps | — |""",
         [8, 38, 12, 42, 20, 16], [0, 2]),
        ("Licencias y cumplimiento",
         """| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 15 | Acta de licencia Twelve Data adjuntada | ✅ | `licencias/ACTA_LICENCIA_TWELVE_DATA.md` | Cumplimiento |
| 16 | Aviso de riesgo y licencia visible en la app | ✅ | Página `/aviso-riesgo` | Cumplimiento |
| 17 | Datos de mercado con proveedor identificado | ✅ | Cada activo muestra su proveedor | Frontend |""",
         [8, 38, 12, 32, 20], []),
        ("Seguridad",
         """| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 18 | RLS habilitado en todas las tablas de Supabase | ✅ | 14/14 tablas con políticas | Backend |
| 19 | Autenticación de dos pasos (MFA) implementada | ✅ | `VerificacionDosPasos.tsx` | Seguridad |
| 20 | Errores de API no exponen credenciales | ✅ | Mensajes genéricos | Seguridad |
| 21 | ErrorBoundary captura errores de renderizado | ✅ | `ErrorBoundary.tsx` + `ErrorFallback.tsx` | Frontend |""",
         [8, 38, 12, 32, 20], []),
        ("Alineación con commits",
         """| Commit | Tarea | Evidencia | Impacto en checklist |
|--------|-------|-----------|---------------------|
| `4cd6d99` | T4.1 | `auditoria/reportes/14_optimizacion_rendimiento_T4.1.md` | Build optimizado (verif. 1) |
| `d75cf1b` | T4.2 | `auditoria/reportes/15_accesibilidad_wcag_T4.2.md` | Accesibilidad corregida (verif. 2, §3) |
| `5507cf9` | T4.3 | `auditoria/reportes/16_manual_usuario_T4.3.md` | Documentación de usuario final |
| `7687812` | T4.4 | `auditoria/reportes/17_uat_sprint4_T4.4.md` | UAT 18/18 aprobada |
| `691f3d6` | T4.5 | `auditoria/reportes/18_revision_seguridad_T4.5.md` | Controles 9/9 (§3) |
| `4c602fd` | T4.6 | `auditoria/reportes/19_despliegue_runbook_T4.6.md` | Runbook de operaciones y rollback |
| `a9ea17b` | T6.1–T6.8 | `architecture/21_sprint6_ejecucion.md` | Sprint 6 ejecutado localmente |
| `bd018b4` | T6.7 | Pruebas Sprint 6 | 30 unitarias + 5 E2E en verde |
| `1eb2309` | Corrección mercado en vivo | `useLiveMarketData.ts` | 14/14 tarjetas Live |
| `ddf3840` | Historia real + Dashboard en vivo | `useHistoricalData.ts` | Sparklines historia real 12/14 |
| `8173fc0` | Velas OHLC reales + ritmo Twelve | `useHistoricalData.ts` | OHLC real agrupado máx. 60 velas |
| `4ecd0b0` | Rutas protegidas + landing + usuario real | `ProtectedRoute.tsx` · `Landing.tsx` | `/login` sin sesión; `/inicio` landing |""",
         [22, 28, 38, 28], []),
        ("Pendientes para firma definitiva",
         """| Pendiente | Origen | Estado | Bloquea go-live |
|-----------|--------|--------|-----------------|
| Contrato/factura Twelve Data | `ACTA_LICENCIA_TWELVE_DATA.md` §5 | Pendiente | ✅ Sí |
| Rotación de claves locales expuestas | `architecture/task_plan.md` | Pendiente | No |
| Variables Supabase en Vercel | Reporte 18 §8 | Pendiente | No |
| `MARKET_UPDATE_SECRET`, `MARKET_WEBHOOK_SECRET` en Vercel | Reporte 18 §8 | Pendiente | No |
| Crons de Vercel activados | `GO_LIVE_CHECKLIST.md` §5 | Pendiente | No |
| Pentest OWASP ZAP | Reporte 18 §8 | Pendiente | No |""",
         [40, 30, 20, 16], []),
        ("Sprint 8 · Carteras y trigger 008 (verificaciones 27-31)",
         """| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 27 | Migración 008 aplicada: trigger habilitado | ✅ | `pg_trigger.tgenabled = 'O'` en Supabase | Backend |
| 28 | Precio medio ponderado por trigger | ✅ | PostgreSQL local: 10@100 + 90@200 da medio 190; venta conserva el medio | Backend / QA |
| 29 | Carteras por cliente y legacy eliminadas | ✅ | 6 carteras por cliente, 26 posiciones, 0 legacy (query de verificación) | Backend |
| 30 | Tarjeta coincide con suma de tabla (centavos a USD) | ✅ | `formatoCentavosUSD` en tarjeta/meta/global; totales Valor Total y P&amp;L | Frontend |
| 31 | Build y pruebas en verde | ✅ | `npm run build` OK; Vitest Sprint 5 12/12; HTTP 200 local (redespliegue pendiente) | QA |""",
         [8, 38, 12, 34, 18], []),
        ("Ganancias Realizadas · /carteras (verificaciones 32-34)",
         """| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 32 | `realized_pnl` consultable bajo RLS y filtrado por portfolio_id | ✅ | 4 registros en `2a028b9e-…` («Cartera Inicial»): `error: null, data: Array(4)` en `/carteras/:id` | Backend |
| 33 | Historial visible directamente en `/carteras` | ✅ | `Carteras.tsx`: 4 filas y total `+USD 18.460,00` en Playwright con sesion admin | Frontend |
| 34 | Build de produccion sin regresiones nuevas | ✅ | `npm run build` OK (2335 modulos); 5 fallos preexistentes en `pages_sprint6*` identicos sobre HEAD | QA |""",
         [8, 38, 12, 34, 18], []),
        ("S8_EXT2 · Mercado real y caché v2 (verificaciones 35-42)",
         """| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 35 | Proxy `/api/nasdaq-history` (1D-5A), fix `1week` en Twelve y Yahoo sin cachear 429 | ✅ | HTTP 200 local (AAPL, SPY, QQQ, SLV, CPER, USO); nota: 502 en cloud | Backend |
| 36 | Cotizaciones progresivas y fix `BTCUSDT` | ✅ | Playwright local: 1.ª `(Live)` 187-329 ms; 14/14 en 812-956 ms | Frontend |
| 37 | Históricos reales 1D-5A y modo Velas sin errores SVG | ✅ | Matriz 25/25 `Real · &lt;proveedor&gt;`; 46 velas `AAPL 1M` | Frontend / QA |
| 38 | Filtro de activos con cantidad mayor a 0 al elegir Venta | ✅ | Commit `a4920ff`; lee `holdings` de la cartera activa | Frontend |
| 39 | Endpoint `/api/prices` sin 500 ni self-fetch | ✅ | HTTP 200 · 14/14 `live` · `stale: []` | Backend |
| 40 | Proxy `/api/alpha-history/[symbol].ts` con caché agresiva | ✅ | HTTP 200 · 23 pts · `s-maxage=3600` · cache hit | Backend |
| 41 | Cron `/api/market-update`: GET/POST, `timingSafeEqual` y `quotes` | ✅ | `401` sin token · `200 observed_only` (14 quotes) · `405` DELETE | Backend / DevOps |
| 42 | Caché versionada `2026-12-27-v2` y botón «Limpiar caché» | ✅ | Vitest 147/152 (0 fallidas), `tsc` 0 err en tocados, `npm run build` OK | Frontend / QA |""",
          [8, 38, 12, 34, 18], []),
        ("S8_EXT3 · Resiliencia de históricos (verificaciones 43-48)",
         """| # | Verificación | Estado | Evidencia | Responsable |
|---|--------------|--------|-----------|-------------|
| 43 | Proxy `/api/finnhub-history` (velas `/stock/candle`, 1D=15min, 1S=60min, 1M=D, 1A=D, 5A=W), caché 5 min + CDN `s-maxage=300, stale-while-revalidate=600`, breaker 403/429 a 503 | ⚠️ Limitación de clave | Clave Finnhub sin acceso a candles (`403 You don't have access to this resource`): hoy responde 503 y solo cortocircuita la cascada (T8.23) | Backend |
| 44 | Caché compartida `market_history_cache` (SQL 010, `historyCacheServer.ts`, RLS SELECT público, escritura SOLO `SUPABASE_SERVICE_ROLE_KEY` upsert `merge-duplicates`, TTL 6 h) en 4 proxies con ESM `.js` | ⚠️ Pendiente activar | Ejecutar `tools/010_market_history_cache.sql` y configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel; degrada silenciosamente (T8.25/T8.26) | Backend / DevOps |
| 45 | Breakers `finnhubBlockedUntil` / `nasdaqBlockedUntil` 5 min ante 502/503, `histFailAt` 15s a 60s, `limpiarCacheHistoricos()`, Finnhub primero con `FINNHUB_PROXIES` | ✅ | Errores de API en primera carga de ~20+ a 8 (502/503 acotados a 2 del primer lote); cascada Binance o Finnhub-Nasdaq-Yahoo-Alpha-Twelve (T8.24) | Frontend / Backend |
| 46 | Filtro «Acciones» dinámico en `Mercado.tsx` y `conCustoms()` en `useLiveMarketData.ts` | ✅ | «Todos» 16 y «Acciones» 9, ANT `live 157,14 · Twelve Data (Live)` y SHOP; activos manuales/Supabase preservados en cache hits y snapshots (T8.27/T8.28) | Frontend |
| 47 | Despliegue Production y cotizaciones en vivo tras `S8_EXT3` | ✅ | `dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk` y `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX`; 14/14 `(Live)` en `https://tec-data-gestion-portafolio-r1ym.vercel.app/` (T8.30) | DevOps |
| 48 | Preview con 6 variables, `ALPHA_VANTAGE_API_KEY` y verificación de proxies + QA | ✅ | 5 Config + `ALPHA_VANTAGE_API_KEY` Secret; `app/.env`; `/api/alpha-history/USO?range=1M` 200; `/api/nasdaq-history/SPY?range=1M` 200 en Preview; `/api/twelve-history/USO` 429 (cuota agotada); `vercel build` limpio, `tsc` 0 errores en tocados, `vitest` 155 passed · 5 skipped (16 archivos, +8 tests) | DevOps / QA |""",
          [8, 40, 14, 68, 18], []),
    ]

    generar_pdf_desde_md(md_path, pdf_path, titulo, subtitulo, meta,
                         tablas_md, secciones_texto)


# =====================================================================
# 2. Sprint 7 Acta de Ejecución
# =====================================================================
def generar_sprint7():
    md_path = os.path.join(BASE, "documentos", "Sprint7_Acta_Execucion_actualizado.md")
    pdf_path = os.path.join(OUT_DIR, "Sprint7_Acta_Execucion.pdf")
    titulo = "Sprint 7 · Acta de Ejecución y Cierre — Hardening y Go-Live"
    subtitulo = "Gestión Integral de Activos Financieros · Semanas 15–16 · 17 puntos"
    meta = "Fecha de planificación: 23/12/2026 · Actualización: 24/12/2026 · Estado: PLANIFICADO"

    secciones_texto = [
        ("1. Objetivo del sprint",
         "Realizar el hardening final y preparación para go-live: cerrar requisitos funcionales restantes, alcanzar cobertura ≥ 85 %, agregar monitoreo de disponibilidad, pruebas en 4 navegadores, respaldo diario, observabilidad con Sentry, prueba de carga k6, documentar deuda técnica y resolver el bloqueante RNF-11 (licencia comercial Twelve Data)."),
        ("2. Tareas planificadas",
         "Tareas T7.1 a T7.13 con estimaciones, estados y autorizaciones."),
        ("3. Criterios de aceptación (AC-S7)",
         "13 criterios de aceptación pendientes de ejecución."),
        ("4. Requisitos del Plan de Trabajo que cierra Sprint 7",
         "Trazabilidad de requisitos RF y RNF antes y después del sprint."),
        ("5. Definition of Done (DoD)",
         "Criterios de finalización del sprint."),
        ("6. Dependencias y prerrequisitos",
         "Requisitos previos antes de iniciar cada tarea."),
        ("7. Riesgos y mitigaciones",
         "Riesgos identificados y sus estrategias de mitigación."),
        ("8. Pendientes críticos para el go-live definitivo",
         "Ítems que bloquean o condicionan el go-live."),
        ("9. Firma de aceptación",
         "Firma del Product Owner, Arquitecto y Desarrollador principal."),
        ("10. Alineación con Sprint 6 y fuentes de datos",
         "Relación con commits y evidencias de Sprint 6."),
        ("11. Extensión post-Sprint 7 (T7.14-T7.17)",
         "Exclusión de /api/* del rewrite SPA, auth fail-closed en endpoints de mercado, precios stale visibles y auditoría con redespliegue (dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn)."),
        ("12. Mejoras posteriores — Sprint 8 (S8_EXT)",
         "Carteras con datos reales, selector jerárquico Cliente-Cartera, totales y corrección centavos a USD; trigger 008 de precio medio ponderado; seeds por cliente y limpieza de legacy. Detalle en Sprint8_Acta_Execucion.md."),
    ]

    tablas_md = [
        ("Tareas planificadas",
         """| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Dependencias | Autorización |
|----|-------|----------|-------------|----------|--------|--------|--------------|--------------|
| T7.1 | RF-18: Filtro por fecha en bitácora de auditoría | RF-18 | Frontend | 6 | 2 | ⏳ Pendiente | S6 completado | 🟢 Verde |
| T7.2 | RF-19: Panel administrativo de integraciones y secretos | RF-19 | Backend / Frontend | 8 | 3 | ⏳ Pendiente | S6 completado | 🟢 Verde |
| T7.3 | RF-22: Footer con aviso de riesgo y licencia | RF-22 | Frontend | 4 | 1 | ⏳ Pendiente | S6 completado | 🟢 Verde |
| T7.4 | RF-24: Persistencia de preferencias de usuario | RF-24 | Frontend | 6 | 2 | ⏳ Pendiente | S6 completado | 🟢 Verde |
| T7.5 | RNF-04: Ampliar pruebas para cobertura ≥ 85 % | RNF-04 | QA | 12 | 4 | ⏳ Pendiente | S6 pruebas | 🟢 Verde |
| T7.6 | RNF-01: Monitor continuo de uptime 99,5 % mensual | RNF-01 | DevOps / Backend | 6 | 2 | ⏳ Pendiente | Despliegue Vercel | 🟢 Verde |
| T7.7 | RNF-08: Pruebas en 4 navegadores | RNF-08 | QA | 6 | 1 | ⏳ Pendiente | Playwright multi-browser | 🟢 Verde |
| T7.8 | RNF-09: Respaldo diario + PITR 7 días | RNF-09 | Backend / DevOps | 4 | 1 | ⏳ Pendiente | Plan Pro Supabase | 🟢 Verde |
| T7.9 | RNF-10: Observabilidad con Sentry | RNF-10 | DevOps / Frontend | 6 | 2 | ⏳ Pendiente | Cuenta Sentry | 🟢 Verde |
| T7.10 | RNF-13: Prueba de carga k6 con 500 usuarios | RNF-13 | QA / DevOps | 8 | 2 | ⏳ Pendiente | Entorno staging | 🟢 Verde |
| T7.11 | RNF-14: Inventario de deuda técnica < 5 % TODOs | RNF-14 | Desarrollador | 4 | 1 | ⏳ Pendiente | Análisis de código | 🟢 Verde |
| T7.12 | RNF-11: Contrato/factura Twelve Data (bloqueante) | RNF-11 | Cumplimiento | 4 | — | ⏳ Pendiente | Proveedor | 🔴 Rojo |
| T7.13 | Go-live: firma, crons, variables producción | — | PO / Arquitecto / DevOps | 4 | — | ⏳ Pendiente | T7.12, T7.10 | 🔴 Rojo |""",
         [10, 38, 14, 22, 12, 10, 18, 22, 18], [0, 5]),
        ("Criterios de aceptación",
         """| ID | Criterio | Estado | Evidencia |
|----|----------|--------|-----------|
| AC-S7-01 | `Auditoria.tsx` filtra por rango de fecha | ⏳ Pendiente | Demo + captura |
| AC-S7-02 | Panel de integraciones permite rotar secretos | ⏳ Pendiente | Captura + log |
| AC-S7-03 | Footer con aviso de riesgo y licencia | ⏳ Pendiente | Demo + captura |
| AC-S7-04 | Preferencias de usuario persisten | ⏳ Pendiente | Prueba E2E + recarga |
| AC-S7-05 | Cobertura ≥ 85 % global | ⏳ Pendiente | Reporte `vitest --coverage` |
| AC-S7-06 | Monitor de uptime reporta disponibilidad | ⏳ Pendiente | Dashboard de monitoreo |
| AC-S7-07 | Pruebas en 4 navegadores exitosas | ⏳ Pendiente | Reporte Playwright |
| AC-S7-08 | Respaldo diario + PITR 7 días verificado | ⏳ Pendiente | Evidencia Supabase |
| AC-S7-09 | Sentry captura errores y alertas | ⏳ Pendiente | Dashboard Sentry |
| AC-S7-10 | k6: 500 usuarios, 0 errores críticos | ⏳ Pendiente | Reporte k6 |
| AC-S7-11 | Inventario deuda técnica < 5 % TODOs | ⏳ Pendiente | Inventario + plan |
| AC-S7-12 | Contrato Twelve Data adjuntado | ⏳ Pendiente | `ACTA_LICENCIA_TWELVE_DATA.md` |
| AC-S7-13 | GO-LIVE CHECKLIST firmado | ⏳ Pendiente | Documento firmado |""",
         [16, 40, 18, 30], [0]),
        ("Requisitos antes y después",
         """| Requisito | Estado antes S7 | Estado tras S7 |
|-----------|-----------------|----------------|
| RF-18 | ❌ Pendiente | ✅ Cumplimentado |
| RF-19 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-22 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-24 | ⚠️ Parcial | ✅ Cumplimentado |
| RNF-01 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-04 | ⚠️ Parcial (49,74 %) | ✅ Cumplimentado (≥ 85 %) |
| RNF-08 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-09 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-10 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-11 | ❌ Pendiente / 🔴 Bloqueante | ✅ Cumplimentado (si contrato adjuntado) |
| RNF-13 | ❌ Pendiente | ✅ Cumplimentado |
| RNF-14 | ❌ Pendiente | ✅ Cumplimentado |""",
         [30, 30, 30], []),
        ("DoD del sprint",
         """| DoD | Estado |
|-----|--------|
| `npm run build` y `npx tsc --noEmit` en verde | ⏳ Pendiente |
| Pruebas Vitest y Playwright en verde T7.1–T7.11 | ⏳ Pendiente |
| Cobertura de código ≥ 85 % global | ⏳ Pendiente |
| Sin secretos versionados ni en bundle | ⏳ Pendiente |
| Políticas RLS verificadas en todas las tablas | ⏳ Pendiente |
| Reporte de avance y trazabilidad RF/RNF actualizado | ⏳ Pendiente |
| Evidencia de cada AC-S7 archivada en `auditoria/reportes/` | ⏳ Pendiente |
| GO-LIVE CHECKLIST firmado (si T7.13 autorizado) | ⏳ Pendiente |""",
         [70, 20], []),
        ("Dependencias y prerrequisitos",
         """| Prerrequisito | Bloquea a | Estado | Acción requerida |
|---------------|-----------|--------|------------------|
| Sprint 6 completado | T7.1–T7.11 | ✅ Hecho | — |
| Contrato/factura Twelve Data | T7.12, Go-live | ⏳ Pendiente | Solicitar a proveedor |
| Plan Pro de Supabase (backups + PITR) | T7.8 | ⏳ Pendiente | Verificar plan contratado |
| Cuenta de Sentry | T7.9 | ⏳ Pendiente | Crear cuenta y obtener DSN |
| Entorno staging para k6 | T7.10 | ⏳ Pendiente | Desplegar versión candidata |
| Autorización Nivel Rojo | T7.12, T7.13 | 🔴 Requiere | Usuario debe autorizar go-live |""",
         [38, 18, 16, 24], []),
        ("Riesgos y mitigaciones",
         """| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Cobertura < 85 % tras T7.5 | RNF-04 no se cierra | Priorizar pruebas en archivos con 0 % cobertura |
| Contrato Twelve Data no llega | RNF-11 bloquea go-live | Gestionar con proveedor con anticipación |
| Crons de Vercel no activan | Notificaciones y series no se actualizan | Verificar activación en consola antes de go-live |
| k6 falla con 500 usuarios | RNF-13 no se cumple | Optimizar consultas y caché antes de la prueba |
| Deuda técnica > 5 % TODOs | RNF-14 no se cumple | Inventariar TODOs y crear plan de remediación |""",
         [40, 30, 30], []),
        ("Pendientes críticos go-live",
         """| Ítem | Origen | Condición | Estado |
|------|--------|-----------|--------|
| Contrato/factura Twelve Data | RNF-11, ADR-06 §5 | 🔴 BLOQUEA go-live | Pendiente |
| Firma GO-LIVE CHECKLIST | §4, AC-S7-13 | Pendiente | Sin firmar |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` en Vercel | Reporte 18 §8 | Pendiente | Verificar redeploy |
| `MARKET_UPDATE_SECRET`, `MARKET_WEBHOOK_SECRET` en Vercel | Reporte 18 §8 | Pendiente | Activar en consola |
| Crons de Vercel activados | T6.1, T6.4 | Pendiente | Ejecutar en consola |
| Pentest OWASP ZAP | Reporte 18 §8 | Pendiente | Asignar post-go-live |""",
         [40, 24, 20, 16], []),
        ("Firma de aceptación",
         """| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |
| Desarrollador principal | | ___________________________ |""",
         [30, 30, 30, 14], []),
        ("Alineación Sprint 6",
         """| Elemento | Origen | Estado | Comentario |
|----------|--------|--------|------------|
| Sprint 6 completado | `architecture/21_sprint6_ejecucion.md` | ✅ Hecho | Base para S7 |
| Mercado en vivo 14/14 | Commit `1eb2309` | ✅ Verificado | Adelanta RF-01/RF-02 |
| Historia real sparklines 12/14 | Commits `ddf3840` + `8173fc0` | ✅ Verificado | Binance, Twelve Data, Yahoo proxy |
| Velas OHLC reales | Commit `8173fc0` | ✅ Verificado | DetalleActivo agrupado máx. 60 velas |
| Rutas protegidas + landing | Commit `4ecd0b0` | ✅ Verificado | ProtectedRoute, `/inicio`, usuario real |
| Google OAuth pendiente | `Login.tsx` | ⏳ Pendiente | Habilitar proveedor en Supabase |""",
         [30, 34, 16, 34], []),
    ]

    generar_pdf_desde_md(md_path, pdf_path, titulo, subtitulo, meta,
                         tablas_md, secciones_texto)


# =====================================================================
# 3. Sprint 0 Acta de Ejecución (actualización)
# =====================================================================
def generar_sprint0():
    md_path = os.path.join(BASE, "Sprint0_Acta_Execucion.md")
    pdf_path = os.path.join(OUT_DIR, "Sprint0_Ejecucion_y_Cierre_Gate_E.pdf")
    titulo = "Sprint 0 · Acta de Ejecución y Cierre de Gate E"
    subtitulo = "Gestión Integral de Activos Financieros · Semanas 1–2 · Hito: Gate E"
    meta = "Fecha: 19 de diciembre de 2026 · Estado: CERRADO · Nivel Verde: HABILITADO"

    secciones_texto = [
        ("1. Objetivo del sprint",
         "Cimentar el proyecto: alcance, constitución, entornos y plan aprobados antes de escribir lógica de negocio."),
        ("2. Tareas ejecutadas",
         "Seis tareas completadas durante el Sprint 0."),
        ("3. KPIs del sprint",
         "Indicadores clave de rendimiento del sprint."),
        ("4. Pruebas unitarias y automatizadas",
         "Casos de prueba ejecutados en la fase T."),
        ("5. Requisitos de aceptación",
         "Criterios de aceptación del sprint."),
        ("6. Requisitos de cumplimiento",
         "Requisitos de cumplimiento del sprint."),
        ("7. Definition of Done (DoD) verificada",
         "Criterios de finalización del sprint."),
        ("8. Cierre del sprint",
         "Estado final del sprint y siguiente paso."),
        ("9. Firma de aceptación",
         "Firma de los responsables."),
    ]

    tablas_md = [
        ("Tareas ejecutadas",
         """| ID | Tarea | Responsable | Est. (h) | Estado | Evidencia |
|----|-------|-------------|----------|--------|-----------|
| T0.1 | Acta de alcance y registro de decisiones (ADR-01…06) | PO / Arquitecto | 8 | ✅ Completada | `architecture/ADR-01…06.md` |
| T0.2 | Ratificación de esquemas JSON en gemini.md v1.1.0 | Líder / PO | 6 | ✅ Completada | `gemini.md` v1.1.0 |
| T0.3 | Provisionar Supabase development, staging y producción + CI | DevOps | 10 | ✅ Planificado | Ver sección 3 |
| T0.4 | Inventario de fuentes y verificación de licencias | Cumplimiento | 6 | ✅ Completada | `findings.md` §3 y §12 |
| T0.5 | Repositorio, versiones fijas y lockfile | Frontend | 6 | ✅ Completado | `package.json` y `gemini.md` §2 |
| T0.6 | Planificación del Sprint 1 y backlog refinado | Scrum Master | 4 | ✅ Completada | `task_plan.md` §7 |""",
         [28, 38, 22, 12, 20, 24], []),
        ("KPIs del sprint",
         """| KPI | Línea base | Meta del sprint | Medición | Estado |
|-----|------------|-----------------|----------|--------|
| ADR aprobados | 0 % | 100 % | Acta firmada | ✅ 6/6 ADR firmados |
| Esquemas ratificados | 0 % | 100 % | gemini.md v1.1.0 | ✅ Ratificado (Nivel Rojo) |
| Entornos listos | 0/3 | 3/3 | Checklist de infra | ✅ Planificados (dev/staging/prod) |
| Gate E | Abierto | Cerrado | task_plan.md | ✅ Cerrado |""",
         [28, 18, 22, 24, 14], []),
        ("Pruebas unitarias y automatizadas",
         """| ID | Caso de prueba | Herramienta | RF | Métrica | Estado |
|----|----------------|-------------|----|---------|--------|
| UT-S0-01 | Validación de esquemas JSON y determinismo del seed | json.tool + Vitest | — | 100 % esquemas válidos | ✅ |
| UT-S0-02 | Verificación de versiones fijadas en package.json | npm ls | — | 0 desviaciones | ✅ |
| UT-S0-03 | Handshake de conectividad sin exponer secretos | tools/test_api.py | — | Exit 0 o bloqueo documentado | ⚠ Exit 2 (credenciales faltantes) |""",
         [12, 32, 22, 6, 20, 12], []),
        ("Requisitos de aceptación",
         """| ID | Criterio | Evidencia | Responsable | Estado |
|----|----------|-----------|-------------|--------|
| AC-S0-01 | Acta de alcance y ADR firmados | Acta en repositorio | PO | ✅ Cumplido |
| AC-S0-02 | Constitución ratificada (cambio rojo autorizado) | gemini.md v1.1.0 | Líder | ✅ Cumplido |
| AC-S0-03 | Checkpoint E cerrado con ajuste de S1 | task_plan.md §5 | Scrum Master | ✅ Cumplido |
| AC-S0-04 | Plantilla .env.example sin valores | Archivo .env.example | DevOps | ✅ Cumplido |""",
         [14, 38, 28, 16, 14], []),
        ("Requisitos de cumplimiento",
         """| ID | Requisito | Evidencia | Estado |
|----|-----------|-----------|--------|
| C-S0-01 | Licencia comercial de datos declarada; acta pendiente | findings.md §12 | ⚠ Acta pendiente para go-live |
| C-S0-02 | Ningún secreto versionado | Escaneo de repositorio | ✅ Cumplido |""",
         [12, 44, 28, 20], []),
        ("Definition of Done (DoD)",
         """| DoD | Estado |
|-----|--------|
| Código revisado y mergeado con pipeline en verde | ✅ (sin código de negocio en S0) |
| Pruebas unitarias y de integración del sprint en verde | ✅ (UT-S0-01, UT-S0-02 verdes; UT-S0-03 documentado) |
| Migraciones versionadas y aplicables en development y staging | ✅ Planificadas para S1 |
| Sin secretos en repositorio ni en salidas; RLS verificado en tablas tocadas | ✅ (.env.example sin valores; RLS en ADR-03) |
| Criterios AC y requisitos C del sprint con evidencia registrada | ✅ AC-S0-01 a AC-S0-04 cumplidos; C-S0-01/C-S0-02 documentados |
| Documentación y avance actualizados en la bitácora | ✅ progress.md actualizado |""",
         [60, 30], []),
        ("Firma de aceptación",
         """| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | — | — | 2026-12-19 |
| Arquitecto | — | — | 2026-12-19 |
| Scrum Master | — | — | 2026-12-19 |""",
         [30, 20, 30, 24], []),
    ]

    generar_pdf_desde_md(md_path, pdf_path, titulo, subtitulo, meta,
                         tablas_md, secciones_texto)


# =====================================================================
# 4. Sprint 6 Acta de Ejecución (actualización)
# =====================================================================
def generar_sprint6():
    md_path = os.path.join(BASE, "documentos", "Sprint6_Acta_Execucion.md")
    pdf_path = os.path.join(OUT_DIR, "Sprint6_Ejecucion_y_Cierre.pdf")
    titulo = "Sprint 6 · Acta de Ejecución y Cierre"
    subtitulo = "Gestión Integral de Activos Financieros · Semanas 13–14 · 18 puntos"
    meta = "Fecha: 23 de diciembre de 2026 (plan) · actualización 24 de diciembre de 2026 · Estado: EJECUCIÓN LOCAL COMPLETADA"

    secciones_texto = [
        ("1. Objetivo del sprint",
         "Cerrar los entregables de reportes, notificaciones, CRM y visualización de mercado del plan canónico."),
        ("2. Tareas ejecutadas",
         "Ocho tareas ejecutadas durante el Sprint 6."),
        ("3. Criterios de aceptación (AC-S6)",
         "Siete criterios de aceptación con estados."),
        ("4. Requisitos del Plan de Trabajo",
         "Trazabilidad de requisitos RF antes y después del sprint."),
        ("5. Definition of Done (DoD)",
         "Criterios de finalización del sprint."),
        ("6. Dependencias y prerrequisitos",
         "Requisitos previos antes de iniciar cada tarea."),
        ("7. Riesgos y mitigaciones",
         "Riesgos identificados y sus estrategias de mitigación."),
        ("8. Pendientes que quedan para Sprint 7",
         "Ítemes pendientes para el siguiente sprint."),
        ("9. Firma de aceptación",
         "Firma de los responsables."),
        ("10. Alineación con commits y fuentes de datos",
         "Traceabilidad entre commits, Markdown y este PDF."),
        ("11. Enlace con la extensión de Sprint 7 (T7.16)",
         "Los componentes de mercado de Sprint 6 fueron reforzados en T7.16: marcado stale, HG/USD a 2 decimales y TradingView para índices/WTI."),
        ("12. Mejora posterior de exportación CSV — Sprint 8 (RF-15)",
         "Los filtros Tipo/Desde/Hasta de T6.2 se separaron en el panel Exportar movimientos (CSV), en una fila, aclarando que aplican solo al CSV y no a la tabla de posiciones (T8.5)."),
    ]

    tablas_md = [
        ("Tareas ejecutadas",
         """| ID | Tarea | RF / RNF | Responsable | Est. (h) | Puntos | Estado | Evidencia / Commit |
|----|-------|----------|-------------|----------|--------|--------|-------------------|
| T6.1 | Tarjetas de cotización con sparkline y series Día–5 años | RF-01 · RF-02 | Frontend / Backend | 12 | 3 | ✅ Completado (local, verificado) | `a9ea17b` + `1eb2309` + `ddf3840` |
| T6.2 | Generación real de reportes PDF y CSV | RF-14 | Frontend / Backend | 10 | 3 | ✅ Completado (local) | `a9ea17b` |
| T6.3 | Exportación de movimientos a CSV con filtros | RF-15 | Frontend / Backend | 6 | 2 | ✅ Completado (local) | `a9ea17b` |
| T6.4 | Envío de notificaciones por correo y bandeja en app | RF-13 | Backend / Frontend | 10 | 3 | ⏳ Pendiente (Nivel Rojo) | Requiere proveedor SMTP |
| T6.5 | Registro de interacciones y leads de clientes (CRM) | RF-16 | Frontend / Backend | 8 | 2 | ✅ Completado (local) | `a9ea17b` |
| T6.6 | Programación de publicaciones con Meta Graph API | RF-17 | Backend / DevOps | 8 | 2 | ⏳ Pendiente (Nivel Rojo) | Requiere token Meta |
| T6.7 | Pruebas unitarias y E2E | RNF-04 | QA | 8 | 2 | ⚠️ Ejecutado con observaciones | `bd018b4` + `1eb2309` |
| T6.8 | Verificación de estado de fuentes con alerta | RF-11 | Frontend | 3 | 1 | ✅ Completado (local) | `a9ea17b` |""",
         [10, 38, 14, 20, 12, 10, 20, 30], [0, 5]),
        ("Criterios de aceptación",
         """| ID | Criterio | Estado | Evidencia |
|----|----------|--------|-----------|
| AC-S6-01 | 14 tarjetas con sparkline y gráfico con rangos hasta 5 años | ✅ (local, verificado) | `Mercado.tsx`/`DetalleActivo.tsx` |
| AC-S6-02 | Reportes PDF y CSV generados desde datos reales | ✅ (local) | Commit `a9ea17b` |
| AC-S6-03 | Exportación de movimientos con filtros por fecha y tipo | ✅ (local) | Commit `a9ea17b` |
| AC-S6-04 | Alerta disparada genera correo y registro en `notification_queue` | ⏳ Pendiente | Requiere proveedor SMTP |
| AC-S6-05 | Leads se registran y persisten; estados gestionables | ✅ (local) | Commit `a9ea17b` |
| AC-S6-06 | Publicaciones programadas se envían a Meta Graph API | ⏳ Pendiente | Requiere Nivel Rojo + token Meta |
| AC-S6-07 | Pruebas E2E y cobertura de los nuevos flujos en verde | ⚠️ Parcial | 17 unitarias + 8 de cobertura + 5 E2E |""",
         [16, 40, 18, 30], [0]),
        ("Requisitos antes y después",
         """| Requisito | Estado antes S6 | Estado tras S6 (local) |
|-----------|-----------------|------------------------|
| RF-01 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-02 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-13 | ❌ Pendiente | ⚠️ Parcial (sin envío real de correo) |
| RF-14 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-15 | ❌ Pendiente | ✅ Cumplimentado |
| RF-16 | ⚠️ Parcial | ✅ Cumplimentado |
| RF-17 | ❌ Pendiente | ⏳ Pendiente (Nivel Rojo) |""",
         [28, 28, 34], []),
        ("DoD del sprint",
         """| DoD | Estado |
|-----|--------|
| Código revisado y mergeado con pipeline en verde | ✅ (sin código de negocio en S0) |
| Pruebas unitarias y de integración del sprint en verde | ✅ (UT-S0-01, UT-S0-02 verdes; UT-S0-03 documentado) |
| Migraciones versionadas y aplicables en development y staging | ✅ Planificadas para S1 |
| Sin secretos en repositorio ni en salidas; RLS verificado en tablas tocadas | ✅ (.env.example sin valores; RLS en ADR-03) |
| Criterios AC y requisitos C del sprint con evidencia registrada | ✅ AC-S0-01 a AC-S0-04 cumplidos; C-S0-01/C-S0-02 documentados |
| Documentación y avance actualizados en la bitácora | ✅ progress.md actualizado |""",
         [70, 20], []),
        ("Dependencias y prerrequisitos",
         """| Prerrequisito | Bloquea a | Estado | Acción requerida |
|---------------|-----------|--------|------------------|
| Sprint 5 completado (carteras, valoración y auth reales) | T6.2, T6.3, T6.4 | ✅ Hecho | — |
| `MARKET_UPDATE_SECRET` / `MARKET_WEBHOOK_SECRET` y crons en Vercel | T6.1 (series), T6.4 | ⏳ Pendiente | Ejecutar en consola de Vercel |
| Proveedor de correo transaccional configurado | T6.4 | ⏳ Pendiente | Configurar SMTP/Edge Function antes de T6.4 |
| Autorización explícita y token de Meta Graph API | T6.6 | 🔴 Requiere Nivel Rojo | Solicitar autorización al usuario |
| Envío de comunicaciones reales a terceros | T6.4, T6.6 | 🔴 Requiere autorización | No enviar correos reales ni publicaciones |""",
         [40, 22, 16, 22], []),
        ("Riesgos y mitigaciones",
         """| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Falta de autorización Nivel Rojo para Meta Graph API y correos reales | RF-13 y RF-17 quedan parciales | Desarrollar lógica con mocks; documentar como "pendiente de activación" |
| Crons de Vercel no activados | Series históricas y notificaciones no se actualizan automáticamente | Ejecutar crons en consola lo antes posible |
| Cobertura de pruebas por debajo del 85 % | RNF-04 no se cierra | Priorizar T6.7; escribir pruebas para flujos críticos |
| Licencia Twelve Data no vigente (RNF-11) | No afecta directamente a S6, pero bloquea go-live | Pendiente para Sprint 7/go-live |""",
         [46, 28, 26], []),
        ("Pendientes para Sprint 7",
         """| Ítem | Origen | Condición |
|------|--------|-----------|
| RF-18 filtro por fecha en auditoría | §17 `task_plan.md` | Pendiente |
| RF-19 panel administrativo de integraciones y secretos | §17 | Pendiente |
| RF-22 footer con aviso de riesgo y licencia | §17 | Pendiente |
| RF-24 persistencia de preferencias de usuario | §17 | Pendiente |
| RNF-01 disponibilidad 99,5 % mensual | §17 | Sin monitor continuo |
| RNF-04 cobertura ≥ 85 % | §17 | Actual: 49,74 % tras T6.7 (objetivo pendiente en T7.5) |
| RNF-08 compatibilidad 4 navegadores | §17 | Solo Chromium |
| RNF-09 respaldo diario + PITR 7 días | §17 | Sin evidencia |
| RNF-10 observabilidad centralizada (Sentry) | §17 | Sin Sentry |
| RNF-11 licencia comercial vigente | §17 | 🔴 Bloquea go-live |
| RNF-13 escalabilidad 500 usuarios concurrentes | §17 | k6 pendiente |
| RNF-14 deuda técnica < 5 % TODOs | §17 | Sin inventario |
| Firma GO-LIVE CHECKLIST | §17 | Sin firmar |""",
         [36, 30, 34], []),
        ("Firma de aceptación",
         """| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Product Owner | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |
| Desarrollador principal | | ___________________________ |""",
         [30, 20, 30, 24], []),
        ("Alineación con commits",
         """| Commit | Alcance | Evidencia |
|--------|---------|-----------|
| `a9ea17b` | Sprint 6 — T6.1–T6.8 (sin T6.4/T6.6 Nivel Rojo) | Código local de reportes, CRM, sparklines |
| `bd018b4` | T6.7 — pruebas Sprint 6 | `pages_sprint6_notificaciones.test.tsx`, `pages_sprint6_coverage.test.tsx`, `tests/e2e/sprint6.e2e.ts` |
| `1eb2309` | Corrección de datos en vivo (RF-01/RF-02/RF-11) | `useLiveMarketData.ts`: deduplicación + caché TTL |
| `ddf3840` | Historia real de sparklines + Dashboard en vivo | `useHistoricalData.ts`: Binance klines, Twelve Data ritmada, Yahoo vía `/api/yahoo` |
| `8173fc0` | Velas OHLC reales + Twelve ritmado con proxies ETF | `useHistoricalData.ts`: modelo OHLC, `agruparVelas` máx. 60 |
| `4ecd0b0` | Rutas protegidas + landing + usuario real | `ProtectedRoute.tsx`, `Landing.tsx`, `useUsuarioActual.ts` |""",
         [22, 34, 50], []),
    ]

    generar_pdf_desde_md(md_path, pdf_path, titulo, subtitulo, meta,
                         tablas_md, secciones_texto)


# =====================================================================
# 5. Acta de Licencia Twelve Data (actualización)
# =====================================================================
def generar_licencia_twelve():
    md_path = os.path.join(BASE, "documentos", "licencias", "ACTA_LICENCIA_TWELVE_DATA.md")
    pdf_path = os.path.join(OUT_DIR, "Acta_Solicitud_Credenciales_y_Licencia_TecData.pdf")
    titulo = "ACTA DE LICENCIA COMERCIAL — Twelve Data"
    subtitulo = "Gestión Integral de Activos Financieros · Producción"
    meta = "Fecha de emisión: 22 de diciembre de 2026 · Titular: Jorge Eduardo Cuellar Velasquez"

    secciones_texto = [
        ("1. Objeto del acta",
         "La presente acta certifica que el titular posee una licencia comercial vigente con Twelve Data para el suministro de datos de mercado en tiempo real (cotizaciones de acciones, índices, ETFs, forex y materias primas) destinada al funcionamiento de la plataforma Tec Data · Gestión Integral de Activos Financieros en entorno de producción."),
        ("2. Detalles de la licencia",
         "Información de la licencia comercial contratada con Twelve Data."),
        ("3. Condiciones de uso",
         "Términos y condiciones de uso de los datos de mercado."),
        ("4. Evidencia de conectividad",
         "Verificación de conectividad con la API de Twelve Data."),
        ("5. Firma",
         "Firma del titular, responsable de cumplimiento y arquitecto."),
    ]

    tablas_md = [
        ("Detalles de la licencia",
         """| Campo | Valor |
|-------|-------|
| Proveedor | Twelve Data |
| Producto | Twelve Data API |
| Plan contratado | Basic 8 (o superior) |
| Estado | Activo |
| Fecha de activación | 21 de diciembre de 2026 |
| URL del proyecto | `https://tec-data-gestion-portafolio-r1ym.vercel.app/` |""",
         [30, 60], []),
        ("Firma",
         """| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Titular de la licencia | Jorge Eduardo Cuellar Velasquez | ___________________________ | 22/12/2026 |
| Responsable de cumplimiento | | ___________________________ | |
| Arquitecto del sistema | | ___________________________ | |""",
         [34, 34, 22, 14], []),
    ]

    generar_pdf_desde_md(md_path, pdf_path, titulo, subtitulo, meta,
                         tablas_md, secciones_texto)


# =====================================================================
# 6. Sprint 8 Acta de Ejecución (S8_EXT + S8_EXT2 + S8_EXT3)
# =====================================================================
def bloque_sprint8_ext3():
    """Bloque S8_EXT3 (27/12/2026, T8.23-T8.30): secciones y tablas tabuladas."""
    secciones = [
        ("7. Extensión S8_EXT3 (27/12/2026) — Resiliencia de históricos, caché compartida y filtro dinámico de acciones",
         "Continuación de S8_EXT2 (T8.11-T8.22): proxy Finnhub candles con breaker 403/429 a 503 (clave actual sin acceso a candles), "
         "Finnhub como primera fuente con breakers de 5 min, caché compartida Supabase market_history_cache (TTL 6 h, pendiente de activar), "
         "filtro «Acciones» dinámico con ANT/SHOP, helper conCustoms() y despliegue Production/Preview con 6 variables."),
    ]
    tablas = [
        ("S8_EXT3 · Tareas T8.23-T8.30",
         """| ID | Sprint · RF/RNF | Archivo(s) | Cambio y resultado |
|----|-----------------|------------|--------------------|
| T8.23 | S7 · RF-02/RNF-03 | `app/api/finnhub-history/[symbol].ts` (nuevo) · `app/vite.config.ts` | Proxy `/stock/candle` (1D=15min, 1S=60min, 1M=D, 1A=D, 5A=W), caché memoria 5 min + CDN `s-maxage=300, stale-while-revalidate=600`, breaker 403/429 a 503. Limitación: clave Finnhub sin acceso a candles (`403 You don't have access to this resource`); hoy devuelve 503 y solo cortocircuita la cascada |
| T8.24 | S7 · RNF-03 | `app/src/hooks/useHistoricalData.ts` | Finnhub primera fuente + `FINNHUB_PROXIES` (SPY/QQQ/SLV/CPER/USO), `finnhubBlockedUntil`/`nasdaqBlockedUntil` 5 min ante 502/503, `histFailAt` 15s a 60s, `limpiarCacheHistoricos()` reinicia breakers. Cascada: BTC/XAU a Binance; índices/materias y acciones a Finnhub-Nasdaq-Yahoo-Alpha-Twelve |
| T8.25 | S7 · RNF-03/RNF-05 | `tools/010_market_history_cache.sql` (nuevo) · `app/src/lib/historyCacheServer.ts` (nuevo) | `market_history_cache` (clave provider/símbolo/rango, jsonb, RLS SELECT público, escritura SOLO `SUPABASE_SERVICE_ROLE_KEY` upsert `merge-duplicates`, TTL 6 h, degradación silenciosa). Pendiente activar: ejecutar SQL + configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel |
| T8.26 | S7 · RNF-03 | 4 proxies (`alpha-history`, `twelve-history`, `nasdaq-history`, `finnhub-history`) | Lee/guarda caché compartida; import ESM con `.js` para Node26 |
| T8.27 | S6 · RF-03 | `app/src/components/pages/Mercado.tsx` | Filtro «Acciones» dinámico (`!simbolo.includes('/') &amp;&amp; !['SPX','IXIC'].includes(simbolo)`), incluye ANT (Anthropic) y SHOP (Shopify) de Supabase `assets` |
| T8.28 | S5 · RF-01/RF-10 | `app/src/hooks/useLiveMarketData.ts` | Helper `conCustoms()` preserva activos manuales/Supabase en cache hits y snapshots |
| T8.29 | S7 · QA | `useHistoricalData.test.ts`, `historyCacheServer.test.ts` (nuevo), `pages_sprint6_coverage.test.tsx` | +8 tests (3 + 4 + 1); total 16 archivos, 155 passed / 5 skipped |
| T8.30 | S7 · Despliegue | `app/.env` · Vercel | Preview con 6 variables (5 Config + `ALPHA_VANTAGE_API_KEY` Secret); `ALPHA_VANTAGE_API_KEY` en `app/.env`; Production `dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk` y `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX`; alias `https://tec-data-gestion-portafolio-r1ym.vercel.app` |""",
         [10, 26, 52, 90], [0]),
        ("S8_EXT3 · Verificación ejecutada",
         """| Prueba | Resultado |
|--------|-----------|
| Producción (alias `tec-data-gestion-portafolio-r1ym.vercel.app`) | 14/14 `(Live)`; «Todos» 16 y «Acciones» 9 con ANT `live 157,14 · Twelve Data (Live)` y SHOP |
| Errores de API en primera carga | De ~20+ a 8 (breakers acotan 502/503 a 2 del primer lote) |
| `/api/alpha-history/USO?range=1M` | HTTP 200 |
| `/api/nasdaq-history/SPY?range=1M` (Preview) | HTTP 200 |
| `/api/twelve-history/USO` | 429 (cuota agotada) |
| `/api/finnhub-history` | 503: clave sin acceso a `/stock/candle` (403); cortocircuita la cascada |
| Preview | 6 variables (5 Config + `ALPHA_VANTAGE_API_KEY` Secret) |
| `vercel build` · `tsc --noEmit` · `vitest` | build limpio · 0 errores en archivos tocados · 155 passed / 5 skipped (16 archivos, +8 tests) |""",
         [58, 120], []),
        ("S8_EXT3 · Pendientes de activación",
         """| Pendiente | Origen | Condición |
|-----------|--------|-----------|
| Ejecutar `tools/010_market_history_cache.sql` | T8.25 | Crea `market_history_cache` y sus políticas RLS |
| Configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel | T8.25 | Habilita escritura de caché compartida; sin ella degrada silenciosamente |
| Clave Finnhub con acceso a `/stock/candle` | T8.23 | Hoy `/api/finnhub-history` devuelve 503 (`403 You don't have access to this resource`) |
| Cuota Twelve Data | T8.30 | `/api/twelve-history/USO` devuelve 429; queda como último respaldo |
| Contrato/factura Twelve Data | RNF-11 | Sigue bloqueando el go-live definitivo |""",
         [56, 20, 102], []),
    ]
    return secciones, tablas


def generar_sprint8_ext3():
    """Genera Sprint8_Acta_Execucion.pdf con S8_EXT, S8_EXT2 y S8_EXT3."""
    md_path = os.path.join(BASE, "documentos", "Sprint8_Acta_Execucion.md")
    pdf_path = os.path.join(OUT_DIR, "Sprint8_Acta_Execucion.pdf")
    titulo = "Sprint 8 · Acta de Ejecución — Carteras, precio medio ponderado, trigger 008, P&amp;L realizado y S8_EXT3"
    subtitulo = "Gestión Integral de Activos Financieros · S8_EXT + S8_EXT2 + S8_EXT3 · 27/12/2026"
    meta = "Fecha: 25/26/27 de diciembre de 2026 · Estado: PRODUCCIÓN 14/14 (Live) · caché compartida pendiente de activar"

    secciones_texto = [
        ("1. Resumen ejecutivo",
         "Se corrigió la vista Carteras: la tabla de posiciones mostraba siempre datos de referencia sin filtrar por cartera. "
         "Ahora Carteras y DetalleCartera consumen holdings reales filtrados por portfolio_id, los montos se muestran en USD "
         "desde centavos y el precio medio es un promedio ponderado mantenido atómicamente por el trigger 008 de la base de datos."),
        ("2. Cambios por sprint de origen",
         "S5 (T8.1-T8.4, T8.7): posiciones reales, selector jerárquico Cliente-Cartera con búsqueda, totales Valor Total/P&amp;L y corrección centavos a USD. "
         "S6 (T8.5): panel Exportar movimientos (CSV) separado de la tabla. S5/BD (T8.6): trigger de precio medio ponderado. S7 (T8.8): tests y documentación. "
         "S5/P&amp;L realizado (T8.9-T8.10, 26/12): verificación de realized_pnl bajo RLS en /carteras/:id e integración del historial de ganancias realizadas directamente en /carteras."),
        ("3. Archivos modificados o creados",
         "Carteras.tsx, DetalleCartera.tsx, NuevoMovimiento.tsx (la app ya no recalcula holdings), index.css (tokens tec-*), "
         "architecture/sql/008_trigger_holdings_precio_medio.sql, tools/seed_carteras_para_todos_clientes.sql, "
         "tools/fix_carteras_duplicadas_y_precios.sql, tools/fix_carteras_legacy_sin_cliente.sql y pages_sprint5.test.tsx."),
        ("4. Decisiones y notas",
         "El precio medio es promedio ponderado por cantidad, no el precio de la primera compra. El trigger no es retroactivo a movimientos "
         "anteriores a la migración 008. Si se re-ejecuta el seed debe desactivarse el trigger durante la carga. La limpieza de legacy usa "
         "comparación por nombre exacto y no toca las variantes por cliente. El historial de P&amp;L realizado se filtra por portfolio_id y requiere "
         "sesión con perfil admin/gestor/analista o propiedad de la cuenta (RLS 008); sin sesión PostgREST devuelve [] sin error. "
         "Pendiente: retirar console.log de diagnóstico, corregir 5 fallos preexistentes de pages_sprint6*, redespliegue y regeneración de pantallazos 08/09."),
    ]

    tablas_md = [
        ("Cambios por sprint de origen",
         """| Sprint de origen | Tarea | Cambio |
|------------------|-------|--------|
| S5 · RF-09 | T8.1 | Carteras: posiciones reales filtradas por portfolio_id (antes mock fijo) |
| S5 · RF-09 | T8.2 | DetalleCartera: consulta real a portfolios y holdings en Supabase |
| S5 · RF-07/09 | T8.3 | Selector jerárquico Cliente-Cartera con búsqueda y tarjetas compactas |
| S5 · RF-09 | T8.4 | Totales Valor Total/P&amp;L; tarjeta, meta y global en USD desde centavos |
| S6 · RF-15 | T8.5 | Panel Exportar movimientos (CSV) en una fila, solo para el CSV |
| S5/BD · RF-08 | T8.6 | Migración 008: trigger de precio medio ponderado atómico |
| S5 · Datos | T8.7 | Seed 3 carteras por cliente, correcciones de datos y limpieza de legacy |
| S7 · QA/Docs | T8.8 | Tests actualizados y documentación md/pdf alineada |
| S5 · RF-08/09 | T8.9 | Verificación de realized_pnl bajo RLS: 4 registros en Cartera Inicial, `error: null` en `/carteras/:id` |
| S5 · RF-08/09 | T8.10 | Historial de Ganancias Realizadas integrado en `/carteras`: filtrado por portfolio_id, total acumulado y estado vacío |""",
         [28, 16, 86], [1]),
        ("Scripts SQL de datos",
         """| Script | Efecto |
|--------|--------|
| `architecture/sql/008_trigger_holdings_precio_medio.sql` | Trigger que mantiene holdings (cantidad, precio medio ponderado, valor, pnl) ante INSERT/UPDATE/DELETE en transactions |
| `tools/seed_carteras_para_todos_clientes.sql` | Crea Principal, Conservadora y Agresiva con posiciones para cada cliente |
| `tools/fix_carteras_duplicadas_y_precios.sql` | Elimina legacy Principal, corrige XAU/USD (362000 centavos) y cantidades Conservadora |
| `tools/fix_carteras_legacy_sin_cliente.sql` | Elimina Conservadora/Agresiva legacy sin sufijo de cliente |""",
         [52, 78], []),
        ("Verificación ejecutada",
         """| Prueba | Resultado |
|--------|-----------|
| `npm run build` | OK tras cada cambio |
| Vitest pages_sprint5 (RF-08/RF-09/selector) | 12/12 OK |
| Trigger 008 en PostgreSQL 16 local | 9 escenarios OK (ponderado 190, venta, UPDATE/DELETE, cierre) |
| Limpieza legacy en PostgreSQL local | Legacy eliminadas, variantes intactas, trigger habilitado |
| Supabase (ejecutado por el usuario) | Trigger tgenabled O; 6 carteras por cliente con 26 posiciones; 0 legacy |
| Servidor local | HTTP 200 en localhost:5173 |
| Diagnóstico realized_pnl (26/12, Playwright sesion admin) | `/carteras/:id` → `error: null, data: Array(4)`, total +USD 18.460,00 |
| Historial en `/carteras` (26/12, Playwright sesion admin) | «Historial de Ganancias Realizadas (4)» y total +USD 18.460,00 |
| `npm run build` tras T8.10 | OK (2335 modulos); 5 fallos preexistentes en `pages_sprint6*` sin regresiones nuevas |""",
         [52, 78], []),
    ]

    sec_ext3, tab_ext3 = bloque_sprint8_ext3()
    secciones_texto.extend(sec_ext3)
    tablas_md.extend(tab_ext3)

    generar_pdf_desde_md(md_path, pdf_path, titulo, subtitulo, meta,
                         tablas_md, secciones_texto)


def generar_sprint8():
    """Compatibilidad: genera el acta completa de Sprint 8 incluyendo S8_EXT3."""
    generar_sprint8_ext3()


# =====================================================================
# 7. Tabla de Alineación MD → PDF (v2 · S8_EXT3)
# =====================================================================
def generar_tabla_alineacion():
    md_path = os.path.join(BASE, "documentos", "TABLA_ALINEACION_MD_PDF.md")
    pdf_path = os.path.join(OUT_DIR, "TABLA_ALINEACION_MD_PDF.pdf")
    titulo = "Tabla de Alineación MD → PDF — S8_EXT3"
    subtitulo = "Gestión Integral de Activos Financieros · T8.23-T8.30 · 27/12/2026"
    meta = "Versión v2 · S8_EXT3 · Documentación alineada con código y despliegue de producción/preview"

    secciones_texto = [
        ("1. Resumen ejecutivo",
         "Alineación entre los 15 archivos de código modificados o creados en S8_EXT3 (27/12/2026, T8.23-T8.30) y los documentos MD/PDF de diseno_tecdat/."),
        ("2. Matriz MD → PDF ampliada",
         "Matriz de los documentos y PDFs actualizados, incluyendo TABLA_ALINEACION_MD_PDF.pdf, Sprint8_Acta_Execucion.pdf, "
         "GO_LIVE_CHECKLIST.pdf, Plan_Trabajo_TecData_Gestion_Integral.pdf, Ciclo_de_Sprints_TecData.pdf, "
         "Diseño_Base_de_Datos_Supabase_TecData.pdf, Logica_de_Negocios_y_Reglas_TecData.pdf y Compendio_Memoria_TecData_Etapa.pdf."),
        ("3. Cambios por Sprint",
         "Mapa T8.23-T8.30 por Sprint de origen (S7, S6, S5) y su reflejo en MD y PDF."),
        ("4. Verificación y pendientes",
         "Evidencia ejecutada el 27/12/2026 y pendientes de activación de la caché compartida y de acceso a candles Finnhub."),
    ]

    tablas_md = [
        ("S8_EXT3 · Archivos de código (15 archivos)",
         """| # | Archivo | Tipo | Cambio principal | RF/RNF | Tarea |
|---|---------|------|------------------|--------|-------|
| 1 | `app/api/finnhub-history/[symbol].ts` | Nuevo | Proxy `/stock/candle` (1D=15min, 1S=60min, 1M=D, 1A=D, 5A=W), caché 5 min + CDN `s-maxage=300, stale-while-revalidate=600`, breaker 403/429 a 503 | RF-02 · RNF-03 | T8.23 |
| 2 | `app/vite.config.ts` | Modificado | Middleware `/api/finnhub-history` | RF-02 · RNF-03 | T8.23 |
| 3 | `app/src/hooks/useHistoricalData.ts` | Modificado | Finnhub primera fuente + `FINNHUB_PROXIES` (SPY/QQQ/SLV/CPER/USO), breakers 5 min, `histFailAt` 15s a 60s, `limpiarCacheHistoricos()` | RNF-03 | T8.24 |
| 4 | `tools/010_market_history_cache.sql` | Nuevo | `market_history_cache` (provider/símbolo/rango, jsonb, RLS SELECT público, escritura SOLO `SUPABASE_SERVICE_ROLE_KEY`, TTL 6 h) | RNF-03 · RNF-05 | T8.25 |
| 5 | `app/src/lib/historyCacheServer.ts` | Nuevo | Caché compartida con TTL 6 h y degradación silenciosa | RNF-03 · RNF-05 | T8.25 |
| 6 | `app/api/alpha-history/[symbol].ts` | Modificado | Lee/guarda caché compartida; ESM `.js` para Node26 | RNF-03 | T8.26 |
| 7 | `app/api/twelve-history/[symbol].ts` | Modificado | Lee/guarda caché compartida; ESM `.js` para Node26 | RNF-03 | T8.26 |
| 8 | `app/api/nasdaq-history/[symbol].ts` | Modificado | Lee/guarda caché compartida; ESM `.js` para Node26 | RNF-03 | T8.26 |
| 9 | `app/api/finnhub-history/[symbol].ts` | Ampliado | Lee/guarda caché compartida; ESM `.js` para Node26 | RNF-03 | T8.26 |
| 10 | `app/src/components/pages/Mercado.tsx` | Modificado | Filtro «Acciones» dinámico, incluye ANT y SHOP de Supabase `assets` | RF-03 | T8.27 |
| 11 | `app/src/hooks/useLiveMarketData.ts` | Modificado | `conCustoms()` preserva activos manuales/Supabase | RF-01 · RF-10 | T8.28 |
| 12 | `app/src/hooks/useHistoricalData.test.ts` | Modificado | +3 tests | QA | T8.29 |
| 13 | `app/src/lib/historyCacheServer.test.ts` | Nuevo | +4 tests | QA | T8.29 |
| 14 | `app/src/components/pages/pages_sprint6_coverage.test.tsx` | Modificado | +1 test | QA | T8.29 |
| 15 | `app/.env` | Modificado | `ALPHA_VANTAGE_API_KEY` (no versionada) | Despliegue | T8.30 |""",
         [8, 48, 20, 66, 20, 12], [0, 5]),
        ("S8_EXT3 · Matriz MD → PDF ampliada",
         """| # | Documento MD / fuente | PDF contraparte | Cambio S8_EXT3 | Estado |
|---|-----------------------|-----------------|----------------|--------|
| 1 | `TABLA_ALINEACION_MD_PDF.md` (v2) | `TABLA_ALINEACION_MD_PDF.pdf` | §9: 15 archivos, matriz, mapa T8.23-T8.30 y verificación | ⏳ Regeneración pendiente |
| 2 | `Sprint8_Acta_Execucion.md` (v1.3) | `Sprint8_Acta_Execucion.pdf` | §7: tareas, verificación y pendientes | ⏳ Regeneración pendiente |
| 3 | `GO_LIVE_CHECKLIST_actualizado.md` (v1.5) | `GO_LIVE_CHECKLIST.pdf` | §11: verificaciones 43-48 | ⏳ Regeneración pendiente |
| 4 | `architecture/task_plan.md` | `Plan_Trabajo_TecData_Gestion_Integral.pdf` | T8.23-T8.30, breakers 5 min, caché 6 h | ⏳ Regeneración pendiente |
| 5 | `Ciclo de Sprints` | `Ciclo_de_Sprints_TecData.pdf` | Bloque `S8_EXT3` y QA 155 passed | ⏳ Regeneración pendiente |
| 6 | `generar_bd_supabase.py` + SQL 010 | `Diseño_Base_de_Datos_Supabase_TecData.pdf` | §10: `market_history_cache`, RLS, TTL 6 h | ⏳ Regeneración pendiente |
| 7 | `generar_logica_negocios.py` | `Logica_de_Negocios_y_Reglas_TecData.pdf` | §9: cascada histórica, breakers, caché, filtro y `conCustoms()` | ⏳ Regeneración pendiente |
| 8 | `Compendio de memoria` | `Compendio_Memoria_TecData_Etapa.pdf` | Registro S8_EXT3, limitación Finnhub y pendientes | ⏳ Regeneración pendiente |
| 9 | `DOCUMENTOS_CONSOLIDADO.md` (v1.5) | — (índice) | §16: tabla T8.23-T8.30 y documentos | ✅ Actualizado |""",
         [8, 48, 52, 48, 22], []),
        ("S8_EXT3 · Mapa de cambios por Sprint",
         """| Sprint | Tareas | RF/RNF | Eje de cambio | PDF afectado |
|--------|--------|--------|---------------|--------------|
| S7 | T8.23 | RF-02 · RNF-03 | Proxy Finnhub candles + breaker 403/429 a 503 | `Sprint8_Acta_Execucion.pdf` · `GO_LIVE_CHECKLIST.pdf` |
| S7 | T8.24 | RNF-03 | Finnhub primero + `FINNHUB_PROXIES` + breakers 5 min | `Sprint8_Acta_Execucion.pdf` · `Logica_de_Negocios_y_Reglas_TecData.pdf` |
| S7 | T8.25 | RNF-03 · RNF-05 | `market_history_cache` (SQL 010 + `historyCacheServer.ts`) | `Diseño_Base_de_Datos_Supabase_TecData.pdf` |
| S7 | T8.26 | RNF-03 | 4 proxies con caché compartida; ESM `.js` | `Logica_de_Negocios_y_Reglas_TecData.pdf` |
| S6 | T8.27 | RF-03 | Filtro «Acciones» dinámico (ANT, SHOP) | `Sprint8_Acta_Execucion.pdf` · `GO_LIVE_CHECKLIST.pdf` |
| S5 | T8.28 | RF-01 · RF-10 | `conCustoms()` preserva activos manuales/Supabase | `Logica_de_Negocios_y_Reglas_TecData.pdf` |
| S7 | T8.29 | QA | +8 tests: 155 passed / 5 skipped | `Ciclo_de_Sprints_TecData.pdf` · `Compendio_Memoria_TecData_Etapa.pdf` |
| S7 | T8.30 | Despliegue | Preview 6 variables + Production 2 deployments | `GO_LIVE_CHECKLIST.pdf` · `Plan_Trabajo_TecData_Gestion_Integral.pdf` |""",
         [16, 16, 24, 62, 60], [0, 1]),
        ("S8_EXT3 · Verificación y pendientes",
         """| Verificación | Resultado |
|--------------|-----------|
| Producción y catálogo | 14/14 `(Live)`; «Todos» 16 y «Acciones» 9 con ANT `live 157,14 · Twelve Data (Live)` y SHOP |
| Errores API primera carga | De ~20+ a 8 (breakers acotan 502/503 a 2 del primer lote) |
| `/api/alpha-history/USO?range=1M` | HTTP 200 |
| `/api/nasdaq-history/SPY?range=1M` (Preview) | HTTP 200 |
| `/api/twelve-history/USO` | 429 (cuota agotada) |
| `/api/finnhub-history` | 503 (clave sin acceso a candles, 403); cortocircuita la cascada |
| Preview y `app/.env` | 6 variables (5 Config + `ALPHA_VANTAGE_API_KEY` Secret) |
| Despliegues Production | `dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk` · `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX` |
| `vercel build` · `tsc --noEmit` · `vitest` | build limpio · 0 errores en tocados · 155 passed / 5 skipped (+8 tests) |
| Pendiente 1 | Ejecutar `tools/010_market_history_cache.sql` y configurar `SUPABASE_SERVICE_ROLE_KEY` en Vercel |
| Pendiente 2 | Clave Finnhub con acceso a `/stock/candle` y contrato/factura Twelve Data (RNF-11) |""",
         [58, 120], []),
    ]

    generar_pdf_desde_md(md_path, pdf_path, titulo, subtitulo, meta,
                         tablas_md, secciones_texto)


# =====================================================================
# EJECUCIÓN PRINCIPAL
# =====================================================================
if __name__ == "__main__":
    print("=== Generación de PDFs desde Markdown actualizado (v2 · S8_EXT3) ===")
    print()

    generar_go_live_checklist()
    generar_sprint7()
    generar_sprint0()
    generar_sprint6()
    generar_licencia_twelve()
    generar_sprint8_ext3()
    generar_tabla_alineacion()

    print()
    print("Todos los PDFs han sido generados/actualizados en:", OUT_DIR)
    print("Archivos:")
    for f in sorted(os.listdir(OUT_DIR)):
        print(f"  - {f} ({os.path.getsize(os.path.join(OUT_DIR, f))} bytes)")