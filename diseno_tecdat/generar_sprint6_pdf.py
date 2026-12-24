# -*- coding: utf-8 -*-
"""
Genera el PDF de ejecución y cierre de Sprint 6 de Tec Data,
alineado con los archivos Markdown vigentes:
  - diseno_tecdat/documentos/Sprint6_Acta_Execucion.md
  - architecture/21_sprint6_ejecucion.md
  - diseno_tecdat/documentos/GO_LIVE_CHECKLIST.md
  - architecture/task_plan.md (trazabilidad RF/RNF, seccion 17)
"""
import os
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
OUT = os.path.join(OUT_DIR, "Sprint6_Ejecucion_y_Cierre.pdf")

TEC_PRI    = colors.HexColor("#064e73")
TEC_PRI_L  = colors.HexColor("#dbeaf7")
TEC_BORD   = colors.HexColor("#e2e8f0")
TEC_TEXT   = colors.HexColor("#0f172a")
TEC_MUT    = colors.HexColor("#64748b")
TEC_SUCC   = colors.HexColor("#10b981")
TEC_DANGER = colors.HexColor("#f43f5e")
TEC_WARN   = colors.HexColor("#f59e0b")
TEC_SURF   = colors.HexColor("#f8fafc")

PAGE_W, PAGE_H = A4
MARGEN = 18 * mm
CONTENT_W = PAGE_W - 2 * MARGEN


def st(name, **kw):
    base = dict(fontName="Helvetica", fontSize=9.5, leading=13.5,
                textColor=TEC_TEXT, alignment=TA_JUSTIFY)
    base.update(kw)
    return ParagraphStyle(name, **base)


S_TITLE   = st("title", fontName="Helvetica-Bold", fontSize=22, leading=28,
               textColor=TEC_PRI, alignment=TA_LEFT)
S_H1      = st("h1", fontName="Helvetica-Bold", fontSize=14, leading=18,
               textColor=TEC_PRI, spaceBefore=14, spaceAfter=7, alignment=TA_LEFT)
S_H2      = st("h2", fontName="Helvetica-Bold", fontSize=11, leading=14,
               textColor=TEC_TEXT, spaceBefore=10, spaceAfter=4, alignment=TA_LEFT)
S_BODY    = st("body")
S_CELL    = st("cell", fontSize=7.8, leading=10.2, alignment=TA_LEFT)
S_CELL_B  = st("cellb", fontName="Helvetica-Bold", fontSize=7.8, leading=10.2,
               textColor=TEC_PRI, alignment=TA_LEFT)
S_CELL_H  = st("cellh", fontName="Helvetica-Bold", fontSize=8, leading=10.4,
               textColor=colors.white, alignment=TA_LEFT)
S_NOTE    = st("note", fontSize=8, leading=11, textColor=TEC_MUT)


def P(txt, style=S_BODY):
    return Paragraph(txt, style)


def tabla(data, widths, padding=3.5):
    assert sum(widths) <= CONTENT_W + 0.1, f"Ancho de tabla excede CONTENT_W: {sum(widths)}"
    t = Table(data, colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), TEC_PRI),
        ("GRID", (0, 0), (-1, -1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, TEC_SURF]),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), padding),
        ("BOTTOMPADDING", (0, 0), (-1, -1), padding),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
    ]))
    return t


def cabecera_pie(canv, doc):
    canv.saveState()
    canv.setFillColor(TEC_PRI)
    canv.rect(0, PAGE_H - 13 * mm, PAGE_W, 13 * mm, stroke=0, fill=1)
    canv.setFillColor(colors.white)
    canv.setFont("Helvetica-Bold", 8.5)
    canv.drawString(MARGEN, PAGE_H - 8 * mm, "TEC DATA  ·  Gestión Integral de Activos Financieros")
    canv.setFont("Helvetica", 7.5)
    canv.drawRightString(PAGE_W - MARGEN, PAGE_H - 8 * mm, "Sprint 6 · Ejecución y Cierre")
    canv.setStrokeColor(TEC_BORD)
    canv.setLineWidth(0.5)
    canv.line(MARGEN, 13 * mm, PAGE_W - MARGEN, 13 * mm)
    canv.setFillColor(TEC_MUT)
    canv.setFont("Helvetica", 7.5)
    canv.drawString(MARGEN, 8.5 * mm,
                    "Sprint 6 · Semanas 13-14 · Reportes, Alertas, CRM y Mercado en vivo · Alineado con MDs al 24/12/2026")
    canv.drawRightString(PAGE_W - MARGEN, 8.5 * mm, f"Página {doc.page}")
    canv.restoreState()


