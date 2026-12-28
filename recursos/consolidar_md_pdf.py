# -*- coding: utf-8 -*-
"""Consolida todos los .md del proyecto en un único PDF elegante y minimalista."""
import json
import os
import re
from html import escape

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Circle
import numpy as np
from PIL import Image as PILImage

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    BaseDocTemplate, Frame, HRFlowable, Image, KeepTogether, NextPageTemplate,
    PageBreak, PageTemplate, PageBreak, Paragraph, Preformatted, Spacer, Table,
    TableStyle,
)
from reportlab.platypus.tableofcontents import TableOfContents

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIGDIR = os.path.join(ROOT, ".tmp", "compendio_figs")
os.makedirs(FIGDIR, exist_ok=True)
OUT = os.path.join(ROOT, "diseno_tecdat", "documentos", "Compendio_Memoria_TecData_Etapa.pdf")

NAVY = colors.HexColor("#111827")
NAVY2 = colors.HexColor("#1F2937")
GOLD = colors.HexColor("#C08A1E")
TEAL = colors.HexColor("#0F766E")
RED = colors.HexColor("#B91C1C")
GREEN = colors.HexColor("#15803D")
SLATE = colors.HexColor("#6B7280")
LIGHT = colors.HexColor("#D1D5DB")
PALE = colors.HexColor("#F5F6F8")
WHITE = colors.white

W, H = A4
MW = 2.1 * cm
CW = W - 2 * MW

FILES = [
    ("architecture/gemini.md", "Constitución del Proyecto"),
    ("architecture/task_plan.md", "Plano Maestro del Piloto del Sistema"),
    ("architecture/findings.md", "Investigación, descubrimientos y restricciones"),
    ("architecture/progress.md", "Bitácora de ejecución"),
    ("architecture/T_handshake.md", "SOP de Handshake de conectividad"),
]

# ---------------------------------------------------------------------------
# Figuras (datos reales extraídos de los archivos)
# ---------------------------------------------------------------------------
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9,
                     "axes.edgecolor": "#D1D5DB", "text.color": "#111827",
                     "xtick.color": "#6B7280", "ytick.color": "#6B7280",
                     "figure.facecolor": "white", "axes.facecolor": "white"})


def sfig(name):
    return os.path.join(FIGDIR, name)


def savefig(fig, name):
    fig.savefig(sfig(name), dpi=180, bbox_inches="tight", pad_inches=0.15)
    plt.close(fig)


EMOJI = {
    "✅": "[OK]", "⛔": "[BLOQUEADO]", "🔴": "[ROJO]", "🟢": "[VERDE]",
    "⏸": "[PENDIENTE]", "❌": "[NO]", "⚠": "[ALERTA]", "→": "->", "✔": "OK",
    "🔄": "[EN CURSO]",
}


def clean(s):
    for k, v in EMOJI.items():
        s = s.replace(k, v)
    return s


# fig 1 · ciclo E.T.A.P.A.
fig, ax = plt.subplots(figsize=(10, 2.7))
ax.set_xlim(0, 10); ax.set_ylim(0, 2.7); ax.axis("off")
ax.text(5, 2.42, "Figura 1 · Ciclo E.T.A.P.A. y puntos de control", ha="center",
        fontsize=12, fontweight="bold")
phases = [("E", "Estrategia", "#111827"), ("T", "Tests", "#0F766E"),
          ("A", "Arquitectura", "#C08A1E"), ("P", "Pulido", "#0F766E"),
          ("A", "Automatización", "#111827")]
for i, (letter, label, color) in enumerate(phases):
    x = 0.25 + i * 1.95
    ax.add_patch(FancyBboxPatch((x, 0.75), 1.55, 0.95,
                                boxstyle="round,pad=0.04,rounding_size=0.08",
                                fc=color, ec="white", lw=1.5))
    ax.text(x + 0.775, 1.35, letter, ha="center", va="center", color="white",
            fontsize=18, fontweight="bold")
    ax.text(x + 0.775, 1.0, label, ha="center", va="center", color="white", fontsize=8)
    if i < 4:
        ax.add_patch(FancyArrowPatch((x + 1.58, 1.22), (x + 1.92, 1.22),
                                     arrowstyle="-|>", mutation_scale=11, lw=1.3, color="#6B7280"))
