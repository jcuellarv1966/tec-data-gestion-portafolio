# -*- coding: utf-8 -*-
"""
Genera dos PDFs para el diseno de la interfaz frontend de Tec Data:
  1. Flujo_de_Pantallas_TecData.pdf  - flujo, secuencia, trazabilidad y consistencia (con imagenes)
  2. Catalogo_Estilos_Tailwind_TecData.pdf - catalogo visual de estilos Tailwind CSS
"""
import os
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm, cm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Image as RLImage,
    Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)

BASE = "/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-integral/diseno_tecdat"
IMG_DIR = os.path.join(BASE, "imagenes")
OUT_DIR = os.path.join(BASE, "documentos")
os.makedirs(OUT_DIR, exist_ok=True)

# ---------- Paleta Tec Data ----------
TEC_BG   = colors.HexColor("#f8fafc")
TEC_SURF = colors.HexColor("#ffffff")
TEC_BORD = colors.HexColor("#e2e8f0")
TEC_TEXT = colors.HexColor("#0f172a")
TEC_MUT  = colors.HexColor("#64748b")
TEC_PRI  = colors.HexColor("#2563eb")
TEC_PRI_L= colors.HexColor("#eff6ff")
TEC_SUCC = colors.HexColor("#10b981")
TEC_DANGER=colors.HexColor("#f43f5e")
TEC_WARN = colors.HexColor("#f59e0b")

PAGE_W, PAGE_H = A4  # 595.28 x 841.89
MARGEN = 20*mm
CONTENT_W = PAGE_W - 2*MARGEN

# ---------- Estilos ----------
def st(name, **kw):
    base = dict(fontName="Helvetica", fontSize=9.5, leading=13.5, textColor=TEC_TEXT, alignment=TA_JUSTIFY)
    base.update(kw)
    return ParagraphStyle(name, **base)

S_TITLE   = st("title", fontName="Helvetica-Bold", fontSize=23, leading=28, textColor=TEC_PRI, alignment=TA_LEFT)
S_SUB     = st("sub", fontSize=12.5, leading=17, textColor=TEC_MUT, alignment=TA_LEFT)
S_H1      = st("h1", fontName="Helvetica-Bold", fontSize=15, leading=19, textColor=TEC_PRI, spaceBefore=16, spaceAfter=7, alignment=TA_LEFT)
S_H2      = st("h2", fontName="Helvetica-Bold", fontSize=11, leading=14.5, textColor=TEC_TEXT, spaceBefore=11, spaceAfter=4, alignment=TA_LEFT)
S_BODY    = st("body")
S_BULLET  = st("bullet", leftIndent=12, bulletIndent=2, spaceAfter=3, alignment=TA_JUSTIFY)
S_CAPTION = st("caption", fontSize=8.5, leading=11, textColor=TEC_MUT, alignment=TA_CENTER, spaceBefore=2, spaceAfter=6)
S_CELL    = st("cell", fontSize=8, leading=10, textColor=TEC_TEXT, alignment=TA_LEFT)
S_CELL_B  = st("cellb", fontName="Helvetica-Bold", fontSize=8, leading=10, textColor=TEC_PRI, alignment=TA_LEFT)
S_CELL_H  = st("cellh", fontName="Helvetica-Bold", fontSize=8.5, leading=11, textColor=colors.white, alignment=TA_LEFT)
S_SMALL   = st("small", fontSize=8.5, leading=11, textColor=TEC_MUT, alignment=TA_LEFT)

def P(txt, style=S_BODY):
    return Paragraph(txt, style)

def img(path, max_w, max_h=None):
    im = Image.open(path)
    iw, ih = im.size
    ratio = ih / iw
    w = max_w
    h = w * ratio
    if max_h and h > max_h:
        h = max_h
        w = h / ratio
    return RLImage(path, width=w, height=h)

