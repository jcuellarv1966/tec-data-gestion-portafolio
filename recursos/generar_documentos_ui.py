# -*- coding: utf-8 -*-
"""Genera: (1) Flujo de interfaz y trazabilidad, (2) Catálogo visual Tailwind."""
import os
import sys
from html import escape

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import numpy as np
from PIL import Image as PILImage

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    BaseDocTemplate, Frame, HRFlowable, Image, KeepTogether, NextPageTemplate,
    PageBreak, PageTemplate, Paragraph, Preformatted, Spacer, Table, TableStyle,
)
from reportlab.platypus.tableofcontents import TableOfContents

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.path.join(ROOT, "pantallazos")
FIGDIR = os.path.join(ROOT, "recursos", "ui_docs")
os.makedirs(FIGDIR, exist_ok=True)
OUT1 = os.path.join(ROOT, "Flujo_Interface_TecData.pdf")
OUT2 = os.path.join(ROOT, "Catalogo_Tailwind_TecData.pdf")

NAVY = colors.HexColor("#111827")
NAVY2 = colors.HexColor("#1F2937")
GOLD = colors.HexColor("#C08A1E")
TEAL = colors.HexColor("#0F766E")
GREEN = colors.HexColor("#16A34A")
RED = colors.HexColor("#DC2626")
SLATE = colors.HexColor("#6B7280")
LIGHT = colors.HexColor("#D1D5DB")
PALE = colors.HexColor("#F5F6F8")
WHITE = colors.white
W, H = A4
MW = 2.0 * cm
CW = W - 2 * MW

SCREENS = [
    ("01_login.png", "Acceso", "/login", "Autenticar al usuario y preparar la sesión segura.",
     "Panel de marca con gráfica; formulario de correo y contraseña; opción «recordar sesión»; acceso SSO; aviso de MFA.",
     "LoginRequest { email, password, remember }", "RF-04", "S3"),
    ("02_mfa.png", "Verificación en dos pasos", "/login/verify", "Validar identidad con código TOTP de 6 dígitos.",
     "Six OTP inputs; botón de verificación; reenvío de código; aviso de seguridad.",
     "MfaChallenge { challenge_id, code }", "RF-04", "S3"),
    ("03_dashboard.png", "Panel principal", "/panel", "Visión ejecutiva del mercado y de las carteras del gestor.",
     "Cuatro KPIs; gráfico de velas con selector de tipo y rango; donut de asignación; tarjetas de 14 activos con sparkline.",
     "QuoteBatch, PortfolioSummary, DashboardStats", "RF-01, RF-02, RF-03, RF-11", "S1 / S4"),
    ("04_mercado.png", "Mercado", "/mercado", "Consultar y filtrar cotizaciones con procedencia visible.",
     "Chips de categoría; buscador; tabla con precio, variación, sparkline y fuente; badge de estado.",
     "Quote { symbol, price, change_pct, provider, fetched_at }", "RF-01, RF-03, RF-11", "S1 / S4"),
    ("05_activo_detalle.png", "Detalle de activo", "/mercado/:symbol", "Analizar un instrumento y crear alertas sobre él.",
     "Cabecera de precio; gráfico de velas; tarjetas OHLC y volumen; lista de alertas relacionadas.",
     "QuoteDetail, AlertRule", "RF-02, RF-12", "S1 / S6"),
    ("06_clientes.png", "Clientes", "/clientes", "Localizar fichas, revisar KYC y perfil de riesgo.",
     "Buscador; filtros de estado; tabla con documento, correo, perfil, KYC y estado; botón «Nuevo cliente».",
     "Client { id, document, risk_profile, kyc_status }", "RF-06", "S3"),
    ("07_cliente_nuevo.png", "Nuevo cliente", "/clientes/nuevo", "Registrar un cliente con KYC y consentimiento.",
     "Formulario de datos; selector de perfil de riesgo; carga de documentos; checkbox de consentimiento; panel de resumen.",
     "ClientCreate { names, document, email, risk_profile, kyc_files, consent }", "RF-06", "S3"),
    ("08_carteras.png", "Carteras", "/carteras", "Comparar carteras, valoración y asignación.",
     "Tarjetas de cartera con donut de asignación; KPIs de valor y rentabilidad; tabla de posiciones principales.",
     "Portfolio { objective, benchmark, holdings[], market_value, pnl }", "RF-07, RF-09", "S5"),
    ("09_cartera_detalle.png", "Detalle de cartera", "/carteras/:id", "Supervisar posiciones, evolución y distribución de una cartera.",
     "KPIs de valor, P&L y efectivo; gráfico de evolución; donut; tabla de posiciones con precio medio y último.",
     "Holding { asset_id, quantity, avg_price, last_price, value }", "RF-07, RF-08, RF-09", "S5"),
    ("10_movimiento_nuevo.png", "Nuevo movimiento", "/carteras/:id/movimientos/nuevo", "Registrar compras, ventas, dividendos o comisiones con confirmación.",
     "Modal con selección de cartera, tipo, activo, cantidad, precio y comisión; importe estimado; checkbox de revisión.",
     "TransactionCreate { portfolio_id, type, asset_id, quantity, price, fee }", "RF-08", "S5"),
    ("11_reportes.png", "Reportes", "/reportes", "Generar y descargar informes PDF/CSV por periodo y cartera.",
     "Filtros de periodo, cartera y formato; botón de generación; lista de reportes con estado; gráfica de tiempos.",
     "ReportRequest { period, portfolio_id, format }", "RF-14, RF-15", "S6"),
    ("12_alertas.png", "Alertas", "/alertas", "Definir reglas y revisar disparos recientes.",
     "Tabla de reglas con condición, canal y estado; vista previa de nueva regla; historial de eventos.",
     "AlertRule { asset_id, condition, threshold, channel, enabled }", "RF-12, RF-13", "S6"),
    ("13_auditoria_admin.png", "Auditoría e integraciones", "/auditoria", "Rastrear acciones sensibles y supervisar fuentes.",
     "Tabs; tabla de bitácora con actor, acción, tabla y resultado; tarjetas de estado de integraciones.",
     "AuditLog { actor_id, action, table_name, record_id, at }", "RF-18, RF-19", "S7"),
    ("14_preferencias.png", "Preferencias", "/ajustes", "Configurar perfil, seguridad, umbrales y apariencia.",
     "Datos de usuario; estado MFA; umbrales de alerta; tema e idioma; opciones de accesibilidad; aviso legal.",
     "UserPreferences { thresholds, theme, language, a11y }", "RF-22, RF-23, RF-24", "S3 / S7"),
    ("15_movil_dashboard.png", "Panel móvil", "/panel (390 px)", "Adaptar la visión ejecutiva a pantalla pequeña.",
     "Cabecera compacta; buscador; KPIs en tarjeta; gráfico; chips de filtro; lista de cotizaciones; barra inferior.",
     "DashboardStats (responsive)", "RF-01, RF-02, RF-03, RF-21", "S1 / S2"),
    ("16_movil_clientes.png", "Clientes móvil", "/clientes (390 px)", "Consultar fichas de cliente en móvil.",
     "Lista de clientes con badge KYC; buscador; botón de alta; navegación inferior.",
     "Client (responsive)", "RF-06, RF-21", "S3 / S2"),
]