for i, gate in enumerate(["Gate E", "Gate T", "Gate A", "Gate P"]):
    x = 1.8 + i * 1.95
    ax.text(x, 0.5, gate, ha="center", fontsize=7.5, color="#6B7280")
ax.text(5, 0.12, "Fiabilidad > velocidad · el código no improvisa lógica de negocio",
        ha="center", fontsize=8, color="#6B7280")
savefig(fig, "fig_etapa.png")

# fig 2 · mapa conceptual de la memoria
fig, ax = plt.subplots(figsize=(8.6, 5.4))
ax.set_xlim(-1.35, 1.35); ax.set_ylim(-1.35, 1.35); ax.axis("off")
ax.add_patch(Circle((0, 0), 0.32, fc="#111827", ec="white", lw=2))
ax.text(0, 0, "MEMORIA\nDEL PROYECTO", ha="center", va="center", color="white",
        fontsize=8.5, fontweight="bold", linespacing=1.3)
nodes = [("gemini.md\nConstitución", 0, 1.03, "#111827"),
         ("task_plan.md\nPlano", 0.94, 0.62, "#C08A1E"),
         ("findings.md\nHechos", 1.05, -0.35, "#0F766E"),
         ("progress.md\nBitácora", 0.28, -1.02, "#111827"),
         ("T_handshake.md\nSOP", -0.78, -0.78, "#C08A1E"),
         ("Fuentes\nInternet", -1.08, 0.18, "#0F766E"),
         ("E.T.A.P.A.\nProtocolo", -0.62, 0.92, "#111827")]
for txt, x, y, c in nodes:
    ax.add_patch(FancyArrowPatch((0, 0), (x*0.72, y*0.72), arrowstyle="-", lw=1.1, color="#D1D5DB"))
    ax.add_patch(Circle((x, y), 0.27, fc=c, ec="white", lw=1.4))
    ax.text(x, y, txt, ha="center", va="center", color="white", fontsize=7,
            fontweight="bold", linespacing=1.25)
ax.set_title("Figura 2 · Mapa conceptual del compendio", fontsize=12, fontweight="bold", pad=8)
savefig(fig, "fig_mapa.png")

# fig 3 · volumen por archivo (datos reales)
texts = {}
for rel, _ in FILES:
    with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
        texts[rel] = fh.read()
counts = {rel: len(t.split()) for rel, t in texts.items()}
fig, ax = plt.subplots(figsize=(8.8, 3.2))
labels = [os.path.basename(k) for k in counts]
vals = list(counts.values())
bars = ax.barh(labels[::-1], vals[::-1], color=["#C08A1E", "#0F766E", "#111827", "#6B7280", "#C08A1E"][::-1])
for bar, v in zip(bars, vals[::-1]):
    ax.text(v + 12, bar.get_y() + bar.get_height()/2, str(v), va="center", fontsize=8, color="#111827")
ax.set_xlabel("Palabras")
ax.set_title("Figura 3 · Volumen de contenido por archivo Markdown", fontsize=11, fontweight="bold")
ax.grid(axis="x", color="#E5E7EB", lw=0.7); ax.set_axisbelow(True)
for s in ("top", "right"): ax.spines[s].set_visible(False)
savefig(fig, "fig_archivos.png")

# fig 4 · checklists completadas vs pendientes (datos reales)
sections = {}
current = None
for line in texts["architecture/task_plan.md"].splitlines():
    m = re.match(r"^###\s+(.*)$", line)
    if m:
        current = m.group(1).strip(); sections[current] = [0, 0]
        continue
    if current and "- [x]" in line: sections[current][0] += 1
    if current and "- [ ]" in line: sections[current][1] += 1
