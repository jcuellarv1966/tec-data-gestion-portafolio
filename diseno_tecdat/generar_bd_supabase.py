# -*- coding: utf-8 -*-
"""
Genera el PDF de diseño de base de datos Supabase para Tec Data.
Incluye: tablas, columnas, tipos, PK/FK, índices, políticas RLS, vistas y consultas ejemplo.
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
TEC_BG    = colors.HexColor("#f8fafc")
TEC_WARN  = colors.HexColor("#f59e0b")

PAGE_W, PAGE_H = A4
MARGEN = 15*mm
CONTENT_W = PAGE_W - 2*MARGEN

def st(name, **kw):
    base = dict(fontName="Helvetica", fontSize=9, leading=12.5, textColor=TEC_TEXT, alignment=TA_JUSTIFY)
    base.update(kw)
    return ParagraphStyle(name, **base)

S_TITLE   = st("title", fontName="Helvetica-Bold", fontSize=20, leading=26, textColor=TEC_PRI, alignment=TA_LEFT)
S_SUB     = st("sub", fontSize=11, leading=15, textColor=TEC_MUT, alignment=TA_LEFT)
S_H1      = st("h1", fontName="Helvetica-Bold", fontSize=13, leading=17, textColor=TEC_PRI, spaceBefore=14, spaceAfter=6, alignment=TA_LEFT)
S_H2      = st("h2", fontName="Helvetica-Bold", fontSize=10.5, leading=14, textColor=TEC_TEXT, spaceBefore=10, spaceAfter=4, alignment=TA_LEFT)
S_BODY    = st("body")
S_CODE    = st("code", fontName="Courier", fontSize=7.5, leading=10, textColor=TEC_PRI, alignment=TA_LEFT)
S_CELL    = st("cell", fontSize=7.5, leading=9.5, textColor=TEC_TEXT, alignment=TA_LEFT)
S_CELL_B  = st("cellb", fontName="Helvetica-Bold", fontSize=7.5, leading=9.5, textColor=TEC_PRI, alignment=TA_LEFT)
S_CELL_H  = st("cellh", fontName="Helvetica-Bold", fontSize=8, leading=10, textColor=colors.white, alignment=TA_LEFT)
S_CAPTION = st("caption", fontSize=8.5, leading=11, textColor=TEC_MUT, alignment=TA_CENTER, spaceBefore=2, spaceAfter=6)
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
    canv.drawRightString(PAGE_W-MARGEN, PAGE_H-8*mm, "Diseño de Base de Datos Supabase")
    canv.setStrokeColor(TEC_BORD)
    canv.setLineWidth(0.5)
    canv.line(MARGEN, 13*mm, PAGE_W-MARGEN, 13*mm)
    canv.setFillColor(TEC_MUT)
    canv.setFont("Helvetica", 7.5)
    canv.drawString(MARGEN, 8.5*mm, "Modelo de datos · Tablas · RLS · Vistas · Índices · v1.0 · 19 de diciembre de 2026")
    canv.drawRightString(PAGE_W-MARGEN, 8.5*mm, f"Página {doc.page}")
    canv.restoreState()

def pdf_bd_supabase():
    path = os.path.join(OUT_DIR, "Diseño_Base_de_Datos_Supabase_TecData.pdf")
    doc = BaseDocTemplate(path, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18*mm, bottomMargin=16*mm,
                          title="Diseño Base de Datos Supabase - Tec Data",
                          author="Tec Data - Diseño BD")
    frame = Frame(MARGEN, 16*mm, CONTENT_W, PAGE_H-34*mm, id="f")
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame], onPage=cabecera_pie)])

    E = []

    # ========== PORTADA ==========
    E.append(Spacer(1, 20*mm))
    banda = Table([[P("DISEÑO DE BASE DE DATOS", st("bt", fontName="Helvetica-Bold", fontSize=24, leading=30, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Supabase · PostgreSQL · Tec Data", st("bs", fontSize=12, leading=16, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))],
                   [P("Tablas, columnas, relaciones, políticas RLS, vistas e índices del sistema de gestión integral de activos financieros",
                      st("bt2", fontName="Helvetica-Bold", fontSize=13, leading=18, textColor=colors.white, alignment=TA_LEFT))],
                   [P("React 19 + Vite 8 + Tailwind 4 · Supabase Auth/RLS/Realtime · v1.0 · 19 de diciembre de 2026",
                      st("bt3", fontSize=9, leading=13, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))]],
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
        [P("Motor", S_CELL_B), P("PostgreSQL 15+ (Supabase)", S_CELL)],
        [P("Auth", S_CELL_B), P("Supabase Auth (JWT, correo/contraseña, MFA TOTP)", S_CELL)],
        [P("Seguridad", S_CELL_B), P("Row Level Security (RLS) en todas las tablas", S_CELL)],
        [P("Tablas núcleo", S_CELL_B), P("14 tablas: profiles, clients, accounts, assets, quotes, portfolios, holdings, transactions, alerts, alert_events, reports, integrations, audit_log, notification_queue", S_CELL)],
        [P("Requisitos funcionales", S_CELL_B), P("RF-01 a RF-24 · 8 sprints · 16 semanas", S_CELL)],
        [P("Accesibilidad", S_CELL_B), P("WCAG 2.2 nivel AA (interfaz)", S_CELL)],
        [P("Pantallas documentadas", S_CELL_B), P("25 pantallas de escritorio y móvil", S_CELL)],
        [P("Elaborado", S_CELL_B), P("19 de diciembre de 2026", S_CELL)],
    ], colWidths=[4.0*cm, CONTENT_W-4.0*cm])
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
    E.append(PageBreak())

    # ========== 1. RESUMEN ==========
    E.append(P("1. Resumen del modelo de datos", S_H1))
    E.append(P("La base de datos de Tec Data está modelada en PostgreSQL sobre Supabase. Todas las tablas tienen RLS habilitado "
               "(invariante I-01). El servicio <b>service_role</b> solo se usa en Edge Functions, nunca en el cliente (invariante I-02). "
               "Los importes monetarios usan tipo <code>numeric</code> (cadenas/Decimal en JSON) para evitar pérdida por float (invariante I-04). "
               "Los timestamps son UTC ISO-8601 (invariante I-05).", S_BODY))
    E.append(Spacer(1, 3*mm))

    resumen = [
        ("profiles", "Perfiles de usuario (extiende auth.users)", "auth.users", "1", "profiles.id = auth.users.id"),
        ("clients", "Clientes del gestor (KYC, perfil de riesgo)", "profiles", "N:1", "clients.profile_id → profiles.id"),
        ("accounts", "Cuentas de cartera por cliente", "clients", "N:1", "accounts.client_id → clients.id"),
        ("assets", "Catálogo de 14 activos financieros", "—", "1", "catálogo maestro"),
        ("quotes", "Cotizaciones en vivo/caché/fallback", "assets", "N:1", "quotes.asset_id → assets.id"),
        ("portfolios", "Carteras de inversión", "clients", "N:1", "portfolios.client_id → clients.id"),
        ("holdings", "Posiciones por cartera y activo", "portfolios, assets", "N:1, N:1", "holdings.portfolio_id, holdings.asset_id"),
        ("transactions", "Movimientos (compra, venta, dividendo, comisión)", "portfolios, assets", "N:1, N:1", "transactions.portfolio_id, transactions.asset_id"),
        ("alerts", "Reglas de alerta por precio/variación/volatilidad", "profiles, assets", "N:1, N:1", "alerts.profile_id, alerts.asset_id"),
        ("alert_events", "Disparos de alertas", "alerts", "N:1", "alert_events.alert_id → alerts.id"),
        ("reports", "Reportes generados (PDF/CSV)", "profiles, portfolios", "N:1, N:1", "reports.profile_id, reports.portfolio_id"),
        ("integrations", "Estado de integraciones y proveedores", "profiles", "N:1", "integrations.profile_id → profiles.id"),
        ("audit_log", "Bitácora de auditoría (actor, acción, tabla, registro)", "profiles", "N:1", "audit_log.actor_id → profiles.id"),
        ("notification_queue", "Cola de notificaciones (correo/in-app)", "profiles", "N:1", "notification_queue.profile_id → profiles.id"),
    ]
    data = [[P("Tabla", S_CELL_H), P("Descripción", S_CELL_H), P("Relación", S_CELL_H), P("Card.", S_CELL_H), P("Clave foránea", S_CELL_H)]]
    for nombre, desc, ref, card, fk in resumen:
        data.append([P(nombre, S_CELL_B), P(desc, S_CELL), P(ref, S_CELL), P(card, S_CELL), P(fk, S_CELL)])
    E.append(tabla_estandar(data, [2.6*cm, 5.2*cm, 2.6*cm, 1.6*cm, 5.0*cm]))
    E.append(PageBreak())

    # ========== 2. TABLAS DETALLADAS ==========
    E.append(P("2. Estructura detallada de tablas", S_H1))

    tablas = [
        ("2.1 profiles", [
            ("id", "uuid", "PK", "references auth.users NOT NULL", "Identificador del usuario autenticado"),
            ("email", "text", "", "NOT NULL", "Correo del usuario"),
            ("full_name", "text", "", "", "Nombre completo"),
            ("role", "text", "", "DEFAULT 'cliente'", "admin | gestor | analista | cliente"),
            ("phone", "text", "", "", "Teléfono"),
            ("country", "text", "", "", "País de residencia"),
            ("created_at", "timestamptz", "", "DEFAULT now()", "Fecha de creación"),
            ("updated_at", "timestamptz", "", "DEFAULT now()", "Última actualización"),
        ]),
        ("2.2 clients", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", "Identificador del cliente"),
            ("profile_id", "uuid", "FK", "references profiles(id) NOT NULL", "Perfil de usuario asociado"),
            ("document", "text", "", "NOT NULL", "DNI / Pasaporte"),
            ("email", "text", "", "NOT NULL", "Correo del cliente"),
            ("risk_profile", "text", "", "DEFAULT 'moderado'", "conservador | moderado | agresivo"),
            ("kyc_status", "text", "", "DEFAULT 'pendiente'", "pendiente | verificado | rechazado"),
            ("kyc_documents", "text[]", "", "", "Rutas de documentos en Storage"),
            ("consent", "boolean", "", "DEFAULT false", "Consentimiento tratamiento de datos"),
            ("created_at", "timestamptz", "", "DEFAULT now()", ""),
        ]),
        ("2.3 accounts", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", "Identificador de cuenta"),
            ("client_id", "uuid", "FK", "references clients(id) NOT NULL", "Cliente propietario"),
            ("name", "text", "", "NOT NULL", "Nombre de la cuenta/cartera"),
            ("currency", "text", "", "DEFAULT 'USD'", "Moneda base ISO-4217"),
            ("created_at", "timestamptz", "", "DEFAULT now()", ""),
        ]),
        ("2.4 assets", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", "Identificador del activo"),
            ("symbol", "text", "", "NOT NULL UNIQUE", "Símbolo del activo (XAU/USD, AAPL...)"),
            ("name", "text", "", "NOT NULL", "Nombre del activo"),
            ("category", "text", "", "", "materias-primas | cripto | indices | acciones"),
            ("decimals", "smallint", "", "DEFAULT 2", "Decimales para cotización"),
            ("volatility", "numeric", "", "DEFAULT 0", "Volatilidad referencia %"),
            ("is_simulated", "boolean", "", "DEFAULT false", "Serie determinista de respaldo"),
            ("created_at", "timestamptz", "", "DEFAULT now()", ""),
        ]),
    ]
    for nombre, filas in tablas:
        data = [[P("Columna", S_CELL_H), P("Tipo", S_CELL_H), P("Restricción", S_CELL_H), P("Comentario", S_CELL_H)]]
        for c_, t_, r_, f_, desc in filas:
            data.append([P(c_, S_CELL_B), P(t_, S_CODE), P(r_, S_CODE), P(desc, S_CELL)])
        E.append(P(nombre, S_H2))
        E.append(tabla_estandar(data, [2.6*cm, 2.2*cm, 3.2*cm, 9.0*cm]))
        E.append(Spacer(1, 3*mm))

    E.append(PageBreak())

    tablas2 = [
        ("2.5 quotes", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", ""),
            ("asset_id", "uuid", "FK", "references assets(id) NOT NULL", ""),
            ("provider", "text", "", "NOT NULL", "gold_api | binance | twelve_data | alpha_vantage | simulated"),
            ("status", "text", "", "NOT NULL", "live | cached | fallback | error"),
            ("price", "numeric", "", "NOT NULL", "Precio (cadenas/Decimal en JSON)"),
            ("currency", "text", "", "DEFAULT 'USD'", ""),
            ("change_pct", "numeric", "", "", "Variación 24h %"),
            ("fetched_at", "timestamptz", "", "DEFAULT now()", "Momento de captura UTC"),
            ("is_simulated", "boolean", "", "DEFAULT false", "Dato de simulación"),
        ]),
        ("2.6 portfolios", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", ""),
            ("client_id", "uuid", "FK", "references clients(id) NOT NULL", ""),
            ("name", "text", "", "NOT NULL", "Nombre de la cartera"),
            ("objective", "numeric", "", "", "Valor objetivo"),
            ("benchmark", "text", "", "", "Activo de referencia (SPX...)"),
            ("created_at", "timestamptz", "", "DEFAULT now()", ""),
        ]),
        ("2.7 holdings", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", ""),
            ("portfolio_id", "uuid", "FK", "references portfolios(id) NOT NULL", ""),
            ("asset_id", "uuid", "FK", "references assets(id) NOT NULL", ""),
            ("quantity", "numeric", "", "NOT NULL", "Cantidad poseída"),
            ("avg_price", "numeric", "", "NOT NULL", "Precio promedio de compra"),
        ]),
        ("2.8 transactions", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", ""),
            ("portfolio_id", "uuid", "FK", "references portfolios(id) NOT NULL", ""),
            ("asset_id", "uuid", "FK", "references assets(id) NOT NULL", ""),
            ("type", "text", "", "NOT NULL", "compra | venta | dividendo | comision"),
            ("quantity", "numeric", "", "NOT NULL", ""),
            ("price", "numeric", "", "NOT NULL", "Precio de ejecución"),
            ("fee", "numeric", "", "DEFAULT 0", "Comisión"),
            ("executed_at", "timestamptz", "", "DEFAULT now()", ""),
        ]),
    ]
    for nombre, filas in tablas2:
        data = [[P("Columna", S_CELL_H), P("Tipo", S_CELL_H), P("Restricción", S_CELL_H), P("Comentario", S_CELL_H)]]
        for c_, t_, r_, f_, desc in filas:
            data.append([P(c_, S_CELL_B), P(t_, S_CODE), P(r_, S_CODE), P(desc, S_CELL)])
        E.append(P(nombre, S_H2))
        E.append(tabla_estandar(data, [2.6*cm, 2.2*cm, 3.2*cm, 9.0*cm]))
        E.append(Spacer(1, 3*mm))

    E.append(PageBreak())

    tablas3 = [
        ("2.9 alerts", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", ""),
            ("profile_id", "uuid", "FK", "references profiles(id) NOT NULL", ""),
            ("asset_id", "uuid", "FK", "references assets(id) NOT NULL", ""),
            ("condition", "text", "", "NOT NULL", "precio > | precio < | variación > | volatilidad >"),
            ("threshold", "numeric", "", "NOT NULL", "Umbral de disparo"),
            ("channel", "text", "", "DEFAULT 'in-app'", "correo | in-app | correo+in-app"),
            ("enabled", "boolean", "", "DEFAULT true", "Regla activa"),
            ("created_at", "timestamptz", "", "DEFAULT now()", ""),
        ]),
        ("2.10 alert_events", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", ""),
            ("alert_id", "uuid", "FK", "references alerts(id) NOT NULL", ""),
            ("triggered_at", "timestamptz", "", "DEFAULT now()", ""),
            ("value_at_trigger", "numeric", "", "", "Valor del activo al disparar"),
            ("notified", "boolean", "", "DEFAULT false", "Ya se notificó"),
        ]),
        ("2.11 reports", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", ""),
            ("profile_id", "uuid", "FK", "references profiles(id) NOT NULL", ""),
            ("portfolio_id", "uuid", "FK", "references portfolios(id) NOT NULL", ""),
            ("format", "text", "", "NOT NULL", "pdf | csv"),
            ("file_path", "text", "", "", "Ruta en Supabase Storage"),
            ("generated_at", "timestamptz", "", "DEFAULT now()", ""),
        ]),
        ("2.12 integrations", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", ""),
            ("profile_id", "uuid", "FK", "references profiles(id) NOT NULL", ""),
            ("provider", "text", "", "NOT NULL", "supabase | gold_api | binance | twelve_data | meta_graph"),
            ("status", "text", "", "DEFAULT 'configurado'", "conectada | sin_credenciales | configurada"),
            ("last_sync", "timestamptz", "", "", "Última sincronización"),
        ]),
        ("2.13 audit_log", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", ""),
            ("actor_id", "uuid", "FK", "references profiles(id) NOT NULL", ""),
            ("action", "text", "", "NOT NULL", "Tipo de acción"),
            ("table_name", "text", "", "NOT NULL", "Tabla afectada"),
            ("record_id", "text", "", "", "ID del registro afectado"),
            ("created_at", "timestamptz", "", "DEFAULT now()", ""),
        ]),
        ("2.14 notification_queue", [
            ("id", "uuid", "PK", "DEFAULT gen_random_uuid()", ""),
            ("profile_id", "uuid", "FK", "references profiles(id) NOT NULL", ""),
            ("type", "text", "", "NOT NULL", "correo | in-app"),
            ("subject", "text", "", "", "Asunto"),
            ("body", "text", "", "", "Cuerpo del mensaje"),
            ("sent_at", "timestamptz", "", "", "Fecha de envío"),
            ("status", "text", "", "DEFAULT 'pendiente'", "pendiente | enviado | fallido"),
        ]),
    ]
    for nombre, filas in tablas3:
        data = [[P("Columna", S_CELL_H), P("Tipo", S_CELL_H), P("Restricción", S_CELL_H), P("Comentario", S_CELL_H)]]
        for c_, t_, r_, f_, desc in filas:
            data.append([P(c_, S_CELL_B), P(t_, S_CODE), P(r_, S_CODE), P(desc, S_CELL)])
        E.append(P(nombre, S_H2))
        E.append(tabla_estandar(data, [2.6*cm, 2.2*cm, 3.2*cm, 9.0*cm]))
        E.append(Spacer(1, 3*mm))

    E.append(PageBreak())

    # ========== 3. ÍNDICES ==========
    E.append(P("3. Índices", S_H1))
    indices = [
        ("quotes_asset_fetched", "quotes", "(asset_id, fetched_at DESC)", "Consultas de histórico por activo"),
        ("quotes_asset_provider", "quotes", "(asset_id, provider)", "Último precio por proveedor"),
        ("holdings_portfolio_asset", "holdings", "(portfolio_id, asset_id)", "Posición por cartera-activo (UNIQUE)"),
        ("transactions_portfolio", "transactions", "(portfolio_id, executed_at DESC)", "Historial de movimientos"),
        ("alerts_profile_enabled", "alerts", "(profile_id, enabled)", "Alertas activas por usuario"),
        ("alert_events_alert", "alert_events", "(alert_id, triggered_at DESC)", "Historial de disparos"),
        ("audit_log_actor_table", "audit_log", "(actor_id, table_name, created_at DESC)", "Auditoría por actor"),
        ("notification_queue_status", "notification_queue", "(status, sent_at)", "Cola de envío"),
        ("clients_profile", "clients", "(profile_id)", "Búsqueda cliente por perfil"),
        ("assets_symbol", "assets", "(symbol)", "Búsqueda rápida de activo"),
    ]
    data = [[P("Índice", S_CELL_H), P("Tabla", S_CELL_H), P("Columnas", S_CELL_H), P("Propósito", S_CELL_H)]]
    for nombre, tabla_, cols, prop in indices:
        data.append([P(nombre, S_CELL_B), P(tabla_, S_CELL), P(cols, S_CODE), P(prop, S_CELL)])
    E.append(tabla_estandar(data, [4.0*cm, 2.6*cm, 4.6*cm, 5.8*cm]))
    E.append(PageBreak())

    # ========== 4. POLÍTICAS RLS ==========
    E.append(P("4. Políticas Row Level Security (RLS)", S_H1))
    rls = [
        ("profiles", "auth.uid() = id", "Los usuarios solo leen/escriben su propio perfil"),
        ("clients", "auth.uid() = profile_id", "Gestor/admin ven sus clientes; cliente ve el suyo"),
        ("accounts", "EXISTS (SELECT 1 FROM clients WHERE clients.id = accounts.client_id AND clients.profile_id = auth.uid())", "Acceso a cuentas propias"),
        ("assets", "true", "Lectura pública del catálogo de activos"),
        ("quotes", "true", "Lectura pública de cotizaciones"),
        ("portfolios", "EXISTS (SELECT 1 FROM clients WHERE clients.id = portfolios.client_id AND clients.profile_id = auth.uid())", "Carteras propias"),
        ("holdings", "EXISTS (SELECT 1 FROM portfolios WHERE portfolios.id = holdings.portfolio_id AND portfolios.client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid()))", "Posiciones propias"),
        ("transactions", "EXISTS (SELECT 1 FROM portfolios WHERE portfolios.id = transactions.portfolio_id AND portfolios.client_id IN (SELECT id FROM clients WHERE profile_id = auth.uid()))", "Movimientos propios"),
        ("alerts", "auth.uid() = profile_id", "Alertas propias"),
        ("alert_events", "EXISTS (SELECT 1 FROM alerts WHERE alerts.id = alert_events.alert_id AND alerts.profile_id = auth.uid())", "Eventos de sus alertas"),
        ("reports", "auth.uid() = profile_id", "Reportes propios"),
        ("integrations", "auth.uid() = profile_id", "Integraciones propias"),
        ("audit_log", "auth.uid() = actor_id OR auth.jwt()->>'role' = 'service_role'", "Actor o service_role (Edge Functions)"),
        ("notification_queue", "auth.uid() = profile_id", "Notificaciones propias"),
    ]
    data = [[P("Tabla", S_CELL_H), P("Política RLS (USING)", S_CELL_H), P("Comportamiento", S_CELL_H)]]
    for nombre, politica, comp in rls:
        data.append([P(nombre, S_CELL_B), P(politica, S_CODE), P(comp, S_CELL)])
    E.append(tabla_estandar(data, [2.6*cm, 7.2*cm, 7.2*cm]))
    E.append(Spacer(1, 4*mm))
    E.append(P("<b>Nota de implementación:</b> las políticas se crean con <code>CREATE POLICY</code> y se aplican con <code>ALTER TABLE ... ENABLE ROW LEVEL SECURITY</code>. "
               "El rol <code>service_role</code> solo se usa en Edge Functions (nunca expuesto al cliente).", S_NOTE))
    E.append(PageBreak())

    # ========== 5. VISTAS ==========
    E.append(P("5. Vistas de utilidad", S_H1))
    vistas = [
        ("vw_portfolio_valoracion", "portfolios, holdings, quotes", "Valor actual de cada posición (cantidad × último precio) y P&L no realizado."),
        ("vw_client_resumen", "clients, profiles, portfolios, holdings, quotes", "Resumen por cliente: nombre, perfil KYC, valor total de cartera, rentabilidad YTD."),
        ("vw_alertas_activas", "alerts, assets, profiles", "Reglas de alerta activas con símbolo y umbral, listas para evaluación por Edge Function."),
        ("vw_mercado_tiempo_real", "quotes, assets", "Última cotización por activo con proveedor, estado y timestamp UTC."),
    ]
    data = [[P("Vista", S_CELL_H), P("Tablas base", S_CELL_H), P("Propósito", S_CELL_H)]]
    for nombre, tablas_, prop in vistas:
        data.append([P(nombre, S_CELL_B), P(tablas_, S_CELL), P(prop, S_CELL)])
    E.append(tabla_estandar(data, [4.0*cm, 4.2*cm, 8.8*cm]))
    E.append(PageBreak())

    # ========== 6. CONSULTAS EJEMPLO ==========
    E.append(P("6. Consultas SQL de ejemplo", S_H1))

    consultas = [
        ("6.1 Valoración de cartera", "SELECT p.id, p.name, SUM(h.quantity * q.price) AS valor_mercado "
                                     "FROM portfolios p JOIN holdings h ON h.portfolio_id = p.id "
                                     "JOIN quotes q ON q.asset_id = h.asset_id AND q.status = 'live' "
                                     "WHERE p.client_id = $1 GROUP BY p.id, p.name;"),
        ("6.2 Último precio por activo", "SELECT DISTINCT ON (asset_id) symbol, price, provider, fetched_at "
                                         "FROM quotes q JOIN assets a ON a.id = q.asset_id "
                                         "ORDER BY asset_id, fetched_at DESC;"),
        ("6.3 Alertas por disparar", "SELECT a.id, a.asset_id, s.symbol, a.condition, a.threshold "
                                     "FROM alerts a JOIN assets s ON s.id = a.asset_id "
                                     "WHERE a.enabled = true AND a.profile_id = $1;"),
        ("6.4 Bitácora de auditoría", "SELECT actor_id, action, table_name, record_id, created_at "
                                      "FROM audit_log WHERE created_at >= now() - interval '30 days' "
                                      "ORDER BY created_at DESC;"),
    ]
    for nombre, sql in consultas:
        E.append(P(nombre, S_H2))
        E.append(P(sql, S_CODE))
        E.append(Spacer(1, 3*mm))

    E.append(PageBreak())

    # ========== 7. INVARIANTES Y SEGURIDAD ==========
    E.append(P("7. Invariantes y controles de seguridad", S_H1))
    invariantes = [
        ("I-01", "Toda tabla de Supabase tiene RLS habilitado", "Verificación: query a pg_policies"),
        ("I-02", "service_role solo se usa en Edge Functions, nunca en el cliente", "Revisión de imports y variables de entorno"),
        ("I-03", "Ningún secreto se versiona ni se envía al navegador", "Escaneo de .env y bundles"),
        ("I-04", "Importes monetarios usan Decimal/centavos; prohibido float", "Revisión estática + test de suma"),
        ("I-05", "Timestamps UTC ISO-8601; formato es-ES solo en presentación", "Test de formato"),
        ("I-06", "Todo dato de mercado trae procedencia y estado", "Validación contra esquema de quotes"),
        ("I-07", "La serie determinista es fallback explícito, nunca verdad contable", "Flag is_simulated"),
        ("I-11", "Sin licencia comercial vigente no hay datos en vivo para clientes", "Acta en findings.md"),
    ]
    data = [[P("ID", S_CELL_H), P("Invariante", S_CELL_H), P("Verificación", S_CELL_H)]]
    for iid, inv, ver in invariantes:
        data.append([P(iid, S_CELL_B), P(inv, S_CELL), P(ver, S_CELL)])
    E.append(tabla_estandar(data, [1.2*cm, 8.6*cm, 7.2*cm]))
    E.append(Spacer(1, 5*mm))

    # ========== 8. MIGRACIÓN 008: TRIGGER DE PRECIO MEDIO ==========
    E.append(PageBreak())
    E.append(P("8. Migración 008 · Trigger de precio medio ponderado", S_H1))
    E.append(P("La migración <b>008_trigger_holdings_precio_medio.sql</b> mantiene la tabla <b>holdings</b> sincronizada "
               "con <b>transactions</b> dentro de la misma transacción, mediante el trigger <b>trg_holdings_precio_medio</b> "
               "(AFTER INSERT/UPDATE/DELETE) y la función auxiliar holdings_aplicar_movimiento(). La app solo inserta "
               "movimientos; no debe recalcular holdings, o se duplicaría el efecto.", S_BODY))
    reglas008 = [
        ("INSERT compra (completado)", "Crea la posición o recalcula el promedio ponderado: (Q·P.medio + costo del lote)/(Q+q); costo del lote = transactions.valor (incluye comisión registrada en la app)"),
        ("INSERT venta (completado)", "Reduce la cantidad; el precio medio no cambia (método de costo promedio)"),
        ("UPDATE", "Revierte el efecto del registro anterior (OLD) y aplica el nuevo (NEW), incluso si cambian cartera/activo o estado"),
        ("DELETE", "Revierte el efecto del movimiento eliminado"),
        ("Dividendo / comisión / estado distinto de completado", "Sin efecto sobre cantidad ni precio medio"),
        ("Cantidad resultante ≤ 0", "Se elimina la fila de holdings (la tabla exige cantidad > 0)"),
    ]
    data008 = [[P("Evento en transactions", S_CELL_H), P("Efecto en holdings", S_CELL_H)]]
    for ev, ef in reglas008:
        data008.append([P(ev, S_CELL_B), P(ef, S_CELL)])
    E.append(tabla_estandar(data008, [5.2*cm, 11.8*cm]))
    E.append(Spacer(1, 4*mm))
    E.append(P("precio_medio es el promedio ponderado por cantidad de las compras de la posición. Las funciones son "
               "SECURITY DEFINER con REVOKE EXECUTE para authenticated/anon (no invocables vía RPC; el trigger las ejecuta "
               "como propietario). El trigger NO es retroactivo: los movimientos previos a la migración 008 no se recalculan. "
               "Al re-ejecutar el seed (que inserta transactions manualmente) debe desactivarse temporalmente el trigger.", S_BODY))
    E.append(P("CREATE TRIGGER trg_holdings_precio_medio<br/>AFTER INSERT OR UPDATE OR DELETE ON public.transactions<br/>FOR EACH ROW EXECUTE FUNCTION public.mantener_holdings_por_transaccion();", S_CODE))
    E.append(Spacer(1, 5*mm))

    # ========== 9. P&L REALIZADO (MIGRACIONES 008 Y 009) ==========
    E.append(PageBreak())
    E.append(P("9. P&amp;L realizado · Tabla realized_pnl y trigger 009", S_H1))
    E.append(P("La tabla <b>realized_pnl</b> (migración <b>008_realized_pnl.sql</b>, alineada en <b>010_alineacion_completa_supabase.sql</b>) "
               "registra cada operación de venta cerrada con su ganancia o pérdida consolidada. Los importes se almacenan en "
               "<b>centavos</b> y se convierten a USD solo en presentación (÷100). La migración <b>009_trigger_realized_pnl.sql</b> "
               "instala el trigger <b>trg_calcular_pnl_realizado</b> (AFTER INSERT ON transactions, función SECURITY DEFINER), "
               "que calcula automáticamente el registro al insertar un movimiento de tipo <b>venta</b>.", S_BODY))
    campos_rp = [
        ("id / portfolio_id / asset_id / transaction_id", "UUID; portfolio_id referencia portfolios(id) ON DELETE CASCADE; transaction_id referencia transactions(id) ON DELETE SET NULL"),
        ("cantidad", "NUMERIC(18,6) vendida"),
        ("precio_compra_promedio", "NUMERIC(18,2) en centavos; se toma de holdings.precio_medio (si no existe, del precio de venta → ganancia 0)"),
        ("precio_venta", "NUMERIC(18,2) en centavos, desde transactions.precio"),
        ("ganancia_realizada", "NUMERIC(18,2) en centavos = (precio_venta - precio_compra_promedio) x cantidad"),
        ("rentabilidad_pct", "NUMERIC(8,4) = ((precio_venta - precio_compra_promedio) / precio_compra_promedio) x 100 (0 si medio = 0)"),
        ("fecha", "TIMESTAMPTZ; COALESCE(transactions.fecha, NOW())"),
    ]
    data_rp = [[P("Campo", S_CELL_H), P("Definición y cálculo", S_CELL_H)]]
    for c, d in campos_rp:
        data_rp.append([P(c, S_CELL_B), P(d, S_CELL)])
    E.append(tabla_estandar(data_rp, [5.2*cm, 11.8*cm]))
    E.append(Spacer(1, 3*mm))
    E.append(P("<b>RLS (2 políticas):</b> lectura «lectura realized_pnl por gestor o dueño» requiere sesión autenticada con "
               "perfil admin/gestor/analista o ser dueño de la cuenta asociada (a.client_id = auth.uid()); escritura restringida a "
               "service_role. Sin sesión, PostgREST devuelve [] sin error, por lo que la app necesita sesión válida para mostrar el historial.", S_BODY))
    E.append(P("<b>Consumo en la app (T8.9/T8.10, 26/12/2026):</b> <i>Carteras.tsx</i> y <i>DetalleCartera.tsx</i> consultan "
               "<b>realized_pnl</b> filtrado por <b>portfolio_id</b> y ordenado por fecha descendente; resuelven el símbolo del activo "
               "desde <b>assets</b> y totalizan <b>ganancia_realizada</b>. Verificado en Supabase con sesión admin: 4 registros para "
               "«Cartera Inicial» (portfolio_id 2a028b9e-…), total +USD 18.460,00 tanto en /carteras como en /carteras/:id.", S_BODY))
    E.append(Spacer(1, 5*mm))

    # ========== 10. CACHÉ COMPARTIDA DE HISTÓRICOS (S8_EXT3 / MIGRACIÓN 010) ==========
    E.append(PageBreak())
    E.append(P("10. Caché compartida de históricos · market_history_cache (S8_EXT3)", S_H1))
    E.append(P("La extensión <b>S8_EXT3</b> (27/12/2026, T8.25/T8.26) incorpora la migración <b>tools/010_market_history_cache.sql</b> "
               "y el módulo <b>app/src/lib/historyCacheServer.ts</b> para compartir series históricas entre los 4 proxies "
               "(<i>alpha-history</i>, <i>twelve-history</i>, <i>nasdaq-history</i> y <i>finnhub-history</i>, con imports ESM <code>.js</code> "
               "para Node26). La tabla <b>market_history_cache</b> complementa la ingesta de datos de mercado junto a <b>quotes</b> "
               "sin sustituir la procedencia ni el estado de cada activo.", S_BODY))
    cache_filas = [
        ("Migración y módulo", "tools/010_market_history_cache.sql · app/src/lib/historyCacheServer.ts"),
        ("Clave de registro", "Combinación única de proveedor (provider), símbolo y rango (1D, 1S, 1M, 1A, 5A)"),
        ("Contenido", "Serie histórica en columna <b>jsonb</b> (puntos OHLC y metadatos del proveedor)"),
        ("RLS de lectura", "SELECT público (consulta habilitada para el cliente anónimo/autenticado)"),
        ("RLS de escritura", "Escritura restringida EXCLUSIVAMENTE a <b>SUPABASE_SERVICE_ROLE_KEY</b> mediante upsert "
                             "<code>merge-duplicates</code> sobre la clave (proveedor, símbolo, rango); "
                             "nunca se expone service_role al navegador (invariante I-02)"),
        ("TTL", "6 horas; expirada la entrada se refresca desde el proveedor de la cascada"),
        ("Degradación", "Silenciosa: si la tabla o la credencial de servicio no están disponibles, el proxy continúa sin caché compartida "
                        "y mantiene su caché local/CDN, sin romper la respuesta"),
        ("Activación pendiente", "Ejecutar el SQL 010 en Supabase y configurar <b>SUPABASE_SERVICE_ROLE_KEY</b> en Vercel; "
                                 "hasta entonces la tabla/caché compartida no está activa"),
    ]
    data_cache = [[P("Aspecto", S_CELL_H), P("Definición y regla", S_CELL_H)]]
    for asp, reg in cache_filas:
        data_cache.append([P(asp, S_CELL_B), P(reg, S_CELL)])
    E.append(tabla_estandar(data_cache, [4.2*cm, 12.8*cm]))
    E.append(Spacer(1, 4*mm))
    E.append(P("<b>Relación con la cascada de históricos (S8_EXT3):</b> los proxies consultan primero la caché compartida y, "
               "si no hay entrada vigente (TTL 6 h), obtienen la serie del proveedor correspondiente y la guardan con upsert "
               "<code>merge-duplicates</code>. Finnhub es la primera fuente para índices, materias primas y acciones "
               "(con <code>FINNHUB_PROXIES</code> SPY/QQQ/SLV/CPER/USO), seguida de Nasdaq, Yahoo, Alpha Vantage y Twelve; "
               "BTC/XAU se resuelven con Binance. La clave Finnhub actual carece de acceso a <code>/stock/candle</code> "
               "(<code>403</code>), por lo que <code>/api/finnhub-history</code> devuelve <code>503</code> y cortocircuita la cascada.", S_BODY))
    E.append(P("<b>Evidencia (27/12/2026):</b> Producción 14/14 <code>(Live)</code>; errores de API en primera carga reducidos "
               "de ~20+ a 8 gracias a los breakers de 5 min; <code>/api/alpha-history/USO?range=1M</code> y "
               "<code>/api/nasdaq-history/SPY?range=1M</code> (Preview) HTTP 200; <code>/api/twelve-history/USO</code> 429 "
               "(cuota agotada). Detalle en <i>Sprint8_Acta_Execucion.md</i> §7 y <i>TABLA_ALINEACION_MD_PDF.md</i> §9.", S_BODY))
    E.append(Spacer(1, 5*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(P("Fin del documento · Diseño de Base de Datos Supabase · Tec Data · v1.3 · 27 de diciembre de 2026", S_CAPTION))

    doc.build(E)
    print("PDF generado:", path)

pdf_bd_supabase()
print("Hecho")