# ---------------------------------------------------------------------------
# Figuras
# ---------------------------------------------------------------------------
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9,
                     "axes.edgecolor": "#D1D5DB", "text.color": "#111827",
                     "xtick.color": "#6B7280", "ytick.color": "#6B7280",
                     "figure.facecolor": "white", "axes.facecolor": "white"})


def sf(n): return os.path.join(FIGDIR, n)


def savefig(fig, n):
    fig.savefig(sf(n), dpi=180, bbox_inches="tight", pad_inches=0.15)
    plt.close(fig)


# mapa de flujo
fig, ax = plt.subplots(figsize=(11, 5.4))
ax.set_xlim(0, 11); ax.set_ylim(0, 5.4); ax.axis("off")
ax.text(5.5, 5.1, "Flujo de pantallas · SPA Tec Data", ha="center", fontsize=13, fontweight="bold")
boxes = [(0.4, 3.9, "01 Acceso", "#111827"), (2.5, 3.9, "02 MFA", "#C08A1E"),
         (4.6, 3.9, "03 Panel", "#0F766E"),
         (0.4, 2.4, "04 Mercado", "#0F766E"), (2.5, 2.4, "05 Activo", "#0F766E"),
         (4.6, 2.4, "06 Clientes", "#111827"), (6.7, 2.4, "07 Nuevo cliente", "#111827"),
         (0.4, 0.9, "08 Carteras", "#C08A1E"), (2.5, 0.9, "09 Detalle cartera", "#C08A1E"),
         (4.6, 0.9, "10 Movimiento", "#C08A1E"), (6.7, 0.9, "11 Reportes", "#0F766E"),
         (8.8, 0.9, "12 Alertas", "#0F766E")]
for x, y, t, c in boxes:
    ax.add_patch(FancyBboxPatch((x, y), 1.8, 0.72, boxstyle="round,pad=0.03,rounding_size=0.08", fc=c, ec="white"))
    ax.text(x+0.9, y+0.36, t, ha="center", va="center", color="white", fontsize=8.3, fontweight="bold")
for x1, y1, x2, y2 in [(2.2,4.26,2.5,4.26),(4.3,4.26,4.6,4.26),(5.5,3.9,5.5,3.12),
                      (2.2,2.76,2.5,2.76),(4.3,2.76,4.6,2.76),(6.5,2.76,6.7,2.76),
                      (5.5,2.4,5.5,1.62),(2.2,1.26,2.5,1.26),(4.3,1.26,4.6,1.26),
                      (6.5,1.26,6.7,1.26),(8.5,1.26,8.8,1.26)]:
    ax.add_patch(FancyArrowPatch((x1,y1),(x2,y2),arrowstyle="-|>",mutation_scale=9,lw=1.1,color="#9CA3AF"))
ax.text(9.4, 3.9, "13 Auditoría\n14 Preferencias\n15–16 Móvil", ha="center", va="center",
        fontsize=8.5, color="#111827", bbox=dict(boxstyle="round,pad=0.5", fc="#F5F6F8", ec="#D1D5DB"))
ax.text(5.5, 0.25, "Orden: autenticar → explorar → gestionar → operar → reporting → control",
        ha="center", fontsize=8.5, color="#6B7280")
savefig(fig, "flujo_mapa.png")

