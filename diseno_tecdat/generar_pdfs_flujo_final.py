# -*- coding: utf-8 -*-
"""
Genera el PDF completo de Flujo de Pantallas de Tec Data con TODAS las pantallas.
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

PAGE_W, PAGE_H = A4
MARGEN = 20*mm
CONTENT_W = PAGE_W - 2*MARGEN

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
    canv.drawString(MARGEN, 8.5*mm, "Diseño de interfaz frontend · SPA Responsive · Tailwind CSS · v1.2 · 19 de diciembre de 2026")
    canv.drawRightString(PAGE_W-MARGEN, 8.5*mm, f"Página {doc.page}")
    canv.restoreState()

def pdf_flujo_final():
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
        [P("Pantallas documentadas", S_CELL_B), P("23 pantallas de escritorio + 1 vista móvil responsive", S_CELL)],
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
               "<b>23 pantallas de escritorio</b> más la vista móvil responsive. Cada pantalla está vinculada a uno "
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
         "Listado de reglas de alerta activas y disparadas por precio, variación o volatilidad, con umbral, estado, "
         "canal de notificación y último disparo.",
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
        ("12_perfil_preferencias.png", "Pantalla 12 · Perfil y preferencias de usuario",
         "Gestión de perfil del usuario (datos de contacto, idioma, moneda, tema) y umbrales de alerta predeterminados "
         "por usuario.",
         "RF-24 Preferencias y umbrales por usuario",
         "profiles"),
        ("13_movimientos.png", "Pantalla 13 · Movimientos y transacciones",
         "Historial detallado de compras y ventas de activos con filtros, estados y exportación a CSV.",
         "RF-08 Posiciones y movimientos · RF-15 Exportación filtrada de movimientos",
         "transactions, portfolios, assets"),
        ("14_crear_alerta.png", "Pantalla 14 · Crear regla de alerta",
         "Formulario para crear una nueva alerta: selección de activo, condición, umbral, canales de notificación y "
         "vigencia.",
         "RF-12 Alertas por precio, variación o volatilidad · RF-13 Notificaciones por correo e in-app",
         "alerts, alert_events"),
        ("15_crm_clientes.png", "Pantalla 15 · CRM y gestión de clientes",
         "Listado de clientes con perfil de riesgo, valor de cartera, estado y última interacción. Soporte a la "
         "captación y seguimiento de leads.",
         "RF-16 CRM básico de leads e interacciones",
         "clients, portfolios, profiles"),
        ("16_recuperacion_contrasena.png", "Pantalla 16 · Recuperación de contraseña",
         "Flujo de restablecimiento de acceso mediante envío de enlace válido por tiempo limitado al correo del usuario.",
         "RF-04 Inicio de sesión y recuperación",
         "profiles, audit_log"),
        ("17_prev_reporte.png", "Pantalla 17 · Vista previa de reporte PDF",
         "Previsualización del reporte generado antes de descargar o enviar por correo, con resumen de posiciones y "
         "totales de cartera.",
         "RF-14 Reportes PDF y CSV",
         "reports, portfolios, holdings"),
        ("18_publicaciones_meta.png", "Pantalla 18 · Publicaciones y contenidos (Meta)",
         "Programación de publicaciones en redes sociales mediante Meta Graph API, con contenido, fecha, canal y "
         "estado de publicación. Hereda capacidades de la app previa de Tec Data.",
         "RF-17 Programación con Meta Graph API",
         "integrations, notification_queue"),
        ("19_notificaciones.png", "Pantalla 19 · Bandeja de notificaciones",
         "Centro de notificaciones internas con alertas del sistema, estados de cartera y publicaciones. Marcado de "
         "leídas y sin leer.",
         "RF-13 Notificaciones por correo e in-app",
         "notification_queue, alert_events"),
        ("20_integraciones_secretos.png", "Pantalla 20 · Configuración de integraciones",
         "Gestión de proveedores conectados, estado de credenciales y últimas sincronizaciones. Los secretos nunca "
         "se envían al navegador.",
         "RF-19 Panel de integraciones y secretos",
         "integrations, profiles"),
        ("21_detalle_cliente.png", "Pantalla 21 · Detalle de cliente (CRM)",
         "Vista individual de cliente con valor de cartera, perfil de riesgo, acciones rápidas y historial de "
         "interacciones.",
         "RF-16 CRM básico de leads e interacciones",
         "clients, portfolios, profiles"),
        ("22_estado_fuentes.png", "Pantalla 22 · Estado de fuentes de mercado",
         "Conectividad y latencia de cada proveedor de datos (Supabase, Gold API, Binance, Twelve Data, Alpha "
         "Vantage, Meta Graph API).",
         "RF-11 Estado de conexión de fuentes",
         "quotes, integrations"),
        ("23_modo_oscuro.png", "Pantalla 23 · Modo oscuro (tema)",
         "Vista de la interfaz en tema oscuro con variantes dark de las clases Tailwind. Mejora la accesibilidad y "
         "la experiencia de uso en entornos de baja iluminación.",
         "P2 · Modo oscuro (mejora de experiencia de uso)",
         "profiles (preferencia de tema)"),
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
        ("P12 · Perfil y preferencias", "RF-24", "S7 · Hardening", "profiles"),
        ("P13 · Movimientos", "RF-08 · RF-15", "S5 · Producto (datos)", "transactions, portfolios, assets"),
        ("P14 · Crear regla de alerta", "RF-12 · RF-13", "S6 · Reportes y alertas", "alerts, alert_events"),
        ("P15 · CRM clientes", "RF-16", "S6 · Reportes y alertas", "clients, portfolios, profiles"),
        ("P16 · Recuperación de contraseña", "RF-04", "S3 · Seguridad", "profiles, audit_log"),
        ("P17 · Vista previa de reporte", "RF-14", "S6 · Reportes y alertas", "reports, portfolios, holdings"),
        ("P18 · Publicaciones Meta", "RF-17", "S6 · Reportes y alertas", "integrations, notification_queue"),
        ("P19 · Bandeja de notificaciones", "RF-13", "S6 · Reportes y alertas", "notification_queue, alert_events"),
        ("P20 · Configuración integraciones", "RF-19", "S7 · Hardening", "integrations, profiles"),
        ("P21 · Detalle de cliente", "RF-16", "S6 · Reportes y alertas", "clients, portfolios, profiles"),
        ("P22 · Estado de fuentes", "RF-11", "S4 · Datos", "quotes, integrations"),
        ("P23 · Modo oscuro", "P2 · Mejora UX", "Backlog (P2)", "profiles (tema)"),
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
        ("4", "Ver movimientos", "Revisa el historial de transacciones y exporta movimientos filtrados (Pantalla 13).", "P13 Movimientos"),
        ("5", "Valorar", "Revisa la Valoración Diaria (Pantalla 6) con evolución temporal y reconciliación.", "P6 Valoración"),
        ("6", "Registrar cliente (gestor/admin)", "Da de alta un cliente con KYC y perfil de riesgo (Pantalla 4), requisito previo para asignarle carteras.", "P4 Cliente KYC"),
        ("7", "Gestionar cartera de clientes (CRM)", "Consulta la lista de clientes y el detalle individual (Pantallas 15 y 21).", "P15 / P21 CRM"),
        ("8", "Configurar alertas", "Crea reglas de alerta por precio/variación/volatilidad (Pantalla 14) y recibe notificaciones (Pantalla 19).", "P14 / P19 Alertas"),
        ("9", "Generar reportes", "Exporta reportes en PDF/CSV filtrados por fecha y previsualiza antes de descargar (Pantallas 8 y 17).", "P8 / P17 Reportes"),
        ("10", "Programar publicaciones", "Crea y programa contenidos en redes sociales vía Meta Graph API (Pantalla 18).", "P18 Publicaciones"),
        ("11", "Buscar", "Utiliza la Búsqueda Global (Pantalla 9) para localizar clientes, activos o movimientos.", "P9 Búsqueda"),
        ("12", "Administrar (admin)", "Revisa integraciones, secretos y bitácora de auditoría (Pantalla 11 y 20).", "P11 / P20 Administración"),
        ("13", "Preferencias de usuario", "Ajusta idioma, moneda, tema y umbrales de alerta (Pantalla 12, incl. modo oscuro Pantalla 23).", "P12 / P23 Perfil"),
        ("14", "Verificar fuentes", "Comprueba el estado y latencia de los proveedores de datos (Pantalla 22, RF-11).", "P22 Fuentes"),
        ("15", "Recuperar acceso", "Si olvida la contraseña, usa el flujo de recuperación (Pantalla 16, RF-04).", "P16 Recuperación"),
        ("16", "Móvil", "Cualquier pantalla se adapta a móvil con navegación colapsable (Pantalla 10, RF-21).", "P10 Móvil"),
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
              "emerald-500, peligro rose-500, advertencia amber-500. Modo oscuro con variantes dark.",
              "<b>Tipografía:</b> jerarquía clara (títulos 20/16px, cuerpo 14px, etiquetas 11-12px), alineación a derecha "
              "para importes numéricos, formato es-ES solo en presentación y UTC en máquina.",
              "<b>Estado de datos:</b> cada cotización muestra proveedor, fecha de captura (UTC) y estado (live/cached/"
              "fallback/error); modo simulación señalado con aviso ámbar cuando no hay licencia comercial vigente.",
              "<b>Accesibilidad WCAG 2.2 AA:</b> contraste ≥ 4.5:1, iconos con etiqueta accesible, áreas táctiles ≥ 44px, "
              "foco de teclado visible, soporte a modo oscuro."]:
        E.append(P("• " + b, S_BULLET))

    E.append(Spacer(1, 7*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(P("Fin del documento · Flujo de pantallas de Tec Data · v1.2 · 19 de diciembre de 2026", S_CAPTION))

    doc.build(E)
    print("PDF generado:", path)

pdf_flujo_final()
print("Hecho PDF flujo final")
