# -*- coding: utf-8 -*-
"""
Genera el PDF de Acta de Solicitud de Credenciales y Licencia Comercial para Tec Data.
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

BASE = "/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-integral"
OUT_DIR = os.path.join(BASE, "diseno_tecdat", "documentos")
os.makedirs(OUT_DIR, exist_ok=True)

TEC_PRI   = colors.HexColor("#064e73")
TEC_PRI_L = colors.HexColor("#dbeaf7")
TEC_BORD  = colors.HexColor("#e2e8f0")
TEC_TEXT  = colors.HexColor("#0f172a")
TEC_MUT   = colors.HexColor("#64748b")

PAGE_W, PAGE_H = A4
MARGEN = 20*mm
CONTENT_W = PAGE_W - 2*MARGEN

def st(name, **kw):
    base = dict(fontName="Helvetica", fontSize=9.5, leading=13.5, textColor=TEC_TEXT, alignment=TA_JUSTIFY)
    base.update(kw)
    return ParagraphStyle(name, **base)

S_TITLE   = st("title", fontName="Helvetica-Bold", fontSize=20, leading=28, textColor=TEC_PRI, alignment=TA_LEFT)
S_SUB     = st("sub", fontName="12", leading=17, textColor=TEC_MUT, alignment=TA_LEFT)
S_H1      = st("h1", fontName="Helvetica-Bold", fontSize=15, leading=19, textColor=TEC_PRI, spaceBefore=16, spaceAfter=7, alignment=TA_LEFT)
S_H2      = st("h2", fontName="Helvetica-Bold", fontSize=11.5, leading=15, textColor=TEC_TEXT, spaceBefore=11, spaceAfter=5, alignment=TA_LEFT)
S_BODY    = st("body")
S_CAPTION = st("caption", fontSize=8.5, leading=11, textColor=TEC_MUT, alignment=TA_CENTER, spaceBefore=2, spaceAfter=6)
S_CELL    = st("cell", fontSize=8.5, leading=11, textColor=TEC_TEXT, alignment=TA_LEFT)
S_CELL_B  = st("cellb", fontName="Helvetica-Bold", fontSize=8.5, leading=11, textColor=TEC_PRI, alignment=TA_LEFT)
S_CELL_H  = st("cellh", fontName="Helvetica-Bold", fontSize=8.5, leading=11, textColor=colors.white, alignment=TA_LEFT)
S_NOTE    = st("note", fontSize=8, leading=11, textColor=TEC_MUT, alignment=TA_JUSTIFY)

def P(txt, style=S_BODY):
    return Paragraph(txt, style)

def tabla_estandar(data, col_widths, header_bg=TEC_PRI, row_bg_alt=colors.HexColor("#f8fafc"), padding=4):
    t = Table(data, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), header_bg),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, row_bg_alt]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), padding),
        ("BOTTOMPADDING", (0,0), (-1,-1), padding),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
        ("RIGHTPADDING", (0,0), (-1,-1), 6),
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
    canv.drawRightString(PAGE_W-MARGEN, PAGE_H-8*mm, "Acta de Solicitud de Credenciales y Licencia")
    canv.setStrokeColor(TEC_BORD)
    canv.setLineWidth(0.5)
    canv.line(MARGEN, 13*mm, PAGE_W-MARGEN, 13*mm)
    canv.setFillColor(TEC_MUT)
    canv.setFont("Helvetica", 7.5)
    canv.drawString(MARGEN, 8.5*mm, "Proyecto Tec Data · 19 de diciembre de 2026 · Versión 1.0")
    canv.drawRightString(PAGE_W-MARGEN, 8.5*mm, f"Página {doc.page}")
    canv.restoreState()

def pdf_acta():
    path = os.path.join(OUT_DIR, "Acta_Solicitud_Credenciales_y_Licencia_TecData.pdf")
    doc = BaseDocTemplate(path, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18*mm, bottomMargin=16*mm,
                          title="Acta de Solicitud de Credenciales y Licencia - Tec Data",
                          author="Tec Data - Piloto del Sistema")
    frame = Frame(MARGEN, 16*mm, CONTENT_W, PAGE_H-34*mm, id="f")
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame], onPage=cabecera_pie)])

    E = []

    # ========== PORTADA ----------
    E.append(Spacer(1, 22*mm))
    banda = Table([[P("ACTA DE SOLICITUD", st("bt", fontName="Helvetica-Bold", fontSize=24, leading=30, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Credenciales de Acceso y Licencia Comercial de Datos", st("bs", fontName="Helvetica", fontSize=12, leading=16, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))],
                   [P("Tec Data · Gestión Integral de Activos Financieros", st("bt2", fontName="Helvetica-Bold", fontSize=13, leading=18, textColor=colors.white, alignment=TA_LEFT))]],
                  colWidths=[CONTENT_W])
    banda.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), TEC_PRI),
        ("TOPPADDING", (0,0), (-1,0), 14),
        ("BOTTOMPADDING", (0,-1), (-1,-1), 14),
        ("LEFTPADDING", (0,0), (-1,-1), 14),
        ("RIGHTPADDING", (0,0), (-1,-1), 14),
    ]))
    E.append(banda)
    E.append(Spacer(1, 12*mm))

    # Tabla de datos del proyecto
    datos = Table([
        [P("Proyecto", S_CELL_B), P("Tec Data · Gestión Integral de Activos Financieros", S_CELL)],
        [P("Documento", S_CELL_B), P("Acta de Solicitud de Credenciales y Licencia Comercial de Datos", S_CELL)],
        [P("Sprint asociado", S_CELL_B), P("S0 (Cierre) y S1 (Arquitectura)", S_CELL)],
        [P("Fecha de emisión", S_CELL_B), P("19 de diciembre de 2026", S_CELL)],
        [P("Estado", S_CELL_B), P("Pendiente de firma y entrega de credenciales", S_CELL)],
        [P("Fuente canónica", S_CELL_B), P("Compendio de Memoria E.T.A.P.A. · Plan de Trabajo · Ciclo de Sprints", S_CELL)],
    ], colWidths=[4.2*cm, CONTENT_W-4.2*cm])
    datos.setStyle(TableStyle([
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("BACKGROUND", (0,0), (0,-1), TEC_PRI_L),
        ("ROWBACKGROUNDS", (1,0), (1,-1), [colors.white, colors.HexColor("#f8fafc")]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(datos)
    E.append(PageBreak())

    # ---------- 1. CONTEXTO ----------
    E.append(P("1. Contexto y justificación", S_H1))
    E.append(P("Tec Data requiere el acceso a credenciales de proveedores de datos y servicios backend para poder ejecutar el Sprint 1 y posteriores. "
               "El sistema es una SPA (Single Page Application) construida con React 19 + Vite 8 + Tailwind CSS 4 + Lucide React y backend Supabase, "
               "descrita en el Plan de Trabajo y el Ciclo de Sprints.", S_BODY))
    E.append(P("El sistema es una SPA (Single Page Application) construida con React 19 + Vite 8 + Tailwind CSS 4 + Lucide React y backend Supabase, "
               "definida en el Plan de Trabajo y el Ciclo de Sprints. Para poder implementar la ingesta de datos de mercado, autenticación y backend "
               "es indispensable disponer de las siguientes credenciales y licencias comerciales.", S_BODY))
    E.append(Spacer(1, 3*mm))
    E.append(P("Sin estos elementos, el equipo no puede: (a) conectar con Supabase (Auth, RLS, Edge Functions), (b) obtener cotizaciones en vivo de "
               "proveedores de mercado, ni (c) cumplir con el requisito RF-01 a RF-11 de cotizaciones en vivo para clientes.", S_BODY))
    E.append(Spacer(1, 4*mm))

    # ---------- 2. CREDENCIALES ----------
    E.append(P("2. Credenciales solicitadas", S_H1))
    creds = [
        ("SUPABASE_URL", "Supabase", "URL del proyecto Supabase (PostgreSQL, Auth, Realtime, Edge Functions, Storage)", "Conexión del frontend SPA con el backend de Supabase."),
        ("SUPABASE_ANON_KEY", "Supabase", "Clave anónima pública para consultas desde el cliente SPA", "Consultas públicas desde el cliente SPA (clientes, activos, carteras)."),
        ("SUPABASE_SERVICE_ROLE_KEY", "Supabase", "Clave de servicio con privilegios administrativos (solo Edge Functions, nunca en cliente)", "Edge Functions y operaciones administrativas; nunca se expone al navegador."),
        ("TWELVE_DATA_API_KEY", "Twelve Data", "Clave de API para datos de mercado (acciones, forex, cripto, materias primas)", "Cotizaciones en vivo de activos para clientes (requiere plan business/comercial)."),
        ("ALPHA_VANTAGE_API_KEY", "Alpha Vantage", "Clave de API para datos fundamentales e índices (WTI, SPX, etc.)", "Datos complementarios y fundamentales para el catálogo de activos."),
        ("GOLD_API_KEY_OPTIONAL", "Gold API", "Clave opcional para metales y materias primas (tiene acceso sin clave limitado)", "Metales y materias primas con límites de solicitud más altos."),
    ]
    data = [[P("Variable de entorno", S_CELL_H), P("Proveedor", S_CELL_H), P("Descripción", S_CELL_H), P("Justificación de uso", S_CELL_H)]]
    for c in creds:
        data.append([P(c[0], S_CELL_B), P(c[1], S_CELL), P(c[2], S_CELL), P(c[3], S_CELL)])
    E.append(tabla_estandar(data, [4.0*cm, 3.0*cm, 6.5*cm, 6.2*cm]))
    E.append(Spacer(1, 4*mm))
    E.append(P("Nota: Ninguna de estas credenciales debe ser versionada en el repositorio Git. Todas deben gestionarse como Supabase project secrets y variables de entorno (.env.local no versionado).", S_CAPTION))
    E.append(PageBreak())

    # ---------- 3. LICENCIA COMERCIAL ----------
    E.append(P("2. Licencia comercial de datos", S_H1))
    E.append(P("Según el Plan de Trabajo (sección 10.3) y el Ciclo de Sprints (riesgo R1), el plan gratuito de Twelve Data <b>no está licenciado para uso comercial</b> ni para mostrar datos a clientes. Para el go-live y para mostrar precios a clientes, es obligatorio contratar un plan comercial (business o superior).", S_BODY))
    lic_data = [
        ("Supabase", "Plan Pro o superior (según uso)", "En proceso", "Contrato o factura de Supabase Pro"),
        ("Twelve Data", "Plan Business o superior", "Pendiente", "Acta de contrato o factura de pago vigente"),
        ("Alpha Vantage", "Comercial (contactar ventas)", "Pendiente", "Confirmación por escrito de ventas Alpha Vantage"),
        ("Gold API", "Sin clave (límites aplican)", "Disponible", "No requiere licencia comercial (límite 6 req/seg)"),
        ["Binance WebSocket", "Sin clave (stream público)", "Disponible", "Sin restricción comercial declarada"],
    ]
    # Corregir la última fila que es una lista no tupla
    lic_data[4] = ("Binance WebSocket", "Sin clave (stream público)", "Disponible", "Sin restricción comercial declarada")
    data = [[P("Proveedor", S_CELL_H), P("Plan requerido", S_CELL_H), P("Estado", S_CELL_H), P("Evidencia requerida", S_CELL_H)]]
    for row in lic_data:
        data.append([P(row[0], S_CELL), P(row[1], S_CELL), P(row[2], S_CELL), P(row[3], S_CELL)])
    E.append(tabla_estandar(data, [4.0*cm, 5.0*cm, 3.2*cm, 6.0*cm]))
    E.append(Spacer(1, 4*mm))
    E.append(P("Nota: La ausencia de licencia comercial vigente impide mostrar precios a clientes en modo en vivo. Mientras tanto, el sistema operará en modo simulación (is_simulated=true), según el invariante I-11 de la constitución del proyecto (gemini.md).", S_NOTE))
    E.append(PageBreak())

    # ---------- 4. DESTINO DE USO ----------
    E.append(P("4. Destino de uso de las credenciales", S_H1))
    usos = [
        ("SUPABASE_URL", "Conectar el frontend React con Supabase Auth, Postgres, Realtime y Edge Functions."),
        ("SUPABASE_ANON_KEY", "Consultas públicas desde el cliente SPA (clientes, activos, carteras)."),
        ("SUPABASE_SERVICE_ROLE_KEY", "Edge Functions: consultar proveedores de mercado, ocultar claves y responder webhooks. Nunca se envía al navegador."),
        ("TWELVE_DATA_API_KEY", "Obtener cotizaciones en vivo de acciones, divisas, cripto y materias primas para mostrar a clientes."),
        ("ALPHA_VANTAGE_API_KEY", "Obtener datos fundamentales e índices (WTI, SPX, etc.) para complementar el catálogo de activos."),
        ("GOLD_API_KEY_OPTIONAL", "Acceder a metales y materias primas con límites más altos que el acceso sin clave."),
    ]
    data = [[P("Variable", S_CELL_H), P("Uso previsto", S_CELL_H)]]
    for u in usos:
        data.append([P(u[0], S_CELL_B), P(u[1], S_CELL)])
    E.append(tabla_estandar(data, [4.0*cm, CONTENT_W-4.0*cm]))
    E.append(Spacer(1, 5*mm))

    # ---------- 4. PLAZO ----------
    E.append(P("4. Plazo de entrega solicitado", S_H1))
    data = [
        [P("Solicitud", S_CELL_H), P("Fecha límite", S_CELL_H), P("Motivo", S_CELL_H)],
        [P("Entrega de credenciales de Supabase", S_CELL), P("Inmediato (máximo 5 días hábiles)", S_CELL), P("Para iniciar el Sprint 1 y el scaffold de la app", S_CELL)],
        [P("Entrega de credenciales de Twelve Data y Alpha Vantage", S_CELL), P("Antes del Sprint 4", S_CELL), P("Para mostrar datos en vivo a clientes y cumplir licencia comercial", S_CELL)],
    ]
    t = Table(data, colWidths=[6.0*cm, 5.0*cm, CONTENT_W-11.0*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_PRI_L]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)
    E.append(Spacer(1, 5*mm))

    # ---------- 5. FIRMAS ----------
    E.append(P("4. Firmas de conformidad", S_H1))
    firma_data = [
        [P("Rol", S_CELL_H), P("Nombre", S_CELL_H), P("Firma", S_CELL_H), P("Fecha", S_CELL_H)],
        [P("Product Owner", S_CELL), P("", S_CELL), P("", S_CELL), P("", S_CELL)],
        [P("Arquitecto", S_CELL), P("", S_CELL), P("", S_CELL), P("", S_CELL)],
        [P("Scrum Master", S_CELL), P("", S_CELL), P("", S_CELL), P("", S_CELL)],
        [P("Responsable de Cumplimiento", S_CELL), P("", S_CELL), P("", S_CELL), P("", S_CELL)],
    ]
    t = Table(firma_data, colWidths=[4.2*cm, 4.0*cm, 4.0*cm, 3.0*cm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_PRI_L]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 8),
        ("BOTTOMPADDING", (0,0), (-1,-1), 8),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)
    E.append(Spacer(1, 8*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(P("Fin del acta · Tec Data · Gestión Integral de Activos Financieros · v1.0 · 19 de diciembre de 2026", S_CAPTION))

    doc.build(E)
    print("PDF generado:", path)

pdf_acta()
print("Hecho")