labels = [k for k, v in sections.items() if sum(v) > 0]
done = [sections[k][0] for k in labels]
pend = [sections[k][1] for k in labels]
fig, ax = plt.subplots(figsize=(9.2, 3.8))
y = np.arange(len(labels))
ax.barh(y, done, color="#0F766E", label="Completadas")
ax.barh(y, pend, left=done, color="#E5E7EB", label="Pendientes")
for i, (d, p) in enumerate(zip(done, pend)):
    ax.text(d/2, i, str(d), ha="center", va="center", color="white", fontsize=8, fontweight="bold")
    if p: ax.text(d + p/2, i, str(p), ha="center", va="center", color="#6B7280", fontsize=8)
ax.set_yticks(y); ax.set_yticklabels([clean(l)[:42] for l in labels], fontsize=7.6)
ax.invert_yaxis(); ax.legend(frameon=False, fontsize=8, loc="lower right")
ax.set_xlabel("Elementos de checklist")
ax.set_title("Figura 4 · Estado de los checklists del plano maestro", fontsize=11, fontweight="bold")
ax.grid(axis="x", color="#E5E7EB", lw=0.7); ax.set_axisbelow(True)
for s in ("top", "right"): ax.spines[s].set_visible(False)
savefig(fig, "fig_checklist.png")

# fig 5 · handshake (datos reales del artefacto JSON)
art = json.load(open(os.path.join(ROOT, ".tmp", "test_api_result.json"), encoding="utf-8"))
checks = art["data"]["checks"]
names = [c["service"] for c in checks]
lat = [c["latency_ms"] or 0 for c in checks]
st = [c["status"] for c in checks]
colors_bar = ["#0F766E" if s == "ok" else "#D1D5DB" for s in st]
fig, ax = plt.subplots(figsize=(9, 3.4))
bars = ax.bar(names, lat, color=colors_bar)
for bar, s, v in zip(bars, st, lat):
    ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 12,
            ("OK " if s == "ok" else "SIN CLAVE ") + (f"{v} ms" if v else "-"),
            ha="center", fontsize=7.8, color="#111827")
ax.set_ylabel("Latencia (ms)")
ax.set_title(f"Figura 5 · Handshake de conectividad — Fase T (exit code {art['exit_code']}; "
             f"{sum(1 for s in st if s == 'ok')}/{len(st)} servicios OK)", fontsize=11, fontweight="bold")
ax.set_ylim(0, max(lat or [1]) * 1.35 + 40)
ax.grid(axis="y", color="#E5E7EB", lw=0.7); ax.set_axisbelow(True)
for s in ("top", "right"): ax.spines[s].set_visible(False)
savefig(fig, "fig_handshake.png")

# fig 6 · semáforo de autonomía
fig, ax = plt.subplots(figsize=(9.4, 2.9))
ax.set_xlim(0, 10); ax.set_ylim(0, 2.9); ax.axis("off")
ax.text(5, 2.6, "Figura 6 · Matriz de autonomía (semáforo)", ha="center",
        fontsize=12, fontweight="bold")
rows = [(0.45, 1.85, "#FEE2E2", "#B91C1C", "ROJO", "Detener y pedir permiso",
         "Esquemas · borrados fuera de .tmp · despliegue · terceros"),
        (0.45, 0.95, "#D1FAE5", "#15803D", "VERDE", "Avanzar con confianza",
         "tools/ · lecturas · pruebas · memoria · auto-reparación")]
for y, h, bg, fg, tag, title, detail in rows:
    ax.add_patch(FancyBboxPatch((0.3, y), 9.4, h, boxstyle="round,pad=0.04,rounding_size=0.06",
                                fc=bg, ec="white"))
    ax.add_patch(FancyBboxPatch((0.45, y + 0.12), 1.25, h - 0.24,
                                boxstyle="round,pad=0.02", fc=fg, ec="white"))
    ax.text(1.075, y + h/2, tag, ha="center", va="center", color="white",
            fontsize=10, fontweight="bold")
    ax.text(1.95, y + h*0.64, title, va="center", fontsize=9.5, fontweight="bold", color="#111827")
    ax.text(1.95, y + h*0.30, detail, va="center", fontsize=8, color="#4B5563")
savefig(fig, "fig_semiforo.png")