# barras por módulo
fig, ax = plt.subplots(figsize=(9, 3.1))
mods = ["Acceso", "Mercado", "Clientes", "Carteras", "Operación", "Control", "Móvil"]
vals = [2, 2, 2, 2, 3, 3, 2]
cols = ["#111827", "#0F766E", "#111827", "#C08A1E", "#C08A1E", "#111827", "#6B7280"]
for i, (v, col) in enumerate(zip(vals, cols)):
    ax.bar(i, v, color=col, width=0.62)
    ax.text(i, v+0.08, str(v), ha="center", fontsize=9)
ax.set_xticks(range(len(mods))); ax.set_xticklabels(mods, fontsize=8.5)
ax.set_ylabel("Pantallazos"); ax.set_title("Distribución de pantallazos por módulo", fontsize=11, fontweight="bold")
ax.grid(axis="y", color="#E5E7EB", lw=0.7); ax.set_axisbelow(True)
for s in ("top", "right"): ax.spines[s].set_visible(False)
savefig(fig, "flujo_modulos.png")

# responsive split
fig, ax = plt.subplots(figsize=(7.2, 2.8))
ax.barh([0], [14], color="#0F766E", height=0.45, label="Desktop 1440×900")
ax.barh([0], [2], left=[14], color="#C08A1E", height=0.45, label="Móvil 390×844")
ax.text(7, 0, "14", ha="center", va="center", color="white", fontsize=10, fontweight="bold")
ax.text(15, 0, "2", ha="center", va="center", color="white", fontsize=10, fontweight="bold")
ax.set_yticks([]); ax.set_xlim(0,16.5); ax.legend(frameon=False, fontsize=8, loc="lower center", ncol=2)
ax.set_title("Cobertura responsive del conjunto de pantallazos", fontsize=11, fontweight="bold")
for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
savefig(fig, "flujo_responsive.png")

# paleta tailwind
fig, ax = plt.subplots(figsize=(10, 3.4))
ax.set_xlim(0,10); ax.set_ylim(0,3.4); ax.axis("off")
ax.text(5, 3.15, "Tokens de color adoptados (Tailwind 4 · @theme)", ha="center", fontsize=12, fontweight="bold")
colors_list = [("#0F172A","navy-950"),("#C08A1E","gold-500"),("#0F766E","teal-700"),
               ("#16A34A","green-600"),("#DC2626","red-600"),("#6B7280","gray-500"),
               ("#E2E8F0","slate-200"),("#F8FAFC","slate-50")]
for i,(hexv,nm) in enumerate(colors_list):
    x = 0.3+i*1.22
    ax.add_patch(plt.Rectangle((x,1.15),1.05,1.05,fc=hexv,ec="white",lw=2))
    ax.text(x+0.525,0.92,nm,ha="center",fontsize=7.8,color="#111827")
    ax.text(x+0.525,0.70,hexv,ha="center",fontsize=7.2,color="#6B7280")
savefig(fig, "tw_paleta.png")

# breakpoints
fig, ax = plt.subplots(figsize=(9.6, 3.2))
bps=[("sm","640px",640),("md","768px",768),("lg","1024px",1024),("xl","1280px",1280),("2xl","1536px",1536)]
for i,(n,px,v) in enumerate(bps):
    ax.barh(i, v, color=["#E2E8F0","#CBD5E1","#94A3B8","#64748B","#111827"][i], height=0.5)
    ax.text(v+18, i, f"{n} · {px}", va="center", fontsize=8.5)
ax.set_yticks(range(5)); ax.set_yticklabels([b[0] for b in bps]); ax.set_xlim(0,1720)
ax.set_xlabel("Ancho mínimo (px)"); ax.set_title("Breakpoints móvil-first de Tailwind 4", fontsize=11, fontweight="bold")
ax.grid(axis="x", color="#E5E7EB", lw=0.7); ax.set_axisbelow(True)
for s in ("top","right"): ax.spines[s].set_visible(False)
savefig(fig, "tw_breakpoints.png")

# componentes (contact sheet) — reutiliza el renderizador de pantallazos
sys.path.insert(0, os.path.join(ROOT, "recursos"))
import generar_pantallazos as gp

cs = gp.C(1200, 780, scale=2, bg=gp.BG)
gp.card(cs, 30, 30, 350, 190); cs.txt(50, 46, "Card", 14, gp.NAVY, True)
cs.box(50, 76, 310, 1, fill=gp.BORDER)
cs.txt(50, 92, "Título de la tarjeta", 12, gp.NAVY, True)
cs.txt(50, 116, "Contenido principal con texto secundario.", 10, gp.MUTED)
gp.button(cs, 50, 160, 120, "Acción", "primary", 34)
gp.badge(cs, 260, 166, "Activo", "green")

gp.card(cs, 410, 30, 350, 190); cs.txt(430, 46, "Botones y badges", 14, gp.NAVY, True)
gp.button(cs, 430, 80, 110, "Primario", "primary", 36)
gp.button(cs, 552, 80, 110, "Acento", "gold", 36)
gp.button(cs, 674, 80, 70, "Ghost", "ghost", 36)
gp.badge(cs, 430, 140, "Éxito", "green"); gp.badge(cs, 510, 140, "Alerta", "gold")
gp.badge(cs, 590, 140, "Error", "red"); gp.badge(cs, 670, 140, "Info", "teal")

