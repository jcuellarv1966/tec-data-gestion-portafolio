# -*- coding: utf-8 -*-
"""
Genera el PDF 'Flujo Interface TecData.pdf' con TODAS las 25 pantallas integradas.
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
IMG_DIR = os.path.join(BASE, "pantallazos")
OUT_DIR = os.path.join(BASE, "documentos")
os.makedirs(OUT_DIR, exist_ok=True)

TEC_BG   = colors.HexColor("#f8fafc")
TEC_SURF = colors.HexColor("#ffffff")
TEC_BORD = colors.HexColor("#e2e8f0")
TEC_TEXT = colors.HexColor("#0f172a")
TEC_MUT  = colors.HexColor("#64748b")
TEC_PRI  = colors.HexColor("#064e73")   # azul petróleo
TEC_PRI_L= colors.HexColor("#dbeaf7")
TEC_SUCC = colors.HexColor("#10b981")
TEC_DANGER=colors.HexColor("#f43f5e")
TEC_WARN = colors.HexColor("#f59e0b")
TEC_TEAL = colors.HexColor("#0e9f8e")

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
    canv.drawString(MARGEN, 8.5*mm, "Flujo de interfaz y pantallazos · SPA Responsive · v1.1 · 19 de diciembre de 2026")
    canv.drawRightString(PAGE_W-MARGEN, 8.5*mm, f"Página {doc.page}")
    canv.restoreState()

def pdf_flujo_interface():
    path = os.path.join(OUT_DIR, "Flujo Interface TecData.pdf")
    doc = BaseDocTemplate(path, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18*mm, bottomMargin=16*mm,
                          title="Flujo Interface TecData",
                          author="Tec Data - Diseno UX/UI")
    frame = Frame(MARGEN, 16*mm, CONTENT_W, PAGE_H-34*mm, id="f")
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame],
                                       onPage=lambda c,d: cabecera_pie(c,d,"Flujo Interface TecData"))])

    E = []

    # ---------- PORTADA ----------
    E.append(Spacer(1, 22*mm))
    banda = Table([[P("TEC DATA", st("bt", fontName="Helvetica-Bold", fontSize=26, leading=32, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Gestión Integral de Activos Financieros", st("bs", fontSize=12, leading=16, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))],
                   [P("Flujo de Interfaz y Pantallazos de la SPA", st("bt2", fontName="Helvetica-Bold", fontSize=15, leading=20, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Responsive · Elegante · Minimalista · Tailwind CSS · React 19 + Vite 8 + Lucide React",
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
        [P("Pantallas documentadas", S_CELL_B), P("25 pantallas de escritorio y móvil", S_CELL)],
        [P("Elaborado", S_CELL_B), P("19 de diciembre de 2026", S_CELL)],
        [P("Fuentes", S_CELL_B), P("Ciclo de Sprints · Plan de Trabajo · Compendio de Memoria (E.T.A.P.A.)", S_CELL)],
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
    E.append(P("Este documento presenta el flujo de interfaz y los pantallazos de la SPA de Tec Data. Cada pantalla se "
               "describe con su ruta, propósito, elementos de interfaz, modelo de datos y trazabilidad a los requisitos "
               "funcionales (RF) y sprints. Se incluyen 25 pantallas: 16 del catálogo base y 9 adicionales que cubren "
               "requisitos funcionales adicionales (búsqueda global, estado de fuentes, recuperación de contraseña, "
               "nueva regla de alerta, vista previa de reporte, CRM de leads, publicaciones Meta, modo oscuro y aviso de "
               "riesgo y licencia).", S_BODY))
    E.append(PageBreak())

    # ---------- 1. Contexto y referencias visuales ----------
    E.append(P("1. Contexto y referencias visuales", S_H1))
    E.append(P("El diseño se apoya en patrones de interfaces analógicas y en fuentes oficiales consultadas el 19 de "
               "diciembre de 2026. Se priorizaron sistemas de componentes accesibles, diseño mobile-first y gráficas "
               "financieras interactivas.", S_BODY))
    fuentes = [
        ("shadcn/ui (docs)", "Componentes accesibles y composables: Card, Input, Dialog, Table, Badge"),
        ("Tailwind CSS · Responsive design", "Breakpoints sm/md/lg/xl/2xl y enfoque mobile-first"),
        ("Tailwind CSS · Theme variables", "@theme como API de design tokens"),
        ("Nielsen Norman Group · 10 heurísticas", "Visibilidad del estado, consistencia, prevención de errores y diseño minimalista"),
        ("ApexCharts", "Gráficas de series temporales, velas y tableros financieros"),
        ("W3C · WCAG 2.2 Quick Reference", "Accesibilidad AA, etiquetas, foco y mensajes de estado"),
        ("Lucide React", "Iconografía SVG consistente y accesible"),
        ("Linear Method", "Enfoque en calidad, alcance reducido y momentum de producto"),
    ]
    data = [[P("Fuente", S_CELL_H), P("Aporte visual / UX", S_CELL_H)]]
    for f_, a in fuentes:
        data.append([P(f_, S_CELL_B), P(a, S_CELL)])
    t = Table(data, colWidths=[5.5*cm, CONTENT_W-5.5*cm], repeatRows=1)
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
    E.append(Spacer(1, 5*mm))
    E.append(P("Principios adoptados:", S_BODY))
    for b in ["<b>SPA con una sola carga inicial y navegación por rutas</b>; sin recargas completas.",
              "<b>Minimalismo:</b> cada pantalla muestra solo la información necesaria para su objetivo.",
              "<b>Mobile-first:</b> la versión móvil se diseña primero y se amplía en breakpoints.",
              "<b>Estados visibles:</b> en vivo, conectando, sin clave y error siempre etiquetados.",
              "<b>Accesibilidad AA:</b> contraste, foco visible, nombres accesibles y mensajes de estado.",
              "<b>Determinismo visual:</b> mismos tokens, componentes e iconos en todas las pantallas."]:
        E.append(P("• " + b, S_BULLET))
    E.append(PageBreak())

    # ---------- 2. Mapa del flujo ----------
    E.append(P("2. Mapa del flujo de pantallas", S_H1))
    E.append(P("El recorrido parte del acceso y la verificación, continúa con la visión ejecutiva y se ramifica en los "
               "módulos de negocio. El orden respeta el valor para el gestor y coincide con la priorización de los "
               "sprints del plan.", S_BODY))
    E.append(Spacer(1, 3*mm))
    # Diagrama simplificado del flujo
    flujo_map = [
        ("Acceso (/login)", "Verificación 2FA", "Panel principal"),
        ("Panel principal", "Mercado", "Carteras"),
        ("Mercado", "Detalle de activo", "Clientes"),
        ("Detalle de activo", "Nueva regla de alerta", "Reportes"),
        ("Carteras", "Detalle de cartera", "Nuevo movimiento"),
        ("Detalle de cartera", "Vista previa de reporte", "CRM de leads"),
        ("Alertas", "Estado de fuentes", "Auditoría"),
        ("Búsqueda global", "Recuperación de contraseña", "Preferencias"),
        ("Publicaciones", "Modo oscuro", "Aviso de riesgo"),
    ]
    data = [[P("Módulo", S_CELL_H), P("Ramas principales", S_CELL_H)]]
    for modulo, r1, r2 in flujo_map:
        data.append([P(modulo, S_CELL_B), P(f"{r1} → {r2}", S_CELL)])
    t = Table(data, colWidths=[5.0*cm, CONTENT_W-5.0*cm], repeatRows=1)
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
    E.append(PageBreak())

    # ---------- 3. Catálogo de pantallazos ----------
    E.append(P("3. Catálogo de pantallazos", S_H1))
    E.append(P("Cada entrada sigue una estructura fija: número, nombre, ruta, propósito, elementos de interfaz, modelo "
               "de datos, trazabilidad y nota de consistencia. Las imágenes son capturas simuladas generadas de forma "
               "determinista con el mismo sistema de diseño.", S_BODY))

    pantallas = [
        ("01_acceso.png", "3.1 · Acceso", "/login", "RF-04 · S3",
         "Autenticar al usuario y preparar la sesión segura.",
         "Panel de marca con gráfica; formulario de correo y contraseña; opción «recordar sesión»; acceso SSO; aviso de MFA.",
         "LoginRequest { email, password, remember }"),
        ("02_verificacion_dos_pasos.png", "3.2 · Verificación en dos pasos", "/login/verify", "RF-04 · S3",
         "Validar identidad con código TOTP de 6 dígitos.",
         "Six OTP inputs; botón de verificación; reenvío de código; aviso de seguridad.",
         "MfaChallenge { challenge_id, code }"),
        ("03_panel_principal.png", "3.3 · Panel principal", "/panel", "RF-01, RF-02, RF-03, RF-11 · S1 / S4",
         "Visión ejecutiva del mercado y de las carteras del gestor.",
         "Cuatro KPIs; gráfico de velas con selector de tipo y rango; donut de asignación; tarjetas de 14 activos con sparkline.",
         "QuoteBatch, PortfolioSummary, DashboardStats"),
        ("04_mercado.png", "3.4 · Mercado", "/mercado", "RF-01, RF-03, RF-11 · S1 / S4",
         "Consultar y filtrar cotizaciones con procedencia visible.",
         "Chips de categoría; buscador; tabla con precio, variación, sparkline y fuente; badge de estado.",
         "Quote { symbol, price, change_pct, provider, fetched_at }"),
        ("05_detalle_activo.png", "3.5 · Detalle de activo", "/mercado/:symbol", "RF-02, RF-12 · S1 / S6",
         "Analizar un instrumento y crear alertas sobre él.",
         "Cabecera de precio; gráfico de velas; tarjetas OHLC y volumen; lista de alertas relacionadas.",
         "QuoteDetail, AlertRule"),
        ("06_clientes.png", "3.6 · Clientes", "/clientes", "RF-06 · S3",
         "Localizar fichas, revisar KYC y perfil de riesgo.",
         "Buscador; filtros de estado; tabla con documento, correo, perfil, KYC y estado; botón «Nuevo cliente».",
         "Client { id, document, risk_profile, kyc_status }"),
        ("07_nuevo_cliente.png", "3.7 · Nuevo cliente", "/clientes/nuevo", "RF-06 · S3",
         "Registrar un cliente con KYC y consentimiento.",
         "Formulario de datos; selector de perfil de riesgo; carga de documentos; checkbox de consentimiento; panel de resumen.",
         "ClientCreate { names, document, email, risk_profile, kyc_files, consent }"),
        ("08_carteras.png", "3.8 · Carteras", "/carteras", "RF-07, RF-09 · S5",
         "Comparar carteras, valoración y asignación.",
         "Tarjetas de cartera con donut de asignación; KPIs de valor y rentabilidad; tabla de posiciones principales.",
         "Portfolio { objective, benchmark, holdings[], market_value, pnl }"),
        ("09_detalle_cartera.png", "3.9 · Detalle de cartera", "/carteras/:id", "RF-07, RF-08, RF-09 · S5",
         "Supervisar posiciones, evolución y distribución de una cartera.",
         "KPIs de valor, P&L y efectivo; gráfico de evolución; donut; tabla de posiciones con precio medio y último.",
         "Holding { asset_id, quantity, avg_price, last_price, value }"),
        ("10_nuevo_movimiento.png", "3.10 · Nuevo movimiento", "/carteras/:id/movimientos/nuevo", "RF-08 · S5",
         "Registrar compras, ventas, dividendos o comisiones con confirmación.",
         "Modal con selección de cartera, tipo, activo, cantidad, precio y comisión; importe estimado; checkbox de revisión.",
         "TransactionCreate { portfolio_id, type, asset_id, quantity, price, fee }"),
        ("11_reportes.png", "3.11 · Reportes", "/reportes", "RF-14, RF-15 · S6",
         "Generar y descargar informes PDF/CSV por periodo y cartera.",
         "Filtros de periodo, cartera y formato; botón de generación; lista de reportes con estado; gráfica de tiempos.",
         "ReportRequest { period, portfolio_id, format }"),
        ("12_alertas.png", "3.12 · Alertas", "/alertas", "RF-12, RF-13 · S6",
         "Definir reglas y revisar disparos recientes.",
         "Tabla de reglas con condición, canal y estado; vista previa de nueva regla; historial de eventos.",
         "AlertRule { asset_id, condition, threshold, channel, enabled }"),
        ("13_auditoria_integraciones.png", "3.13 · Auditoría e integraciones", "/auditoria", "RF-18, RF-19 · S7",
         "Rastrear acciones sensibles y supervisar fuentes.",
         "Tabs; tabla de bitácora con actor, acción, tabla y resultado; tarjetas de estado de integraciones.",
         "AuditLog { actor_id, action, table_name, record_id, at }"),
        ("14_preferencias.png", "3.14 · Preferencias", "/ajustes", "RF-22, RF-23, RF-24 · S3 / S7",
         "Configurar perfil, seguridad, umbrales y apariencia.",
         "Datos de usuario; estado MFA; umbrales de alerta; tema e idioma; opciones de accesibilidad; aviso legal.",
         "UserPreferences { thresholds, theme, language, a11y }"),
        ("15_panel_movil.png", "3.15 · Panel móvil", "/panel (390 px)", "RF-01, RF-02, RF-03, RF-21 · S1 / S2",
         "Adaptar la visión ejecutiva a pantalla pequeña.",
         "Cabecera compacta; buscador; KPIs en tarjeta; gráfico; chips de filtro; lista de cotizaciones; barra inferior.",
         "DashboardStats (responsive)"),
        ("16_clientes_movil.png", "3.16 · Clientes móvil", "/clientes (390 px)", "RF-06, RF-21 · S3 / S2",
         "Consultar fichas de cliente en móvil.",
         "Lista de clientes con badge KYC; buscador; botón de alta; navegación inferior.",
         "Client (responsive)"),
        ("17_busqueda_global.png", "3.17 · Búsqueda global", "/buscar", "RF-20 · S7",
         "Buscar clientes, activos y movimientos con resultados instantáneos agrupados por tipo de entidad.",
         "Buscador destacado; resultados por categoría (clientes, activos, movimientos); pills de estado.",
         "SearchResult { type, entity, match, relevance }"),
        ("18_estado_fuentes.png", "3.18 · Estado de fuentes", "/fuentes", "RF-10, RF-11 · S4",
         "Conectividad y latencia de proveedores de datos de mercado.",
         "Estado general; tabla de proveedores con nombre, tipo, estado, latencia y modo de datos.",
         "ProviderStatus { name, type, status, latency_ms, mode }"),
        ("19_recuperacion_contrasena.png", "3.19 · Recuperación de contraseña", "/login/recuperar", "RF-04 · S3",
         "Restablecer acceso mediante envío de enlace válido por tiempo limitado al correo del usuario.",
         "Formulario de correo; botón de envío; aviso de validez del enlace y advertencia de seguridad.",
         "PasswordResetRequest { email }"),
        ("20_nueva_regla_alerta.png", "3.20 · Nueva regla de alerta", "/alertas/nueva", "RF-12 · S6",
         "Definir condición, umbral y canal de notificación para una nueva regla.",
         "Formulario de activo, condición, umbral, canal, frecuencia y vigencia; resumen de regla activa.",
         "AlertRuleCreate { asset_id, condition, threshold, channel, enabled }"),
        ("21_vista_previa_reporte.png", "3.21 · Vista previa de reporte", "/reportes/:id/preview", "RF-14 · S6",
         "Previsualizar el reporte generado antes de descargar o enviar por correo.",
         "Área de preview simulada; resumen de posiciones; botones de descarga y envío por correo.",
         "ReportPreview { report_id, format, generated_at, size_kb }"),
        ("22_crm_leads.png", "3.22 · CRM de leads", "/leads", "RF-16 · S6",
         "Captación y seguimiento de clientes potenciales.",
         "KPIs de leads; tabla de pipeline con lead, empresa, estado, valor estimado, último contacto y gestor.",
         "Lead { id, name, company, status, estimated_value, last_contact, owner }"),
        ("23_publicaciones.png", "3.23 · Publicaciones", "/publicaciones", "RF-17 · S6",
         "Programar contenidos en redes sociales mediante Meta Graph API.",
         "Estado de integración Meta; formulario de texto, fecha, canal y adjunto multimedia; lista de publicaciones programadas.",
         "PublicationCreate { text, channel, scheduled_at, media }"),
        ("24_modo_oscuro.png", "3.24 · Modo oscuro", "/ajustes/tema", "RF-22 · S7",
         "Vista de la interfaz en tema oscuro con variantes dark de las clases Tailwind.",
         "Tarjetas, donut y tabla de clases claro/oscuro; vista previa de tarjeta de activo en tema oscuro.",
         "ThemePreference { theme: light|dark }"),
        ("25_aviso_riesgo_licencia.png", "3.25 · Aviso de riesgo y licencia", "/aviso-riesgo", "RF-22 · S7",
         "Información legal y de cumplimiento de datos de mercado.",
         "Aviso de riesgo visible; tabla de proveedores y estado de licencia; modos de datos (en vivo / caché / fallback / error).",
         "RiskDisclaimer { disclaimer_text, license_status, data_mode }"),
    ]

    for archivo, nombre, ruta, traz, proposito, elementos, modelo in pantallas:
        bloque = [P(nombre, S_H2)]
        img_path = os.path.join(IMG_DIR, archivo)
        if os.path.exists(img_path):
            bloque.append(img(img_path, CONTENT_W, 150*mm))
        bloque.append(P(f"<b>Ruta:</b> {ruta}   <b>Trazabilidad:</b> {traz}", S_BODY))
        bloque.append(P("<b>Propósito:</b> " + proposito, S_BODY))
        bloque.append(P("<b>Elementos de interfaz:</b> " + elementos, S_BODY))
        bloque.append(P("<b>Modelo / payload:</b> " + modelo, S_BODY))
        E.append(KeepTogether(bloque))
        E.append(Spacer(1, 4*mm))

    E.append(PageBreak())

    # ---------- 4. Matriz de trazabilidad ----------
    E.append(P("4. Matriz de trazabilidad: pantalla ↔ requisito ↔ sprint", S_H1))
    E.append(P("Para pasar de un requisito RF a una pantalla, usar esta matriz; para pasar de una pantalla a sus pruebas, "
               "consultar la matriz RF → Prueba del documento Ciclo de Sprints.", S_BODY))
    data = [[P("#", S_CELL_H), P("Pantalla", S_CELL_H), P("RF", S_CELL_H), P("Sprint", S_CELL_H), P("Ruta", S_CELL_H)]]
    filas = [
        ("1", "Acceso", "RF-04", "S3", "/login"),
        ("2", "Verificación en dos pasos", "RF-04", "S3", "/login/verify"),
        ("3", "Panel principal", "RF-01, RF-02, RF-03, RF-11", "S1 / S4", "/panel"),
        ("4", "Mercado", "RF-01, RF-03, RF-11", "S1 / S4", "/mercado"),
        ("5", "Detalle de activo", "RF-02, RF-12", "S1 / S6", "/mercado/:symbol"),
        ("6", "Clientes", "RF-06", "S3", "/clientes"),
        ("7", "Nuevo cliente", "RF-06", "S3", "/clientes/nuevo"),
        ("8", "Carteras", "RF-07, RF-09", "S5", "/carteras"),
        ("9", "Detalle de cartera", "RF-07, RF-08, RF-09", "S5", "/carteras/:id"),
        ("10", "Nuevo movimiento", "RF-08", "S5", "/carteras/:id/movimientos/nuevo"),
        ("11", "Reportes", "RF-14, RF-15", "S6", "/reportes"),
        ("12", "Alertas", "RF-12, RF-13", "S6", "/alertas"),
        ("13", "Auditoría e integraciones", "RF-18, RF-19", "S7", "/auditoria"),
        ("14", "Preferencias", "RF-22, RF-23, RF-24", "S3 / S7", "/ajustes"),
        ("15", "Panel móvil", "RF-01, RF-02, RF-03, RF-21", "S1 / S2", "/panel (390 px)"),
        ("16", "Clientes móvil", "RF-06, RF-21", "S3 / S2", "/clientes (390 px)"),
        ("17", "Búsqueda global", "RF-20", "S7", "/buscar"),
        ("18", "Estado de fuentes", "RF-10, RF-11", "S4", "/fuentes"),
        ("19", "Recuperación de contraseña", "RF-04", "S3", "/login/recuperar"),
        ("20", "Nueva regla de alerta", "RF-12", "S6", "/alertas/nueva"),
        ("21", "Vista previa de reporte", "RF-14", "S6", "/reportes/:id/preview"),
        ("22", "CRM de leads", "RF-16", "S6", "/leads"),
        ("23", "Publicaciones", "RF-17", "S6", "/publicaciones"),
        ("24", "Modo oscuro", "RF-22", "S7", "/ajustes/tema"),
        ("25", "Aviso de riesgo y licencia", "RF-22", "S7", "/aviso-riesgo"),
    ]
    for n, pant, rf, spr, ruta in filas:
        data.append([P(n, S_CELL_B), P(pant, S_CELL), P(rf, S_CELL), P(spr, S_CELL), P(ruta, S_CELL)])
    t = Table(data, colWidths=[0.9*cm, 3.6*cm, 4.4*cm, 1.8*cm, CONTENT_W-0.9*cm-3.6*cm-4.4*cm-1.8*cm], repeatRows=1)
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

    # ---------- 5. Consistencia ----------
    E.append(P("5. Consistencia y patrones", S_H1))
    patrones = [
        ("Color", "Azul petróleo para navegación y texto; dorado para acento; teal para acciones; verde/rojo para variaciones."),
        ("Tipografía", "SF Pro / Inter en UI; monospace para cifras; jerarquía 19/13/11/9 px."),
        ("Componentes", "Card, Badge, Button, Input, Table, Modal y Sidebar con radios y bordes idénticos."),
        ("Iconografía", "Lucide, trazo 1.6, 16–18 px, siempre con etiqueta accesible."),
        ("Estados", "En vivo (verde), conectando (dorado), sin credencial (rojo) y error."),
        ("Gráficas", "Velas para cotizaciones, sparklines en tarjetas, donut para asignación."),
        ("Formularios", "Etiqueta visible, valor de ejemplo, confirmación y opción de cancelar."),
        ("Accesibilidad", "Contraste AA, foco visible, orden de tabulación y mensajes de estado."),
        ("Modo oscuro", "Variantes dark de clases Tailwind con contraste AA mantenido."),
    ]
    data = [[P("Patrón", S_CELL_H), P("Regla aplicada en los pantallazos", S_CELL_H)]]
    for p_, r in patrones:
        data.append([P(p_, S_CELL_B), P(r, S_CELL)])
    t = Table(data, colWidths=[3.5*cm, CONTENT_W-3.5*cm], repeatRows=1)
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

    E.append(Spacer(1, 7*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(P("Fin del documento · Flujo de interfaz de Tec Data · v1.1 · 19 de diciembre de 2026", S_CAPTION))

    doc.build(E)
    print("PDF generado:", path)

pdf_flujo_interface()
print("Hecho PDF Flujo Interface TecData")