# fig 7 · línea de tiempo de bitácora
phase_count = {}
for line in texts["architecture/progress.md"].splitlines():
    m = re.search(r"\|\s*\d+\s*\|\s*(?:\d\d:\d\d|2026-\d\d-\d\d)\s*\|\s*([0ETAPS0-9.]+)\s*\|", line)
    if m:
        key = m.group(1).split(" · ")[0]
        phase_count[key] = phase_count.get(key, 0) + 1
order = sorted(phase_count.keys(), key=lambda k: (k not in "0ETAP", k))
vals = [phase_count.get(k, 0) for k in order]
palette = ["#6B7280", "#111827", "#C08A1E", "#0F766E", "#111827", "#C08A1E", "#0F766E"]
fig, ax = plt.subplots(figsize=(9.2, 2.8))
bars = ax.bar(order, vals, color=[palette[i % len(palette)] for i in range(len(order))])
for bar, v in zip(bars, vals):
    ax.text(bar.get_x() + bar.get_width()/2, v + 0.12, str(v), ha="center", fontsize=9)
ax.set_xlabel("Fase")
ax.set_ylabel("Entradas registradas")
ax.set_title("Figura 7 · Bitácora: entradas por fase (progress.md)", fontsize=11, fontweight="bold")
ax.grid(axis="y", color="#E5E7EB", lw=0.7); ax.set_axisbelow(True)
for s in ("top", "right"): ax.spines[s].set_visible(False)
savefig(fig, "fig_linea_tiempo.png")

# ---------------------------------------------------------------------------
# Estilos
# ---------------------------------------------------------------------------
ss = getSampleStyleSheet()


def st(name, **kw):
    base = kw.pop("parent", ss["Normal"])
    return ParagraphStyle(name, parent=base, **kw)


S = {
    "Body": st("Body", fontName="Helvetica", fontSize=9.1, leading=13.4,
               alignment=TA_JUSTIFY, textColor=NAVY, spaceAfter=5),
    "Bullet": st("Bullet", parent=ss["Normal"], fontName="Helvetica",
                 fontSize=9, leading=13, textColor=NAVY, leftIndent=14,
                 bulletIndent=3, spaceAfter=2.5),
    "H1": st("H1", parent=ss["Heading1"], fontName="Helvetica-Bold", fontSize=15,
             leading=19, textColor=NAVY, spaceBefore=10, spaceAfter=7, keepWithNext=True),
    "H2": st("H2", parent=ss["Heading2"], fontName="Helvetica-Bold", fontSize=11.2,
             leading=15, textColor=TEAL, spaceBefore=9, spaceAfter=4, keepWithNext=True),
    "H3": st("H3", parent=ss["Heading3"], fontName="Helvetica-Bold", fontSize=9.8,
             leading=13, textColor=NAVY2, spaceBefore=6, spaceAfter=3, keepWithNext=True),
    "Caption": st("Caption", fontName="Helvetica-Oblique", fontSize=7.8, leading=10.5,
                  textColor=SLATE, alignment=TA_CENTER, spaceBefore=3, spaceAfter=8),
    "Cell": st("Cell", fontName="Helvetica", fontSize=7.5, leading=10),
    "CellH": st("CellH", fontName="Helvetica-Bold", fontSize=7.5, leading=10, textColor=WHITE),
    "Code": st("Code", fontName="Courier", fontSize=7.1, leading=9.3, textColor=NAVY2),
    "Quote": st("Quote", fontName="Helvetica", fontSize=8.7, leading=12.4,
                textColor=NAVY2, spaceAfter=0),
    "CoverTitle": st("CoverTitle", fontName="Helvetica-Bold", fontSize=25, leading=31,
                     textColor=NAVY, alignment=TA_LEFT),
    "CoverSub": st("CoverSub", fontName="Helvetica", fontSize=12.5, leading=19,
                   textColor=SLATE, alignment=TA_LEFT),
    "Small": st("Small", fontName="Helvetica", fontSize=8.4, leading=12, textColor=SLATE),
}

def inline(s):
    s = escape(clean(s))
    s = re.sub(r"\*\*\*(.+?)\*\*\*", r"<b><i>\1</i></b>", s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"`([^`]+)`", r'<font face="Courier" size="8">\1</font>', s)
    s = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<i>\1</i>", s)
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<link href="\2" color="#0F766E">\1</link>', s)
    return s