gp.card(cs, 790, 30, 380, 190); cs.txt(810, 46, "Formulario", 14, gp.NAVY, True)
gp.inputbox(cs, 810, 76, 340, "Correo electrónico", "nombre@tecdata.pe", 40, "mail")
gp.inputbox(cs, 810, 152, 340, "Contraseña", "••••••••", 40, "lock")

gp.card(cs, 30, 250, 560, 240); cs.txt(50, 266, "Tabla de datos", 14, gp.NAVY, True)
cs.box(50, 296, 520, 30, fill=gp.PALE, r=5)
for j,t in enumerate(["ACTIVO","PRECIO","VAR."]): cs.txt(60+j*170, 306, t, 9, gp.MUTED, True)
for i,row in enumerate([("Oro","3.657,75","+0,27%"),("Bitcoin","67.432,18","+2,41%"),("NVIDIA","121,68","+3,84%")]):
    yy=334+i*42
    cs.line([(50,yy+38),(570,yy+38)],fill=gp.BORDER,width=1)
    for j,v in enumerate(row): cs.txt(60+j*170, yy+10, v, 10, gp.GREEN if j==2 else gp.TEXT, j==0)

gp.card(cs, 620, 250, 550, 240); cs.txt(640, 266, "Modal de confirmación", 14, gp.NAVY, True)
gp.card(cs, 650, 296, 490, 170)
cs.txt(670, 314, "Confirmar movimiento", 12, gp.NAVY, True)
gp.inputbox(cs, 670, 344, 210, "Cantidad", "12")
gp.inputbox(cs, 900, 344, 210, "Precio", "121,68")
gp.button(cs, 670, 400, 180, "Confirmar", "teal", 36, "check")

gp.card(cs, 30, 520, 1140, 230); cs.txt(50, 538, "Sidebar y KPIs", 14, gp.NAVY, True)
cs.box(50, 568, 240, 160, fill=gp.NAVY, r=8)
cs.box(64, 582, 28, 28, fill=gp.GOLD, r=6); cs.txt(78, 596, "T", 14, gp.WHITE, True, anchor="mm")
for i,t in enumerate(["Panel","Mercado","Clientes","Carteras"]):
    gy=624+i*26
    gp.icon(cs,"home" if i==0 else "grid",64,gy,gp.GOLD if i==0 else (148,163,184),14)
    cs.txt(88,gy+2,t,9.5,gp.WHITE if i==0 else (148,163,184),i==0)
for i,(lab,val) in enumerate([("AL ALZA","9/14"),("MEJOR","+3,84%"),("MEDIA","+1,27%"),("VALOR","503.324")]):
    bx=320+i*210
    gp.card(cs,bx,568,196,160)
    cs.txt(bx+14,584,lab,8.5,gp.MUTED,True)
    cs.txt(bx+14,610,val,19,gp.GREEN if i<3 else gp.NAVY,True)
    gp.spark(cs,bx+14,650,168,55,[6,8,7,10,9,12,11,14],gp.TEAL,True)
im = cs.img.resize((1200,780), PILImage.Resampling.LANCZOS)
im.save(sf("tw_componentes.png"), optimize=True)

# ---------------------------------------------------------------------------
# Estilos PDF
# ---------------------------------------------------------------------------
ss = getSampleStyleSheet()


def st(n, **kw): return ParagraphStyle(n, parent=kw.pop("parent", ss["Normal"]), **kw)

S = {
    "Body": st("Body", fontName="Helvetica", fontSize=9, leading=13, alignment=TA_JUSTIFY, textColor=NAVY, spaceAfter=5),
    "H1": st("H1", parent=ss["Heading1"], fontName="Helvetica-Bold", fontSize=15, leading=19, textColor=NAVY, spaceBefore=10, spaceAfter=7, keepWithNext=True),
    "H2": st("H2", parent=ss["Heading2"], fontName="Helvetica-Bold", fontSize=11.2, leading=15, textColor=TEAL, spaceBefore=9, spaceAfter=4, keepWithNext=True),
    "H3": st("H3", parent=ss["Heading3"], fontName="Helvetica-Bold", fontSize=9.6, leading=13, textColor=NAVY2, spaceBefore=6, spaceAfter=3, keepWithNext=True),
    "Caption": st("Caption", fontName="Helvetica-Oblique", fontSize=7.8, leading=10.5, textColor=SLATE, alignment=TA_CENTER, spaceBefore=3, spaceAfter=8),
    "Cell": st("Cell", fontName="Helvetica", fontSize=7.4, leading=9.8),
    "Mono": st("Mono", fontName="Courier", fontSize=7.2, leading=9.6, textColor=NAVY2, backColor=PALE, borderPadding=4),
    "Small": st("Small", fontName="Helvetica", fontSize=8.2, leading=11.5, textColor=SLATE),
    "CoverTitle": st("CoverTitle", fontName="Helvetica-Bold", fontSize=26, leading=32, textColor=NAVY),
    "CoverSub": st("CoverSub", fontName="Helvetica", fontSize=12, leading=18, textColor=SLATE),
}


def h1(t): return Paragraph(escape(t), S["H1"])
def h2(t): return Paragraph(escape(t), S["H2"])
def h3(t): return Paragraph(escape(t), S["H3"])
def para(t): return Paragraph(escape(t), S["Body"])
def cap(t): return Paragraph(escape(t), S["Caption"])


