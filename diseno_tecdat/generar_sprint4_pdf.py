# -*- coding: utf-8 -*-
"""
Genera el PDF de ejecución y cierre de Sprint 4 (H4 · Producto) de Tec Data,
alineado con los archivos Markdown vigentes:
  - architecture/task_plan.md (§14–16)
  - architecture/progress.md (§1, §4, §5)
  - diseno_tecdat/documentos/GO_LIVE_CHECKLIST.md
  - auditoria/reportes/14_... a 19_...
  - diseno_tecdat/documentos/licencias/ACTA_LICENCIA_TWELVE_DATA.md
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
OUT = os.path.join(OUT_DIR, "Sprint4_Ejecucion_y_Cierre_H4.pdf")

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
    canv.drawRightString(PAGE_W - MARGEN, PAGE_H - 8 * mm, "Sprint 4 · Ejecución y Cierre de H4")
    canv.setStrokeColor(TEC_BORD)
    canv.setLineWidth(0.5)
    canv.line(MARGEN, 13 * mm, PAGE_W - MARGEN, 13 * mm)
    canv.setFillColor(TEC_MUT)
    canv.setFont("Helvetica", 7.5)
    canv.drawString(MARGEN, 8.5 * mm,
                    "Sprint 4 · Semanas 9–10 · H4 Producto · Alineado con MDs al 23/12/2026")
    canv.drawRightString(PAGE_W - MARGEN, 8.5 * mm, f"Página {doc.page}")
    canv.restoreState()


def build():
    doc = BaseDocTemplate(OUT, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18 * mm, bottomMargin=16 * mm,
                          title="Sprint 4 - Ejecución y Cierre de H4 - Tec Data",
                          author="Tec Data - Piloto del Sistema")
    frame = Frame(MARGEN, 16 * mm, CONTENT_W, PAGE_H - 34 * mm, id="f")
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame], onPage=cabecera_pie)])

    E = []
    # Portada
    E.append(Spacer(1, 18 * mm))
    banda = Table([
        [P("SPRINT 4 · EJECUCIÓN Y CIERRE DE H4",
           st("bt", fontName="Helvetica-Bold", fontSize=22, leading=28,
              textColor=colors.white, alignment=TA_LEFT))],
        [P("Tec Data · Gestión Integral de Activos Financieros",
           st("bs", fontSize=11.5, leading=16, textColor=colors.HexColor("#bfdbfe")))],
        [P("Producto listo para go-live: rendimiento, accesibilidad, documentación, UAT, "
           "seguridad y runbook de operaciones",
           st("bt2", fontName="Helvetica-Bold", fontSize=13, leading=18,
              textColor=colors.white))],
        [P("Semanas 9–10 · 16 puntos · 8 tareas · 6 commits (4cd6d99…4c602fd) · 23 de diciembre de 2026",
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
               "Mantiene la trazabilidad entre commits, reportes de auditoría y documentos de cierre; "
               "no sustituye ni modifica la evidencia histórica registrada en "
               "<b>auditoria/reportes/</b>.", S_NOTE))

    E.append(Spacer(1, 6 * mm))
    E.append(P("Indicadores de cierre", S_H2))
    E.append(tabla([
        [P("Indicador", S_CELL_H), P("Resultado", S_CELL_H), P("Fuente MD", S_CELL_H)],
        [P("Tareas del sprint", S_CELL), P("8 / 8 completadas (T4.1–T4.8)", S_CELL),
         P("architecture/task_plan.md §14.2", S_CELL)],
        [P("Criterios de aceptación", S_CELL), P("AC-S4-01…06 cumplidos (con observaciones documentadas)", S_CELL),
         P("architecture/task_plan.md §14.3", S_CELL)],
        [P("Bundle inicial", S_CELL), P("294,61 kB → 45,57 kB (−84,5 %)", S_CELL),
         P("auditoria/reportes/14_optimizacion_rendimiento_T4.1.md", S_CELL)],
        [P("UAT", S_CELL), P("18 / 18 casos aprobados (6 flujos críticos)", S_CELL),
         P("auditoria/reportes/17_uat_sprint4_T4.4.md", S_CELL)],
        [P("Seguridad pre-go-live", S_CELL), P("9 / 9 controles; 1 hallazgo crítico corregido", S_CELL),
         P("auditoria/reportes/18_revision_seguridad_T4.5.md", S_CELL)],
        [P("Go-live checklist", S_CELL), P("21 / 21 verificaciones técnicas ✅ · firma pendiente", S_CELL),
         P("diseno_tecdat/documentos/GO_LIVE_CHECKLIST.md", S_CELL)],
    ], [42 * mm, 68 * mm, 64 * mm]))

    E.append(PageBreak())

    # 1. Objetivo y alcance
    E.append(P("1. Objetivo y alcance", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(P("Consolidar el producto listo para producción: pulido de UI/UX, optimización de "
               "rendimiento, accesibilidad WCAG 2.2 AA, documentación final para clientes, UAT, "
               "revisión de seguridad y preparación para el go-live.", S_BODY))
    E.append(Spacer(1, 3 * mm))
    E.append(tabla([
        [P("Campo", S_CELL_H), P("Valor", S_CELL_H)],
        [P("Sprint / Hito", S_CELL_B), P("S4 · Semanas 9–10 · 16 puntos · H4 · Producto", S_CELL)],
        [P("Origen", S_CELL_B), P("Plan §9 · Requisitos de producto y go-live", S_CELL)],
        [P("Autorización", S_CELL_B), P("Nivel Rojo recibido del usuario el 2026-12-22", S_CELL)],
        [P("Ejecución", S_CELL_B), P("2026-12-23 · commits 4cd6d99, d75cf1b, 5507cf9, 7687812, 691f3d6, 4c602fd", S_CELL)],
        [P("Estado", S_CELL_B), P("✅ CERRADO (documentación de cierre sincronizada con los MD)", S_CELL)],
        [P("Fuentes canónicas", S_CELL_B),
         P("architecture/task_plan.md §14–16 · architecture/progress.md §1/§4/§5 · "
           "diseno_tecdat/documentos/GO_LIVE_CHECKLIST.md · auditoria/reportes/14…19", S_CELL)],
    ], [42 * mm, 132 * mm]))

    # 2. Tareas
    E.append(P("2. Tareas ejecutadas (T4.1–T4.8)", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(tabla([
        [P("ID", S_CELL_H), P("Tarea", S_CELL_H), P("Estado", S_CELL_H),
         P("Commit / Evidencia", S_CELL_H)],
        [P("T4.1", S_CELL_B), P("Optimización de rendimiento (LCP < 2,5 s, bundle)", S_CELL),
         P("✅ Completado", S_CELL), P("4cd6d99 · app/vite.config.ts · reporte 14", S_CELL)],
        [P("T4.2", S_CELL_B), P("Pulido de accesibilidad WCAG 2.2 AA", S_CELL),
         P("✅ Completado*", S_CELL), P("d75cf1b · 8 componentes · reporte 15", S_CELL)],
        [P("T4.3", S_CELL_B), P("Documentación de usuario final", S_CELL),
         P("✅ Completado", S_CELL), P("5507cf9 · reporte 16 (manual v1.0.0)", S_CELL)],
        [P("T4.4", S_CELL_B), P("Pruebas de aceptación con usuario final (UAT)", S_CELL),
         P("✅ Completado", S_CELL), P("7687812 · reporte 17 (18/18 aprobados)", S_CELL)],
        [P("T4.5", S_CELL_B), P("Revisión de seguridad pre-go-live", S_CELL),
         P("✅ Completado**", S_CELL), P("691f3d6 · reporte 18 (9/9 controles)", S_CELL)],
        [P("T4.6", S_CELL_B), P("Documentación de despliegue y runbook", S_CELL),
         P("✅ Completado", S_CELL), P("4c602fd · RunbookDespliegue.md · reporte 19", S_CELL)],
        [P("T4.7", S_CELL_B), P("Validación de licencias comerciales", S_CELL),
         P("✅ Completado", S_CELL), P("ACTA_LICENCIA_TWELVE_DATA.md (22/12)", S_CELL)],
        [P("T4.8", S_CELL_B), P("Go-live checklist y firma de aceptación", S_CELL),
         P("✅ Documento · ⏸ Firma", S_CELL), P("GO_LIVE_CHECKLIST.md (21/21 ✅; firmas vacías)", S_CELL)],
    ], [14 * mm, 62 * mm, 30 * mm, 68 * mm]))
    E.append(Spacer(1, 2 * mm))
    E.append(P("* T4.2: la verificación de «reducción de movimiento» queda pendiente para el próximo sprint "
               "(reporte 15 §3). ** T4.5: 1 hallazgo crítico corregido y 6 acciones abiertas documentadas "
               "en el reporte 18 §8.", S_NOTE))

    # 3. Criterios de aceptación
    E.append(P("3. Criterios de aceptación (AC-S4)", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(tabla([
        [P("ID", S_CELL_H), P("Criterio", S_CELL_H), P("Evidencia", S_CELL_H), P("Estado", S_CELL_H)],
        [P("AC-S4-01", S_CELL_B), P("LCP < 2,5 s en páginas principales", S_CELL),
         P("Reportes 14 y 17 §7", S_CELL), P("✅ Cumplido", S_CELL)],
        [P("AC-S4-02", S_CELL_B), P("Accesibilidad WCAG 2.2 AA verificada", S_CELL),
         P("Reporte 15", S_CELL), P("✅ Con observación", S_CELL)],
        [P("AC-S4-03", S_CELL_B), P("Usuario final valida flujos principales", S_CELL),
         P("Reporte 17 (18/18)", S_CELL), P("✅ Firma pendiente", S_CELL)],
        [P("AC-S4-04", S_CELL_B), P("Revisión de seguridad sin hallazgos críticos", S_CELL),
         P("Reporte 18", S_CELL), P("✅ Con corrección", S_CELL)],
        [P("AC-S4-05", S_CELL_B), P("Licencia comercial de Twelve Data adjuntada", S_CELL),
         P("ACTA_LICENCIA_TWELVE_DATA.md", S_CELL), P("✅ Contrato pendiente", S_CELL)],
        [P("AC-S4-06", S_CELL_B), P("Go-live checklist completado", S_CELL),
         P("GO_LIVE_CHECKLIST.md (21/21)", S_CELL), P("✅ Firma pendiente", S_CELL)],
    ], [20 * mm, 60 * mm, 54 * mm, 40 * mm]))

    E.append(PageBreak())

    # 4. Trazabilidad
    E.append(P("4. Trazabilidad commits ↔ Markdown ↔ PDF", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(P("Cada commit de la serie T4 se refleja en el plano maestro (§14.2, §14.4, §15 y §16), "
               "en la bitácora (filas #58–#63) y en el checklist de go-live (§5).", S_BODY))
    E.append(Spacer(1, 3 * mm))
    E.append(tabla([
        [P("Commit", S_CELL_H), P("Tarea", S_CELL_H), P("Reporte MD", S_CELL_H),
         P("Documento PDF", S_CELL_H)],
        [P("4cd6d99", S_CELL_B), P("T4.1", S_CELL), P("14_optimizacion_rendimiento_T4.1.md", S_CELL),
         P("Este PDF · §2 y §3", S_CELL)],
        [P("d75cf1b", S_CELL_B), P("T4.2", S_CELL), P("15_accesibilidad_wcag_T4.2.md", S_CELL),
         P("Este PDF · §2 y §3", S_CELL)],
        [P("5507cf9", S_CELL_B), P("T4.3", S_CELL), P("16_manual_usuario_T4.3.md", S_CELL),
         P("Este PDF · §2", S_CELL)],
        [P("7687812", S_CELL_B), P("T4.4", S_CELL), P("17_uat_sprint4_T4.4.md", S_CELL),
         P("Este PDF · §1, §2 y §3", S_CELL)],
        [P("691f3d6", S_CELL_B), P("T4.5", S_CELL), P("18_revision_seguridad_T4.5.md", S_CELL),
         P("Este PDF · §2, §3 y §5", S_CELL)],
        [P("4c602fd", S_CELL_B), P("T4.6", S_CELL), P("19_despliegue_runbook_T4.6.md", S_CELL),
         P("Este PDF · §2 y §5", S_CELL)],
    ], [24 * mm, 16 * mm, 74 * mm, 60 * mm]))

    # 5. Pendientes para go-live
    E.append(P("5. Pendientes para el go-live definitivo", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(tabla([
        [P("Ítem", S_CELL_H), P("Origen", S_CELL_H), P("Condición", S_CELL_H)],
        [P("Firma de aceptación del GO-LIVE CHECKLIST", S_CELL),
         P("GO_LIVE_CHECKLIST.md §4 · AC-S4-06", S_CELL), P("⏸ Sin firmar", S_CELL)],
        [P("Contrato o factura de compra de Twelve Data", S_CELL),
         P("ACTA_LICENCIA_TWELVE_DATA.md §5 · reporte 18 §8", S_CELL),
         P("🔴 Bloquea go-live (ADR-06 §5)", S_CELL)],
        [P("Rotación de claves de Supabase y Finnhub en app/.env local", S_CELL),
         P("Reporte 18 §8", S_CELL), P("⏳ Alta", S_CELL)],
        [P("VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en Vercel", S_CELL),
         P("Reporte 18 §8", S_CELL), P("⏳ Alta", S_CELL)],
        [P("MARKET_UPDATE_SECRET, MARKET_WEBHOOK_SECRET y activación de crons", S_CELL),
         P("Reporte 18 §8 · commit 4bbce7c · task_plan.md §3", S_CELL),
         P("🔴 Nivel Rojo autorizado, pendiente en consola", S_CELL)],
        [P("Pentest OWASP ZAP y prueba de carga k6 (500 usuarios)", S_CELL),
         P("Reporte 18 §8", S_CELL), P("⏳ Sprint 7 del plan canónico", S_CELL)],
        [P("Verificación de «reducción de movimiento» (WCAG)", S_CELL),
         P("Reporte 15 §3", S_CELL), P("⏳ Próximo sprint", S_CELL)],
        [P("Envío de comunicaciones reales a terceros", S_CELL),
         P("task_plan.md §3", S_CELL), P("🔴 Requiere autorización explícita", S_CELL)],
    ], [68 * mm, 64 * mm, 42 * mm]))

    E.append(Spacer(1, 4 * mm))
    E.append(P("Nota de numeración: el plan canónico (recursos/generar_ciclo_sprints.py, S0–S7) y "
               "el seguimiento de ejecución (architecture/task_plan.md, S0–S4) emplean los mismos "
               "códigos con alcances distintos. Este PDF sigue la numeración de ejecución; los sprints "
               "canónicos S5, S6 y S7 permanecen pendientes de planificación formal en el plano maestro.",
               S_NOTE))

    # 6. Firma de aceptación (espacios en blanco, sin inventar firmas)
    E.append(P("6. Firma de aceptación", S_H1))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_PRI_L, spaceAfter=6))
    E.append(P("Al firmar, los responsables confirman la revisión y aprobación del cierre del Sprint 4 "
               "y del go-live de la aplicación Tec Data en entorno de producción.", S_BODY))
    E.append(Spacer(1, 3 * mm))
    E.append(tabla([
        [P("Rol", S_CELL_H), P("Nombre", S_CELL_H), P("Firma", S_CELL_H), P("Fecha", S_CELL_H)],
        [P("Product Owner", S_CELL), P("", S_CELL), P("___________________________", S_CELL), P("", S_CELL)],
        [P("Arquitecto del sistema", S_CELL), P("", S_CELL), P("___________________________", S_CELL), P("", S_CELL)],
        [P("Desarrollador principal", S_CELL), P("", S_CELL), P("___________________________", S_CELL), P("", S_CELL)],
    ], [46 * mm, 42 * mm, 58 * mm, 28 * mm], padding=6))

    E.append(Spacer(1, 5 * mm))
    E.append(P("Producción: https://tec-data-gestion-portafolio-r1ym.vercel.app/ · "
               "Versión de la aplicación 1.0.0 · Documento sincronizado el 23 de diciembre de 2026.",
               S_NOTE))

    doc.build(E)
    print("PDF generado:", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    build()