def para(text, style="Body"):
    return Paragraph(inline(text), S[style])


def bullet(text, marker="•", level=0):
    style = ParagraphStyle("bul", parent=S["Bullet"], leftIndent=14 + level*11)
    return Paragraph(inline(text), style, bulletText=marker)


def note_box(text):
    t = Table([[Paragraph(inline(text), S["Quote"])]], colWidths=[CW])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), PALE),
        ("LINEBEFORE", (0, 0), (0, 0), 2, GOLD),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return t


def md_table(rows):
    def cells(line):
        parts = [p.strip() for p in line.strip().strip("|").split("|")]
        return parts
    head = cells(rows[0])
    body = [cells(r) for r in rows[2:] if r.strip()]
    n = len(head)
    lengths = [len(head[i]) for i in range(n)]
    for r in body:
        for i in range(min(n, len(r))):
            lengths[i] = max(lengths[i], len(r[i]))
    raw = [max(7, min(38, l)) for l in lengths]
    tot = sum(raw)
    widths = [max(1.6*cm, CW * r / tot) for r in raw]
    scale = CW / sum(widths)
    widths = [w * scale for w in widths]
    data = [[Paragraph(inline(c), S["CellH"]) for c in head]]
    for r in body:
        data.append([Paragraph(inline(r[i] if i < len(r) else ""), S["Cell"]) for i in range(n)])
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("GRID", (0, 0), (-1, -1), 0.35, LIGHT),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, PALE]),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    return t


FIG_AFTER = {
    "Identidad y filosofía": "fig_etapa.png",
    "Matriz de Autonomía": "fig_semiforo.png",
    "Fases, objetivos y checklists": "fig_checklist.png",
    "Resultado de Fase T": "fig_handshake.png",
}


def figure(name, caption):
    path = sfig(name)
    iw, ih = PILImage.open(path).size
    img = Image(path, width=CW, height=CW * ih / iw)
    return KeepTogether([img, Paragraph(caption, S["Caption"])])


def md_to_story(path, chapter_no=None, chapter_title=None):
    lines = open(path, encoding="utf-8").read().splitlines()
    story = []
    i = 0
    para_buf = []
    first_h1 = True

    def flush():
        if para_buf:
            story.append(para(" ".join(x.strip() for x in para_buf)))
            para_buf.clear()

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if stripped.startswith("```"):
            flush()
            i += 1
            code = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code.append(lines[i])
                i += 1
            i += 1
            wrapped = []
            for c in code:
                c = clean(c)
                while len(c) > 108:
                    cut = c.rfind(" ", 0, 108)
                    cut = cut if cut > 40 else 108
                    wrapped.append(c[:cut])
                    c = "    " + c[cut:].lstrip()
                wrapped.append(c)
            story.append(Preformatted("\n".join(wrapped), S["Code"]))
            story.append(Spacer(1, 5))
            continue

        m = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if m:
            flush()
            level, txt = len(m.group(1)), m.group(2).strip()
            if level == 1 and first_h1:
                first_h1 = False
                title = txt
                if chapter_no:
                    title = f"{chapter_no}. {txt}"
                story.append(Paragraph(inline(title), S["H1"]))
                story.append(HRFlowable(width="100%", thickness=1.1, color=GOLD,
                                        spaceBefore=0, spaceAfter=8))
            else:
                style = {2: "H2", 3: "H3"}.get(level, "H3")
                story.append(Paragraph(inline(txt), S[style]))
                for key, fname in FIG_AFTER.items():
                    if key.lower() in txt.lower():
                        story.append(figure(fname, f"Figura · {fname.replace('fig_','').replace('.png','').replace('_',' ')}"))
            i += 1
            continue

        if stripped.startswith("|") and i+1 < len(lines) and re.match(r"^\s*\|[\s:|-]+\|\s*$", lines[i+1]):
            flush()
            tbl_lines = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                tbl_lines.append(lines[i]); i += 1
            story.append(md_table(tbl_lines))
            story.append(Spacer(1, 6))
            continue

        if stripped.startswith(">"):
            flush()
            q = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                q.append(lines[i].strip().lstrip(">").strip()); i += 1
            story.append(note_box(" ".join(q)))
            story.append(Spacer(1, 5))
            continue

        if re.match(r"^-{3,}$", stripped):
            flush()
            story.append(HRFlowable(width="60%", thickness=0.5, color=LIGHT,
                                    spaceBefore=5, spaceAfter=7))
            i += 1
            continue

        lm = re.match(r"^(\s*)([-*+]|\d+\.)\s+(.*)$", line)
        if lm:
            flush()
            indent = len(lm.group(1)) // 2
            marker_text = lm.group(2)
            content = lm.group(3)
            marker = "•"
            if marker_text.endswith("."):
                marker = marker_text
            task = re.match(r"^\[([ xX])\]\s*(.*)$", content)
            if task:
                marker = "[x]" if task.group(1).lower() == "x" else "[ ]"
                content = task.group(2)
            story.append(bullet(content, marker, min(indent, 2)))
            i += 1
            continue

        if not stripped:
            flush()
            i += 1
            continue

        para_buf.append(line)
        i += 1

    flush()
    return story