def bullet(t): return Paragraph(escape(t), ParagraphStyle("b", parent=S["Body"], leftIndent=13,
                                                          bulletIndent=3), bulletText="•")


def tbl(headers, rows, widths, aligns=None, font=7.3):
    th = ParagraphStyle("th", parent=S["Cell"], fontName="Helvetica-Bold", fontSize=font, leading=font+2.3, textColor=WHITE)
    tc = ParagraphStyle("tc", parent=S["Cell"], fontSize=font, leading=font+2.3)
    tcc = ParagraphStyle("tcc", parent=tc, alignment=TA_CENTER)
    data = [[Paragraph(escape(x), th) for x in headers]]
    for r in rows:
        data.append([Paragraph(escape(v), tcc if (aligns and j in aligns) else tc) for j, v in enumerate(r)])
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("GRID", (0, 0), (-1, -1), 0.35, LIGHT),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, PALE]),
        ("LEFTPADDING", (0, 0), (-1, -1), 4), ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    return t


def note(title, text):
    t = Table([[Paragraph(f"<b>{escape(title)}</b><br/>{escape(text)}", S["Cell"])]], colWidths=[CW])
    t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),PALE),("LINEBEFORE",(0,0),(0,0),2,GOLD),
                           ("LEFTPADDING",(0,0),(-1,-1),8),("RIGHTPADDING",(0,0),(-1,-1),6),
                           ("TOPPADDING",(0,0),(-1,-1),5),("BOTTOMPADDING",(0,0),(-1,-1),5)]))
    return t


def figimg(name, caption, width=None):
    p = sf(name)
    iw, ih = PILImage.open(p).size
    w = width or CW
    return KeepTogether([Image(p, width=w, height=w*ih/iw), cap(caption)])


def shot(name, caption, width=None):
    p = os.path.join(SHOTS, name)
    iw, ih = PILImage.open(p).size
    w = width or CW
    return KeepTogether([Image(p, width=w, height=w*ih/iw), cap(caption)])


class Doc(BaseDocTemplate):
    def afterFlowable(self, f):
        if isinstance(f, Paragraph):
            if f.style.name == "H1": self.notify("TOCEntry", (1, f.getPlainText(), self.page))
            elif f.style.name == "H2": self.notify("TOCEntry", (2, f.getPlainText(), self.page))


def on_cover(c, d):
    c.saveState(); c.setStrokeColor(GOLD); c.setLineWidth(3)
    c.line(MW, H-2*cm, MW+3.2*cm, H-2*cm)
    c.setFont("Helvetica", 8); c.setFillColor(SLATE)
    c.drawString(MW, 1.4*cm, "TEC DATA · INTERFAZ DE LA SPA")
    c.drawRightString(W-MW, 1.4*cm, "19 DE DICIEMBRE DE 2026")
    c.restoreState()


def on_page(c, d):
    c.saveState(); c.setStrokeColor(LIGHT); c.setLineWidth(0.5)
    c.line(MW, H-1.45*cm, W-MW, H-1.45*cm)
    c.setFont("Helvetica", 7.4); c.setFillColor(SLATE)
    c.drawString(MW, H-1.22*cm, "TEC DATA · DOCUMENTACIÓN DE INTERFAZ")
    c.drawRightString(W-MW, H-1.22*cm, "v1.0")
    c.line(MW, 1.3*cm, W-MW, 1.3*cm)
    c.drawCentredString(W/2, 0.85*cm, str(d.page))
    c.restoreState()