def build():
    doc = BaseDocTemplate(OUT, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18 * mm, bottomMargin=16 * mm,
                          title="Sprint 6 - Ejecución y Cierre - Tec Data",
                          author="Tec Data - Piloto del Sistema")
    frame = Frame(MARGEN, 16 * mm, CONTENT_W, PAGE_H - 34 * mm, id="f")
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame], onPage=cabecera_pie)])

    E = []
    # Portada
    E.append(Spacer(1, 18 * mm))
    banda = Table([
        [P("SPRINT 6 · EJECUCIÓN Y CIERRE",
           st("bt", fontName="Helvetica-Bold", fontSize=22, leading=28,
              textColor=colors.white, alignment=TA_LEFT))],
        [P("Tec Data · Gestión Integral de Activos Financieros",
           st("bs", fontSize=11.5, leading=16, textColor=colors.HexColor("#bfdbfe")))],
        [P("Reportes, alertas, CRM y visualización de mercado en vivo (14/14 tarjetas)",
           st("bt2", fontName="Helvetica-Bold", fontSize=13, leading=18,
              textColor=colors.white))],
        [P("Semanas 13-14 · 18 puntos · 8 tareas · commits a9ea17b, bd018b4, 1eb2309, ddf3840, 8173fc0, 4ecd0b0 · 24 de diciembre de 2026",
           st("bt3", fontSize=9, leading=13, textColor=colors.HexColor("#bfdbfe")))],
    ], colWidths=[CONTENT_W])
    banda.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), TEC_PRI),
        ("TOPPADDING", (0, 0), (-1, 0), 14),
        ("BOTTOMPADDING", (0, -1), (-1, -1), 14),
        ("LEFTPADDING", (0, 0), (-1, -1), 14),
        ("RIGHTPADDING", (0, 0), (-1, -1), 14),
        ("TOPPADDING", (0, 1), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -2), 2),
    ]))
    E.append(banda)
    E.append(Spacer(1, 8 * mm))
    E.append(P("Documento generado a partir de los archivos Markdown vigentes del repositorio. "
               "Mantiene la trazabilidad entre commits, pruebas automatizadas y documentos de cierre; "
               "no sustituye ni modifica la evidencia histórica registrada en "
               "<b>auditoria/reportes/</b>.", S_NOTE))

    E.append(Spacer(1, 6 * mm))
    E.append(P("Indicadores de cierre", S_H2))
    E.append(tabla([
        [P("Indicador", S_CELL_H), P("Resultado", S_CELL_H), P("Fuente MD", S_CELL_H)],
        [P("Tareas del sprint", S_CELL), P("6 / 8 completadas en local; T6.7 con observaciones; T6.4 y T6.6 pendientes (Nivel Rojo)", S_CELL),
         P("Sprint6_Acta_Execucion.md §2", S_CELL)],
        [P("Criterios de aceptación", S_CELL), P("AC-S6-01/02/03/05 cumplidos; AC-S6-07 parcial; AC-S6-04/06 pendientes (Nivel Rojo)", S_CELL),
         P("Sprint6_Acta_Execucion.md §3", S_CELL)],
        [P("Mercado en vivo", S_CELL), P("14/14 tarjetas con precio real (Live); historia real de sparklines en 12/14 y velas OHLC agrupadas (SPX/IXIC en respaldo Yahoo 429), verificado en navegador", S_CELL),
         P("GO_LIVE_CHECKLIST.md verif. 10 · commit 1eb2309", S_CELL)],
        [P("Pruebas (T6.7)", S_CELL), P("30 unitarias + 5 E2E en verde; 11 skip (Nivel Rojo / Supabase real)", S_CELL),
         P("pages_sprint6_notificaciones.test.tsx · tests/e2e/sprint6.e2e.ts", S_CELL)],
        [P("Cobertura global (RNF-04)", S_CELL), P("49,74 % (objetivo >= 85 % continua en Sprint 7, T7.5)", S_CELL),
         P("Reporte vitest --coverage (T6.7)", S_CELL)],
        [P("Go-live checklist", S_CELL), P("Verificaciones técnicas segun estado actual; firma pendiente", S_CELL),
         P("GO_LIVE_CHECKLIST.md", S_CELL)],
    ], [42 * mm, 68 * mm, 64 * mm]))

    E.append(PageBreak())

    # 1. Objetivo y alcance
    E.append(P("1. Objetivo y alcance", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(P("Cerrar los entregables de reportes, notificaciones, CRM y visualización de mercado del "
               "plan canónico: tarjetas con sparkline y rangos Día a 5 años, generación real de reportes "
               "PDF/CSV, exportación de movimientos, bandeja de notificaciones, leads con persistencia y "
               "programación de publicaciones.", S_BODY))
    E.append(Spacer(1, 3 * mm))
    E.append(tabla([
        [P("Campo", S_CELL_H), P("Valor", S_CELL_H)],
        [P("Sprint", S_CELL_B), P("S6 · Semanas 13-14 · 18 puntos · hito Reportes, Alertas, CRM y Mercado", S_CELL)],
        [P("Origen", S_CELL_B), P("Plan de Trabajo §9.2 y §9.4 · architecture/task_plan.md §19 · architecture/21_sprint6_ejecucion.md", S_CELL)],
        [P("Autorizacion", S_CELL_B), P("Verde para codigo y pruebas · Rojo para envio de comunicaciones reales y Meta Graph API", S_CELL)],
        [P("Ejecucion", S_CELL_B), P("Diciembre 2026 · commits a9ea17b (codigo), bd018b4 (pruebas T6.7), 1eb2309 (correccion de datos en vivo)", S_CELL)],
        [P("Estado", S_CELL_B), P("EJECUCION LOCAL COMPLETADA (6/8 verificadas) · pendiente de despliegue a produccion", S_CELL)],
        [P("Fuentes canonicas", S_CELL_B),
         P("Sprint6_Acta_Execucion.md · GO_LIVE_CHECKLIST.md §5 · architecture/task_plan.md §17/§19 · auditoria/reportes/30…33", S_CELL)],
    ], [42 * mm, 132 * mm]))

    # 2. Tareas
    E.append(P("2. Tareas ejecutadas (T6.1–T6.8)", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(tabla([
        [P("ID", S_CELL_H), P("Tarea", S_CELL_H), P("Estado", S_CELL_H),
         P("Commit / Evidencia", S_CELL_H)],
        [P("T6.1", S_CELL_B), P("Tarjetas con sparkline (14 activos) y series Día–5 años", S_CELL),
         P("Completado (local, verificado)", S_CELL), P("a9ea17b + 1eb2309 + ddf3840 + 8173fc0 · 14/14 (Live), historia real 12/14 y velas OHLC en navegador", S_CELL)],
        [P("T6.2", S_CELL_B), P("Reportes PDF y CSV reales desde Supabase + descarga", S_CELL),
         P("Completado (local)", S_CELL), P("a9ea17b · Reportes.tsx", S_CELL)],
        [P("T6.3", S_CELL_B), P("Exportación de movimientos a CSV con filtros fecha/tipo", S_CELL),
         P("Completado (local)", S_CELL), P("a9ea17b · Carteras.tsx", S_CELL)],
        [P("T6.4", S_CELL_B), P("Notificaciones por correo y bandeja en app", S_CELL),
         P("Pendiente (Nivel Rojo)", S_CELL), P("Requiere proveedor SMTP + autorizacion", S_CELL)],
        [P("T6.5", S_CELL_B), P("Leads e interacciones CRM con persistencia en Supabase", S_CELL),
         P("Completado (local)", S_CELL), P("a9ea17b · CRMLeads.tsx", S_CELL)],
        [P("T6.6", S_CELL_B), P("Publicaciones Meta Graph API", S_CELL),
         P("Pendiente (Nivel Rojo)", S_CELL), P("Requiere token Meta + autorizacion", S_CELL)],
        [P("T6.7", S_CELL_B), P("Pruebas unitarias y E2E (reportes, exportación, CRM, fuentes)", S_CELL),
         P("Ejecutado con observaciones", S_CELL), P("bd018b4 + 1eb2309 · cobertura 49,74 %", S_CELL)],
        [P("T6.8", S_CELL_B), P("Estado de fuentes con alerta ante caída de proveedor", S_CELL),
         P("Completado (local)", S_CELL), P("a9ea17b · EstadoFuentes.tsx", S_CELL)],
    ], [14 * mm, 62 * mm, 30 * mm, 68 * mm]))
    E.append(Spacer(1, 2 * mm))
    E.append(P("T6.7: 30 pruebas unitarias y 5 E2E en verde; 11 pruebas en skip (5 de Nivel Rojo en "
               "Vitest, 3 de Nivel Rojo en Playwright, 3 condicionadas a Supabase real). La cobertura "
               "global medida fue 49,74 %: el objetivo >= 85 % (RNF-04) continua en Sprint 7 (T7.5).",
               S_NOTE))

    # 3. Criterios de aceptación
    E.append(P("3. Criterios de aceptación (AC-S6)", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(tabla([
        [P("ID", S_CELL_H), P("Criterio", S_CELL_H), P("Evidencia", S_CELL_H), P("Estado", S_CELL_H)],
        [P("AC-S6-01", S_CELL_B), P("14 tarjetas con sparkline y rangos hasta 5 años", S_CELL),
         P("Verificación en navegador 24/12 (14/14 Live)", S_CELL), P("Cumplido (local)", S_CELL)],
        [P("AC-S6-02", S_CELL_B), P("Reportes PDF/CSV reales y descargables", S_CELL),
         P("Commit a9ea17b · Reportes.tsx", S_CELL), P("Cumplido (local)", S_CELL)],
        [P("AC-S6-03", S_CELL_B), P("Exportación CSV con filtros fecha/tipo", S_CELL),
         P("Commit a9ea17b · Carteras.tsx", S_CELL), P("Cumplido (local)", S_CELL)],
        [P("AC-S6-04", S_CELL_B), P("Correo real + bandeja desde notification_queue", S_CELL),
         P("Requiere proveedor SMTP", S_CELL), P("Pendiente (Nivel Rojo)", S_CELL)],
        [P("AC-S6-05", S_CELL_B), P("Leads persistidos y estados gestionables", S_CELL),
         P("Commit a9ea17b · CRMLeads.tsx", S_CELL), P("Cumplido (local)", S_CELL)],
        [P("AC-S6-06", S_CELL_B), P("Publicaciones a Meta Graph API", S_CELL),
         P("Requiere token + autorizacion", S_CELL), P("Pendiente (Nivel Rojo)", S_CELL)],
        [P("AC-S6-07", S_CELL_B), P("E2E y cobertura de nuevos flujos en verde", S_CELL),
         P("30 unitarias + 5 E2E; cobertura 49,74 %", S_CELL), P("Parcial", S_CELL)],
    ], [20 * mm, 60 * mm, 54 * mm, 40 * mm]))

    E.append(PageBreak())

    # 4. Trazabilidad
    E.append(P("4. Trazabilidad commits, Markdown y PDF", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(P("Cada commit de la serie Sprint 6 se refleja en el acta de ejecución (§2, §3 y §10), "
               "en el checklist de go-live (§1 verificación 10 y §5) y en este PDF.", S_BODY))
    E.append(Spacer(1, 3 * mm))
    E.append(tabla([
        [P("Commit", S_CELL_H), P("Alcance", S_CELL_H), P("Documento MD", S_CELL_H),
         P("Documento PDF", S_CELL_H)],
        [P("a9ea17b", S_CELL_B), P("T6.1–T6.8 sin T6.4/T6.6", S_CELL),
         P("Sprint6_Acta_Execucion.md §2", S_CELL), P("Este PDF · §2 y §3", S_CELL)],
        [P("bd018b4", S_CELL_B), P("T6.7 pruebas Sprint 6", S_CELL),
         P("Sprint6_Acta_Execucion.md §2/§5", S_CELL), P("Este PDF · §2 y §3", S_CELL)],
        [P("1eb2309", S_CELL_B), P("Datos en vivo 14/14 (RF-01/RF-02)", S_CELL),
         P("GO_LIVE_CHECKLIST.md verif. 10 y §5", S_CELL), P("Este PDF · §5", S_CELL)],
        [P("ddf3840", S_CELL_B), P("Historia real + Dashboard en vivo", S_CELL),
         P("Sprint6_Acta_Execucion.md §10 · GO_LIVE_CHECKLIST.md §5", S_CELL), P("Este PDF · §2 y §5", S_CELL)],
        [P("8173fc0", S_CELL_B), P("Velas OHLC reales + ritmo Twelve", S_CELL),
         P("Sprint6_Acta_Execucion.md §10 · GO_LIVE_CHECKLIST.md §5", S_CELL), P("Este PDF · §2 y §5", S_CELL)],
        [P("4ecd0b0", S_CELL_B), P("Rutas protegidas + landing + usuario real", S_CELL),
         P("Sprint6_Acta_Execucion.md §10 · GO_LIVE_CHECKLIST.md §5", S_CELL), P("Este PDF · §5 y §6", S_CELL)],
    ], [24 * mm, 50 * mm, 54 * mm, 46 * mm]))

    # 5. Fuentes en vivo
    E.append(P("5. Fuentes de datos de mercado en vivo (verificado 24/12/2026)", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(P("La verificación en navegador mostró 14/14 tarjetas con precio real y proveedor "
               "(Live). La historia de los minigráficos también es real en 12/14 símbolos: Binance "
               "klines para BTC y oro (PAXG anclado al spot de Gold API), Twelve Data ritmada "
               "(>=8,1 s entre llamadas; plan Basic de 8 créditos/min) para acciones y, mediante "
               "proxies ETF (SLV/CPER/USO), para plata, cobre y crudo; Yahoo Finance vía proxy "
               "propio (/api/yahoo) como fuente adicional. SPX e IXIC quedan en respaldo sintético "
               "anclado al precio en vivo: Yahoo responde HTTP 429 desde esta red y el plan Basic "
               "de Twelve no incluye índices. El gráfico de velas del detalle usa OHLC real agrupado "
               "(máx. 60 velas; cuerpo open-close, mecha high-low, color por cierre vs apertura), "
               "verificado en navegador.", S_BODY))
    E.append(Spacer(1, 3 * mm))
    E.append(tabla([
        [P("Grupo", S_CELL_H), P("Proveedor", S_CELL_H), P("Activos", S_CELL_H),
         P("Verificación", S_CELL_H)],
        [P("Metales (precio)", S_CELL_B), P("Gold API", S_CELL), P("XAU/USD, XAG/USD, HG/USD", S_CELL),
         P("3656,20 · 42,63 · 5,39", S_CELL)],
        [P("Metales (historia)", S_CELL_B), P("Binance PAXG + Twelve (SLV/CPER)", S_CELL),
         P("Oro real 5A +101,85 %; plata/cobre vía ETF anclados", S_CELL),
         P("1M: plata -18,84 % · cobre -13,48 %", S_CELL)],
        [P("Cripto", S_CELL_B), P("Binance (ticker + klines)", S_CELL), P("BTC/USD", S_CELL),
         P("48.279,92 · 1M -20,25 %", S_CELL)],
        [P("Acciones", S_CELL_B), P("Finnhub (precio) + Twelve (historia)", S_CELL),
         P("AAPL, MSFT, GOOGL, AMZN, NVDA, META, TSLA", S_CELL),
         P("30 velas reales por acción (200 OK)", S_CELL)],
        [P("Índices y crudo", S_CELL_B), P("TradingView (precio) + Yahoo proxy (historia)", S_CELL),
         P("SPX 7378,44 · IXIC 25028,96 (precio vivo; historia en respaldo por 429)", S_CELL),
         P("WTI vía USO: 1M -2,83 %", S_CELL)],
    ], [30 * mm, 28 * mm, 58 * mm, 58 * mm]))
    E.append(Spacer(1, 2 * mm))
    E.append(P("Limitaciones vigentes: SPX e IXIC conservan forma sintética anclada al precio en "
               "vivo hasta que Yahoo responda sin 429 (en producción la función serverless usa otro "
               "egreso) o se contrate un plan con índices. La clave de Twelve Data vive solo en "
               "app/.env (gitignored, nunca versionada) y su plan Basic no está licenciado para uso "
               "comercial (RNF-11). La cola ritmada (>=8,1 s) puebla las series de forma progresiva "
               "en la primera carga (~90 s) y la caché de 5 min absorbe montajes repetidos. Las rutas internas están protegidas por "
               "sesión (commit 4ecd0b0) y la landing pública vive en /inicio.", S_NOTE))

    # 6. Pendientes
    E.append(P("6. Pendientes para go-live y Sprint 7", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(tabla([
        [P("Ítem", S_CELL_H), P("Origen", S_CELL_H), P("Condición", S_CELL_H)],
        [P("T6.4 Notificaciones por correo real (RF-13)", S_CELL),
         P("Sprint6_Acta_Execucion.md §2", S_CELL), P("Pendiente (Nivel Rojo: SMTP)", S_CELL)],
        [P("T6.6 Publicaciones Meta Graph API (RF-17)", S_CELL),
         P("Sprint6_Acta_Execucion.md §2", S_CELL), P("Pendiente (Nivel Rojo: token Meta)", S_CELL)],
        [P("RNF-04 cobertura >= 85 % (actual 49,74 %)", S_CELL),
         P("T6.7 · architecture/task_plan.md §17", S_CELL), P("Continua en Sprint 7 (T7.5)", S_CELL)],
        [P("Contrato o factura de compra de Twelve Data", S_CELL),
         P("ACTA_LICENCIA_TWELVE_DATA.md §5", S_CELL),
         P("Bloquea go-live (ADR-06 §5)", S_CELL)],
        [P("Firma de aceptación del GO-LIVE CHECKLIST", S_CELL),
         P("GO_LIVE_CHECKLIST.md §4", S_CELL), P("Sin firmar", S_CELL)],
        [P("MARKET_UPDATE_SECRET, MARKET_WEBHOOK_SECRET y crons en Vercel", S_CELL),
         P("GO_LIVE_CHECKLIST.md §5 · task_plan.md §3", S_CELL),
         P("Nivel Rojo autorizado, pendiente en consola", S_CELL)],
        [P("Historia real SPX/IXIC (Yahoo 429 / Twelve Basic sin índices)", S_CELL),
         P("Sprint6_Acta_Execucion.md §10 · commit ddf3840", S_CELL), P("Pendiente: cooldown Yahoo, egreso Vercel o plan superior", S_CELL)],
        [P("Historia real SPX/IXIC (Yahoo 429 / Twelve Basic sin indices)", S_CELL),
         P("Sprint6_Acta_Execucion.md §10 · commit 8173fc0", S_CELL), P("Pendiente: cooldown Yahoo, egreso Vercel o plan superior", S_CELL)],
        [P("Habilitar proveedor Google en Supabase (OAuth)", S_CELL),
         P("Login.tsx handleGoogle · error 400 controlado", S_CELL), P("Pendiente: dashboard Supabase + Google Cloud", S_CELL)],
        [P("Pentest OWASP ZAP y prueba de carga k6 (500 usuarios)", S_CELL),
         P("Reporte 18 §8 · Sprint 7 (T7.10)", S_CELL), P("Pendiente (Sprint 7)", S_CELL)],
    ], [68 * mm, 64 * mm, 42 * mm]))

    E.append(Spacer(1, 4 * mm))
    E.append(P("Nota de numeración: este PDF sigue la numeración canónica del Plan de Trabajo "
               "(S6 = semanas 13-14, reportes/alertas/CRM/mercado). El hardening y el go-live "
               "corresponden a Sprint 7 (T7.1–T7.13), planificado en "
               "architecture/22_sprint7_ejecucion.md.", S_NOTE))

    # 7. Firma de aceptación (espacios en blanco, sin inventar firmas)
    E.append(P("7. Firma de aceptación", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(P("Al firmar, los responsables confirman la revisión y aprobación del cierre del Sprint 6 "
               "y de la verificación de datos de mercado en vivo (14/14 tarjetas).", S_BODY))
    E.append(Spacer(1, 3 * mm))
    E.append(tabla([
        [P("Rol", S_CELL_H), P("Nombre", S_CELL_H), P("Firma", S_CELL_H), P("Fecha", S_CELL_H)],
        [P("Product Owner", S_CELL), P("", S_CELL), P("___________________________", S_CELL), P("", S_CELL)],
        [P("Arquitecto del sistema", S_CELL), P("", S_CELL), P("___________________________", S_CELL), P("", S_CELL)],
        [P("Desarrollador principal", S_CELL), P("", S_CELL), P("___________________________", S_CELL), P("", S_CELL)],
    ], [46 * mm, 42 * mm, 58 * mm, 28 * mm], padding=6))

    E.append(Spacer(1, 5 * mm))
    E.append(P("Producción: https://tec-data-gestion-portafolio-r1ym.vercel.app/ · "
               "Versión de la aplicación 1.0.0 · Documento sincronizado el 24 de diciembre de 2026.",
               S_NOTE))

    doc.build(E)
    print("PDF generado:", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    build()