# ---------------------------------------------------------------------------
# Documento
# ---------------------------------------------------------------------------
class Doc(BaseDocTemplate):
    def afterFlowable(self, flowable):
        if isinstance(flowable, Paragraph):
            if flowable.style.name == "H1":
                self.notify("TOCEntry", (1, flowable.getPlainText(), self.page))
            elif flowable.style.name == "H2":
                self.notify("TOCEntry", (2, flowable.getPlainText(), self.page))


def on_cover(c, d):
    c.saveState()
    c.setStrokeColor(GOLD); c.setLineWidth(3)
    c.line(MW, H - 2.0*cm, MW + 3.2*cm, H - 2.0*cm)
    c.setFont("Helvetica", 8); c.setFillColor(SLATE)
    c.drawString(MW, 1.4*cm, "TEC DATA · MEMORIA DEL PROYECTO · E.T.A.P.A.")
    c.drawRightString(W - MW, 1.4*cm, "19 DE DICIEMBRE DE 2026")
    c.restoreState()


def on_page(c, d):
    c.saveState()
    c.setStrokeColor(LIGHT); c.setLineWidth(0.5)
    c.line(MW, H - 1.45*cm, W - MW, H - 1.45*cm)
    c.setFont("Helvetica", 7.4); c.setFillColor(SLATE)
    c.drawString(MW, H - 1.23*cm, "COMPENDIO DE MEMORIA · TEC DATA")
    c.drawRightString(W - MW, H - 1.23*cm, "E.T.A.P.A. · CONSOLIDACIÓN v1.0")
    c.line(MW, 1.3*cm, W - MW, 1.3*cm)
    c.drawCentredString(W/2, 0.85*cm, str(d.page))
    c.restoreState()


story = []
# Portada
story.append(Spacer(1, 2.4*cm))
story.append(Paragraph("Compendio de Memoria del Proyecto", S["CoverTitle"]))
story.append(Spacer(1, 0.35*cm))
story.append(Paragraph("Tec Data · Gestión Integral de Activos Financieros", S["CoverSub"]))
story.append(Spacer(1, 1.0*cm))
cover_tbl = Table([[Paragraph("<b>Contenido consolidado</b>", S["CellH"])],
                   ] + [[Paragraph(f"{i}. {rel} — {desc}", S["Cell"])]
                        for i, (rel, desc) in enumerate(FILES, 1)],
                  colWidths=[CW])
cover_tbl.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), NAVY),
    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, PALE]),
    ("GRID", (0, 0), (-1, -1), 0.35, LIGHT),
    ("LEFTPADDING", (0, 0), (-1, -1), 8),
    ("TOPPADDING", (0, 0), (-1, -1), 5),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
]))
story.append(cover_tbl)
story.append(Spacer(1, 0.9*cm))
story.append(Paragraph("Estilo: elegante y minimalista · Contenidos íntegros de cinco archivos Markdown "
                       "de architecture/ · Sincronizado con los MD vigentes al 23/12/2026", S["Small"]))