def cabecera_pie(canv, doc, titulo_doc):
    canv.saveState()
    canv.setFillColor(TEC_PRI)
    canv.rect(0, PAGE_H-13*mm, PAGE_W, 13*mm, stroke=0, fill=1)
    canv.setFillColor(colors.white)
    canv.setFont("Helvetica-Bold", 8.5)
    canv.drawString(MARGEN, PAGE_H-8*mm, "TEC DATA  ·  Gestión Integral de Activos Financieros")
    canv.setFont("Helvetica", 7.5)
    canv.drawRightString(PAGE_W-MARGEN, PAGE_H-8*mm, titulo_doc)
    canv.setStrokeColor(TEC_BORD)
    canv.setLineWidth(0.5)
    canv.line(MARGEN, 13*mm, PAGE_W-MARGEN, 13*mm)
    canv.setFillColor(TEC_MUT)
    canv.setFont("Helvetica", 7.5)
    canv.drawString(MARGEN, 8.5*mm, "Diseño de interfaz frontend · SPA Responsive · Tailwind CSS · v1.0 · 19 de diciembre de 2026")
    canv.drawRightString(PAGE_W-MARGEN, 8.5*mm, f"Página {doc.page}")
    canv.restoreState()

# =====================================================================
# PDF 1: FLUJO DE PANTALLAS
# =====================================================================
def pdf_flujo():
    path = os.path.join(OUT_DIR, "Flujo_de_Pantallas_TecData.pdf")
    doc = BaseDocTemplate(path, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18*mm, bottomMargin=16*mm,
                          title="Flujo de Pantallas - Tec Data",
                          author="Tec Data - Diseno UX/UI")
    frame = Frame(MARGEN, 16*mm, CONTENT_W, PAGE_H-34*mm, id="f")
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame],
                                       onPage=lambda c,d: cabecera_pie(c,d,"Flujo de Pantallas"))])

    E = []

    # ---------- PORTADA ----------
    E.append(Spacer(1, 22*mm))
    # banda superior colorida simulada con tabla
    banda = Table([[P("TEC DATA", st("bt", fontName="Helvetica-Bold", fontSize=26, leading=32, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Gestión Integral de Activos Financieros", st("bs", fontSize=12, leading=16, textColor=colors.HexColor("#c7d2fe"), alignment=TA_LEFT))],
                   [P("Flujo de Pantallas, Formularios, Modelos y Elementos Gráficos de la Interfaz Frontend",
                      st("bt2", fontName="Helvetica-Bold", fontSize=15, leading=20, textColor=colors.white, alignment=TA_LEFT))],
                   [P("SPA Responsive · Elegante · Minimalista · Tailwind CSS 4 · React 19 + Vite 8 + Lucide React",
                      st("bt3", fontSize=9.5, leading=13, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))]],
                  colWidths=[CONTENT_W])
    banda.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), TEC_PRI),
        ("TOPPADDING", (0,0), (-1,0), 14),
        ("BOTTOMPADDING", (0,-1), (-1,-1), 14),
        ("TOPPADDING", (0,1), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-2), 2),
        ("LEFTPADDING", (0,0), (-1,-1), 14),
        ("RIGHTPADDING", (0,0), (-1,-1), 14),
    ]))
    E.append(banda)
    E.append(Spacer(1, 12*mm))
    datos = Table([
        [P("Proyecto", S_CELL_B), P("Tec Data · Gestión Integral de Activos Financieros", S_CELL)],
        [P("Alcance", S_CELL_B), P("SPA de gestión de clientes, carteras, activos, cotizaciones, reportes y alertas", S_CELL)],
        [P("Stack frontend", S_CELL_B), P("React 19.3.1 · Vite 8.4.4 · Tailwind CSS 4.3.5 · Lucide React 1.94.0", S_CELL)],
        [P("Backend", S_CELL_B), P("Supabase (PostgreSQL, Auth, RLS, Realtime, Edge Functions, Storage)", S_CELL)],
        [P("Activos iniciales", S_CELL_B), P("14 (4 materias primas, 1 cripto, 2 índices, 7 acciones)", S_CELL)],
        [P("Requisitos funcionales", S_CELL_B), P("24 (RF-01 a RF-24) en 8 sprints · 16 semanas", S_CELL)],
        [P("Accesibilidad", S_CELL_B), P("WCAG 2.2 nivel AA", S_CELL)],
        [P("Pantallas documentadas", S_CELL_B), P("11 pantallas + vista móvil responsive", S_CELL)],
        [P("Elaborado", S_CELL_B), P("19 de diciembre de 2026", S_CELL)],
        [P("Fuentes", S_CELL_B), P("Plan de Trabajo · Ciclo de Sprints · Compendio de Memoria (E.T.A.P.A.)", S_CELL)],
    ], colWidths=[4.2*cm, CONTENT_W-4.2*cm])
    datos.setStyle(TableStyle([
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("BACKGROUND", (0,0), (0,-1), TEC_PRI_L),
        ("ROWBACKGROUNDS", (1,0), (1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(datos)
    E.append(Spacer(1, 8*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(Spacer(1, 4*mm))
    E.append(P("Este documento describe el flujo de pantallas, el orden lógico de navegación, la trazabilidad "
               "a los requisitos funcionales (RF) del Plan de Trabajo y la consistencia visual del frontend. "
               "Acompaña al <i>Catálogo de Estilos Tailwind CSS</i> entregado en paralelo.", S_BODY))
    E.append(PageBreak())

    # ---------- 1. Introducción ----------
    E.append(P("1. Introducción y alcance", S_H1))
    E.append(P("Tec Data requiere una plataforma única para administrar clientes, carteras, activos financieros, "
               "cotizaciones en vivo, movimientos, reportes y alertas. La interfaz frontend se organiza en "
               "<b>11 pantallas principales</b> más la vista móvil responsive. Cada pantalla está vinculada a uno "
               "o más requisitos funcionales (RF-01 a RF-24) definidos en el Plan de Trabajo y entregados a lo "
               "largo de los 8 sprints del ciclo.", S_BODY))
    E.append(P("Principios rectores del diseño:", S_BODY))
    for b in ["<b>Elegante y minimalista:</b> espacios generosos, tipografía limpia, paleta reducida y sin "
              "elementos decorativos innecesarios.",
              "<b>Responsive (RF-21):</b> navegación colapsable y layout adaptable a escritorio, tablet y móvil.",
              "<b>Accesible (WCAG 2.2 AA):</b> contraste suficiente, etiquetas en iconos, foco visible y tamaños táctiles adecuados.",
              "<b>Coherente:</b> mismo sistema de diseño (colores, tipografía, radios, sombreados) en todas las pantallas."]:
        E.append(P("• " + b, S_BULLET))
    E.append(P("Stack validado (consultado en fuentes oficiales, 19/12/2026): React 19.3.1 · Vite 8.4.4 · "
               "Tailwind CSS 4.3.5 · Lucide React 1.94.0 · Supabase JS. El detalle de clases Tailwind se encuentra "
               "en el catálogo de estilos acompañante.", S_BODY))

    # ---------- 2. Secuencia de pantallas ----------
    E.append(P("2. Secuencia lógica de pantallas", S_H1))
    E.append(P("El orden de navegación sigue el viaje del usuario: autenticación → panel de mercado → gestión de "
               "carteras y clientes → valoración → alertas → reportes → administración. A continuación se presenta "
               "cada pantalla con su imagen, propósito, RF asociados y modelos de datos implicados.", S_BODY))

    pantallas = [
        ("01_login.png", "Pantalla 1 · Inicio de sesión (Login)",
         "Acceso al sistema con correo y contraseña, recuperación de cuenta, opción de sesión recordada y SSO "
         "(Google Workspace). Incluye aviso cuando no hay licencia comercial vigente (modo simulación).",
         "RF-04 Inicio de sesión y recuperación · RF-23 Cambio de contraseña y logout global",
         "profiles, audit_log"),
        ("02_dashboard_mercado.png", "Pantalla 2 · Panel de mercado (Dashboard)",
         "Vista principal con 14 tarjetas de activos (precio, variación 24h, sparkline), filtros por categoría, "
         "tarjetas métricas resumidas y estado de conexión de fuentes. Landing tras el login.",
         "RF-01 Tarjetas de cotización con sparkline · RF-02 Gráfico velas/líneas/puntos · RF-03 Filtros por categoría · RF-10 Precios con caché y fallback · RF-11 Estado de conexión",
         "assets, quotes"),
        ("03_detalle_activo_grafico.png", "Pantalla 3 · Detalle de activo y gráfico",
         "Cotización en vivo de un activo con gráfico de velas/líneas/puntos y rangos seleccionables, precio actual, "
         "máx/mín 24h y acciones de compra/venta.",
         "RF-02 Gráfico velas/líneas/puntos y rangos",
         "quotes, assets"),
        ("04_alta_cliente_kyc.png", "Pantalla 4 · Alta de cliente (KYC)",
         "Formulario de incorporación de cliente en 4 pasos: datos personales, documentos KYC (subida), perfil de "
         "riesgo y revisión. Bloquea alta sin documentos válidos.",
         "RF-06 Altas de clientes, KYC y perfil de riesgo",
         "clients, profiles"),
        ("05_carteras_posiciones.png", "Pantalla 5 · Carteras y posiciones",
         "Listado de carteras del gestor con posiciones por activo, cantidad, precio medio, valor de mercado y P&L. "
         "Pestañas: Resumen, Posiciones, Movimientos, Rendimiento.",
         "RF-07 Carteras con objetivo y benchmark · RF-08 Posiciones y movimientos",
         "portfolios, holdings, accounts"),
        ("06_valoracion_diaria.png", "Pantalla 6 · Valoración diaria y rentabilidad",
         "Valoración de cartera con evolución temporal (30 días), rentabilidad acumulada, ganancia no realizada y "
         "desglose por activo. Solo permite reporte si está reconciliada.",
         "RF-09 Valoración diaria y rentabilidad",
         "portfolios, holdings, quotes, transactions"),
        ("07_alertas.png", "Pantalla 7 · Alertas y notificaciones",
         "Creación y gestión de reglas de alerta por precio, variación o volatilidad, con umbral, estado, canal de "
         "notificación (correo / in-app) y último disparo.",
         "RF-12 Alertas por precio, variación o volatilidad · RF-13 Notificaciones por correo e in-app",
         "alerts, alert_events, notification_queue"),
        ("08_reportes.png", "Pantalla 8 · Reportes PDF y CSV",
         "Generación de reportes (estado de cartera, movimientos, auditoría) en PDF o CSV con filtros de fecha, "
         "listado de reportes generados y descarga.",
         "RF-14 Reportes PDF y CSV · RF-15 Exportación filtrada de movimientos",
         "reports, transactions"),
        ("11_busqueda_global.png", "Pantalla 9 · Búsqueda global",
         "Búsqueda unificada por clientes, activos y movimientos con resultados instantáneos agrupados por tipo de entidad.",
         "RF-20 Búsqueda global",
         "clients, assets, transactions"),
        ("10_mobile_responsive.png", "Pantalla 10 · Vista móvil responsive",
         "Adaptación para móvil: barra inferior de navegación, resumen de cartera y lista compacta de cotizaciones. "
         "Navegación colapsable (RF-21).",
         "RF-21 Vista responsive y navegación colapsable",
         "todas las tablas (lectura adaptada)"),
        ("09_admin_auditoria.png", "Pantalla 11 · Administración y auditoría",
         "Panel de administrador: estado de integraciones y secretos de proveedores, rotación de credenciales, "
         "bitácora de auditoría filtrable y aviso de riesgo / licencia de datos visible.",
         "RF-18 Bitácora de auditoría filtrable · RF-19 Panel de integraciones y secretos · RF-22 Aviso de riesgo y licencia de datos",
         "audit_log, integrations, profiles"),
    ]

    for archivo, titulo, proposito, rf, modelos in pantallas:
        bloque = [P(titulo, S_H2)]
        img_path = os.path.join(IMG_DIR, archivo)
        if os.path.exists(img_path):
            bloque.append(img(img_path, CONTENT_W, 152*mm))
        bloque.append(P("<b>Propósito:</b> " + proposito, S_BODY))
        bloque.append(P("<b>Requisitos funcionales:</b> " + rf, S_BODY))
        bloque.append(P("<b>Modelos de datos:</b> " + modelos, S_BODY))
        E.append(KeepTogether(bloque))
        E.append(Spacer(1, 4*mm))

    E.append(PageBreak())

    # ---------- 3. Matriz de trazabilidad ----------
    E.append(P("3. Matriz de trazabilidad: Pantalla → RF → Sprint → Modelo", S_H1))
    E.append(P("Cada pantalla se vincula con los requisitos funcionales del Plan de Trabajo y el sprint en que se "
               "entrega (según el Ciclo de Sprints). Los requisitos de cumplimiento (C-S#-##) se rastrean por separado "
               "en findings.md y actas de cierre (licencia comercial de datos, RLS en todas las tablas, aviso de riesgo visible).", S_BODY))
    data = [[P("Pantalla", S_CELL_H), P("RF", S_CELL_H), P("Sprint", S_CELL_H), P("Modelo(s) de datos", S_CELL_H)]]
    filas_tabla = [
        ("P1 · Login", "RF-04 · RF-23", "S3 · Seguridad", "profiles, audit_log"),
        ("P2 · Panel de mercado", "RF-01 · RF-02 · RF-03 · RF-10 · RF-11", "S1 · Arquitectura", "assets, quotes"),
        ("P3 · Detalle de activo", "RF-02", "S1 · Arquitectura", "quotes, assets"),
        ("P4 · Alta cliente KYC", "RF-06", "S3 · Seguridad", "clients, profiles"),
        ("P5 · Carteras y posiciones", "RF-07 · RF-08", "S5 · Producto (datos)", "portfolios, holdings, accounts"),
        ("P6 · Valoración diaria", "RF-09", "S5 · Producto (datos)", "portfolios, holdings, quotes, transactions"),
        ("P7 · Alertas", "RF-12 · RF-13", "S6 · Reportes y alertas", "alerts, alert_events, notification_queue"),
        ("P8 · Reportes PDF/CSV", "RF-14 · RF-15", "S6 · Reportes y alertas", "reports, transactions"),
        ("P9 · Búsqueda global", "RF-20", "S7 · Hardening", "clients, assets, transactions"),
        ("P10 · Móvil responsive", "RF-21", "S2 · Datos", "todas (lectura adaptada)"),
        ("P11 · Administración", "RF-18 · RF-19 · RF-22", "S7 · Hardening", "audit_log, integrations, profiles"),
    ]
    for pantalla, rf, sprint, modelos in filas_tabla:
        data.append([P(pantalla, S_CELL), P(rf, S_CELL), P(sprint, S_CELL), P(modelos, S_CELL)])
    t = Table(data, colWidths=[3.7*cm, 4.7*cm, 2.5*cm, CONTENT_W-3.7*cm-4.7*cm-2.5*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 3.5),
        ("BOTTOMPADDING", (0,0), (-1,-1), 3.5),
        ("LEFTPADDING", (0,0), (-1,-1), 5),
        ("RIGHTPADDING", (0,0), (-1,-1), 5),
    ]))
    E.append(t)

    E.append(PageBreak())

    # ---------- 4. Flujo de navegación ----------
    E.append(P("4. Flujo de navegación (orden lógico de uso)", S_H1))
    flujo = [
        ("1", "Ingreso", "El usuario accede a la Pantalla 1 (Login). Tras autenticarse con Supabase Auth (JWT + MFA opcional), se redirige al Panel de Mercado (Pantalla 2).", "P1 Login"),
        ("2", "Explorar mercado", "Desde el Panel de Mercado el usuario filtra activos por categoría y selecciona uno para ver el detalle con gráfico (Pantalla 3).", "P2 Panel"),
        ("3", "Gestionar cartera", "Accede a Carteras y Posiciones (Pantalla 5) para consultar posiciones, valor y P&L de su cartera.", "P5 Carteras"),
        ("4", "Valorar", "Revisa la Valoración Diaria (Pantalla 6) con evolución temporal y reconciliación.", "P6 Valoración"),
        ("5", "Registrar cliente (gestor/admin)", "Da de alta un cliente con KYC y perfil de riesgo (Pantalla 4), requisito previo para asignarle carteras.", "P4 Cliente KYC"),
        ("6", "Configurar alertas", "Crea reglas de alerta por precio/variación/volatilidad (Pantalla 7) y recibe notificaciones in-app y por correo.", "P7 Alertas"),
        ("7", "Generar reportes", "Exporta reportes en PDF/CSV filtrados por fecha (Pantalla 8).", "P8 Reportes"),
        ("8", "Buscar", "Utiliza la Búsqueda Global (Pantalla 9) para localizar clientes, activos o movimientos.", "P9 Búsqueda"),
        ("9", "Administrar (admin)", "Revisa integraciones, secretos y bitácora de auditoría (Pantalla 11).", "P11 Administración"),
        ("10", "Móvil", "Cualquier pantalla se adapta a móvil con navegación colapsable (Pantalla 10, RF-21).", "P10 Móvil"),
    ]
    data2 = [[P("Paso", S_CELL_H), P("Momento del flujo", S_CELL_H), P("Descripción", S_CELL_H), P("Pantalla", S_CELL_H)]]
    for n, mom, desc, pant in flujo:
        data2.append([P(n, S_CELL_B), P(mom, S_CELL), P(desc, S_CELL), P(pant, S_CELL)])
    t2 = Table(data2, colWidths=[1.1*cm, 3.2*cm, CONTENT_W-1.1*cm-3.2*cm-2.9*cm, 2.9*cm], repeatRows=1)
    t2.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 3.5),
        ("BOTTOMPADDING", (0,0), (-1,-1), 3.5),
        ("LEFTPADDING", (0,0), (-1,-1), 5),
        ("RIGHTPADDING", (0,0), (-1,-1), 5),
    ]))
    E.append(t2)

    E.append(PageBreak())

    # ---------- 5. Consistencia ----------
    E.append(P("5. Consistencia y criterios de diseño visual", S_H1))
    E.append(P("Todas las pantallas comparten un mismo sistema de diseño para garantizar consistencia visual y reducir "
               "la carga cognitiva:", S_BODY))
    for b in ["<b>Estructura común:</b> barra superior (logo, búsqueda global RF-20, acciones, usuario), barra lateral de "
              "navegación (colapsable en móvil) y área de contenido principal.",
              "<b>Componentes reutilizables:</b> botones primarios (blue-600), secundarios, tarjetas (card) con borde "
              "slate-200 y radio 12px, badges/pills para estado, tablas con filas zebra (slate-50 / blanco), inputs con "
              "fondo slate-100 y foco en blue-500.",
              "<b>Paleta de colores:</b> fondo slate-50, texto slate-900, secundario slate-500, acento blue-600, éxito "
              "emerald-500, peligro rose-500, advertencia amber-500.",
              "<b>Tipografía:</b> jerarquía clara (títulos 20/16px, cuerpo 14px, etiquetas 11-12px), alineación a derecha "
              "para importes numéricos, formato es-ES solo en presentación y UTC en máquina.",
              "<b>Estado de datos:</b> cada cotización muestra proveedor, fecha de captura (UTC) y estado (live/cached/"
              "fallback/error); modo simulación señalado con aviso ámbar cuando no hay licencia comercial vigente.",
              "<b>Accesibilidad WCAG 2.2 AA:</b> contraste ≥ 4.5:1, iconos con etiqueta accesible, áreas táctiles ≥ 44px, "
              "foco de teclado visible."]:
        E.append(P("• " + b, S_BULLET))

    E.append(Spacer(1, 7*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(P("Fin del documento · Flujo de pantallas de Tec Data · v1.0 · 19 de diciembre de 2026", S_CAPTION))

    doc.build(E)
    print("PDF generado:", path)

# =====================================================================
# PDF 2: CATÁLOGO DE ESTILOS TAILWIND CSS
# =====================================================================
def pdf_catalogo():
    path = os.path.join(OUT_DIR, "Catalogo_Estilos_Tailwind_TecData.pdf")
    doc = BaseDocTemplate(path, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18*mm, bottomMargin=16*mm,
                          title="Catalogo de Estilos Tailwind - Tec Data",
                          author="Tec Data - Diseno UX/UI")
    frame = Frame(MARGEN, 16*mm, CONTENT_W, PAGE_H-34*mm, id="f2")
    doc.addPageTemplates([PageTemplate(id="p2", frames=[frame],
                                       onPage=lambda c,d: cabecera_pie(c,d,"Catalogo de Estilos Tailwind CSS"))])

    E = []
    # ---------- PORTADA ----------
    E.append(Spacer(1, 20*mm))
    banda = Table([[P("CATÁLOGO DE ESTILOS", st("ct", fontName="Helvetica-Bold", fontSize=24, leading=30, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Tailwind CSS — Sistema de diseño de la interfaz Tec Data", st("cs", fontSize=12, leading=16, textColor=colors.HexColor("#c7d2fe"), alignment=TA_LEFT))],
                   [P("Clases utilitarias, paleta de colores, tipografía, componentes y breakpoints usados en la SPA",
                      st("ct2", fontName="Helvetica-Bold", fontSize=13, leading=18, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Versión Tailwind 4.3.5 · Plugin @tailwindcss/vite · Diseño elegante, minimalista y responsive",
                      st("ct3", fontSize=9, leading=13, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))]],
                  colWidths=[CONTENT_W])
    banda.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), colors.HexColor("#4f46e5")),
        ("TOPPADDING", (0,0), (-1,0), 14),
        ("BOTTOMPADDING", (0,-1), (-1,-1), 14),
        ("TOPPADDING", (0,1), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-2), 2),
        ("LEFTPADDING", (0,0), (-1,-1), 14),
        ("RIGHTPADDING", (0,0), (-1,-1), 14),
    ]))
    E.append(banda)
    E.append(Spacer(1, 12*mm))
    E.append(P("Este catálogo recopila las clases de Tailwind CSS y los tokens de diseño que definen la interfaz visual "
               "de Tec Data. Sirve de referencia para el equipo de frontend y para mantener la consistencia entre pantallas.", S_BODY))
    E.append(Spacer(1, 4*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(PageBreak())

    # ---------- 1. Colores ----------
    E.append(P("1. Paleta de colores", S_H1))
    E.append(P("Los colores se toman de la paleta slate/blue/emerald/rose/amber de Tailwind. Cada color tiene su uso "
               "semántico definido.", S_BODY))
    cols = [
        ("slate-50", "#f8fafc", "Fondo general de la aplicación (bg)"),
        ("slate-100", "#f1f5f9", "Superficie suave, fondos de inputs deshabilitados (muted)"),
        ("slate-200", "#e2e8f0", "Bordes de tarjetas, inputs y divisores (border)"),
        ("slate-900", "#0f172a", "Texto primario, títulos y etiquetas importantes (text)"),
        ("slate-500", "#64748b", "Texto secundario, subtítulos, texto de ayuda (text_m)"),
        ("slate-400", "#94a3b8", "Texto desactivado o de menor jerarquía (text_s)"),
        ("blue-600", "#2563eb", "Acento primario: botones principales, enlaces activos, elementos seleccionados (primary)"),
        ("blue-50", "#eff6ff", "Fondo de elementos activos o seleccionados (primary_l)"),
        ("emerald-500", "#10b981", "Estado positivo, subidas de precio, éxito (success)"),
        ("emerald-50", "#ecfdf5", "Fondo de badges de éxito (success_l)"),
        ("rose-500", "#f43f5e", "Estado negativo, bajadas de precio, peligro (danger)"),
        ("rose-50", "#fce7f3", "Fondo de badges de peligro (danger_l)"),
        ("amber-500", "#f59e0b", "Advertencia, modo simulación, avisos de riesgo (warning)"),
        ("amber-50", "#fffbeb", "Fondo de avisos y banderines de advertencia (warning_l)"),
    ]
    data = [[P("Clase Tailwind", S_CELL_H), P("Valor", S_CELL_H), P("Uso semántico", S_CELL_H)]]
    for nombre, hexc, uso in cols:
        data.append([P(nombre, S_CELL_B), P(hexc, S_CELL), P(uso, S_CELL)])
    t = Table(data, colWidths=[3.4*cm, 3.2*cm, CONTENT_W-3.4*cm-3.2*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)
    # muestrario visual de colores
    E.append(Spacer(1, 5*mm))
    E.append(P("Muestrario visual", S_H2))
    row = []
    for nombre, hexc, _ in cols[:8]:
        sw = Table([[ ""]], colWidths=[1.1*cm], rowHeights=[0.8*cm])
        sw.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1), colors.HexColor(hexc)),
                                ("BOX",(0,0),(-1,-1),0.5,TEC_BORD)]))
        row.append(sw)
        row.append(P(nombre+"<br/>"+hexc, st("sw", fontSize=7, leading=9, alignment=TA_CENTER, textColor=TEC_TEXT)))
    E.append(Table([row], colWidths=[1.7*cm]*8))

    E.append(PageBreak())

    # ---------- 2. Tipografía ----------
    E.append(P("2. Tipografía", S_H1))
    E.append(P("Tipografía sin-serif (Helvetica/interfaz del sistema). Jerarquía de tamaños usada en las pantallas:", S_BODY))
    tipo = [
        ("text-2xl / font-bold", "20 px", "Títulos de pantalla (H1)"),
        ("text-xl / font-bold", "16 px", "Subtítulos de sección (H2)"),
        ("text-base / font-bold", "14 px", "Etiquetas de componente, valores destacados"),
        ("text-base", "14 px", "Cuerpo de párrafos y celdas de tabla"),
        ("text-sm", "12 px", "Etiquetas de formulario, leyendas, badges"),
        ("text-xs", "11 px", "Texto de ayuda, pie de página, metadatos"),
    ]
    data = [[P("Clase Tailwind", S_CELL_H), P("Tamaño", S_CELL_H), P("Uso", S_CELL_H)]]
    for c_, sz, uso in tipo:
        data.append([P(c_, S_CELL_B), P(sz, S_CELL), P(uso, S_CELL)])
    t = Table(data, colWidths=[4.6*cm, 2.2*cm, CONTENT_W-4.6*cm-2.2*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)
    E.append(Spacer(1, 4*mm))
    E.append(P("Alineación: importes numéricos a la derecha (text-right); texto de lectura a la izquierda. Fechas en "
               "formato es-ES solo en presentación; UTC ISO-8601 en máquina.", S_BODY))

    # ---------- 3. Espaciado y layout ----------
    E.append(P("3. Espaciado y layout", S_H1))
    lay = [
        ("p-4 / p-6", "16 / 24 px", "Relleno interno de tarjetas y contenedores"),
        ("px-4 / py-2", "16 / 8 px", "Relleno horizontal de botones e inputs"),
        ("gap-2 / gap-4 / gap-6", "8 / 16 / 24 px", "Separación entre elementos en flex/grid"),
        ("mb-2 / mb-4 / mb-6", "8 / 16 / 24 px", "Margen inferior entre bloques"),
        ("w-full", "100%", "Ancho completo de contenedor"),
        ("h-10 / h-12 / h-14", "40 / 48 / 56 px", "Altura de inputs y botones"),
        ("rounded-xl / rounded-2xl", "12 / 24 px", "Radio de borde de tarjetas y modales"),
        ("rounded-full", "9999 px", "Píldoras/badges y avatares circulares"),
    ]
    data = [[P("Clase Tailwind", S_CELL_H), P("Valor", S_CELL_H), P("Uso", S_CELL_H)]]
    for c_, v, uso in lay:
        data.append([P(c_, S_CELL_B), P(v, S_CELL), P(uso, S_CELL)])
    t = Table(data, colWidths=[4.4*cm, 3.0*cm, CONTENT_W-4.4*cm-3.0*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)
    E.append(Spacer(1, 4*mm))
    E.append(P("Layout principal: barra superior fija (h-18), barra lateral fija (w-64 en escritorio, oculta en móvil), "
               "área de contenido con padding. Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px).", S_BODY))

    E.append(PageBreak())

    # ---------- 4. Componentes ----------
    E.append(P("4. Componentes de interfaz", S_H1))
    comps = [
        ("Botón primario", "bg-blue-600 text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700",
         "Acciones principales: Entrar, Generar reporte, Guardar, Nueva alerta"),
        ("Botón secundario", "bg-white text-slate-900 border border-slate-200 font-bold px-4 py-2 rounded-xl hover:bg-slate-50",
         "Acciones secundarias: Cancelar, Volver, Descargar"),
        ("Input de texto", "bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none",
         "Campos de formulario (correo, contraseña, nombre, monto)"),
        ("Tarjeta (card)", "bg-white border border-slate-200 rounded-xl p-4 shadow-sm",
         "Tarjetas de activo, métricas, paneles de contenido"),
        ("Badge / píldora estado", "px-2.5 py-0.5 rounded-full text-xs font-bold",
         "Estado de alerta (Activa/Disparada), estado de integración (Conectado)"),
        ("Tabla", "bg-white border border-slate-200 rounded-xl overflow-hidden",
         "Listados de posiciones, movimientos, auditoría, reportes"),
        ("Fila de tabla zebra", "bg-slate-50 alternate con bg-white",
         "Filas alternadas para legibilidad"),
        ("Banderín aviso", "bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-3",
         "Modo simulación, aviso de riesgo y licencia de datos"),
        ("Barra lateral", "bg-white border-r border-slate-200 w-64 hidden md:block",
         "Navegación principal (oculta en móvil)"),
        ("Barra superior", "bg-white border-b border-slate-200 h-18 flex items-center justify-between px-6",
         "Cabecera fija con logo, búsqueda y usuario"),
    ]
    data = [[P("Componente", S_CELL_H), P("Clases Tailwind", S_CELL_H), P("Uso", S_CELL_H)]]
    for nombre, clases, uso in comps:
        data.append([P(nombre, S_CELL_B), P(clases, S_CELL), P(uso, S_CELL)])
    t = Table(data, colWidths=[3.4*cm, 8.2*cm, CONTENT_W-3.4*cm-8.2*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)

    E.append(Spacer(1, 6*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(P("Fin del catálogo · Tailwind CSS 4.3.5 · Tec Data · v1.0 · 19 de diciembre de 2026", S_CAPTION))

    doc.build(E)
    print("PDF generado:", path)

pdf_flujo()
pdf_catalogo()
print("Ambos PDFs generados.")
