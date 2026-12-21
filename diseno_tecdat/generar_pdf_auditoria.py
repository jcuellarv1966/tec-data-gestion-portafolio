# -*- coding: utf-8 -*-
"""
Genera el PDF del Reporte de Auditoría (Resiliencia, Consistencia y Stress) de Tec Data.
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm, cm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle,
    PageBreak, KeepTogether, HRFlowable
)

BASE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE, "documentos")
os.makedirs(OUT_DIR, exist_ok=True)

TEC_PRI   = colors.HexColor("#064e73")
TEC_PRI_L = colors.HexColor("#dbeaf7")
TEC_BORD  = colors.HexColor("#e2e8f0")
TEC_TEXT  = colors.HexColor("#0f172a")
TEC_MUT   = colors.HexColor("#64748b")
TEC_SUCC  = colors.HexColor("#10b981")
TEC_SURF  = colors.HexColor("#ffffff")

PAGE_W, PAGE_H = A4
MARGEN = 18*mm
CONTENT_W = PAGE_W - 2*MARGEN

def st(name, **kw):
    base = dict(fontName="Helvetica", fontSize=9.5, leading=13.5, textColor=TEC_TEXT, alignment=TA_JUSTIFY)
    base.update(kw)
    return ParagraphStyle(name, **base)

S_TITLE   = st("title", fontName="Helvetica-Bold", fontSize=22, leading=28, textColor=TEC_PRI, alignment=TA_LEFT)
S_SUB     = st("sub", fontSize=12, leading=17, textColor=TEC_MUT, alignment=TA_LEFT)
S_H1      = st("h1", fontName="Helvetica-Bold", fontSize=15, leading=19, textColor=TEC_PRI, spaceBefore=16, spaceAfter=8, alignment=TA_LEFT)
S_H2      = st("h2", fontName="Helvetica-Bold", fontSize=11.5, leading=15, textColor=TEC_TEXT, spaceBefore=11, spaceAfter=5, alignment=TA_LEFT)
S_BODY    = st("body")
S_CELL    = st("cell", fontSize=8, leading=10, textColor=TEC_TEXT, alignment=TA_LEFT)
S_CELL_B  = st("cellb", fontName="Helvetica-Bold", fontSize=8, leading=10, textColor=TEC_PRI, alignment=TA_LEFT)
S_CELL_H  = st("cellh", fontName="Helvetica-Bold", fontSize=8.5, leading=11, textColor=colors.white, alignment=TA_LEFT)
S_NOTE    = st("note", fontSize=8, leading=11, textColor=TEC_MUT, alignment=TA_JUSTIFY)

def P(txt, style=S_BODY):
    return Paragraph(txt, style)

def tabla_estandar(data, col_widths, header_bg=TEC_PRI, row_bg_alt=TEC_SURF, padding=3.5):
    t = Table(data, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), header_bg),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, row_bg_alt]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), padding),
        ("BOTTOMPADDING", (0,0), (-1,-1), padding),
        ("LEFTPADDING", (0,0), (-1,-1), 5),
        ("RIGHTPADDING", (0,0), (-1,-1), 5),
    ]))
    return t

def cabecera_pie(canv, doc):
    canv.saveState()
    canv.setFillColor(TEC_PRI)
    canv.rect(0, PAGE_H-13*mm, PAGE_W, 13*mm, stroke=0, fill=1)
    canv.setFillColor(colors.white)
    canv.setFont("Helvetica-Bold", 8.5)
    canv.drawString(MARGEN, PAGE_H-8*mm, "TEC DATA  ·  Gestión Integral de Activos Financieros")
    canv.setFont("Helvetica", 7.5)
    canv.drawRightString(PAGE_W-MARGEN, PAGE_H-8*mm, "Auditoría de Resiliencia, Consistencia y Stress")
    canv.setStrokeColor(TEC_BORD)
    canv.setLineWidth(0.5)
    canv.line(MARGEN, 13*mm, PAGE_W-MARGEN, 13*mm)
    canv.setFillColor(TEC_MUT)
    canv.setFont("Helvetica", 7.5)
    canv.drawString(MARGEN, 8.5*mm, "Sprint 1 · Auditoría Automatizada · v1.0 · 21 de diciembre de 2026")
    canv.drawRightString(PAGE_W-MARGEN, 8.5*mm, f"Página {doc.page}")
    canv.restoreState()

def generar_pdf_auditoria():
    path = os.path.join(OUT_DIR, "Auditoria_Resiliencia_Stress_TecData.pdf")
    doc = BaseDocTemplate(path, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18*mm, bottomMargin=16*mm,
                          title="Auditoría de Resiliencia, Consistencia y Stress - Tec Data",
                          author="Tec Data - Auditoría Automatizada")
    frame = Frame(MARGEN, 16*mm, CONTENT_W, PAGE_H-34*mm, id="f")
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame], onPage=cabecera_pie)])

    E = []

    E.append(Spacer(1, 15*mm))
    banda = Table([[P("AUDITORÍA DE RESILIENCIA, CONSISTENCIA Y STRESS", st("bt", fontName="Helvetica-Bold", fontSize=22, leading=28, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Tec Data · Gestión Integral de Activos Financieros", st("bs", fontSize=12, leading=16, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))],
                   [P("Informe automatizado de disponibilidad, enrutamiento SPA y pruebas de carga concurrente",
                      st("bt2", fontName="Helvetica-Bold", fontSize=13, leading=18, textColor=colors.white, alignment=TA_LEFT))],
                   [P("54 rutas auditadas · 150 peticiones de stress (25 concurrencias) · 100% éxito · 21 de diciembre de 2026",
                      st("bt3", fontSize=8.5, leading=12, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))]],
                  colWidths=[CONTENT_W])
    banda.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), TEC_PRI),
        ("TOPPADDING", (0,0), (-1,0), 12),
        ("BOTTOMPADDING", (0,-1), (-1,-1), 12),
        ("TOPPADDING", (0,1), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-2), 2),
        ("LEFTPADDING", (0,0), (-1,-1), 12),
        ("RIGHTPADDING", (0,0), (-1,-1), 12),
    ]))
    E.append(banda)
    E.append(Spacer(1, 10*mm))

    E.append(P("1. Resumen ejecutivo de la auditoría", S_H1))
    E.append(P("La auditoría automatizada evaluó la aplicación en dos entornos (Local Vite y Producción Vercel). Se verificaron 54 rutas en total (27 por entorno), comprobando disponibilidad mediante códigos de estado HTTP 200, consistencia en el manejo de SPA routing, y resiliencia bajo una prueba de estrés concurrente.", S_BODY))
    E.append(Spacer(1, 4*mm))

    resumen = Table([
        [P("Métrica evaluada", S_CELL_B), P("Resultado Local", S_CELL), P("Resultado Producción (Vercel)", S_CELL)],
        [P("Rutas totales auditadas", S_CELL_B), P("27", S_CELL), P("27", S_CELL)],
        [P("Rutas con HTTP 200 OK", S_CELL_B), P("27 / 27 (100%)", S_CELL), P("27 / 27 (100%)", S_CELL)],
        [P("Errores 4xx / 5xx", S_CELL_B), P("0", S_CELL), P("0", S_CELL)],
        [P("Stress concurrency (25 hilos / 150 req)", S_CELL_B), P("100% éxito (0 fallos)", S_CELL), P("100% éxito (0 fallos)", S_CELL)],
        [P("Throughput (RPS)", S_CELL_B), P("~2,564 req/sec", S_CELL), P("~138 req/sec", S_CELL)],
        [P("Validación datos de muestra (mockData)", S_CELL_B), P("24 / 24 válidos", S_CELL), P("24 / 24 válidos", S_CELL)],
        [P("Veredicto global", S_CELL_B), P("APROBADO", S_CELL), P("APROBADO", S_CELL)],
    ], colWidths=[5.5*cm, 5.0*cm, 6.9*cm])
    resumen.setStyle(TableStyle([
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("BACKGROUND", (0,0), (0,-1), TEC_PRI_L),
        ("ROWBACKGROUNDS", (1,0), (1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(resumen)
    E.append(PageBreak())

    E.append(P("2. Pruebas de disponibilidad y resiliencia (Rutas SPA)", S_H1))
    E.append(P("Se consultaron las 27 rutas clave de la aplicación verificando que el servidor responda correctamente y permita el enrutamiento del lado del cliente:", S_BODY))
    E.append(Spacer(1, 3*mm))

    rutas_sample = [
        ("/", "Dashboard principal", "200 OK", "200 OK"),
        ("/login", "Acceso al sistema", "200 OK", "200 OK"),
        ("/mercado", "Panel de mercado", "200 OK", "200 OK"),
        ("/mercado/XAU-USD", "Detalle de activo", "200 OK", "200 OK"),
        ("/clientes", "Gestión de clientes", "200 OK", "200 OK"),
        ("/carteras", "Carteras de inversión", "200 OK", "200 OK"),
        ("/alertas", "Centro de alertas", "200 OK", "200 OK"),
        ("/reportes", "Generador de reportes", "200 OK", "200 OK"),
        ("/auditoria", "Registro de auditoría", "200 OK", "200 OK"),
        ("/ajustes", "Preferencias del sistema", "200 OK", "200 OK"),
    ]
    data = [[P("Ruta", S_CELL_H), P("Descripción", S_CELL_H), P("Local HTTP", S_CELL_H), P("Producción HTTP", S_CELL_H)]]
    for r in rutas_sample:
        data.append([P(r[0], S_CELL_B), P(r[1], S_CELL), P(r[2], S_CELL), P(r[3], S_CELL)])
    E.append(tabla_estandar(data, [3.2*cm, 6.2*cm, 3.2*cm, 4.8*cm]))
    E.append(Spacer(1, 6*mm))

    E.append(P("3. Pruebas de Stress y Carga Concurrente", S_H1))
    E.append(P("Se ejecutó una prueba de carga lanzando peticiones concurrentes simultáneas contra la raíz de la aplicación para medir la estabilidad y latencia bajo estrés:", S_BODY))
    E.append(Spacer(1, 3*mm))

    stress_data = [
        [P("Métrica de Carga", S_CELL_B), P("Entorno Local", S_CELL), P("Producción (Vercel Edge)", S_CELL)],
        [P("Peticiones totales", S_CELL_B), P("150", S_CELL), P("150", S_CELL)],
        [P("Concurrencia simultánea", S_CELL_B), P("25", S_CELL), P("25", S_CELL)],
        [P("Peticiones exitosas (HTTP 200)", S_CELL_B), P("150 (100%)", S_CELL), P("150 (100%)", S_CELL)],
        [P("Throughput (RPS)", S_CELL_B), P("2,564.15 req/sec", S_CELL), P("138.12 req/sec", S_CELL)],
        [P("Latencia promedio", S_CELL_B), P("9.11 ms", S_CELL), P("169.97 ms", S_CELL)],
        [P("Percentil p99", S_CELL_B), P("23.08 ms", S_CELL), P("422.64 ms", S_CELL)],
    ]
    E.append(tabla_estandar(stress_data, [5.5*cm, 5.0*cm, 6.9*cm]))
    E.append(Spacer(1, 6*mm))

    E.append(P("4. Conclusión y recomendaciones", S_H1))
    E.append(P("La aplicación ha superado satisfactoriamente todas las pruebas automatizadas de resiliencia, disponibilidad y estrés. El despliegue en Vercel demuestra una excelente respuesta en CDN y la SPA mantiene una consistencia impecable en todas sus rutas.", S_BODY))
    E.append(Spacer(1, 4*mm))
    E.append(P("<b>Recomendación de arquitectura:</b> Mantener la configuración actual de reescritura SPA para prevenir errores 404 en navegación directa, y proceder con el inicio formal de los módulos del Sprint 2.", S_NOTE))

    doc.build(E)
    print("PDF de auditoría generado en:", path)

if __name__ == "__main__":
    generar_pdf_auditoria()