def build(path, title, story):
    doc = Doc(path, pagesize=A4, title=title, author="Piloto del Sistema",
              subject="Documentación visual de la interfaz Tec Data", creator="OpenCode + ReportLab")
    fc = Frame(MW, 0, W-2*MW, H, id="cover", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    fb = Frame(MW, 1.5*cm, CW, H-3*cm, id="body", leftPadding=0, rightPadding=0, topPadding=0.3*cm, bottomPadding=0)
    doc.addPageTemplates([PageTemplate(id="Cover", frames=[fc], onPage=on_cover),
                          PageTemplate(id="Body", frames=[fb], onPage=on_page)])
    doc.multiBuild(story)
    print("PDF:", path, "|", os.path.getsize(path), "bytes")


# ===========================================================================
# DOCUMENTO 1 · Flujo de interfaz
# ===========================================================================
s1 = []
s1.append(Spacer(1, 1.8*cm))
s1.append(Paragraph("Flujo de interfaz y pantallazos", S["CoverTitle"]))
s1.append(Spacer(1, 0.3*cm))
s1.append(Paragraph("Tec Data · SPA responsive, elegante y minimalista", S["CoverSub"]))
s1.append(Spacer(1, 0.6*cm))
s1.append(note("Contenido",
               "16 pantallazos que recorren el flujo completo de la aplicación: acceso, mercado, clientes, "
               "carteras, movimientos, reportes, alertas, auditoría y vistas móviles. Cada pantalla se "
               "presenta con su propósito, elementos, modelo de datos y trazabilidad a los requisitos RF."))
s1.append(Spacer(1, 0.4*cm))
s1.append(tbl(["Adjunto", "Uso en el diseño"],
              [["Ciclo_de_Sprints_TecData.pdf", "Orden de módulos y prioridad de pantallas por sprint"],
               ["Compendio_Memoria_TecData_Etapa.pdf", "Constitución, tokens y reglas de consistencia"],
               ["Plan_Trabajo_TecData_Gestion_Integral.pdf", "RF, KPIs y stack tecnológico"]],
              [9*cm, CW-9*cm]))
s1.append(NextPageTemplate("Body")); s1.append(PageBreak())
s1.append(h1("Índice de contenidos")); s1.append(TableOfContents()); s1.append(PageBreak())

s1.append(h1("1. Contexto y referencias visuales"))
s1.append(para("El diseño se apoya en patrones de interfaces analógicas y en fuentes oficiales consultadas "
               "el 19 de diciembre de 2026. Se priorizaron sistemas de componentes accesibles, diseño "
               "mobile-first y gráficas financieras interactivas."))
s1.append(tbl(["#", "Fuente", "Aporte visual / UX"],
              [["1", "shadcn/ui (docs)", "Componentes accesibles y composables: Card, Input, Dialog, Table, Badge"],
               ["2", "Tailwind CSS · Responsive design", "Breakpoints sm/md/lg/xl/2xl y enfoque mobile-first"],
               ["3", "Tailwind CSS · Theme variables", "@theme como API de design tokens"],
               ["4", "Nielsen Norman Group · 10 heurísticas", "Visibilidad del estado, consistencia, prevención de errores y diseño minimalista"],
               ["5", "ApexCharts", "Gráficas de series temporales, velas y tableros financieros"],
               ["6", "W3C · WCAG 2.2 Quick Reference", "Accesibilidad AA, etiquetas, foco y mensajes de estado"],
               ["7", "Lucide React", "Iconografía SVG consistente y accesible"],
               ["8", "Linear Method", "Enfoque en calidad, alcance reducido y momentum de producto"]],
              [0.9*cm, 5.6*cm, CW-6.5*cm]))
s1.append(h2("1.1 Principios adoptados"))
for t in ["SPA con una sola carga inicial y navegación por rutas; sin recargas completas.",
          "Minimalismo: cada pantalla muestra solo la información necesaria para su objetivo.",
          "Mobile-first: la versión móvil se diseña primero y se amplía en breakpoints.",
          "Estados visibles: en vivo, conectando, sin clave y error siempre etiquetados.",
          "Accesibilidad AA: contraste, foco visible, nombres accesibles y mensajes de estado.",
          "Determinismo visual: mismos tokens, componentes e iconos en todas las pantallas."]:
    s1.append(bullet(t))

s1.append(h1("2. Mapa del flujo de pantallas"))
s1.append(para("El recorrido parte del acceso y la verificación, continúa con la visión ejecutiva y se "
               "ramifica en los módulos de negocio. El orden respeta el valor para el gestor y coincide "
               "con la priorización de los sprints del plan."))
s1.append(figimg("flujo_mapa.png", "Figura 1 · Mapa conceptual del flujo de navegación."))
s1.append(figimg("flujo_modulos.png", "Figura 2 · Pantallazos por módulo funcional."))
s1.append(figimg("flujo_responsive.png", "Figura 3 · Cobertura desktop y móvil."))
s1.append(PageBreak())

s1.append(h1("3. Catálogo de pantallazos"))
s1.append(para("Cada entrada sigue una estructura fija: ruta, propósito, elementos de interfaz, modelo "
               "de datos, trazabilidad y nota de consistencia. Las imágenes son capturas simuladas "
               "generadas de forma determinista con el mismo sistema de diseño."))
for i, (fname, name, route, purpose, elems, model, rf, sprint) in enumerate(SCREENS, 1):
    s1.append(h2(f"3.{i} {name}"))
    s1.append(Paragraph(f"<b>Ruta:</b> {escape(route)} &nbsp;·&nbsp; <b>Trazabilidad:</b> {escape(rf)} · {escape(sprint)}", S["Small"]))
    s1.append(para(purpose))
    s1.append(tbl(["Elementos de interfaz", "Modelo / payload"],
                  [[elems, model]], [CW*0.58, CW*0.42]))
    w = 8.4*cm if fname.startswith(("15_", "16_")) else CW
    s1.append(shot(fname, f"Pantallazo {i:02d} · {name}", width=w))
    if i % 3 == 0:
        s1.append(PageBreak())

s1.append(PageBreak())
s1.append(h1("4. Matriz de trazabilidad pantalla ↔ requisito ↔ sprint"))
s1.append(tbl(["#", "Pantalla", "RF", "Sprint", "Ruta"],
              [[str(i), nm, rf, sp, rt] for i, (fn, nm, rt, pu, el, mo, rf, sp) in enumerate(SCREENS, 1)],
              [0.9*cm, 5.2*cm, 4.2*cm, 2.1*cm, CW-12.4*cm]))
s1.append(note("Localización",
               "Para pasar de un requisito RF a una pantalla, usar esta matriz; para pasar de una pantalla "
               "a sus pruebas, consultar la matriz RF → Prueba del documento Ciclo de Sprints."))

s1.append(h1("5. Consistencia y patrones"))
s1.append(tbl(["Patrón", "Regla aplicada en los pantallazos"],
              [["Color", "Azul petróleo para navegación y texto; dorado para acento; teal para acciones; verde/rojo para variaciones"],
               ["Tipografía", "SF Pro / Inter en UI; monospace para cifras; jerarquía 19/13/11/9 px"],
               ["Componentes", "Card, Badge, Button, Input, Table, Modal y Sidebar con radios y bordes idénticos"],
               ["Iconografía", "Lucide, trazo 1.6, 16–18 px, siempre con etiqueta accesible"],
               ["Estados", "En vivo (verde), conectando (dorado), sin credencial (rojo) y error"],
               ["Gráficas", "Velas para cotizaciones, sparklines en tarjetas, donut para asignación"],
               ["Formularios", "Etiqueta visible, valor de ejemplo, confirmación y opción de cancelar"],
               ["Accesibilidad", "Contraste AA, foco visible, orden de tabulación y mensajes de estado"]],
              [3.2*cm, CW-3.2*cm]))
s1.append(h1("6. Fuentes"))
s1.append(tbl(["Fuente", "URL"],
              [["shadcn/ui", "https://ui.shadcn.com/docs"],
               ["Tailwind · Responsive", "https://tailwindcss.com/docs/responsive-design"],
               ["Tailwind · Theme", "https://tailwindcss.com/docs/theme"],
               ["NN/g heuristics", "https://www.nngroup.com/articles/ten-usability-heuristics/"],
               ["ApexCharts", "https://apexcharts.com/docs/"],
               ["WCAG 2.2 Quick Reference", "https://www.w3.org/WAI/WCAG22/quickref/"],
               ["Lucide React", "https://lucide.dev/guide/packages/lucide-react"],
               ["Linear Method", "https://linear.app/method"]],
              [6*cm, CW-6*cm]))
build(OUT1, "Flujo de interfaz y pantallazos · Tec Data", s1)

# ===========================================================================
# DOCUMENTO 2 · Catálogo Tailwind
# ===========================================================================
s2 = []
s2.append(Spacer(1, 1.8*cm))
s2.append(Paragraph("Catálogo visual de estilos Tailwind", S["CoverTitle"]))
s2.append(Spacer(1, 0.3*cm))
s2.append(Paragraph("Tec Data · design tokens, utilidades y componentes", S["CoverSub"]))
s2.append(Spacer(1, 0.6*cm))
s2.append(note("Versión validada",
               "Tailwind CSS 4.3.5 instalado como plugin de Vite (@tailwindcss/vite) e importado con "
               "@import \"tailwindcss\". Los tokens se definen con @theme y se consumen como utilidades."))
s2.append(NextPageTemplate("Body")); s2.append(PageBreak())
s2.append(h1("Índice de contenidos")); s2.append(TableOfContents()); s2.append(PageBreak())

s2.append(h1("1. Fundamentos y configuración"))
s2.append(Preformatted("""npm install tailwindcss @tailwindcss/vite

// vite.config.js
import tailwindcss from '@tailwindcss/vite'
export default { plugins: [tailwindcss()] }

/* src/index.css */
@import "tailwindcss";
@theme {
  --color-navy-950: #0F172A;
  --color-gold-500: #C08A1E;
  --color-teal-700: #0F766E;
  --font-sans: Inter, SF Pro Text, system-ui, sans-serif;
}""", S["Mono"]))
s2.append(para("Los theme variables generan utilidades automáticamente: --color-gold-500 habilita "
               "bg-gold-500, text-gold-500 y fill-gold-500. Las variantes responsive (sm:, md:, lg:, "
               "xl:, 2xl:) se aplican a cualquier utilidad y siguen un enfoque mobile-first."))

s2.append(h1("2. Design tokens"))
s2.append(figimg("tw_paleta.png", "Figura 4 · Paleta de color adoptada en la interfaz."))
s2.append(h2("2.1 Escala tipográfica"))
s2.append(tbl(["Token", "Tamaño", "Uso en la UI"],
              [["text-xs","12 px","Etiquetas secundarias y metadatos"],
               ["text-sm","14 px","Texto de tablas y formularios"],
               ["text-base","16 px","Cuerpo de tarjetas"],
               ["text-lg","18 px","Subtítulos de sección"],
               ["text-xl","20 px","Títulos de pantalla"],
               ["text-2xl","24 px","Cifras destacadas de KPI"],
               ["font-semibold","600","Títulos y botones"],
               ["font-bold","700","Cifras y encabezados"]],
              [4*cm, 3*cm, CW-7*cm]))
s2.append(h2("2.2 Espaciado, radios y sombras"))
s2.append(tbl(["Categoría", "Utilidades", "Uso"],
              [["Espaciado","p-4, px-5, py-3, gap-3, mt-6","Tarjetas, celdas y separación vertical"],
               ["Sizing","w-full, h-10, max-w-md, min-h-screen","Contenedores y campos"],
               ["Radios","rounded-lg (8 px), rounded-xl (12 px), rounded-full","Botones, tarjetas y badges"],
               ["Sombras","shadow-sm, shadow-md","Elevación sutil de tarjetas y modales"],
               ["Bordes","border, border-slate-200","Contornos de inputs y tablas"]],
              [3*cm, 6.4*cm, CW-9.4*cm]))
s2.append(figimg("tw_breakpoints.png", "Figura 5 · Breakpoints por defecto en Tailwind 4."))
s2.append(PageBreak())

s2.append(h1("3. Catálogo de utilidades"))
s2.append(tbl(["Categoría", "Clases utilizadas", "Efecto"],
              [["Layout","flex, grid, grid-cols-4, hidden, lg:flex","Estructura de panel y tarjetas"],
               ["Responsive","md:grid-cols-2, lg:grid-cols-4, max-lg:hidden","Adaptación a escritorio y móvil"],
               ["Spacing","p-4, px-5, py-2, gap-3, space-y-6","Ritmo visual consistente"],
               ["Typography","text-sm, text-slate-500, font-bold, tabular-nums","Jerarquía y cifras alineadas"],
               ["Background","bg-white, bg-slate-950, bg-teal-50, bg-amber-50","Superficies y estados"],
               ["Borders","rounded-xl, border-slate-200, ring-2 ring-teal-500","Contornos y foco"],
               ["Effects","shadow-sm, backdrop-blur, opacity-75","Profundidad y modales"],
               ["Interactivity","hover:bg-slate-800, focus-visible:outline, cursor-pointer","Feedback de usuario"],
               ["SVG / icons","stroke-current, fill-none, size-4","Iconos Lucide"],
               ["Accessibility","sr-only, aria-label, role=status","Lectores de pantalla"]],
              [3.2*cm, 6.8*cm, CW-10*cm]))

s2.append(h1("4. Recetas de componentes"))
s2.append(para("Las recetas combinan utilidades y tokens; se usan de forma idéntica en los 16 pantallazos. "
               "La lámina siguiente muestra una muestra visual de cada patrón."))
s2.append(figimg("tw_componentes.png", "Figura 6 · Muestra visual de componentes: Card, Badge, Botones, Input, Tabla, Modal, Sidebar y KPI.", width=CW))
s2.append(tbl(["Componente", "Clases base", "Uso"],
              [["Card","bg-white rounded-xl border border-slate-200 p-5 shadow-sm","Paneles y tarjetas de activo"],
               ["Botón primario","bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold","Acciones principales"],
               ["Botón acento","bg-amber-600 text-white px-4 py-2 rounded-lg","Atajos y acciones positivas"],
               ["Badge","rounded-full px-2 py-1 text-xs bg-teal-50 text-teal-700","Estados y categorías"],
               ["Input","w-full h-10 rounded-lg border border-slate-200 px-3","Formularios"],
               ["Tabla","w-full text-sm divide-y divide-slate-200","Cotizaciones, clientes y bitácora"],
               ["Modal","fixed inset-0 bg-slate-900/50 + card centrado","Movimientos y confirmaciones"],
               ["Sidebar","w-60 bg-slate-950 text-slate-300 h-screen sticky top-0","Navegación principal"],
               ["KPI","text-2xl font-bold tabular-nums","Cifras de resumen"]],
              [3.2*cm, 7.6*cm, CW-10.8*cm]))
s2.append(PageBreak())

s2.append(h1("5. Iconografía Lucide"))
s2.append(tbl(["Icono", "Uso en la interfaz", "Icono", "Uso en la interfaz"],
              [["LayoutDashboard","Panel","LineChart","Mercado y gráficas"],
               ["Users","Clientes","Wallet","Carteras"],
               ["FileText","Reportes","Bell","Alertas"],
               ["ShieldCheck","Auditoría","Settings","Ajustes"],
               ["Search","Buscadores","Plus","Altas"],
               ["Download","Exportación","ArrowUpRight","Variación al alza"],
               ["ArrowDownRight","Variación a la baja","Lock","Contraseña y MFA"],
               ["Check","Confirmación","X","Cierre de modal"],
               ["Filter","Filtros","Calendar","Periodos"],
               ["Mail","Correo","LogOut","Cerrar sesión"]],
              [3.6*cm, 5.4*cm, 3.6*cm, CW-12.6*cm]))

s2.append(h1("6. Accesibilidad y consistencia"))
for t in ["Contraste AA en texto y componentes; el dorado se usa solo sobre fondo oscuro o con texto oscuro.",
          "Foco visible mediante ring-2 ring-teal-500 en botones, inputs y enlaces.",
          "Iconos decorativos con aria-hidden; iconos funcionales con aria-label.",
          "Cifras con tabular-nums para alineación en tablas y KPIs.",
          "Mensajes de estado con role=status / role=alert según corresponda.",
          "Movimiento reducido y alto contraste disponibles en Preferencias."]:
    s2.append(bullet(t))
s2.append(h1("7. Fuentes"))
s2.append(tbl(["Fuente", "URL"],
              [["Tailwind CSS · Theme variables","https://tailwindcss.com/docs/theme"],
               ["Tailwind CSS · Responsive design","https://tailwindcss.com/docs/responsive-design"],
               ["Tailwind CSS · Using Vite","https://tailwindcss.com/docs/installation/using-vite"],
               ["Lucide React","https://lucide.dev/guide/packages/lucide-react"],
               ["shadcn/ui","https://ui.shadcn.com/docs"],
               ["WCAG 2.2 Quick Reference","https://www.w3.org/WAI/WCAG22/quickref/"]],
              [7*cm, CW-7*cm]))
build(OUT2, "Catálogo visual de estilos Tailwind · Tec Data", s2)

print("Documentos UI generados correctamente.")
