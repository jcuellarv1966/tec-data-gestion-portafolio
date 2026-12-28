# -*- coding: utf-8 -*-
"""Construye el PDF 'Plan de Trabajo Tec Data · Gestión Integral'."""
import os
from html import escape

from PIL import Image as PILImage
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    BaseDocTemplate, Frame, Image, KeepTogether, NextPageTemplate,
    PageBreak, PageTemplate, Paragraph, Preformatted, Spacer, Table,
    TableStyle, HRFlowable,
)
from reportlab.platypus.tableofcontents import TableOfContents

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE)
OUT_PDF = os.path.join(ROOT, "Plan_Trabajo_TecData_Gestion_Integral.pdf")

W, H = A4
MW = 2.0 * cm
CONTENT_W = W - 2 * MW

NAVY = colors.HexColor("#0F172A")
NAVY2 = colors.HexColor("#1E293B")
GOLD = colors.HexColor("#D99A1B")
TEAL = colors.HexColor("#0D9488")
SLATE = colors.HexColor("#64748B")
LIGHT = colors.HexColor("#E2E8F0")
PALE = colors.HexColor("#F1F5F9")
WHITE = colors.white
RED = colors.HexColor("#B91C1C")

# ---------------------------------------------------------------------------
# Estilos
# ---------------------------------------------------------------------------
ss = getSampleStyleSheet()
S = {}
S["Body"] = ParagraphStyle("Body", parent=ss["Normal"], fontName="Helvetica",
                           fontSize=9.1, leading=13.2, alignment=TA_JUSTIFY,
                           spaceAfter=6, textColor=NAVY)
S["Bullet"] = ParagraphStyle("Bullet", parent=S["Body"], leftIndent=13,
                             firstLineIndent=-10, bulletIndent=2, spaceAfter=3.5)
S["H1"] = ParagraphStyle("H1", parent=ss["Heading1"], fontName="Helvetica-Bold",
                         fontSize=15.5, leading=19, textColor=NAVY,
                         spaceBefore=12, spaceAfter=8, keepWithNext=True)
S["H2"] = ParagraphStyle("H2", parent=ss["Heading2"], fontName="Helvetica-Bold",
                         fontSize=11.4, leading=15, textColor=TEAL,
                         spaceBefore=10, spaceAfter=5, keepWithNext=True)
S["H3"] = ParagraphStyle("H3", parent=ss["Heading3"], fontName="Helvetica-Bold",
                         fontSize=9.8, leading=13, textColor=NAVY2,
                         spaceBefore=7, spaceAfter=3, keepWithNext=True)
S["Caption"] = ParagraphStyle("Caption", parent=ss["Normal"], fontName="Helvetica-Oblique",
                              fontSize=7.8, leading=10.5, textColor=SLATE,
                              alignment=TA_CENTER, spaceBefore=3, spaceAfter=9)
S["Cell"] = ParagraphStyle("Cell", parent=S["Body"], fontSize=7.7, leading=10.2,
                           alignment=TA_LEFT, spaceAfter=0)
S["CellH"] = ParagraphStyle("CellH", parent=S["Cell"], fontName="Helvetica-Bold",
                            textColor=WHITE)
S["CellC"] = ParagraphStyle("CellC", parent=S["Cell"], alignment=TA_CENTER)
S["Note"] = ParagraphStyle("Note", parent=S["Body"], fontSize=8.4, leading=11.6,
                           textColor=NAVY2, spaceAfter=0)
S["TitleCover"] = ParagraphStyle("TitleCover", parent=ss["Title"], fontSize=19,
                                 leading=24, textColor=GOLD, alignment=TA_CENTER)
S["TOC1"] = ParagraphStyle("TOC1", fontName="Helvetica-Bold", fontSize=9,
                           leading=13, textColor=NAVY, spaceBefore=3)
S["TOC2"] = ParagraphStyle("TOC2", fontName="Helvetica", fontSize=8.2,
                           leading=11, textColor=SLATE, leftIndent=12)
S["Code"] = ParagraphStyle("Code", fontName="Courier", fontSize=7.2, leading=9.4,
                           textColor=NAVY2, backColor=PALE, borderPadding=5)


def h1(t):
    return Paragraph(t, S["H1"])


def h2(t):
    return Paragraph(t, S["H2"])


def h3(t):
    return Paragraph(t, S["H3"])


def p(t):
    return Paragraph(t, S["Body"])


def b(t):
    return Paragraph("<bullet>&bull;</bullet> " + t, S["Bullet"])


def cap(t):
    return Paragraph(t, S["Caption"])


def note(title, text, tone="gold"):
    bg = colors.HexColor("#FEF6E4") if tone == "gold" else colors.HexColor("#E8F5F3")
    bar = GOLD if tone == "gold" else TEAL
    t = Table([[Paragraph(f"<b>{title}</b><br/>{text}", S["Note"])]],
              colWidths=[CONTENT_W])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("LINEBEFORE", (0, 0), (0, 0), 3, bar),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return t


def tbl(headers, rows, widths, font=7.7, aligns=None, header_bg=NAVY):
    th = ParagraphStyle("th", parent=S["Cell"], fontName="Helvetica-Bold",
                        fontSize=font, leading=font + 2.4, textColor=WHITE)
    tc = ParagraphStyle("tc", parent=S["Cell"], fontSize=font, leading=font + 2.4)
    tcc = ParagraphStyle("tcc", parent=tc, alignment=TA_CENTER)
    data = [[Paragraph(str(x), th) for x in headers]]
    for row in rows:
        cells = []
        for j, x in enumerate(row):
            st = tcc if (aligns and j in aligns) else tc
            cells.append(Paragraph(str(x), st))
        data.append(cells)
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), header_bg),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#CBD5E1")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, colors.HexColor("#F8FAFC")]),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 3.4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.4),
    ]
    t.setStyle(TableStyle(style))
    return t


def figfile(name):
    return os.path.join(BASE, name)


def figure(name, caption, width=None):
    path = figfile(name)
    iw, ih = PILImage.open(path).size
    w = width or CONTENT_W
    img = Image(path, width=w, height=w * ih / iw)
    return KeepTogether([img, cap(caption)])


def checklist(items):
    out = []
    for it in items:
        out.append(Paragraph("&#9744;&nbsp;&nbsp;" + it, S["Bullet"]))
    return out


class PlanDoc(BaseDocTemplate):
    def afterFlowable(self, flowable):
        if isinstance(flowable, Paragraph):
            name = flowable.style.name
            if name == "H1":
                self.notify("TOCEntry", (1, flowable.getPlainText(), self.page))
            elif name == "H2":
                self.notify("TOCEntry", (2, flowable.getPlainText(), self.page))