story.append(NextPageTemplate("Body"))
story.append(PageBreak())

# Índice
story.append(Paragraph("Índice de contenidos", S["H1"]))
story.append(TableOfContents())
story.append(PageBreak())

# Capítulo 0 · presentación editorial
story.append(Paragraph("0. Presentación del compendio", S["H1"]))
story.append(HRFlowable(width="100%", thickness=1.1, color=GOLD, spaceAfter=8))
story.append(para("Este documento consolida, sin alterar su contenido, los cinco archivos Markdown "
                  "presentes en la carpeta de trabajo: la constitución del proyecto, el plano maestro, "
                  "los hallazgos, la bitácora y el SOP de handshake. Se ha elegido un orden que va de la "
                  "norma (qué es ley) a la ejecución (qué se hizo), pasando por la planificación y el "
                  "conocimiento acumulado."))
story.append(para("Nota editorial: `progress.md` conserva secciones que reflejan estados anteriores del "
                  "proceso; la tabla de su sección 1 es la bitácora vigente y prevalece sobre las "
                  "secciones 2 a 5. Los hechos se registran tal como fueron escritos en los archivos "
                  "originales, sin correcciones silenciosas."))
story.append(para("<b>Actualización al 23/12/2026:</b> Fase T cerrada con handshake Exit 0 (5/5 servicios OK), "
                  "acta de licencia comercial de Twelve Data emitida el 22/12 y Sprint 4 (T4.1–T4.6) completado "
                  "el 23/12 en commits <b>4cd6d99…4c602fd</b>. Para el estado vigente y la trazabilidad con "
                  "los commits, véanse <b>task_plan.md §14–16</b> y <b>progress.md §5</b>; el detalle de cierre "
                  "de H4 se publica en <b>Sprint4_Ejecucion_y_Cierre_H4.pdf</b>. "
                  "Las secciones históricas de `findings.md` §12 y `Sprint0_Acta_Execucion.md` conservan el "
                  "estado del 19/12/2026 y no se reescriben."))
story.append(para("**Actualización al 27/12/2026 (S8_EXT3, T8.23–T8.30):** resiliencia histórica con proxy "
                  "Finnhub y circuit breakers, caché compartida `market_history_cache` (activación pendiente) y "
                  "filtro «Acciones» dinámico con ANT y SHOP; 14/14 cotizaciones `(Live)` en Producción y "
                  "155 passed | 5 skipped. Fuentes vigentes: **architecture/task_plan.md §26** y **architecture/progress.md**."))
story.append(figure("fig_mapa.png", "Figura 8 · Relación entre los documentos que forman la memoria del proyecto."))
story.append(figure("fig_archivos.png", "Figura 9 · Volumen de palabras de cada archivo Markdown (dato calculado de los originales)."))
story.append(figure("fig_linea_tiempo.png", "Figura 10 · Entradas de bitácora por fase, derivadas de progress.md."))
story.append(para("Las cifras y estados mostrados en las figuras se calcularon directamente de los "
                  "archivos incluidos; las fuentes externas se listan al final y fueron consultadas "
                  "en sitios oficiales durante la elaboración de este compendio."))
story.append(PageBreak())

# Capítulos 1..5 desde Markdown
for idx, (rel, desc) in enumerate(FILES, 1):
    if idx > 1:
        story.append(PageBreak())
    story.extend(md_to_story(os.path.join(ROOT, rel), chapter_no=idx))

# Capítulo 6 · fuentes
story.append(PageBreak())
story.append(Paragraph("6. Fuentes consultadas (Internet)", S["H1"]))
story.append(HRFlowable(width="100%", thickness=1.1, color=GOLD, spaceAfter=8))
story.append(para("Las siguientes fuentes oficiales fueron accedidas el <b>19 de diciembre de 2026</b> "
                  "para validar versiones, sintaxis y condiciones de uso citadas en los documentos "
                  "consolidados. No se incluyó información de fuentes no verificadas."))
