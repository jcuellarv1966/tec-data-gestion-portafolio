# -*- coding: utf-8 -*-
"""
Genera el PDF de Interacciones BBDD-Interfaz, Logica de Negocios,
Formulas, Reglas de Validacion y Restriccion de Datos para Tec Data.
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
TEC_DANGER= colors.HexColor("#f43f5e")
TEC_WARN  = colors.HexColor("#f59e0b")
TEC_SURF  = colors.HexColor("#ffffff")
TEC_BG    = colors.HexColor("#f8fafc")
TEC_TEAL  = colors.HexColor("#0e9f8e")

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
S_BULLET  = st("bullet", leftIndent=10, bulletIndent=2, spaceAfter=3, alignment=TA_JUSTIFY)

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
    canv.drawRightString(PAGE_W-MARGEN, PAGE_H-8*mm, "Logica de Negocios y Reglas de Validacion")
    canv.setStrokeColor(TEC_BORD)
    canv.setLineWidth(0.5)
    canv.line(MARGEN, 13*mm, PAGE_W-MARGEN, 13*mm)
    canv.setFillColor(TEC_MUT)
    canv.setFont("Helvetica", 7.5)
    canv.drawString(MARGEN, 8.5*mm, "Interacciones BBDD-Interfaz · Formulas · Validaciones · v1.0 · 19 de diciembre de 2026")
    canv.drawRightString(PAGE_W-MARGEN, 8.5*mm, f"Página {doc.page}")
    canv.restoreState()

def pdf_logica():
    path = os.path.join(OUT_DIR, "Logica_de_Negocios_y_Reglas_TecData.pdf")
    doc = BaseDocTemplate(path, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18*mm, bottomMargin=16*mm,
                          title="Logica de Negocios y Reglas - Tec Data",
                          author="Tec Data - Diseno Logico")
    frame = Frame(MARGEN, 16*mm, CONTENT_W, PAGE_H-34*mm, id="f")
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame], onPage=cabecera_pie)])

    E = []

    # ---------- PORTADA ----------
    E.append(Spacer(1, 20*mm))
    banda = Table([[P("LOGICA DE NEGOCIOS Y REGLAS", st("bt", fontName="Helvetica-Bold", fontSize=24, leading=30, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Interacciones BBDD-Interfaz · Formulas · Validaciones · Restricciones", st("bs", fontSize=12, leading=16, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))],
                   [P("Sistema Integral de Gestion de Activos Financieros · Tec Data", st("bt2", fontName="Helvetica-Bold", fontSize=13, leading=18, textColor=colors.white, alignment=TA_LEFT))],
                   [P("React 19 + Vite 8 + Tailwind 4 + Supabase · v1.0 · 19 de diciembre de 2026",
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
        [P("Proyecto", S_CELL_B), P("Tec Data · Gestion Integral de Activos Financieros", S_CELL)],
        [P("Motor de datos", S_CELL_B), P("PostgreSQL 15+ (Supabase) con RLS y Realtime", S_CELL)],
        [P("Frontend", S_CELL_B), P("React 19.3.1 · Vite 8.4.4 · Tailwind CSS 4.3.5 · Lucide React", S_CELL)],
        [P("Capa de datos", S_CELL_B), P("Edge Functions (Deno/TypeScript) · Supabase JS · Realtime suscripciones", S_CELL)],
        [P("Formato de datos", S_CELL_B), P("JSON v1.0.0 · Decimales como cadena · Timestamps UTC ISO-8601", S_CELL)],
        [P("Requisitos funcionales", S_CELL_B), P("24 (RF-01 a RF-24) en 8 sprints · 16 semanas", S_CELL)],
        [P("Pantallas documentadas", S_CELL_B), P("25 pantallas de escritorio y mobile", S_CELL)],
        [P("Accesibilidad", S_CELL_B), P("WCAG 2.2 nivel AA", S_CELL)],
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

    # ---------- 1. INTRODUCCION ----------
    E.append(P("1. Introduccion y alcance", S_H1))
    E.append(P("Este documento describe la logica de negocio, las formulas de calculo, las reglas de validacion y restriccion "
               "de datos, y las interacciones entre la base de datos Supabase y la interfaz de usuario (SPA) de Tec Data. "
               "El diseno respeta los invariantes arquitectonicos (I-01 a I-11) y las reglas de comportamiento del "
               "Compendio de Memoria (E.T.A.P.A.), asi como los requisitos funcionales RF-01 a RF-24 del Plan de Trabajo.", S_BODY))
    E.append(Spacer(1, 3*mm))
    E.append(P("Principios rectores:", S_BODY))
    for b in ["<b>Datos primero:</b> definir esquema JSON antes de escribir cualquier herramienta o pantalla.",
              "<b>Fallar cerrado:</b> sin credenciales o sin licencia comercial vigente, el sistema se detiene y reporta; no inventa datos de mercado.",
              "<b>Determinismo:</b> misma entrada + mismo estado + misma version = misma salida (orden de claves, UTF-8, timestamps UTC).",
              "<b>Transparencia de origen:</b> todo dato externo lleva proveedor, fecha de captura y estado (live/cached/fallback/error).",
              "<b>Atomicidad e idempotencia:</b> una herramienta = una responsabilidad; repetir la misma entrada produce el mismo artefacto.",
              "<b>Sin secretos en salidas:</b> nunca imprimir claves, tokens ni URLs con credenciales (REDACTED)."]:
        E.append(P("• " + b, S_BULLET))
    E.append(PageBreak())

    # ---------- 2. INTERACCIONES BBDD-INTERFAZ ----------
    E.append(P("2. Interacciones entre la Base de Datos y la Interfaz", S_H1))
    E.append(P("La aplicacion es una SPA (Single Page Application) que nunca se conecta directamente a la base de datos "
               "con credenciales de servicio. Toda la comunicacion se realiza a traves de Supabase JS (cliente anonimo con "
               "JWT de sesion) y Edge Functions (Deno/TypeScript) que ejecutan service_role de forma segura.", S_BODY))

    E.append(P("2.1 Capa de comunicacion", S_H2))
    capas = [
        ("Cliente (SPA)", "Supabase JS client (anon key + JWT)", "Lectura/escritura de tablas con RLS, suscripciones Realtime, autenticacion"),
        ("Edge Functions", "service_role (oculto en project secrets)", "Logica sensible, integraciones externas, ocultar claves de proveedores, webhooks"),
        ("Supabase Realtime", "Postgres Changes / Broadcast", "Cotizaciones en vivo, cambios de cartera, alertas disparadas sin recargar"),
        ("Auth (JWT)", "Supabase Auth", "Sesion de usuario, roles, MFA TOTP, logout global"),
    ]
    data = [[P("Capa", S_CELL_H), P("Tecnología", S_CELL_H), P("Responsabilidad", S_CELL_H)]]
    for capa, tec, resp in capas:
        data.append([P(capa, S_CELL_B), P(tec, S_CODE), P(resp, S_CELL)])
    E.append(tabla_estandar(data, [4.0*cm, 5.2*cm, 7.8*cm]))
    E.append(Spacer(1, 4*mm))

    E.append(P("2.2 Flujo de lectura (consulta de datos)", S_H2))
    E.append(P("El usuario solicita datos en la SPA. El flujo es:", S_BODY))
    lectura = [
        ("1", "Usuario abre pantalla (ej. Panel de mercado)", "SPA renderiza esqueleto y solicita datos a Supabase JS"),
        ("2", "Supabase JS ejecuta SELECT", "Consulta a PostgreSQL con RLS activo; filtra filas segun rol del usuario JWT"),
        ("3", "PostgreSQL devuelve filas", "Datos normalizados en JSON v1.0.0 con proveedor, fetched_at y estado"),
        ("4", "SPA renderiza resultado", "Muestra tarjetas, graficas o tablas con sparklines; indica modo simulacion si aplica"),
    ]
    data = [[P("Paso", S_CELL_H), P("Accion", S_CELL_H), P("Descripcion", S_CELL_H)]]
    for n, acc, desc in lectura:
        data.append([P(n, S_CELL_B), P(acc, S_CELL), P(desc, S_CELL)])
    E.append(tabla_estandar(data, [1.2*cm, 5.6*cm, 10.2*cm]))
    E.append(Spacer(1, 4*mm))

    E.append(P("2.3 Flujo de escritura (registro y mutacion)", S_H2))
    E.append(P("El usuario crea o modifica datos (alta de cliente, nuevo movimiento, nueva alerta). El flujo es:", S_BODY))
    escritura = [
        ("1", "Usuario completa formulario", "SPA valida campos en frontend (Zod/esquemas JSON) antes de enviar"),
        ("2", "SPA envia peticion POST/PUT", "Peticion a Edge Function o tabla directa con JWT de sesion"),
        ("3", "Edge Function / PostgreSQL valida", "Valida esquema de entrada, aplica RLS, ejecuta logica de negocio atomicamente"),
        ("4", "Registro se escribe en BBDD", "Se crea registro con timestamp UTC y se audita en audit_log"),
        ("5", "SPA recibe confirmacion", "Muestra exito o error; actualiza vista local o refresca via Realtime"),
    ]
    data = [[P("Paso", S_CELL_H), P("Accion", S_CELL_H), P("Descripcion", S_CELL_H)]]
    for n, acc, desc in escritura:
        data.append([P(n, S_CELL_B), P(acc, S_CELL), P(desc, S_CELL)])
    E.append(tabla_estandar(data, [1.2*cm, 5.6*cm, 10.2*cm]))
    E.append(Spacer(1, 4*mm))

    E.append(P("2.4 Flujo de sincronizacion de cotizaciones", S_H2))
    E.append(P("Los precios de mercado se ingieren mediante Edge Functions que consultan proveedores externos y escriben en la tabla quotes.", S_BODY))
    sinc = [
        ("1", "Edge Function de cotizaciones", "Se ejecuta cada 15 min (pg_cron) o por peticion manual"),
        ("2", "Consulta a proveedor externo", "Gold API, Binance WS, Twelve Data, Alpha Vantage segun activo"),
        ("3", "Normalizacion de payload", "Se mapea a esquema QuoteBatch con provider, fetched_at, status, is_simulated"),
        ("4", "UPSERT en tabla quotes", "UPSERT por (asset_id, timestamp); si falla proveedor y allow_fallback=false, status=error"),
        ("5", "Notificacion via Realtime", "SPA recibe el nuevo precio y actualiza tarjetas y graficas en vivo"),
    ]
    data = [[P("Paso", S_CELL_H), P("Accion", S_CELL_H), P("Descripcion", S_CELL_H)]]
    for n, acc, desc in sinc:
        data.append([P(n, S_CELL_B), P(acc, S_CELL), P(desc, S_CELL)])
    E.append(tabla_estandar(data, [1.2*cm, 5.6*cm, 10.2*cm]))
    E.append(PageBreak())

    # ---------- 3. LOGICA DE NEGOCIOS ----------
    E.append(P("3. Logica de negocios por modulo", S_H1))
    E.append(P("Cada modulo de la interfaz implementa una logica de negocio especifica vinculada a uno o mas requisitos funcionales (RF).", S_BODY))

    modulos = [
        ("3.1 Autenticacion y sesion (RF-04, RF-23)", "S3 · Seguridad", "S3"),
        ("3.2 Alta de cliente y KYC (RF-06)", "S3 · Seguridad", "S3"),
        ("3.3 Activos y cotizaciones (RF-01, RF-02, RF-03, RF-10, RF-11)", "S1 · Arquitectura / S4 · Datos", "S1 / S4"),
        ("3.4 Carteras, posiciones y movimientos (RF-07, RF-08)", "S5 · Producto (datos)", "S5"),
        ("3.5 Valoracion diaria y rentabilidad (RF-09)", "S5 · Producto (datos)", "S5"),
        ("3.6 Alertas y notificaciones (RF-12, RF-13)", "S6 · Reportes y alertas", "S6"),
        ("3.7 Reportes y exportacion (RF-14, RF-15)", "S6 · Reportes y alertas", "S6"),
        ("3.8 CRM y publicaciones (RF-16, RF-17)", "S6 · Reportes y alertas", "S6"),
        ("3.9 Administracion y auditoria (RF-18, RF-19, RF-20, RF-22)", "S7 · Hardening", "S7"),
        ("3.10 Preferencias y umbrales (RF-24)", "S7 · Hardening", "S7"),
    ]
    data = [[P("Modulo", S_CELL_H), P("RF asociados", S_CELL_H), P("Sprint", S_CELL_H)]]
    for nombre, rf, spr in modulos:
        data.append([P(nombre, S_CELL), P(rf, S_CELL), P(spr, S_CELL)])
    E.append(tabla_estandar(data, [7.0*cm, 4.0*cm, 2.0*cm]))
    E.append(Spacer(1, 5*mm))

    # Detalle de logica por modulo
    logica_modulos = [
        ("3.1 Autenticacion y sesion",
         "Registro de usuario con correo y contrasena; verificacion en dos pasos (TOTP de 6 digitos); sesion JWT de corta duracion; "
         "cambio de contrasena y logout global (RF-23); MFA obligatoria para roles gestor y admin. El cliente solo puede acceder a sus propios datos.",
         "profiles, audit_log"),
        ("3.2 Alta de cliente y KYC",
         "Formulario en 4 pasos: datos personales, subida de documentos KYC, perfil de riesgo y revision. Bloquea alta sin documentos validos. "
         "El cliente queda en estado pendiente hasta que se verifica el KYC. Solo gestor y admin pueden crear clientes.",
         "clients, profiles, portfolios"),
        ("3.3 Activos y cotizaciones",
         "Panel de mercado con 14 tarjetas de activos (precio, variacion 24h, sparkline). Filtros por categoria (materias primas, cripto, indices, acciones). "
         "Detalle de activo con grafico de velas/lineas/puntos y rangos seleccionables. Estado de conexion de fuentes visible (live/cached/fallback/error). "
         "Modo simulacion senalado cuando no hay licencia comercial vigente.",
         "assets, quotes"),
        ("3.4 Carteras, posiciones y movimientos",
         "Gestor crea carteras con objetivo y benchmark. Registra compras, ventas, dividendos y comisiones. Cada movimiento afecta la posicion (holdings) y el efectivo. "
         "Se calcula precio medio ponderado y valor de mercado en tiempo real.",
         "portfolios, holdings, accounts, transactions"),
        ("3.5 Valoracion diaria y rentabilidad",
         "Calcula el valor total de la cartera (efectivo + valor de mercado de posiciones) y la rentabilidad acumulada (YTD) y del periodo. "
         "Solo permite generar reporte al cliente si la cartera esta reconciliada (reconciled=true).",
         "portfolios, holdings, quotes, transactions"),
        ("3.6 Alertas y notificaciones",
         "El gestor crea reglas de alerta por precio, variacion o volatilidad con umbral y canal (correo/in-app). Cuando se dispara una alerta, se registra en alert_events "
         "y se notifica al usuario via bandeja interna o correo. El historial de eventos se puede filtrar y deduplicar.",
         "alerts, alert_events, notification_queue"),
        ("3.7 Reportes y exportacion",
         "Genera reportes en PDF y CSV filtrados por fecha y cartera: estado de cartera, movimientos, auditoria. Los reportes se almacenan en Storage y se descargan desde la app. "
         "Solo se generan si los datos estan reconciliados y hay licencia comercial vigente.",
         "reports, portfolios, transactions"),
        ("3.8 CRM y publicaciones",
         "Gestion de leads e interacciones para captacion de clientes. Programacion de publicaciones en redes sociales (Meta Graph API) con contenido, fecha, canal y estado. "
         "Hereda capacidades de la app previa de Tec Data para programacion de videos.",
         "clients, portfolios, integrations, notification_queue"),
        ("3.9 Administracion y auditoria",
         "Panel de administrador: estado de integraciones y secretos de proveedores, rotacion de credenciales, bitacora de auditoria filtrable por usuario y fecha. "
         "Aviso de riesgo y licencia de datos visible en la interfaz. Busqueda global de clientes, activos y movimientos.",
         "audit_log, integrations, profiles, clients, assets, transactions"),
        ("3.10 Preferencias y umbrales",
         "Cada usuario configura idioma, moneda, tema (claro/oscuro) y umbrales de alerta predeterminados (variacion de precio, volatilidad diaria, caida acumulada). "
         "Las preferencias se persisten y se aplican en toda la interfaz.",
         "profiles"),
    ]
    for nombre, desc, tablas in logica_modulos:
        E.append(P(nombre, S_H2))
        E.append(P(desc, S_BODY))
        E.append(P("<b>Tablas involucradas:</b> " + tablas, S_NOTE))
        E.append(Spacer(1, 3*mm))

    E.append(PageBreak())

    # ---------- 4. FORMULAS ----------
    E.append(P("4. Formulas de calculo", S_H1))
    E.append(P("Todos los importes monetarios usan tipo numeric (representados como cadena en JSON para evitar perdida por float). "
               "Los calulos se realizan en Edge Functions o en consultas SQL con exactitud decimal.", S_BODY))

    formulas = [
        ("Rentabilidad de una posicion",
         "PnL = (Ultimo precio - Precio medio) x Cantidad",
         "PnL_pct = (Ultimo precio - Precio medio) / Precio medio x 100",
         "Aplica a cada fila de holdings"),
        ("Valor de mercado de una posicion",
         "Valor = Ultimo precio x Cantidad",
         "Suma de todas las posiciones da el valor de cartera",
         "Tabla: holdings x quotes"),
        ("Valor total de cartera",
         "Valor total = Efectivo + SUM(Valor de mercado de posiciones)",
         "Se compara contra el objetivo de la cartera para calcular progreso",
         "Tabla: portfolios, holdings, accounts"),
        ("Rentabilidad YTD (ano en curso)",
         "YTD = (Valor total actual - Valor total al inicio del ano) / Valor total al inicio del ano x 100",
         "Se compara con el benchmark para calcular alfa",
         "Tabla: portfolios, quotes historicas"),
        ("Variacion 24h de un activo",
         "Variacion = (Precio actual - Precio de apertura) / Precio de apertura x 100",
         "Se muestra con signo y color (verde al alza, rojo a la baja)",
         "Tabla: quotes"),
        ("Rentabilidad de cartera (ponderada)",
         "Rentabilidad = SUM(Valor de mercado_i x PnL_pct_i) / Valor total cartera",
         "Ponderada por el peso de cada posicion en la cartera",
         "Tabla: holdings, quotes"),
        ("Umbral de alerta disparado",
         "Disparado si: Precio actual > Umbral (condicion mayor) O Precio actual < Umbral (condicion menor)",
         "Variacion diaria > Umbral porcentaje o Volatilidad > Umbral porcentaje",
         "Tabla: alerts, quotes"),
    ]
    data = [[P("Formula", S_CELL_H), P("Expresion", S_CELL_H), P("Nota", S_CELL_H), P("Tablas", S_CELL_H)]]
    for nom, expr, nota, tab in formulas:
        data.append([P(nom, S_CELL_B), P(expr, S_CODE), P(nota, S_CELL), P(tab, S_CELL)])
    E.append(tabla_estandar(data, [4.2*cm, 5.2*cm, 4.6*cm, 3.0*cm]))
    E.append(Spacer(1, 5*mm))

    # ---------- 5. REGLAS DE VALIDACION ----------
    E.append(P("5. Reglas de validacion y restriccion de datos", S_H1))
    E.append(P("Todas las entradas de datos son validadas antes de escribirse en la base de datos. Las reglas se aplican en el frontend (feedback inmediato) "
               "y en el backend (Edge Functions y contraintes de base de datos) como defensa en profundidad.", S_BODY))

    E.append(P("5.1 Validaciones de entrada por campo", S_H2))
    validaciones = [
        ("Correo electronico", "Formato valido (email), no vacio, unico en profiles y clients", "RF-04, RF-06"),
        ("Contrasena", "Minimo 8 caracteres, al menos una mayuscula, una minuscula, un numero y un simbolo", "RF-04, RF-23"),
        ("Codigo TOTP", "Exactamente 6 digitos numericos, valido en ventana de 30 segundos", "RF-04"),
        ("Documento (DNI/Pasaporte)", "Formato alfanumerico, no vacio, unico por cliente", "RF-06"),
        ("Perfil de riesgo", "Uno de: conservador, moderado, agresivo", "RF-06"),
        ("Cantidad (movimiento)", "Decimal mayor que cero, con los decimales definidos por el activo", "RF-08"),
        ("Precio", "Decimal mayor que cero, formato ISO-4217 con 2-3 decimales segun activo", "RF-01, RF-02"),
        ("Umbral de alerta", "Decimal mayor que cero, condicion valida (> o <)", "RF-12"),
        ("Fecha", "Formato UTC ISO-8601, no futura para transacciones historicas", "RF-08, RF-14"),
        ("Monto monetario", "Representado como cadena (string) con decimales exactos, nunca float", "RF-09"),
    ]
    data = [[P("Campo", S_CELL_H), P("Regla de validacion", S_CELL_H), P("RF", S_CELL_H)]]
    for campo, regla, rf in validaciones:
        data.append([P(campo, S_CELL_B), P(regla, S_CELL), P(rf, S_CELL)])
    E.append(tabla_estandar(data, [4.0*cm, 8.2*cm, 2.8*cm]))
    E.append(Spacer(1, 4*mm))

    E.append(P("5.2 Reglas de negocio y restricciones de integridad", S_H2))
    reglas = [
        ("R-01", "Sin licencia comercial vigente => datos de mercado en modo simulacion (is_simulated=true), nunca se muestran precios en vivo a clientes", "RF-10, RF-11, I-11"),
        ("R-02", "reconciled=false bloquea cualquier reporte al cliente (PDF/CSV)", "RF-09, RF-14"),
        ("R-03", "Solo el rol admin y gestor pueden crear clientes y gestionar carteras; rol cliente solo lectura de sus propios datos", "RF-05, RF-06"),
        ("R-04", "MFA TOTP obligatorio para roles gestor y admin antes de operaciones sensibles", "RF-04, RF-23"),
        ("R-05", "Cada movimiento debe tener tipo valido (compra, venta, dividendo, comision) y cantidad > 0", "RF-08"),
        ("R-06", "Una regla de alerta debe tener activo, condicion, umbral y canal definidos", "RF-12, RF-13"),
        ("R-07", "Un reporte solo puede generarse si la cartera esta reconciliada y existe licencia comercial", "RF-14, RF-15"),
        ("R-08", "Las cotizaciones incluyen proveedor, fetched_at y estado; is_simulated identifica datos de respaldo", "RF-10, RF-11, I-06"),
        ("R-09", "Timestamps en UTC ISO-8601; formato es-ES solo en presentacion humana", "I-05"),
        ("R-10", "Ningun secreto (API keys, service_role) se versiona ni se envia al navegador; se usa REDACTED en salidas", "I-02, I-03"),
    ]
    data = [[P("ID", S_CELL_H), P("Regla / restriccion", S_CELL_H), P("RF / Invariante", S_CELL_H)]]
    for rid, regla, rf in reglas:
        data.append([P(rid, S_CELL_B), P(regla, S_CELL), P(rf, S_CELL)])
    E.append(tabla_estandar(data, [1.2*cm, 11.0*cm, 4.8*cm]))
    E.append(PageBreak())

    # ---------- 6. TRAZABILIDAD ----------
    E.append(P("6. Trazabilidad: RF -> Logica -> Pantalla -> Tabla", S_H1))
    traz = [
        ("RF-01", "Tarjetas de cotizacion con sparkline", "Panel de mercado, Mercado", "assets, quotes"),
        ("RF-02", "Grafico velas/lineas/puntos y rangos", "Detalle de activo", "quotes, assets"),
        ("RF-03", "Filtros por categoria", "Panel de mercado, Mercado", "assets"),
        ("RF-04", "Inicio de sesion, recuperacion, MFA, logout global", "Login, Verificacion 2FA, Recuperacion contrasena", "profiles, audit_log"),
        ("RF-05", "Roles admin, gestor, analista, cliente", "Autenticacion, Administracion", "profiles"),
        ("RF-06", "Altas de clientes, KYC, perfil de riesgo", "Nuevo cliente, Clientes, Detalle cliente", "clients, profiles"),
        ("RF-07", "Carteras con objetivo y benchmark", "Carteras, Detalle de cartera", "portfolios"),
        ("RF-08", "Posiciones y movimientos", "Carteras, Detalle de cartera, Nuevo movimiento", "holdings, transactions"),
        ("RF-09", "Valoracion diaria y rentabilidad", "Valoracion diaria, Detalle de cartera", "portfolios, holdings, quotes"),
        ("RF-10", "Precios con cache y fallback", "Mercado, Detalle de activo", "quotes"),
        ("RF-11", "Estado de conexion de fuentes", "Estado de fuentes, Administracion", "quotes, integrations"),
        ("RF-12", "Alertas por precio, variacion o volatilidad", "Alertas, Nueva regla de alerta", "alerts, alert_events"),
        ("RF-13", "Notificaciones por correo e in-app", "Alertas, Bandeja de notificaciones", "notification_queue, alert_events"),
        ("RF-14", "Reportes PDF y CSV", "Reportes, Vista previa de reporte", "reports, portfolios, transactions"),
        ("RF-15", "Exportacion filtrada de movimientos", "Reportes, Nuevo movimiento", "transactions, reports"),
        ("RF-16", "CRM basico de leads", "CRM de leads, Clientes", "clients, portfolios"),
        ("RF-17", "Programacion con Meta Graph API", "Publicaciones", "integrations, notification_queue"),
        ("RF-18", "Bitacora de auditoria filtrable", "Administracion y auditoria", "audit_log"),
        ("RF-19", "Panel de integraciones y secretos", "Administracion y auditoria", "integrations"),
        ("RF-20", "Busqueda global", "Busqueda global", "clients, assets, transactions"),
        ("RF-21", "Vista responsive y navegacion colapsable", "Panel mobile, Clientes mobile", "todas (lectura)"),
        ("RF-22", "Aviso de riesgo y licencia de datos", "Aviso de riesgo y licencia, Administracion", "integrations"),
        ("RF-23", "Cambio de contrasena y logout global", "Login, Preferencias", "profiles, audit_log"),
        ("RF-24", "Preferencias y umbrales por usuario", "Preferencias", "profiles"),
    ]
    data = [[P("RF", S_CELL_H), P("Logica de negocio", S_CELL_H), P("Pantalla(s)", S_CELL_H), P("Tablas", S_CELL_H)]]
    for rf, log, pant, tab in traz:
        data.append([P(rf, S_CELL_B), P(log, S_CELL), P(pant, S_CELL), P(tab, S_CELL)])
    E.append(tabla_estandar(data, [1.4*cm, 5.2*cm, 4.4*cm, 6.0*cm]))
    E.append(PageBreak())

    # ---------- 7. PRECIO MEDIO PONDERADO (SPRINT 8 / MIGRACIÓN 008) ----------
    E.append(P("7. Precio medio ponderado y consistencia de holdings", S_H1))
    E.append(P("El precio medio de una posición es el <b>promedio ponderado por cantidad</b> de sus compras: "
               "suma(cantidad_i x precio_i) / suma(cantidad_i). No es un promedio simple ni el precio de la primera compra: "
               "el precio de compra inicial solo representa al primer lote y distorsionaría costo base, P&amp;L y rentabilidad "
               "cuando hay compras a distintos precios. El costo base de la posición es cantidad x precio medio y el P&amp;L no "
               "realizado es cantidad x (precio último - precio medio), con importes en centavos en BD y conversión a USD "
               "únicamente en presentación (÷100).", S_BODY))
    reglas_pm = [
        ("Compra registrada (completado)", "Nuevo precio medio = (cantidad actual x precio medio actual + costo del lote) / nueva cantidad. El costo del lote es transactions.valor (incluye la comisión registrada en la app)"),
        ("Venta registrada (completado)", "El precio medio no cambia (método de costo promedio); disminuye la cantidad. Si llega a 0, la posición se elimina"),
        ("Dividendo / comisión sueltos", "No alteran cantidad ni precio medio"),
        ("Movimiento pendiente o fallido", "Sin efecto hasta pasar a completado (el trigger revierte/aplica según el estado)"),
    ]
    data_pm = [[P("Evento", S_CELL_H), P("Regla de negocio", S_CELL_H)]]
    for ev, rg in reglas_pm:
        data_pm.append([P(ev, S_CELL_B), P(rg, S_CELL)])
    E.append(tabla_estandar(data_pm, [5.2*cm, 11.8*cm]))
    E.append(Spacer(1, 3*mm))
    E.append(P("La regla la aplica atómicamente el trigger <b>trg_holdings_precio_medio</b> de la migración 008 "
               "(architecture/sql/008_trigger_holdings_precio_medio.sql), también ante UPDATE y DELETE de movimientos. "
               "La interfaz no recalcula holdings: evita doble conteo y garantiza que tarjeta, tabla de posiciones "
               "(con sus totales de Valor Total y P&amp;L) y base de datos coincidan. Detalle en Sprint8_Acta_Execucion.md (T8.4/T8.6).", S_BODY))
    E.append(PageBreak())

    # ---------- 8. P&L REALIZADO (SPRINT 8 / T8.9-T8.10) ----------
    E.append(P("8. Ganancias realizadas (P&amp;L cerrado) y presentación por cartera", S_H1))
    E.append(P("Toda venta completada cierra una operación y genera un registro en <b>realized_pnl</b> mediante el trigger "
               "<b>trg_calcular_pnl_realizado</b> (migración 009), a partir del precio medio ponderado del holding al momento de la venta. "
               "La ganancia realizada es (precio_venta - precio_compra_promedio) x cantidad y el retorno porcentual es "
               "(precio_venta - precio_compra_promedio) / precio_compra_promedio x 100, con importes en centavos en BD y conversión a USD "
               "solo al presentar (÷100). Si no hay holding previo, el costo se asume igual al precio de venta (ganancia 0).", S_BODY))
    reglas_rp = [
        ("Venta registrada (trigger 009)", "INSERT en realized_pnl con portfolio_id, asset_id, transaction_id, cantidad, precios, ganancia_realizada, rentabilidad_pct y fecha"),
        ("Otras operaciones (compra/dividendo/comisión)", "No generan P&amp;L realizado; solo actualizan holdings según el trigger 008"),
        ("Visualización por cartera", "Carteras.tsx y DetalleCartera.tsx filtran realized_pnl por portfolio_id de la cartera activa, ordenan por fecha DESC y muestran el símbolo desde assets"),
        ("Total acumulado y estado vacío", "Suma de ganancia_realizada de la cartera; si no hay ventas cerradas se muestra «No hay operaciones de venta cerradas registradas para esta cartera»"),
        ("Control de acceso (RLS 008)", "Solo lectura con sesión autenticada (perfil admin/gestor/analista o dueño de la cuenta); sin sesión PostgREST devuelve [] sin error"),
    ]
    data_rp = [[P("Evento / regla", S_CELL_H), P("Comportamiento", S_CELL_H)]]
    for ev, rg in reglas_rp:
        data_rp.append([P(ev, S_CELL_B), P(rg, S_CELL)])
    E.append(tabla_estandar(data_rp, [5.2*cm, 11.8*cm]))
    E.append(Spacer(1, 3*mm))
    E.append(P("Esta integración (T8.9/T8.10, 26/12/2026) cierra la brecha entre la tabla de Supabase y la interfaz: el historial de "
               "Ganancias Realizadas se muestra directamente en <i>/carteras</i> al elegir cliente y cartera, con el mismo total que "
               "<i>/carteras/:id</i>. Verificación: 4 filas y +USD 18.460,00 en «Cartera Inicial» (Playwright con sesión admin). "
               "Detalle en <i>Sprint8_Acta_Execucion.md</i> y <i>architecture/task_plan.md</i> §24.", S_BODY))
    E.append(PageBreak())

    # ---------- 9. CASCADA HISTÓRICA Y RESILIENCIA (S8_EXT3 / 27-12-2026) ----------
    E.append(P("9. Cascada histórica, breakers y caché compartida (S8_EXT3)", S_H1))
    E.append(P("La extensión <b>S8_EXT3</b> (27/12/2026, T8.23-T8.30) reordena la obtención de series históricas para "
               "contener los errores de API de primera carga y compartir resultados entre proveedores. "
               "<b>Finnhub pasa a ser la primera fuente</b> para índices, materias primas y acciones, con "
               "<code>FINNHUB_PROXIES</code> (SPY, QQQ, SLV, CPER, USO) y el proxy <b>/api/finnhub-history</b> "
               "sobre <code>/stock/candle</code> (1D=15min, 1S=60min, 1M=D, 1A=D, 5A=W), caché en memoria de 5 min y "
               "CDN <code>s-maxage=300, stale-while-revalidate=600</code>, con breaker 403/429 a 503.", S_BODY))
    cascada = [
        ("BTC / XAU", "Binance", "Cripto y oro se resuelven directamente con Binance sin pasar por la cascada de acciones/índices"),
        ("Índices y materias primas", "Finnhub → Nasdaq → Yahoo → Alpha Vantage → Twelve", "Con <code>FINNHUB_PROXIES</code> (SPY/QQQ/SLV/CPER/USO); si Finnhub devuelve 502/503 se bloquea 5 min y se continúa con Nasdaq"),
        ("Acciones", "Finnhub → Nasdaq → Yahoo → Alpha Vantage → Twelve", "Incluye ANT (Anthropic) y SHOP (Shopify) del catálogo Supabase <code>assets</code>"),
    ]
    data_cas = [[P("Tipo de activo", S_CELL_H), P("Orden de fuentes", S_CELL_H), P("Regla de resolución", S_CELL_H)]]
    for tipo, orden, regla in cascada:
        data_cas.append([P(tipo, S_CELL_B), P(orden, S_CODE), P(regla, S_CELL)])
    E.append(tabla_estandar(data_cas, [3.4*cm, 5.8*cm, 7.8*cm]))
    E.append(Spacer(1, 4*mm))

    resiliencia = [
        ("Breakers históricos (T8.24)", "<code>finnhubBlockedUntil</code> y <code>nasdaqBlockedUntil</code> de 5 min ante 502/503; "
                                        "<code>histFailAt</code> de 15s a 60s; <code>limpiarCacheHistoricos()</code> reinicia breakers y caché"),
        ("Caché compartida (T8.25/T8.26)", "Supabase <code>market_history_cache</code> (SQL 010 + <code>historyCacheServer.ts</code>): "
                                           "clave (proveedor, símbolo, rango), jsonb, TTL 6 h, RLS SELECT público y escritura SOLO "
                                           "<code>SUPABASE_SERVICE_ROLE_KEY</code> (upsert <code>merge-duplicates</code>), degradación silenciosa; "
                                           "los 4 proxies leen/guardan con import ESM <code>.js</code> para Node26"),
        ("Filtro dinámico «Acciones» (T8.27)", "<code>Mercado.tsx</code>: <code>!simbolo.includes('/') &amp;&amp; !['SPX','IXIC'].includes(simbolo)</code>; "
                                              "incluye ANT y SHOP desde Supabase <code>assets</code> («Todos» 16, «Acciones» 9)"),
        ("Preservación de activos (T8.28)", "<code>conCustoms()</code> en <code>useLiveMarketData.ts</code> conserva activos manuales/Supabase "
                                            "en los cache hits y snapshots; no se pierden cotizaciones añadidas por el usuario"),
        ("Limitación Finnhub (T8.23)", "La clave actual no tiene acceso a <code>/stock/candle</code> (<code>403 You don't have access to this resource</code>): "
                                       "el proxy responde 503 y solo cortocircuita la cascada; requiere plan con acceso a candles"),
        ("Activación pendiente (T8.25)", "Ejecutar <code>tools/010_market_history_cache.sql</code> y configurar "
                                         "<code>SUPABASE_SERVICE_ROLE_KEY</code> en Vercel; hasta entonces la caché compartida degrada silenciosamente"),
    ]
    data_res = [[P("Regla / componente", S_CELL_H), P("Comportamiento", S_CELL_H)]]
    for nom, comp in resiliencia:
        data_res.append([P(nom, S_CELL_B), P(comp, S_CELL)])
    E.append(tabla_estandar(data_res, [4.6*cm, 12.4*cm]))
    E.append(Spacer(1, 3*mm))
    E.append(P("<b>Evidencia (27/12/2026):</b> Producción 14/14 <code>(Live)</code>; «Todos» 16 y «Acciones» 9 con ANT "
               "<code>live 157,14 · Twelve Data (Live)</code>; errores de API en primera carga de ~20+ a 8 (502/503 acotados a 2 "
               "del primer lote); <code>/api/alpha-history/USO?range=1M</code> y <code>/api/nasdaq-history/SPY?range=1M</code> "
               "(Preview) HTTP 200; <code>/api/twelve-history/USO</code> 429 (cuota agotada); <code>vercel build</code> limpio, "
               "<code>tsc --noEmit</code> 0 errores en tocados y <code>vitest</code> 155 passed · 5 skipped (16 archivos, +8 tests). "
               "Despliegues Production <code>dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk</code> y <code>dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX</code>; "
               "Preview con 6 variables (5 Config + <code>ALPHA_VANTAGE_API_KEY</code> Secret). "
               "Detalle en <i>Sprint8_Acta_Execucion.md</i> §7 y <i>TABLA_ALINEACION_MD_PDF.md</i> §9.", S_BODY))
    E.append(PageBreak())

    # ---------- 10. CONCLUSION ----------
    E.append(P("10. Conclusión", S_H1))
    E.append(P("El diseno de logica de negocio de Tec Data garantiza que toda interaccion entre la interfaz y la base de datos Supabase "
               "sea segura, trazable y determinista. Las reglas de validacion y restriccion se aplican en capas (frontend y backend) "
               "para evitar datos inconsistentes, y las formulas de calculo usan representacion decimal exacta para operaciones financieras. "
               "El cumplimiento de los invariantes I-01 a I-11 y los requisitos funcionales RF-01 a RF-24 garantiza que el sistema este listo "
               "para el go-live con licencia comercial de datos vigente y auditoria completa.", S_BODY))
    E.append(Spacer(1, 5*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(P("Fin del documento · Logica de negocios y reglas de validacion · Tec Data · v1.3 · 27 de diciembre de 2026", S_CAPTION))

    doc.build(E)
    print("PDF generado:", path)

pdf_logica()
print("Hecho")