def on_cover(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(NAVY)
    canvas.rect(0, 0, W, H, stroke=0, fill=1)
    canvas.setFillColor(GOLD)
    canvas.rect(0, H - 0.35 * cm, W, 0.35 * cm, stroke=0, fill=1)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#94A3B8"))
    canvas.drawCentredString(W / 2, 0.9 * cm, "Plan de Trabajo · Tec Data · Versión 1.0 · Diciembre 2026")
    canvas.restoreState()


def on_body(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(LIGHT)
    canvas.setLineWidth(0.6)
    canvas.line(MW, H - 1.35 * cm, W - MW, H - 1.35 * cm)
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(SLATE)
    canvas.drawString(MW, H - 1.15 * cm, "TEC DATA · GESTIÓN INTEGRAL DE ACTIVOS FINANCIEROS")
    canvas.drawRightString(W - MW, H - 1.15 * cm, "PLAN DE TRABAJO v1.0")
    canvas.line(MW, 1.25 * cm, W - MW, 1.25 * cm)
    canvas.drawString(MW, 0.85 * cm, "Documento de planificación · Uso interno")
    canvas.drawRightString(W - MW, 0.85 * cm, "Página %d" % doc.page)
    canvas.restoreState()


# ---------------------------------------------------------------------------
# Contenido
# ---------------------------------------------------------------------------
story = []

# --- Portada ---
cover_img = figfile("portada_tecdata.png")
iw, ih = PILImage.open(cover_img).size
# Recortar márgenes claros de la ilustración
im = PILImage.open(cover_img).convert("RGB")
bbox = im.point(lambda v: 255 if v < 40 else 0).convert("L").getbbox()
if bbox:
    im = im.crop(bbox)
    cover_img = figfile("portada_recortada.png")
    im.save(cover_img)
    iw, ih = im.size
story.append(Image(cover_img, width=CONTENT_W, height=CONTENT_W * ih / iw))
story.append(Spacer(1, 0.5 * cm))
story.append(Paragraph("Plan de Trabajo · Gestión Integral Tec Data", S["TitleCover"]))
story.append(Spacer(1, 0.25 * cm))
story.append(Paragraph(
    "Desarrollo y puesta en producción de una aplicación web para la gestión integral "
    "de activos financieros, clientes, carteras, cotizaciones, reportes y alertas.",
    ParagraphStyle("sub", parent=S["Body"], alignment=TA_CENTER, fontSize=10, leading=15,
                   textColor=colors.HexColor("#CBD5E1"))))
story.append(Spacer(1, 0.4 * cm))
story.append(note("Propósito del documento",
                  "Este plan convierte los antecedentes disponibles (dashboard de activos, aplicación de "
                  "programación de contenidos e inventario de URLs) y las fuentes consultadas en un cronograma "
                  "ejecutable, con arquitectura, modelo de datos, requisitos, riesgos, presupuesto y criterios de aceptación.",
                  tone="teal"))
story.append(NextPageTemplate("Body"))
story.append(PageBreak())

# --- Índice ---
story.append(h1("Índice de contenidos"))
story.append(TableOfContents())
story.append(PageBreak())

# --- 1. Resumen ejecutivo ---
story.append(h1("1. Resumen ejecutivo"))
story.append(p(
    "Tec Data necesita una plataforma única para administrar su operación de gestión de activos financieros. "
    "Hoy cuenta con piezas valiosas pero aisladas: un <i>dashboard</i> de cotizaciones (proyecto AURUM, con 14 "
    "activos, gráficas de velas/líneas/puntos y conexión a proveedores gratuitos), una aplicación de programación "
    "de publicaciones en Facebook y un inventario de URLs de páginas institucionales. El proyecto propuesto "
    "consolida esas capacidades en una aplicación web integral construida con <b>React 19 + Vite 8</b>, "
    "<b>Tailwind CSS 4</b>, iconografía <b>Lucide</b> y backend <b>Supabase</b> (PostgreSQL, Auth, Realtime, "
    "Edge Functions y Storage)."))
story.append(p(
    "El plan se ejecuta en <b>8 sprints de dos semanas (16 semanas)</b>, con cuatro hitos de control y un "
    "despliegue a producción al finalizar el Sprint 7. La estrategia prioriza primero la seguridad y el modelo "
    "de datos (RLS desde el día uno), después la ingesta confiable de precios y finalmente la experiencia de "
    "usuario y analítica. El presupuesto estimado —referencial— es de aproximadamente <b>US$ 216.800</b>, "
    "incluyendo equipo, licencias y contingencia."))
story.append(h2("1.1 Datos clave del proyecto"))
story.append(tbl(
    ["Concepto", "Valor", "Comentario"],
    [
        ["Duración", "16 semanas · 8 sprints", "S0 de preparación + S1–S7 de entrega"],
        ["Stack frontend", "React 19.3.1 · Vite 8.4.4 · Tailwind 4.3.5 · Lucide 1.94.0", "Versiones validadas en registros oficiales (19/12/2026)"],
        ["Backend", "Supabase (Postgres, Auth, RLS, Realtime, Edge Functions)", "Documentación oficial consultada"],
        ["Activos iniciales", "14 (4 materias primas, 1 cripto, 2 índices, 7 acciones)", "Heredados del dashboard AURUM"],
        ["Fuentes de mercado", "Binance · Gold API · Twelve Data · Alpha Vantage", "Plan gratuito/comercial según licencia"],
        ["Equipo", "7 roles · 31,4 personas-semana", "Dedicación parcial en several roles"],
        ["Presupuesto estimado", "US$ 216.800 (referencial)", "Incluye 10% de contingencia"],
        ["Criterio de éxito", "99,5% disponibilidad · 90% datos en vivo · 85% cobertura de pruebas", "Ver sección 12"],
    ],
    [3.4 * cm, 6.1 * cm, CONTENT_W - 9.5 * cm]))
story.append(Spacer(1, 0.2 * cm))
story.append(note("Advertencia importante",
                  "Los planes gratuitos de varios proveedores (por ejemplo, el plan Basic de Twelve Data) no están "
                  "licenciados para uso comercial ni para mostrar datos a clientes. Para una app de Tec Data se "
                  "debe contratar un plan de uso comercial o business antes del lanzamiento. Consultar sección 10.3."))

# --- 2. Introducción y contexto ---
story.append(h1("2. Introducción y contexto"))
story.append(h2("2.1 El sector de gestión de activos"))
story.append(p(
    "La gestión de activos tiene un doble objetivo: incrementar el valor de los recursos administrados y "
    "mitigar el riesgo, respetando la tolerancia y los objetivos del cliente (Investopedia, actualizado "
    "11/09/2026). Los gestores pueden ser Asesores Registrados de Inversión (RIA), corredores, asesores "
    "financieros o <i>robo-advisors</i>. La comisión habitual ronda el <b>1% de los activos bajo gestión</b> "
    "para carteras de hasta US$ 1 millón, y disminuye para carteras mayores."))
story.append(p(
    "La automatización es un segmento en crecimiento: un informe de Polaris Market Research citado por "
    "Investopedia estimó el mercado de <i>robo-advisors</i> en <b>US$ 9.500 millones en 2024</b> con proyección "
    "de <b>US$ 72.000 millones para 2032</b>. Según la comparación global de Morningstar del tercer trimestre "
    "de 2025, las cinco mayores gestoras por AUM son BlackRock, Vanguard, Fidelity, State Street Global "
    "Advisors y J.P. Morgan Asset Management. Este contexto justifica una plataforma que combine datos de "
    "mercado, carteras y relación con clientes en un solo lugar."))
story.append(figure("portada_recortada.png", "Figura 1 · Representación visual del proyecto (ilustración generada para este documento).", width=CONTENT_W * 0.92))

story.append(h2("2.2 Antecedentes disponibles (adjuntos)"))
story.append(p(
    "Se analizaron los artefactos localizados en el entorno de trabajo. Cada uno aporta una pieza del rompecabezas:"))
story.append(tbl(
    ["Adjunto", "Contenido", "Uso en este plan"],
    [
        ["_dashbard-activos-financieros/", "SPA React 18 + Vite + Tailwind 3 con 14 activos, velas/líneas/puntos, filtros y datos en vivo (Binance, Gold API, Twelve Data, Alpha Vantage).", "Base funcional del módulo de cotizaciones y gráficas; inventario de proveedores; patrón de fallback."],
        ["src/data/marketData.js", "14 definiciones de activos, 1.300 sesiones deterministas y 27 pasos intradía.", "Catálogo inicial de activos y estrategia de serie de respaldo."],
        ["_tec-data-marketing-digital/dashboard-publish-rrss/", "App React/Vite/TypeScript para programar videos en la Página «Cetpro TEC DATA» vía Meta Graph API; documentación de sprints y campañas.", "Módulo de comunicaciones/CRM y lecciones de gestión de sprints y despliegue."],
        ["tmp_listado_urls.json", "Listado de 60 URLs de páginas de instituciones educativas en Facebook.", "Inventario de contactos/canales para el módulo de captación y seguimiento (lead sourcing)."],
    ],
    [4.2 * cm, 6.6 * cm, CONTENT_W - 10.8 * cm]))
story.append(p(
    "<b>Nota de alcance:</b> los adjuntos corresponden a proyectos precedentes de Tec Data. El nombre «Tec Data» "
    "se utiliza aquí para la empresa de gestión de activos financieros descrita en el requerimiento; las "
    "referencias a la academia «Cetpro TEC DATA» se tratan como capacidades de comunicación y captación ya "
    "construidas, no como el objeto del nuevo sistema."))

story.append(h2("2.3 Problema y oportunidad"))
for t in [
    "Los datos de mercado están desacoplados de las carteras y de la información de clientes.",
    "No hay una fuente única de verdad para posiciones, movimientos y valoración; hoy conviven hojas y series simuladas.",
    "El control de acceso no está formalizado: no existe un modelo de roles ni políticas RLS documentadas.",
    "La generación de reportes es manual y no hay alertas automáticas por umbral o volatilidad.",
    "La licencia de datos para uso comercial no está resuelta, lo que bloquea la puesta en producción.",
    "La operación carece de trazabilidad (auditoría), métricas de servicio y plan de respaldo.",
]:
    story.append(b(t))
story.append(p(
    "La oportunidad es construir, sobre una base tecnológica ya conocida por el equipo, una plataforma que "
    "integre <b>mercado → cartera → cliente → reporte → comunicación</b> con seguridad por diseño y costos "
    "controlados."))

story.append(h2("2.4 Justificación del proyecto"))
story.append(p(
    "El uso de Supabase reduce el tiempo de construcción del backend al proveer Postgres completo, API REST "
    "automática, autenticación JWT, Realtime y funciones edge en un solo servicio. React/Vite/Tailwind/Lucide "
    "permite reutilizar el código del dashboard existente y mantener una interfaz consistente y accesible. "
    "La inversión se concentra en la lógica de negocio —valoración, carteras, cumplimiento— y no en infraestructura."))

# --- 3. Objetivos y alcance ---
story.append(h1("3. Objetivos y alcance"))
story.append(h2("3.1 Objetivo general"))
story.append(p(
    "Diseñar, desarrollar, probar y desplegar una aplicación web integral que permita a Tec Data administrar "
    "clientes, carteras, activos financieros, cotizaciones en vivo, movimientos, reportes y alertas, con "
    "seguridad, trazabilidad y disponibilidad adecuadas para uso profesional."))
story.append(h2("3.2 Objetivos específicos"))
for i, t in enumerate([
    "Relevar y formalizar los requisitos funcionales y no funcionales a partir de los adjuntos y entrevistas con el equipo.",
    "Diseñar una arquitectura de capas con Supabase como backend y React/Vite como frontend.",
    "Modelar la base de datos PostgreSQL con integridad referencial, índices y políticas RLS.",
    "Implementar autenticación, autorización por roles y registro de auditoría.",
    "Integrar proveedores de datos de mercado con normalización, caché y mecanismo de respaldo.",
    "Construir los módulos de carteras, clientes, movimientos, reportes, alertas y panel de control.",
    "Establecer un sistema de pruebas automatizadas y un pipeline de despliegue continuo.",
    "Definir KPIs, matriz de riesgos, presupuesto y criterios de aceptación para la entrega.",
], 1):
    story.append(b(f"<b>OE-{i:02d}.</b> {t}"))

story.append(h2("3.3 Alcance del proyecto"))
story.append(tbl(
    ["Incluido", "Condicionado", "Excluido"],
    [
        ["Panel de cotizaciones de 14 activos y series históricas.", "Datos en vivo según licencia comercial de proveedores.", "Ejecución real de órdenes en mercados."],
        ["Alta de clientes, KYC documental y perfil de riesgo.", "Integración con Meta Graph API para comunicaciones.", "Asesoramiento financiero automatizado sin supervisión."],
        ["Carteras, posiciones, movimientos y valoración diaria.", "MFA y SSO según plan de Supabase.", "Aplicación móvil nativa (se prevé web responsive)."],
        ["Reportes, exportación PDF/CSV y alertas por umbral.", "Datos fundamentalistas avanzados (plan Pro/Ultra).", "Migración de datos históricos de años anteriores."],
        ["Auditoría, RLS, roles y monitoreo básico.", "Correo transaccional vía proveedor externo.", "Cumplimiento regulatorio de múltiples jurisdicciones."],
    ],
    [CONTENT_W / 3.0] * 3))

story.append(h2("3.4 Actores y responsables"))
story.append(tbl(
    ["Actor", "Responsabilidad", "Participación"],
    [
        ["Dirección de Tec Data", "Patrocinio, presupuesto y decisiones de alcance", "Hitos y revisión final"],
        ["Product Owner", "Priorización del backlog y aceptación", "Diario / sprint"],
        ["Equipo de desarrollo", "Implementación frontend, backend y datos", "Todo el ciclo"],
        ["Analista de cumplimiento", "Licencias de datos, privacidad y normativa", "S2, S3, S7"],
        ["Usuarios gestores", "Validación de flujos y UAT", "S5–S7"],
        ["Clientes finales", "Recepción de reportes y comunicaciones", "Post go-live"],
        ["Operaciones / soporte", "Monitoreo, respaldos e incidentes", "Despliegue y operación"],
    ],
    [4.0 * cm, 7.0 * cm, CONTENT_W - 11.0 * cm]))

story.append(h2("3.5 Supuestos y restricciones"))
for t in [
    "Se dispone de un proyecto Supabase con plan Pro o superior para backups, PITR y funciones edge.",
    "Se obtienen credenciales comerciales de datos de mercado antes del inicio del Sprint 4.",
    "El equipo conoce React y Tailwind por los proyectos previos; se capacita en Supabase en el Sprint 2.",
    "La normativa aplicable se determine por jurisdicción durante el Sprint 3 (RGPD/LOPD o equivalente local).",
    "El presupuesto es estimativo y debe validarse con cotizaciones reales antes de la firma.",
]:
    story.append(b(t))

# --- 4. Estado del arte ---
story.append(h1("4. Estado del arte y marco tecnológico"))
story.append(h2("4.1 Versiones validadas de la pila tecnológica"))
story.append(p(
    "Las versiones se obtuvieron de los registros públicos de npm y de la documentación oficial consultada "
    "el <b>19 de diciembre de 2026</b>. Se recomienda fijar versiones exactas en <font face='Courier'>package.json</font> "
    "y usar un lockfile para garantizar reproducibilidad."))
story.append(tbl(
    ["Tecnología", "Versión actual", "Fuente validada", "Rol en el proyecto"],
    [
        ["React", "19.3.1", "registry.npmjs.org/react/latest", "Interfaz declarativa y componentes"],
        ["Vite", "8.4.4", "registry.npmjs.org/vite/latest · vite.dev/guide", "Servidor de desarrollo y build (Rolldown)"],
        ["Tailwind CSS", "4.3.5", "registry.npmjs.org/tailwindcss/latest · tailwindcss.com", "Sistema de estilos utility-first"],
        ["Lucide React", "1.94.0", "registry.npmjs.org/lucide-react/latest · lucide.dev", "Iconos SVG tree-shakeable"],
        ["Supabase JS", "@supabase/supabase-js (última estable)", "supabase.com/docs/reference/javascript", "Cliente de Auth, DB y Realtime"],
        ["Node.js", "20.19+ / 22.12+", "vite.dev/guide", "Requisito de Vite 8"],
    ],
    [3.0 * cm, 3.5 * cm, 5.4 * cm, CONTENT_W - 11.9 * cm]))
story.append(p(
    "<b>Vite 8</b> usa Rolldown para empaquetar, ofrece HMR rápido y exige Node 20.19+ o 22.12+. "
    "<b>Tailwind 4</b> se instala como plugin de Vite (<font face='Courier'>@tailwindcss/vite</font>) y se "
    "importa con <font face='Courier'>@import \"tailwindcss\"</font>, sin archivo de configuración tradicional. "
    "<b>Lucide</b> exporta cada icono como componente React optimizado, admite color, tamaño y grosor por props, "
    "es tree-shakeable y cuenta con soporte TypeScript y pautas de accesibilidad."))

story.append(h2("4.2 Backend: Supabase"))
story.append(p(
    "Supabase entrega una base PostgreSQL completa —no una abstracción— sobre la que se construyen Auth, "
    "Storage, Realtime y Edge Functions. Incluye copias diarias y recuperación puntual en planes de pago, "
    "extensiones como <font face='Courier'>pgvector</font>, <font face='Courier'>PostGIS</font> y "
    "<font face='Courier'>pg_cron</font>, y APIs REST/GraphQL generadas automáticamente."))
for t in [
    "<b>Auth:</b> JWT, correo y contraseña, magic link, OTP, OAuth, SSO empresarial y MFA; integra con RLS para autorización fila por fila.",
    "<b>Realtime:</b> Broadcast, Presence y Postgres Changes; permite que las cotizaciones y cambios de cartera se reflejen sin recargar.",
    "<b>Edge Functions:</b> TypeScript sobre Deno, distribuidas globalmente; ideales para consultar proveedores, ocultar claves y responder webhooks.",
    "<b>Storage:</b> documentos KYC y reportes con políticas RLS; no incluido en los backups de base de datos, requiere plan de respaldo propio.",
]:
    story.append(b(t))

story.append(h2("4.3 Fuentes de datos de mercado"))
story.append(tbl(
    ["Proveedor", "Activos", "Acceso", "Límites observados", "Uso previsto"],
    [
        ["Binance WebSocket", "BTC/USDT", "Sin clave", "Stream público sin límite declarado", "Tick en tiempo real"],
        ["Gold Price API", "XAU, XAG, Cu, BTC, ETH", "Sin clave, CORS", "Hasta 6 peticiones/segundo", "Contado de metales y cobre"],
        ["Twelve Data", "Acciones, ETFs, forex, cripto, materias primas", "Clave", "Basic: 8 créditos/min y 800/día; Grow desde US$49/mes; sin límite diario en planes de pago", "Cotizaciones e histórico OHLC"],
        ["Alpha Vantage", "WTI, índices, fundamentales, 50+ indicadores", "Clave", "Más de 130 endpoints y 9 clases de activos; intradía premium", "Petróleo y datos complementarios"],
    ],
    [3.0 * cm, 3.4 * cm, 2.0 * cm, 5.6 * cm, CONTENT_W - 14.0 * cm]))
story.append(p(
    "La cotización de oro observada durante la consulta fue de <b>US$ 3.657,75 por onza</b> (Gold Price API), "
    "con variación de +0,27% en 24 horas y -15,85% en un año. Estos valores se citan como ejemplo de dato "
    "recuperado y no como precio vigente al momento de leer este documento."))
story.append(figure("fig01_mercado.png",
                    "Figura 2 · Evolución normalizada de cinco activos representativos, construida con la serie determinista del dashboard adjunto."))
story.append(figure("fig02_asignacion.png",
                    "Figura 3 · Asignación objetivo de referencia para un perfil moderado; parametrizable por cliente."))

story.append(h2("4.4 Marco normativo y ético"))
story.append(tbl(
    ["Tema", "Requerimiento", "Impacto en el sistema"],
    [
        ["Relación fiduciaria", "Actuar en el interés del cliente; evitar conflictos de comisiones", "Registro de recomendaciones y divulgación clara de fees"],
        ["Registro de asesores", "Según jurisdicción y AUM (RIA ante SEC cuando aplique)", "Configuración por país y evidencia documental"],
        ["Protección de datos", "Consentimiento, minimización, derecho al olvido", "RLS, cifrado, política de retención y exportación"],
        ["Datos de mercado", "Licencias de uso comercial y redistribución", "Plan comercial antes de mostrar datos a clientes"],
        ["Ciber seguridad", "Control de acceso, trazabilidad y respuesta a incidentes", "MFA, auditoría, monitoreo y plan de contingencia"],
        ["Aviso de riesgo", "Los precios pueden tener retraso y no constituyen asesoramiento", "Aviso visible en el pie del dashboard"],
    ],
    [3.4 * cm, 6.2 * cm, CONTENT_W - 9.6 * cm]))

# --- 5. Arquitectura ---
story.append(h1("5. Arquitectura propuesta"))
story.append(h2("5.1 Visión general"))
story.append(p(
    "La solución sigue una arquitectura de cuatro capas: <b>fuentes de datos</b> (APIs y formularios), "
    "<b>procesamiento</b> (Edge Functions y trabajos programados), <b>persistencia</b> (Postgres, Auth, Realtime, "
    "Storage) y <b>presentación</b> (SPA React). La observabilidad y la seguridad atraviesan todas las capas."))
story.append(figure("fig06_arquitectura.png", "Figura 4 · Arquitectura por capas y flujo principal de datos."))
story.append(figure("fig07_mapa_conceptual.png", "Figura 5 · Mapa conceptual de los dominios de la aplicación.", width=CONTENT_W * 0.86))
story.append(figure("fig12_flujo_datos.png", "Figura 6 · Flujo de ingesta de cotizaciones con fallback a serie determinista."))

story.append(h2("5.2 Principios de diseño"))
for t in [
    "<b>Seguridad por diseño:</b> RLS y menor privilegio desde la primera migración, no como parche final.",
    "<b>Fuente única de verdad:</b> la base de datos define el estado; la UI solo presenta y envía intenciones.",
    "<b>Adaptadores de proveedor:</b> cada API se consume detrás de una interfaz común para poder sustituirla.",
    "<b>Degradación elegante:</b> si falla un proveedor, se muestra el último dato válido con su antigüedad.",
    "<b>Observabilidad:</b> cada integración registra estado, último éxito y motivo de fallo.",
    "<b>Reutilización:</b> se conservan los componentes del dashboard AURUM y la lógica de programación de contenidos.",
]:
    story.append(b(t))

story.append(h2("5.3 Decisiones de arquitectura (ADR resumidas)"))
story.append(tbl(
    ["ID", "Decisión", "Motivo", "Alternativa descartada"],
    [
        ["ADR-01", "Supabase como backend unificado", "Reduce integración y tiempo de entrega; RLS nativo", "Backend propio con Node + Postgres"],
        ["ADR-02", "React + Vite para el frontend", "Reutilización del código existente y build rápido", "Next.js (SSR no requerido en MVP)"],
        ["ADR-03", "Tailwind CSS 4 + Lucide", "Consistencia visual, tree-shaking y accesibilidad", "CSS custom + librería de iconos pesada"],
        ["ADR-04", "Edge Functions para integraciones", "Oculta claves y controla rate limiting", "Llamadas directas desde el navegador"],
        ["ADR-05", "Tabla quotes con UPSERT + índice por (asset_id, timestamp)", "Consultas eficientes y series ordenadas", "Almacenar series en JSON dentro de assets"],
        ["ADR-06", "Modo demo con serie determinista", "Continuidad visual cuando falla un proveedor", "Mostrar error vacío"],
    ],
    [1.9 * cm, 5.4 * cm, 5.4 * cm, CONTENT_W - 12.7 * cm]))

# --- 6. Modelo de datos ---
story.append(h1("6. Modelo de datos"))
story.append(figure("fig08_er.png", "Figura 7 · Modelo entidad-relación del núcleo del sistema."))
story.append(h2("6.1 Catálogo de tablas"))
story.append(tbl(
    ["Tabla", "Propósito", "Campos clave", "RLS"],
    [
        ["profiles", "Usuarios y roles de la aplicación", "id, role, full_name, avatar_url, created_at", "Propio / admin"],
        ["clients", "Clientes, KYC y perfil de riesgo", "id, profile_id, document_type, risk_profile, kyc_status", "Gestor asignado"],
        ["accounts", "Cuentas y saldos de efectivo", "id, client_id, currency, balance", "Cliente / gestor"],
        ["assets", "Catálogo de instrumentos", "id, ticker, name, asset_class, provider", "Lectura autenticada"],
        ["quotes", "Series OHLC y precio más reciente", "id, asset_id, timestamp, open, high, low, close, volume", "Lectura autenticada"],
        ["portfolios", "Carteras por cliente y objetivo", "id, client_id, objective, benchmark, start_date", "Cliente / gestor"],
        ["holdings", "Posiciones por cartera", "id, portfolio_id, asset_id, quantity, avg_price", "Cliente / gestor"],
        ["transactions", "Altas, bajas, dividendos y comisiones", "id, portfolio_id, type, quantity, amount, executed_at", "Gestor / auditor"],
        ["alerts", "Reglas de alerta", "id, user_id, asset_id, condition, channel, enabled", "Propio"],
        ["alert_events", "Historial de disparos", "id, alert_id, triggered_at, value", "Propio"],
        ["reports", "Reportes generados", "id, portfolio_id, period, file_path, created_at", "Cliente / gestor"],
        ["integrations", "Credenciales y estado de proveedores", "id, provider, status, last_sync", "Solo service_role"],
        ["audit_log", "Trazabilidad de acciones sensibles", "id, actor_id, action, table_name, record_id, at", "Solo admin"],
        ["notification_queue", "Correos y mensajes pendientes", "id, channel, payload, status, attempts", "Solo service_role"],
    ],
    [3.0 * cm, 5.0 * cm, 6.3 * cm, CONTENT_W - 14.3 * cm]))

story.append(h2("6.2 Estrategia de Row Level Security"))
story.append(tbl(
    ["Política", "Tablas", "Condición", "Perfil"],
    [
        [" Lectura propia", "clients, accounts, portfolios", "auth.uid() = profile_id o gestor asignado", "Cliente / gestor"],
        [" Lectura de catálogo", "assets, quotes", "auth.role() = 'authenticated'", "Todos los autenticados"],
        [" Escritura restringida", "holdings, transactions", "solo gestor o service_role", "Gestor / backend"],
        [" Aislamiento por cliente", "reports, alert_events", "user_id = auth.uid()", "Usuario"],
        [" Auditoría", "audit_log", "solo lectura para admin", "Admin"],
        [" Secretos", "integrations", "sin acceso desde cliente; Edge Functions", "service_role"],
    ],
    [3.4 * cm, 4.4 * cm, 5.6 * cm, CONTENT_W - 13.4 * cm]))
story.append(note("Regla de oro",
                  "Ninguna tabla se expone sin RLS. Las claves de proveedores se guardan como secretos del proyecto "
                  "Supabase y nunca llegan al navegador. Las operaciones sensibles se ejecutan con service_role "
                  "desde Edge Functions y quedan registradas en audit_log.", tone="teal"))

story.append(h2("6.3 Ejemplo de esquema y política"))
story.append(Preformatted(
"""-- Habilitar RLS y política de lectura por gestor
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "gestiona sus carteras" ON public.portfolios
  FOR ALL USING (
    auth.uid() = client_id OR
    EXISTS (SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.role IN ('gestor','admin'))
  );

-- Ingesta de cotizaciones desde Edge Function (service_role)
INSERT INTO public.quotes (asset_id, timestamp, open, high, low, close, volume)
VALUES ($1, $2, $3, $4, $5, $6, $7)
ON CONFLICT (asset_id, timestamp) DO UPDATE
SET close = EXCLUDED.close, volume = EXCLUDED.volume;""", S["Code"]))
story.append(cap("Listado 1 · Fragmento representativo de SQL (no incluido en el PDF como código ejecutable)."))

# --- 7. Requisitos ---
story.append(h1("7. Requisitos del sistema"))
story.append(h2("7.1 Requisitos funcionales"))
story.append(tbl(
    ["ID", "Requisito", "Prioridad", "Sprint"],
    [
        ["RF-01", "Visualizar cotizaciones de los 14 activos con tarjetas y sparkline", "Alta", "S1"],
        ["RF-02", "Gráfico principal con velas, líneas y puntos; rangos Día a 5 años", "Alta", "S1"],
        ["RF-03", "Filtrar activos por categoría en escritorio y móvil", "Media", "S1"],
        ["RF-04", "Iniciar sesión con correo y contraseña; recuperar contraseña", "Alta", "S3"],
        ["RF-05", "Gestionar roles: admin, gestor, analista, cliente", "Alta", "S3"],
        ["RF-06", "Registrar clientes con datos de contacto, KYC y perfil de riesgo", "Alta", "S3"],
        ["RF-07", "Crear carteras y asignar objetivo, benchmark y horizonte", "Alta", "S5"],
        ["RF-08", "Registrar posiciones y movimientos (compra, venta, dividendo, comisión)", "Alta", "S5"],
        ["RF-09", "Calcular valoración diaria y rentabilidad por cartera", "Alta", "S5"],
        ["RF-10", "Actualizar precios desde proveedores con caché y fallback", "Alta", "S4"],
        ["RF-11", "Mostrar estado de conexión de cada fuente y última sincronización", "Media", "S4"],
        ["RF-12", "Definir alertas por precio, variación o volatilidad", "Media", "S6"],
        ["RF-13", "Enviar notificaciones por correo y registro en app", "Media", "S6"],
        ["RF-14", "Generar reportes de cartera en PDF y CSV", "Alta", "S6"],
        ["RF-15", "Exportar movimientos con filtros por fecha y tipo", "Media", "S6"],
        ["RF-16", "Registrar interacciones y leads de clientes (CRM básico)", "Media", "S6"],
        ["RF-17", "Programar comunicaciones con Meta Graph API (reutilización)", "Baja", "S6"],
        ["RF-18", "Consultar bitácora de auditoría filtrada por usuario y fecha", "Alta", "S7"],
        ["RF-19", "Panel administrativo de integraciones y secretos", "Alta", "S7"],
        ["RF-20", "Búsqueda global de clientes, activos y movimientos", "Baja", "S7"],
        ["RF-21", "Vista responsive con navegación colapsable", "Alta", "S2"],
        ["RF-22", "Aviso de riesgo y licencia de datos en el pie de página", "Alta", "S7"],
        ["RF-23", "Cambio de contraseña y cierre de sesión global", "Media", "S3"],
        ["RF-24", "Configuración de umbrales y preferencias por usuario", "Baja", "S7"],
    ],
    [1.7 * cm, 9.1 * cm, 1.9 * cm, CONTENT_W - 12.7 * cm], aligns={2, 3}))

story.append(h2("7.2 Requisitos no funcionales"))
story.append(tbl(
    ["ID", "Requisito", "Meta", "Verificación"],
    [
        ["RNF-01", "Disponibilidad del servicio", "99,5% mensual", "Monitor de uptime"],
        ["RNF-02", "Tiempo de carga inicial (LCP)", "< 2,5 s en 4G", "Lighthouse / RUM"],
        ["RNF-03", "Actualización de cotizaciones", "< 5 s desde el proveedor", "Trazas y timestamps"],
        ["RNF-04", "Cobertura de pruebas automatizadas", "≥ 85% de lógica crítica", "Vitest + coverage"],
        ["RNF-05", "Seguridad de accesos", "MFA y RLS en todas las tablas", "Revisión y pentest"],
        ["RNF-06", "Trazabilidad", "100% de acciones sensibles registradas", "audit_log"],
        ["RNF-07", "Accesibilidad", "WCAG 2.2 AA", "axe + auditoría manual"],
        ["RNF-08", "Compatibilidad", "Chrome, Edge, Safari, Firefox (últimas 2 versiones)", "Matriz de navegadores"],
        ["RNF-09", "Respaldo", "Copia diaria + PITR 7 días", "Simulacro de restauración"],
        ["RNF-10", "Observabilidad", "Logs, métricas y alertas centralizadas", "Supabase + Sentry"],
        ["RNF-11", "Licencias de datos", "Uso comercial vigente antes de go-live", "Acta de cumplimiento"],
        ["RNF-12", "Internacionalización", "Español (es-ES) con preparación para inglés", "Revisión de textos"],
        ["RNF-13", "Escalabilidad", "Hasta 500 usuarios concurrentes", "Prueba de carga"],
        ["RNF-14", "Mantenibilidad", "Deuda técnica documentada y < 5% TODO críticos", "Revisión de código"],
    ],
    [1.7 * cm, 6.0 * cm, 5.0 * cm, CONTENT_W - 12.7 * cm]))

story.append(h2("7.3 Historias de usuario prioritarias"))
for t in [
    "Como gestor, quiero ver todas las cotizaciones en una sola pantalla para detectar oportunidades rápidamente.",
    "Como cliente, quiero consultar el valor actual de mi cartera y su rentabilidad para tomar decisiones informadas.",
    "Como analista, quiero exportar movimientos a CSV para conciliar con el contador.",
    "Como administrador, quiero asignar roles para que cada usuario vea solamente la información que le corresponde.",
    "Como gestor, quiero recibir una alerta cuando un activo supera mi umbral para reaccionar a tiempo.",
    "Como operador, quiero saber qué proveedor falló y cuándo se restauró para dar soporte al cliente.",
]:
    story.append(b(t))

# --- 8. Diseño de solución ---
story.append(h1("8. Diseño de la solución e interfaz"))
story.append(h2("8.1 Módulos funcionales"))
story.append(tbl(
    ["Módulo", "Descripción", "Usuarios", "Sprint"],
    [
        ["Panel de mercado", "Cotizaciones, gráficas, filtros y estado de fuentes", "Todos", "S1 / S4"],
        ["Clientes y KYC", "Ficha, documentos, perfil de riesgo y consentimiento", "Gestor / admin", "S3"],
        ["Carteras", "Objetivos, posiciones, valoración y rentabilidad", "Gestor / cliente", "S5"],
        ["Movimientos", "Altas, bajas, dividendos, comisiones y saldos", "Gestor", "S5"],
        ["Reportes", "Generación PDF/CSV y programación de envíos", "Gestor / cliente", "S6"],
        ["Alertas", "Reglas, disparos y notificaciones", "Todos", "S6"],
        ["CRM y comunicaciones", "Leads, interacciones y programación de publicaciones", "Marketing", "S6"],
        ["Administración", "Roles, integraciones, secretos y auditoría", "Admin", "S7"],
        ["Ayuda y avisos", "Glosario, aviso de riesgo y guías rápidas", "Todos", "S7"],
    ],
    [3.2 * cm, 7.4 * cm, 3.4 * cm, CONTENT_W - 14.0 * cm]))

story.append(h2("8.2 Sistema de diseño"))
story.append(tbl(
    ["Elemento", "Definición", "Uso"],
    [
        ["Paleta", "Azul petróleo #0F172A, dorado #D99A1B, teal #0D9488, grises slate", "Identidad, estados al alza/bajada y acentos"],
        ["Tipografía", "Inter o sistema (UI); JetBrains Mono para cifras tabulares", "Legibilidad de datos numéricos"],
        ["Iconografía", "Lucide React, 18–20 px, trazo 1.8, etiqueta accesible", "Navegación, acciones y estados"],
        ["Componentes", "Card, Badge, DataTable, Modal, Toast, Select, DatePicker", "Reutilización y consistencia"],
        ["Espaciado", "Escala múltiplo de 4 px; radios 8/12/16 px", "Ritmo visual y jerarquía"],
        ["Temas", "Modo claro por defecto; modo oscuro opcional en S7", "Preferencia del usuario"],
    ],
    [2.8 * cm, 7.2 * cm, CONTENT_W - 10.0 * cm]))
story.append(figure("fig10_wireframe.png", "Figura 8 · Propuesta de pantalla principal: navegación, indicadores, gráfico y tarjetas de activos."))

story.append(h2("8.3 Accesibilidad y responsive"))
for t in [
    "Contraste mínimo 4,5:1 para texto normal y 3:1 para componentes grandes (WCAG 2.2 AA).",
    "Todos los iconos de Lucide llevan <font face='Courier'>aria-label</font> o texto visible equivalente.",
    "Navegación por teclado completa; foco visible y orden lógico de tabulación.",
    "Tablas con encabezados <font face='Courier'>th</font> y cifras alineadas a la derecha.",
    "Diseño mobile-first: barra lateral en escritorio, chips y menú colapsable en móvil.",
    "Estados de carga, vacío y error con mensajes explícitos, no solo color.",
]:
    story.append(b(t))

# --- 9. Plan de trabajo ---
story.append(h1("9. Plan de trabajo detallado"))
story.append(h2("9.1 Metodología"))
story.append(p(
    "Se adopta Scrum con sprints de dos semanas. Cada sprint tiene un objetivo, un backlog priorizado, una "
    "demostración al final y una retrospectiva. La Definition of Done exige: código revisado, pruebas "
    "automáticas en verde, migraciones versionadas, documentación actualizada y despliegue a entorno de "
    "desarrollo. Se usa un tablero Kanban con columnas <i>Por hacer / En curso / En revisión / Hecho</i>."))

story.append(h2("9.2 Sprints y entregables"))
story.append(tbl(
    ["Sprint", "Semanas", "Objetivo", "Entregables clave", "Puntos"],
    [
        ["S0", "1–2", "Descubrimiento y preparación", "Acta de alcance, ADR, diseño de esquema, entornos y pipeline", "—"],
        ["S1", "3–4", "Cimientos y panel de mercado", "Scaffold Vite/React/Tailwind/Lucide, layout, gráficas y filtros", "15"],
        ["S2", "5–6", "Modelo de datos e ingesta", "Tablas Supabase, índices, seed, Edge Function de cotizaciones", "14"],
        ["S3", "7–8", "Identidad y seguridad", "Auth, roles, RLS, auditoría y altas de clientes/KYC", "17"],
        ["S4", "9–10", "Datos en vivo y confiabilidad", "Integración de proveedores, caché, fallback y estado de fuentes", "16"],
        ["S5", "11–12", "Carteras y movimientos", "Portfolios, holdings, transacciones y valoración", "15"],
        ["S6", "13–14", "Reportes, alertas y CRM", "PDF/CSV, alertas, notificaciones y módulo de leads", "18"],
        ["S7", "15–16", "Hardening y despliegue", "Pentest, UAT, carga, producción, documentación y capacitación", "17"],
        ["S8 (ext. post-cierre)", "17–18", "Carteras con datos reales, precio medio ponderado y P&L realizado", "Selector Cliente→Cartera, totales Valor Total/P&L, corrección centavos→USD, trigger 008 en BD, seed por cliente y limpieza de legacy, historial de Ganancias Realizadas en /carteras y /carteras/:id", "24"],
        ["S8_EXT3 (27/12/2026)", "27/12", "Resiliencia histórica, caché compartida y filtro dinámico de acciones", "Proxy velas Finnhub con breaker 403/429→503, Finnhub primera fuente y breakers de 5 min, caché Supabase market_history_cache (TTL 6 h) en los 4 proxies históricos, filtro «Acciones» dinámico con ANT/SHOP, conCustoms() y 6 variables en Preview/Production", "—"],
    ],
    [1.5 * cm, 1.9 * cm, 3.9 * cm, 7.5 * cm, CONTENT_W - 14.8 * cm], aligns={4}))
story.append(p(
    "Extensión Sprint 8 (S8_EXT, 25–26/12/2026): tras el cierre de Sprint 7 se endureció el módulo de Carteras (S5) "
    "con datos reales filtrados por cartera, el panel de exportación CSV separado de la tabla (S6 · RF-15), la "
    "migración 008, que mantiene el precio medio ponderado de <i>holdings</i> con un trigger atómico en Supabase, y "
    "la integración del historial de <b>Ganancias Realizadas</b> (<i>realized_pnl</i>, migraciones 008/009) en "
    "<i>/carteras</i> y <i>/carteras/:id</i>, filtrado por <i>portfolio_id</i> y protegido por RLS (T8.9–T8.10). "
    "Detalle, mapeo por sprint de origen y evidencia en <i>Sprint8_Acta_Execucion.md</i> (acta S8_EXT del Ciclo de Sprints)."))
story.append(p(
    "Extensión Sprint 8 · tercera continuación (S8_EXT3, 27/12/2026): sobre S8_EXT2 (T8.11–T8.22) se reforzó la "
    "resiliencia de los históricos, la protección de cuotas y la conservación de activos manuales (T8.23–T8.30). "
    "Se incorporó el proxy de velas <font face='Courier'>app/api/finnhub-history/[symbol].ts</font> con caché "
    "memoria y CDN de 5 min y breaker <font face='Courier'>403/429 → 503</font> (la clave vigente no habilita "
    "<font face='Courier'>/stock/candle</font> y devuelve <font face='Courier'>403</font>), y Finnhub pasó a ser "
    "la primera fuente en <font face='Courier'>useHistoricalData.ts</font> con breakers "
    "<font face='Courier'>finnhubBlockedUntil</font> / <font face='Courier'>nasdaqBlockedUntil</font> de 5 min y "
    "<font face='Courier'>histFailAt</font> de 15 s a 60 s (T8.23–T8.24). Se creó la caché compartida Supabase "
    "<font face='Courier'>market_history_cache</font> (TTL 6 h, SELECT público por RLS, escritura solo con "
    "<font face='Courier'>SUPABASE_SERVICE_ROLE_KEY</font>, degradación silenciosa; T8.25) y se integró en los "
    "cuatro proxies históricos <font face='Courier'>alpha</font>, <font face='Courier'>twelve</font>, "
    "<font face='Courier'>nasdaq</font> y <font face='Courier'>finnhub</font> (T8.26). El filtro «Acciones» de "
    "<font face='Courier'>Mercado.tsx</font> pasó a ser dinámico e incluye ANT y SHOP desde Supabase (T8.27 · RF-03), "
    "mientras <font face='Courier'>conCustoms()</font> preserva los activos manuales en los aciertos de caché "
    "(T8.28 · RF-01/RF-10). Verificación: Producción 14/14 <i>(Live)</i>; «Todos» 16 y «Acciones» 9 con ANT "
    "<i>live 157,14 · Twelve Data (Live)</i>; errores de API en primera carga reducidos de ~20+ a 8 por los "
    "breakers; <font face='Courier'>vercel build</font> limpio y <b>155 passed | 5 skipped</b> (16 archivos, +8 "
    "tests; T8.29). Despliegue con 6 variables en Preview (5 Config + <font face='Courier'>ALPHA_VANTAGE_API_KEY"
    "</font> Secret), adición de esta clave a <font face='Courier'>app/.env</font> y Production "
    "<font face='Courier'>dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk</font> / "
    "<font face='Courier'>dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX</font> bajo el alias "
    "<i>https://tec-data-gestion-portafolio-r1ym.vercel.app</i> (T8.30). <b>Pendiente para activar la caché "
    "compartida:</b> ejecutar <font face='Courier'>tools/010_market_history_cache.sql</font> en Supabase y "
    "configurar <font face='Courier'>SUPABASE_SERVICE_ROLE_KEY</font> en Vercel. Detalle en "
    "<i>architecture/task_plan.md</i> §26 y <i>architecture/progress.md</i>."))
story.append(tbl(
    ["Trazabilidad S8_EXT3", "Requisito", "Cambio", "Evidencia"],
    [
        ["RF-03", "Filtro «Acciones» dinámico", "Mercado.tsx incluye ANT y SHOP desde Supabase assets; conCustoms() los preserva en cache hits (T8.27–T8.28)", "«Todos» 16 · «Acciones» 9; ANT live 157,14 · Twelve Data (Live)"],
        ["RNF-03", "Circuit breakers + caché compartida", "Proxy Finnhub 403/429→503, breakers Finnhub/Nasdaq de 5 min, market_history_cache (TTL 6 h, RLS) integrada en los 4 proxies históricos (T8.23–T8.26, T8.30)", "Errores 1.ª carga ~20+→8; 14/14 (Live); 155 passed | 5 skipped"],
    ],
    [2.2 * cm, 3.4 * cm, 6.6 * cm, CONTENT_W - 12.2 * cm]))
story.append(figure("fig03_gantt.png", "Figura 9 · Cronograma de 16 semanas con hitos de control."))
story.append(figure("fig09_velocity.png", "Figura 10 · Burndown y velocidad planificados (120 puntos totales)."))

story.append(h2("9.3 Hitos de control"))
story.append(tbl(
    ["Hito", "Semana", "Criterio de aceptación", "Responsable"],
    [
        ["H1 · Arquitectura aprobada", "4", "ADR firmados y prototipo de panel funcionando", "PO + Arquitecto"],
        ["H2 · Seguridad validada", "8", "RLS verificado y prueba de roles superada", "Analista de cumplimiento"],
        ["H3 · Datos confiables", "10", "Cotizaciones en vivo con fallback y licencia comercial en vigor", "Backend + Cumplimiento"],
        ["H4 · Producto completo", "14", "Todos los RF de alta y media aceptados en staging", "PO + QA"],
        ["GO-LIVE", "16", "UAT aprobada, monitoreo activo y plan de rollback probado", "Dirección"],
    ],
    [4.2 * cm, 1.7 * cm, 7.0 * cm, CONTENT_W - 12.9 * cm]))

story.append(h2("9.4 Backlog priorizado (versión inicial)"))
story.append(tbl(
    ["Prioridad", "Ítem", "Valor de negocio", "Sprint"],
    [
        ["P0", "Autenticación y RLS por rol", "Evita fugas de información entre clientes", "S3"],
        ["P0", "Ingesta de precios con fallback", "Base de toda la valoración", "S4"],
        ["P0", "Valoración de carteras", "Entregable central para el cliente", "S5"],
        ["P0", "Licencia comercial de datos", "Requisito legal para operar", "S4"],
        ["P1", "Reportes PDF/CSV", "Reduce trabajo manual y mejora servicio", "S6"],
        ["P1", "Alertas y notificaciones", "Diferenciador competitivo", "S6"],
        ["P1", "Auditoría completa", "Trazabilidad ante incidencias", "S7"],
        ["P1", "Panel de estado de integraciones", "Reduce tiempo de soporte", "S7"],
        ["P2", "CRM y programación de publicaciones", "Aprovecha app previa de Tec Data", "S6"],
        ["P2", "Modo oscuro y búsqueda global", "Mejora experiencia de uso", "S7"],
        ["P3", "Datos fundamentales avanzados", "Depende de plan Pro/Ultra", "Backlog"],
        ["P3", "Aplicación móvil nativa", "Segunda fase tras validación web", "Backlog"],
    ],
    [1.9 * cm, 6.2 * cm, 6.8 * cm, CONTENT_W - 14.9 * cm], aligns={3}))

story.append(h2("9.5 Equipo y dedicación"))
story.append(tbl(
    ["Rol", "Dedicación", "Personas-semana", "Responsabilidades"],
    [
        ["Product Owner / Líder", "25%", "4,0", "Backlog, aceptación, comunicación con dirección"],
        ["Desarrollador Frontend", "100%", "16,0", "React, Tailwind, gráficas, accesibilidad"],
        ["Desarrollador Backend / Datos", "75%", "12,0", "Supabase, RLS, Edge Functions, integraciones"],
        ["Ingeniero QA", "37,5%", "6,0", "Pruebas, UAT, automatización"],
        ["Diseñador UX/UI", "15%", "2,4", "Sistema de diseño y wireframes"],
        ["DevOps / Seguridad", "19%", "3,0", "CI/CD, monitoreo, pentest, respaldo"],
        ["Soporte / Operaciones", "10%", "1,6", "Documentación y capacitación de usuarios"],
    ],
    [4.4 * cm, 2.3 * cm, 2.9 * cm, CONTENT_W - 9.6 * cm], aligns={1, 2}))

story.append(h2("9.6 Estimación de esfuerzo y presupuesto"))
story.append(tbl(
    ["Concepto", "Detalle", "Costo estimado (US$)"],
    [
        ["Recursos humanos", "31,4 personas-semana (tarifas referenciales LATAM)", "195.100"],
        ["Supabase Pro", "4 meses × US$25", "100"],
        ["Datos de mercado", "4 meses × US$49 (plan Grow o superior según licencia)", "196"],
        ["Dominio, hosting y CDN", "4 meses × US$20", "80"],
        ["Monitoreo y errores", "4 meses × US$29", "116"],
        ["Correo transaccional y otros", "4 meses × US$25", "100"],
        ["Subtotal", "", "195.692"],
        ["Contingencia (10%)", "Riesgos y variaciones de alcance", "19.569"],
        ["TOTAL REFERENCIAL", "", "215.261"],
    ],
    [4.0 * cm, 8.4 * cm, CONTENT_W - 12.4 * cm], aligns={2}))
story.append(note("Precisión del presupuesto",
                  "Las cifras son orientativas y sirven para planificación. Deben sustituirse por cotizaciones "
                  "reales de equipo y proveedores. El costo de licencias de datos puede crecer significativamente "
                  "si se requiere uso profesional o redistribución a clientes.", tone="gold"))

# --- 10. Calidad y seguridad ---
story.append(h1("10. Calidad, seguridad y cumplimiento"))
story.append(h2("10.1 Estrategia de pruebas"))
story.append(figure("fig11_pruebas.png", "Figura 11 · Pirámide de pruebas y automatización en CI."))
story.append(tbl(
    ["Nivel", "Herramienta", "Qué se prueba", "Meta"],
    [
        ["Unitarias", "Vitest", "Cálculo de rentabilidad, normalización de datos, validaciones", "≥ 90% lógica crítica"],
        ["Integración", "Supabase CLI local + Supertest", "RLS, triggers, Edge Functions y contratos de API", "Todas las políticas"],
        ["Componentes", "Testing Library", "Tarjetas, filtros, formularios y estados", "Flujos principales"],
        ["E2E", "Playwright", "Login → cartera → reporte → alerta", "10 escenarios críticos"],
        ["Carga", "k6", "500 usuarios concurrentes y 14 activos en vivo", "LCP < 2,5 s"],
        ["Seguridad", "OWASP ZAP + revisión", "Inyección, XSS, RLS bypass, secretos", "0 hallazgos altos"],
        ["UAT", "Checklist manual", "Aceptación de gestores y administradores", "100% RF altos"],
    ],
    [2.6 * cm, 3.6 * cm, 6.6 * cm, CONTENT_W - 12.8 * cm]))

story.append(h2("10.2 Controles de seguridad"))
story.append(tbl(
    ["Control", "Implementación", "Sprint"],
    [
        ["Autenticación", "Supabase Auth con JWT y sesiones cortas", "S3"],
        ["MFA", "TOTP para roles gestor y admin", "S3"],
        ["Autorización", "RLS + roles en profiles; service_role solo en Edge Functions", "S3"],
        ["Secretos", "Supabase project secrets; nunca en el repositorio ni en el cliente", "S2"],
        ["Cifrado", "TLS en tránsito; cifrado en reposo administrado por Supabase", "S2"],
        ["Auditoría", "audit_log con actor, acción, tabla, registro y fecha", "S3"],
        ["Rate limiting", "Límites en Edge Functions y proveedores", "S4"],
        ["Validación de entrada", "Esquemas Zod en formularios y Edge Functions", "S3"],
        ["Respaldo", "Copias diarias y PITR; Storage con exportación separada", "S7"],
        ["Respuesta a incidentes", "Playbook de roles, comunicación y rollback", "S7"],
    ],
    [3.2 * cm, 9.6 * cm, CONTENT_W - 12.8 * cm], aligns={2}))

story.append(h2("10.3 Licencias de datos — punto crítico"))
story.append(p(
    "La documentación oficial de Twelve Data establece que el plan <b>Basic</b> es para uso personal o interno "
    "y <b>no está licenciado para uso comercial</b>; si los datos se muestran a clientes o forman parte de un "
    "producto o servicio, se requiere un plan business. Los planes Grow, Pro y Ultra tienen créditos por minuto "
    "de 55, 610 y 2.584 respectivamente y eliminan el límite diario de 800 del plan gratuito. Alpha Vantage "
    "indica que el uso comercial requiere contactar con ventas. En consecuencia, el Sprint 4 incluye como "
    "criterio de salida la contratación y el acta de cumplimiento correspondiente."))

story.append(h2("10.4 Matriz de riesgos"))
story.append(figure("fig04_riesgos.png", "Figura 12 · Matriz probabilidad-impacto de los riesgos identificados."))
story.append(tbl(
    ["ID", "Riesgo", "P", "I", "Mitigación", "Responsable"],
    [
        ["R1", "Licencia de datos insuficiente para uso comercial", "Baja", "Alto", "Contratar plan business en S4; acta legal", "Cumplimiento"],
        ["R2", "Latencia o caída de APIs de mercado", "Media", "Medio", "Caché, reintentos, fallback determinista y estado visible", "Backend"],
        ["R3", "Brecha de seguridad o fuga de datos", "Posible", "Crítico", "RLS, MFA, pentest, auditoría y monitoreo", "Seguridad"],
        ["R4", "Datos incorrectos o desactualizados", "Media", "Medio", "Validación, timestamp y conciliación diaria", "Datos"],
        ["R5", "Cambios normativos durante el proyecto", "Baja", "Medio", "Revisión en S3 y S7; diseño configurable por país", "Cumplimiento"],
        ["R6", "Crecimiento de alcance", "Media", "Bajo", "Priorización con PO y control de cambios por sprint", "PO"],
        ["R7", "Baja adopción por los gestores", "Media", "Bajo", "UAT temprana, capacitación y feedback continuo", "PO"],
        ["R8", "Dependencia de un proveedor", "Baja", "Alto", "Adaptador por proveedor y fallback multicapa", "Arquitecto"],
    ],
    [1.2 * cm, 5.2 * cm, 1.7 * cm, 1.7 * cm, 6.2 * cm, CONTENT_W - 16.0 * cm], aligns={2, 3}))

# --- 11. Despliegue ---
story.append(h1("11. Despliegue y operación"))
story.append(h2("11.1 Entornos"))
story.append(tbl(
    ["Entorno", "Uso", "Datos", "Acceso"],
    [
        ["Local", "Desarrollo individual con Supabase CLI", "Semilla determinista", "Desarrolladores"],
        ["Development", "Integración continua y pruebas", "Datos sintéticos", "Equipo técnico"],
        ["Staging", "UAT, demos y pruebas de carga", "Copia anonimizada", "PO, QA, gestores"],
        ["Producción", "Uso real de Tec Data", "Datos reales con respaldo", "Usuarios autorizados"],
    ],
    [2.6 * cm, 6.0 * cm, 5.0 * cm, CONTENT_W - 13.6 * cm]))
story.append(h2("11.2 Pipeline de entrega continua"))
story.append(tbl(
    ["Etapa", "Acción", "Criterio de paso"],
    [
        ["1. Commit", "Lint (ESLint) y formato (Prettier)", "Sin errores"],
        ["2. Pruebas", "Vitest + Testing Library", "Cobertura ≥ umbral"],
        ["3. Build", "vite build y análisis de bundle", "Sin warnings críticos"],
        ["4. Integración", "Migraciones y pruebas contra Supabase local", "RLS verificado"],
        ["5. E2E", "Playwright en staging", "10 escenarios en verde"],
        ["6. Despliegue", "Publicación de SPA y Edge Functions", "Smoke test posterior"],
    ],
    [2.8 * cm, 8.0 * cm, CONTENT_W - 10.8 * cm]))
story.append(h2("11.3 Monitoreo y continuidad"))
story.append(tbl(
    ["Mecanismo", "Qué observa", "Alerta"],
    [
        ["Uptime", "Disponibilidad de la SPA y APIs", "< 99,5% en 24 h"],
        ["Sentry", "Errores frontend y edge functions", "Nuevo error crítico"],
        ["Supabase logs", "Consultas lentas, RLS denegado, funciones", "Pico de latencia o errores"],
        ["Integraciones", "Última sincronización por proveedor", "> 15 min sin datos"],
        ["Backups", "Copia diaria y PITR", "Fallo de copia"],
        ["Rollback", "Versión anterior de SPA y migración inversa", "Smoke test fallido"],
    ],
    [3.0 * cm, 7.6 * cm, CONTENT_W - 10.6 * cm]))
story.append(figure("fig05_kpi.png", "Figura 13 · Comparación entre línea base y objetivos de servicio."))

# --- 12. Indicadores y cierre ---
story.append(h1("12. Indicadores de éxito y cierre"))
story.append(h2("12.1 KPIs del proyecto"))
story.append(tbl(
    ["KPI", "Línea base", "Objetivo", "Medición"],
    [
        ["Disponibilidad del sistema", "70%", "99,5%", "Monitor mensual"],
        ["Activos con datos en vivo", "20%", "90%", "Estado de integraciones"],
        ["Tiempo de carga (LCP)", "5,5 s", "< 2,5 s", "Lighthouse / RUM"],
        ["Cobertura de pruebas", "30%", "85%", "Reporte de coverage"],
        ["Satisfacción de gestores", "60%", "90%", "Encuesta UAT"],
        ["Trazabilidad de acciones", "25%", "100%", "Conteo en audit_log"],
        ["Tiempo de generación de reporte", "10 min manual", "< 30 s", "Cronómetro en app"],
        ["Incidentes críticos por mes", "No medido", "0", "Registro de incidentes"],
    ],
    [5.4 * cm, 3.0 * cm, 3.0 * cm, CONTENT_W - 11.4 * cm], aligns={1, 2}))
story.append(h2("12.2 Criterios de aceptación finales"))
for t in checklist([
    "Todos los requisitos RF-01 a RF-20 de prioridad alta y media están implementados y aceptados.",
    "RLS activo en todas las tablas; prueba de aislamiento entre roles superada.",
    "Licencia comercial de datos vigente y acta de cumplimiento firmada.",
    "Cobertura de pruebas ≥ 85% en lógica crítica y sin defectos abiertos de severidad alta.",
    "UAT aprobada por al menos tres gestores y un administrador.",
    "Monitoreo, respaldos y plan de rollback operativos en producción.",
    "Documentación de usuario,Runbook y acta de cierre entregados.",
    "Aviso de riesgo y limitaciones de datos visible en la interfaz.",
]):
    story.append(t)
story.append(h2("12.3 Próximos pasos inmediatos"))
for i, t in enumerate([
    "Confirmar con dirección el alcance y el presupuesto referencial.",
    "Designar al Product Owner y al responsable de cumplimiento.",
    "Solicitar cotizaciones de planes comerciales de datos de mercado.",
    "Crear el repositorio del proyecto y fijar versiones exactas de dependencias.",
    "Provisionar proyectos Supabase para development, staging y producción.",
    "Ejecutar el Sprint 0 y levantar el Acta de Arquitectura.",
    "Agendar la primera demostración del panel al final del Sprint 1.",
], 1):
    story.append(b(f"<b>Paso {i}.</b> {t}"))

# --- 13. Glosario ---
story.append(h1("13. Glosario"))
story.append(tbl(
    ["Término", "Definición"],
    [
        ["AUM", "Assets Under Management; activos bajo gestión."],
        ["OHLC", "Open, High, Low, Close; apertura, máximo, mínimo y cierre de una vela."],
        ["RLS", "Row Level Security; seguridad a nivel de fila en PostgreSQL."],
        ["JWT", "JSON Web Token; estándar de token usado por Supabase Auth."],
        ["Edge Function", "Función TypeScript ejecutada en la red edge de Supabase."],
        ["Realtime", "Suscripción a cambios de base de datos y mensajes en Supabase."],
        ["KYC", "Know Your Customer; proceso de identificación del cliente."],
        ["Fiduciario", "Obligación de actuar en el mejor interés del cliente."],
        ["Sparkline", "Mini-gráfico de tendencia dentro de una tarjeta."],
        ["LCP", "Largest Contentful Paint; métrica de carga percibida."],
        ["PITR", "Point-In-Time Recovery; restauración a un instante determinado."],
        ["UAT", "User Acceptance Testing; pruebas de aceptación por usuarios."],
        ["ADR", "Architecture Decision Record; registro de decisión de arquitectura."],
        ["Definitions of Done", "Criterios mínimos para considerar terminada una historia."],
    ],
    [4.0 * cm, CONTENT_W - 4.0 * cm]))

# --- 14. Fuentes ---
story.append(h1("14. Fuentes consultadas"))
story.append(h2("14.1 Fuentes en Internet (acceso 19/12/2026)"))
story.append(tbl(
    ["#", "Fuente", "URL", "Uso en el documento"],
    [
        ["1", "Supabase Docs", "https://supabase.com/docs", "Arquitectura de backend y productos"],
        ["2", "Supabase Auth", "https://supabase.com/docs/guides/auth", "JWT, MFA, proveedores y SSO"],
        ["3", "Supabase Database", "https://supabase.com/docs/guides/database/overview", "Postgres, extensiones y backups"],
        ["4", "Supabase Realtime", "https://supabase.com/docs/guides/realtime", "Broadcast, Presence y cambios"],
        ["5", "Supabase Edge Functions", "https://supabase.com/docs/guides/functions", "Deno, secretos y webhooks"],
        ["6", "Vite Guide", "https://vite.dev/guide/", "Requisitos y características de Vite 8"],
        ["7", "npm registry · react", "https://registry.npmjs.org/react/latest", "Versión 19.3.1"],
        ["8", "npm registry · vite", "https://registry.npmjs.org/vite/latest", "Versión 8.4.4"],
        ["9", "npm registry · tailwindcss", "https://registry.npmjs.org/tailwindcss/latest", "Versión 4.3.5"],
        ["10", "npm registry · lucide-react", "https://registry.npmjs.org/lucide-react/latest", "Versión 1.94.0"],
        ["11", "Tailwind CSS · Using Vite", "https://tailwindcss.com/docs/installation/using-vite", "Instalación con plugin"],
        ["12", "Lucide · React", "https://lucide.dev/guide/packages/lucide-react", "Uso y accesibilidad de iconos"],
        ["13", "Twelve Data Pricing", "https://twelvedata.com/pricing", "Créditos, planes y licencias"],
        ["14", "Alpha Vantage Docs", "https://www.alphavantage.co/documentation/", "Endpoints y clases de activos"],
        ["15", "Gold Price API", "https://gold-api.com/", "Metales, límites y cotización de referencia"],
        ["16", "Investopedia · Asset Management", "https://www.investopedia.com/terms/a/assetmanagement.asp", "Definición, comisiones y tamaño del mercado"],
        ["17", "Binance Spot API Docs", "https://developers.binance.com/docs/binance-spot-api-docs/web-socket-streams", "Referencia citada en el README adjunto"],
        ["18", "Reglamento GDPR (UE) 2016/679", "https://eur-lex.europa.eu/eli/reg/2016/679/oj", "Marco de protección de datos"],
    ],
    [1.0 * cm, 4.2 * cm, 7.0 * cm, CONTENT_W - 12.2 * cm]))

story.append(h2("14.2 Fuentes locales (adjuntos)"))
story.append(tbl(
    ["Ruta", "Descripción"],
    [
        ["_dashbard-activos-financieros/README.md", "Funcionalidad, proveedores, límites y estructura de datos"],
        ["_dashbard-activos-financieros/src/App.jsx", "Interfaz, filtros, gráficas y panel de configuración"],
        ["_dashbard-activos-financieros/src/data/marketData.js", "14 activos y serie histórica determinista"],
        ["_dashbard-activos-financieros/package.json", "Dependencias y scripts del prototipo"],
        ["_tec-data-marketing-digital/dashboard-publish-rrss/docs/", "Sprints, actas y manual de la app de videos"],
        ["tmp_listado_urls.json", "Inventario de URLs de páginas institucionales"],
    ],
    [8.0 * cm, CONTENT_W - 8.0 * cm]))
story.append(note("Nota metodológica",
                  "Las versiones de librerías y las condiciones de planes se verificaron en fuentes oficiales. "
                  "Las cifras de mercado se citan con su fuente y fecha. Los datos de cotizaciones mostrados "
                  "en las figuras son de demostración y no constituyen asesoramiento financiero.", tone="teal"))

# --- 15. Anexos ---
story.append(h1("15. Anexos"))
story.append(h2("Anexo A · Catálogo inicial de activos"))
story.append(tbl(
    ["Categoría", "Activo", "Ticker", "Decimales", "Volatilidad"],
    [
        ["Materias primas", "Oro", "XAU/USD", "2", "1,1%"],
        ["Materias primas", "Plata", "XAG/USD", "2", "2,1%"],
        ["Materias primas", "Petróleo WTI", "WTI/USD", "2", "1,9%"],
        ["Materias primas", "Cobre", "HG/USD", "3", "1,7%"],
        ["Criptomonedas", "Bitcoin", "BTC/USD", "2", "3,2%"],
        ["Índices", "S&P 500", "SPX", "2", "1,0%"],
        ["Índices", "NASDAQ", "IXIC", "2", "1,3%"],
        ["Las 7 Magníficas", "Apple", "AAPL", "2", "1,5%"],
        ["Las 7 Magníficas", "Microsoft", "MSFT", "2", "1,3%"],
        ["Las 7 Magníficas", "Alphabet", "GOOGL", "2", "1,6%"],
        ["Las 7 Magníficas", "Amazon", "AMZN", "2", "1,8%"],
        ["Las 7 Magníficas", "NVIDIA", "NVDA", "2", "2,8%"],
        ["Las 7 Magníficas", "Meta", "META", "2", "2,0%"],
        ["Las 7 Magníficas", "Tesla", "TSLA", "2", "3,2%"],
    ],
    [3.6 * cm, 4.0 * cm, 3.2 * cm, 2.6 * cm, CONTENT_W - 13.4 * cm], aligns={2, 3, 4}))

story.append(PageBreak())
story.append(h2("Anexo B · Plantilla de acta de sprint"))
story.append(tbl(
    ["Campo", "Contenido"],
    [
        ["Sprint / fechas", "SX · dd/mm/aaaa – dd/mm/aaaa"],
        ["Objetivo del sprint", "Meta acordada en la planificación"],
        ["Historias comprometidas", "Lista con IDs y puntos"],
        ["Historias completadas", "Lista con IDs y puntos"],
        ["Puntos de velocidad", "Total completado"],
        ["Demostración", "Funcionalidades mostradas y comentarios"],
        ["Retrospectiva", "Qué funcionó / qué mejorar / acciones"],
        ["Impedimentos", "Bloqueos y responsables"],
        ["Firma de aceptación", "Product Owner · Fecha"],
    ],
    [5.0 * cm, CONTENT_W - 5.0 * cm]))
story.append(h2("Anexo C · Checklist previo al go-live"))
for t in checklist([
    "Migraciones aplicadas en producción y verificadas.",
    "RLS revisado tabla por tabla con pruebas de aislamiento.",
    "Secretos de proveedores configurados y rotados.",
    "Licencia comercial de datos vigente.",
    "Monitoreo, alertas y Sentry activos.",
    "Respaldo automático y simulacro de restauración exitoso.",
    "Prueba de carga de 500 usuarios superada.",
    "UAT firmada y capacitación realizada.",
    "Aviso de riesgo visible y manual de usuario publicado.",
    "Plan de rollback ensayado en staging.",
]):
    story.append(t)
story.append(Spacer(1, 0.3 * cm))
story.append(note("Cierre del documento",
                  "Este Plan de Trabajo es un documento vivo: debe actualizarse al final de cada sprint con "
                  "avances reales, decisiones tomadas y cambios de alcance aprobados.", tone="teal"))

# ---------------------------------------------------------------------------
# Construcción del PDF
# ---------------------------------------------------------------------------
doc = PlanDoc(
    OUT_PDF, pagesize=A4,
    title="Plan de Trabajo · Tec Data · Gestión Integral de Activos Financieros",
    author="Tec Data", subject="Plan de trabajo para el desarrollo de una app de gestión integral",
    creator="OpenCode + ReportLab",
)
frame_cover = Frame(0, 0, W, H, id="cover", leftPadding=0, rightPadding=0,
                    topPadding=0, bottomPadding=0)
frame_body = Frame(MW, 1.55 * cm, CONTENT_W, H - 3.0 * cm, id="body",
                   leftPadding=0, rightPadding=0, topPadding=0.35 * cm, bottomPadding=0)
doc.addPageTemplates([
    PageTemplate(id="Cover", frames=[frame_cover], onPage=on_cover),
    PageTemplate(id="Body", frames=[frame_body], onPage=on_body),
])
doc.multiBuild(story)
print("PDF generado:", OUT_PDF)
print("Tamaño:", os.path.getsize(OUT_PDF), "bytes")