sources = [
    ["1", "CommonMark", "https://commonmark.org/", "Especificación de Markdown; base del parser usado"],
    ["2", "GitHub Flavored Markdown", "https://github.github.com/gfm/", "Tablas, listas de tareas y bloques cercados"],
    ["3", "Python urllib.request", "https://docs.python.org/3/library/urllib.request.html", "Handshake HTTP de tools/test_api.py"],
    ["4", "Supabase · Row Level Security", "https://supabase.com/docs/guides/database/postgres/row-level-security", "Invariante I-01 y políticas RLS"],
    ["5", "Vite · Guide", "https://vite.dev/guide/", "Node 20.19+/22.12+, HMR y build"],
    ["6", "npm registry · react", "https://registry.npmjs.org/react/latest", "Versión 19.3.1"],
    ["7", "npm registry · vite", "https://registry.npmjs.org/vite/latest", "Versión 8.4.4"],
    ["8", "npm registry · tailwindcss", "https://registry.npmjs.org/tailwindcss/latest", "Versión 4.3.5"],
    ["9", "npm registry · lucide-react", "https://registry.npmjs.org/lucide-react/latest", "Versión 1.94.0"],
    ["10", "Tailwind CSS · Using Vite", "https://tailwindcss.com/docs/installation/using-vite", "Plugin @tailwindcss/vite"],
    ["11", "Lucide · React", "https://lucide.dev/guide/packages/lucide-react", "Iconos SVG y accesibilidad"],
    ["12", "Twelve Data · Pricing", "https://twelvedata.com/pricing", "Créditos y licencia comercial"],
    ["13", "Gold Price API", "https://gold-api.com/", "Metales sin clave y cotización de referencia"],
]
story.append(md_table(["| # | Fuente | URL | Uso en el compendio |", "|---|---|---|---|"] +
                      ["| " + " | ".join(row) + " |" for row in sources]))
story.append(Spacer(1, 8))
story.append(note_box("Las versiones de librerías se confirmaron en los registros públicos de npm; las "
                      "condiciones de licencia de datos de mercado se tomaron de la documentación oficial "
                      "del proveedor. Los precios citados son referencias del momento de consulta."))

# Capítulo 7 · anexo estadístico
story.append(PageBreak())
story.append(Paragraph("7. Anexo · Resumen estadístico", S["H1"]))
story.append(HRFlowable(width="100%", thickness=1.1, color=GOLD, spaceAfter=8))
story.append(figure("fig_etapa.png", "Figura 11 · Ciclo de trabajo y puntos de control."))
story.append(figure("fig_semiforo.png", "Figura 12 · Matriz de autonomía del Piloto del Sistema."))
story.append(figure("fig_checklist.png", "Figura 13 · Avance de los checklists del plano maestro."))
story.append(figure("fig_handshake.png", "Figura 14 · Resultado del handshake de conectividad."))
story.append(para("Los valores de las figuras 9, 10, 13 y 14 provienen exclusivamente de los archivos "
                  "consolidados y del artefacto `.tmp/test_api_result.json`; por eso el compendio es "
                  "reproducible con los mismos insumos."))
story.append(note_box("Fin del compendio · Los archivos Markdown originales permanecen intactos en la "
                      "carpeta de trabajo; este PDF es una consolidación de lectura, no una sustitución."))

# Construcción
doc = Doc(OUT, pagesize=A4, title="Compendio de Memoria del Proyecto · Tec Data",
          author="Piloto del Sistema", subject="Consolidación de archivos Markdown del proyecto",
          creator="OpenCode + ReportLab + matplotlib")
fc = Frame(0, 0, W, H, id="cover", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
fb = Frame(MW, 1.5*cm, CW, H - 3.1*cm, id="body", leftPadding=0, rightPadding=0,
           topPadding=0.3*cm, bottomPadding=0)
doc.addPageTemplates([PageTemplate(id="Cover", frames=[fc], onPage=on_cover),
                      PageTemplate(id="Body", frames=[fb], onPage=on_page)])
doc.multiBuild(story)
print("PDF:", OUT)
print("Bytes:", os.path.getsize(OUT))
print("Palabras por archivo:", counts)
print("Checklists:", sections)
print("Handshake:", [(c['service'], c['status'], c['latency_ms']) for c in checks])
