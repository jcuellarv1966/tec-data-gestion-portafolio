# -*- coding: utf-8 -*-
"""Genera las figuras estadísticas y los mapas conceptuales del Plan de Trabajo."""
import math
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Circle, Ellipse, Rectangle
import numpy as np

OUT = os.path.dirname(os.path.abspath(__file__))

NAVY = "#0F172A"
GOLD = "#D99A1B"
TEAL = "#0D9488"
SLATE = "#64748B"
LIGHT = "#E2E8F0"
RED = "#DC2626"
GREEN = "#16A34A"

plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "font.size": 9,
    "axes.titlesize": 12,
    "axes.titleweight": "bold",
    "axes.edgecolor": SLATE,
    "axes.labelcolor": NAVY,
    "text.color": NAVY,
    "xtick.color": SLATE,
    "ytick.color": SLATE,
    "figure.facecolor": "white",
    "axes.facecolor": "white",
    "savefig.facecolor": "white",
})


def save(fig, name):
    path = os.path.join(OUT, name)
    fig.savefig(path, dpi=190, bbox_inches="tight", pad_inches=0.18)
    plt.close(fig)
    print("OK", path)


def style_ax(ax):
    ax.grid(True, color=LIGHT, linewidth=0.7, alpha=0.8)
    ax.set_axisbelow(True)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)


# ---------------------------------------------------------------------------
# 1. Evolución normalizada de activos (serie determinista del dashboard adjunto)
# ---------------------------------------------------------------------------
def hash_seed(text):
    h = 2166136261
    for ch in text:
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    return h


def mulberry32(seed):
    t = seed

    def nxt():
        nonlocal t
        t = (t + 0x6D2B79F5) & 0xFFFFFFFF
        r = t ^ (t >> 15)
        r = (r * (1 | r)) & 0xFFFFFFFF
        r = (r + ((r ^ (r >> 7)) | (r << 14))) & 0xFFFFFFFF
        return ((r ^ (r >> 14)) & 0xFFFFFFFF) / 4294967296.0
    return nxt


DEFS = [
    ("Oro", 2348.62, 0.011, GOLD),
    ("Bitcoin", 67432.18, 0.032, "#EA580C"),
    ("S&P 500", 5346.89, 0.010, "#7C3AED"),
    ("NVIDIA", 121.68, 0.028, GREEN),
    ("Petróleo WTI", 78.36, 0.019, "#2563EB"),
]

fig, ax = plt.subplots(figsize=(9.2, 4.2))
for label, base, vol, color in DEFS:
    rnd = mulberry32(hash_seed(label))
    price = base
    values = []
    for _ in range(1300):
        pull = ((base - price) / base) * 0.02
        shock = (rnd() - 0.5) * 2 * vol + pull
        close = max(0.01, price * (1 + shock))
        wick = vol * (0.15 + rnd() * 0.75)
        price = close
        values.append(close)
    factor = base / values[-1]
    values = [v * factor / base * 100 for v in values]
    ax.plot(values, linewidth=1.5 if label != "Bitcoin" else 1.9,
            color=color, label=f"{label}  ·  {values[-1]:.0f}")
style_ax(ax)
ax.axhline(100, color=SLATE, linestyle="--", linewidth=0.9)
ax.set_title("Figura 1 · Evolución normalizada de activos (base = 100)")
ax.set_xlabel("Sesiones de mercado (≈ 5 años)")
ax.set_ylabel("Índice normalizado")
ax.legend(loc="upper left", fontsize=8, frameon=True, facecolor="white", edgecolor=LIGHT)
ax.text(0.99, 0.02, "Serie determinista de demostración del dashboard adjunto",
        transform=ax.transAxes, ha="right", va="bottom", fontsize=7.5, color=SLATE)
save(fig, "fig01_mercado.png")

# ---------------------------------------------------------------------------
# 2. Distribución objetivo de cartera
# ---------------------------------------------------------------------------
labels = ["Renta variable\n40%", "Renta fija\n25%", "Alternativos\n10%",
          "Materias primas\n15%", "Cripto\n5%", "Liquidez\n5%"]
sizes = [40, 25, 10, 15, 5, 5]
colors = [NAVY, TEAL, "#94A3B8", GOLD, "#EA580C", "#CBD5E1"]
fig, ax = plt.subplots(figsize=(7.2, 4.6))
wedges, texts = ax.pie(sizes, labels=labels, colors=colors, startangle=90,
                       counterclock=False, wedgeprops=dict(width=0.42, edgecolor="white", linewidth=2),
                       textprops=dict(fontsize=9, color=NAVY), labeldistance=1.12)
ax.text(0, 0, "CARTERA\nOBJETIVO", ha="center", va="center", fontsize=12,
        fontweight="bold", color=NAVY, linespacing=1.5)
ax.set_title("Figura 2 · Asignación objetivo de referencia (perfil moderado)")
ax.text(0, -1.28, "Modelo ilustrativo a parametrizar por perfil de riesgo del cliente",
        ha="center", fontsize=7.5, color=SLATE)
save(fig, "fig02_asignacion.png")

# ---------------------------------------------------------------------------
# 3. Cronograma Gantt
# ---------------------------------------------------------------------------
sprints = [
    ("S0 · Preparación y descubrimiento", 0, 2, SLATE),
    ("S1 · Cimientos y arquitectura", 2, 4, NAVY),
    ("S2 · Modelo de datos y Supabase", 4, 6, NAVY),
    ("S3 · Autenticación y RBAC/RLS", 6, 8, NAVY),
    ("S4 · Ingesta de mercado y cotizaciones", 8, 10, TEAL),
    ("S5 · Carteras y movimientos", 10, 12, TEAL),
    ("S6 · Reportes, alertas y CRM", 12, 14, GOLD),
    ("S7 · Hardening, QA y despliegue", 14, 16, GOLD),
]
fig, ax = plt.subplots(figsize=(9.6, 4.8))
for i, (name, start, end, color) in enumerate(sprints):
    ax.barh(i, end - start, left=start, height=0.62, color=color, alpha=0.92)
    ax.text(start + 0.12, i, f"{start + 1}–{end}", va="center", fontsize=8, color="white", fontweight="bold")
ax.set_yticks(range(len(sprints)))
ax.set_yticklabels([s[0] for s in sprints], fontsize=8.5)
ax.invert_yaxis()
for w in [2, 4, 6, 8, 10, 12, 14]:
    ax.axvline(w, color=LIGHT, linewidth=0.8, linestyle=":")
for x, lbl in [(2, "H1 Arquitectura"), (6, "H2 Seguridad"), (10, "H3 Datos"), (14, "H4 Producto"), (16, "GO-LIVE")]:
    ax.axvline(x, color=RED, linewidth=1.1, alpha=0.55)
    ax.text(x - 0.1, -0.75, lbl, rotation=0, fontsize=7, color=RED, ha="right")
ax.set_xlim(0, 16.6)
ax.set_xticks(range(0, 17, 2))
ax.set_xlabel("Semanas")
ax.set_title("Figura 3 · Cronograma por sprints (16 semanas)")
style_ax(ax)
ax.grid(axis="y", visible=False)
save(fig, "fig03_gantt.png")

# ---------------------------------------------------------------------------
# 4. Matriz de riesgos
# ---------------------------------------------------------------------------
fig, ax = plt.subplots(figsize=(7.4, 5.4))
risk = np.zeros((5, 5))
cmap = plt.cm.RdYlGn_r
ax.imshow(risk, cmap=cmap, vmin=0, vmax=1, origin="lower", alpha=0.28)
ax.set_xticks(range(5)); ax.set_xticklabels(["Rara", "Poco probable", "Posible", "Probable", "Casi segura"], fontsize=8)
ax.set_yticks(range(5)); ax.set_yticklabels(["Insignificado", "Menor", "Moderado", "Mayor", "Crítico"], fontsize=8)
ax.set_xlabel("Probabilidad"); ax.set_ylabel("Impacto")
risks = [
    (1, 3, "R1 Licencias de datos", 3), (3, 2, "R2 Latencia de APIs", 2),
    (2, 4, "R3 Brecha de seguridad", 4), (2, 2, "R4 Calidad de datos", 2),
    (1, 2, "R5 Cambios normativos", 2), (3, 1, "R6 Alcance", 1),
    (2, 1, "R7 Adopción", 1), (0, 3, "R8 Dependencia de proveedor", 3),
]
for x, y, name, lvl in risks:
    ax.scatter(x, y, s=280, color=[GOLD, GOLD, RED, GOLD, GOLD, TEAL, TEAL, RED][risks.index((x, y, name, lvl))],
               edgecolor="white", linewidth=1.5, zorder=3)
    ax.text(x, y, name.split(" ")[0], ha="center", va="center", fontsize=8,
            fontweight="bold", color="white", zorder=4)
ax.set_title("Figura 4 · Matriz de riesgos (probabilidad × impacto)")
ax.grid(False)
save(fig, "fig04_riesgos.png")

# ---------------------------------------------------------------------------
# 5. KPI: línea base vs objetivo
# ---------------------------------------------------------------------------
kpis = ["Disponibilidad", "Datos en vivo", "Tiempo de carga", "Cobertura de pruebas", "Satisfacción", "Trazabilidad"]
baseline = [70, 20, 55, 30, 60, 25]
target = [99.5, 90, 90, 85, 90, 100]
x = np.arange(len(kpis)); w = 0.36
fig, ax = plt.subplots(figsize=(9.2, 4.2))
b1 = ax.bar(x - w/2, baseline, w, label="Línea base", color=SLATE, alpha=0.75)
b2 = ax.bar(x + w/2, target, w, label="Objetivo", color=TEAL)
for bars in (b1, b2):
    for bar in bars:
        ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 1.5,
                f"{bar.get_height():.0f}", ha="center", fontsize=7.5, color=NAVY)
ax.set_xticks(x); ax.set_xticklabels(kpis, fontsize=8.5)
ax.set_ylim(0, 112); ax.set_ylabel("Índice normalizado (0–100)")
ax.set_title("Figura 5 · Indicadores: línea base vs. objetivo")
ax.legend(frameon=False, fontsize=9)
style_ax(ax)
save(fig, "fig05_kpi.png")

# ---------------------------------------------------------------------------
# 6. Arquitectura técnica (mapa conceptual de capas)
# ---------------------------------------------------------------------------
fig, ax = plt.subplots(figsize=(10.2, 5.6))
ax.set_xlim(0, 10); ax.set_ylim(0, 6); ax.axis("off")

def box(x, y, w, h, text, fc, fs=8.5, tc="white"):
    p = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.08,rounding_size=0.12",
                       linewidth=0.6, edgecolor="white", facecolor=fc)
    ax.add_patch(p)
    ax.text(x + w/2, y + h/2, text, ha="center", va="center", fontsize=fs,
            color=tc, fontweight="bold", linespacing=1.35)
    return p

def arrow(x1, y1, x2, y2, color=SLATE):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle="-|>", mutation_scale=12,
                                 linewidth=1.4, color=color, shrinkA=2, shrinkB=2))

ax.text(5, 5.75, "Figura 6 · Arquitectura de la solución (vista por capas)",
        ha="center", fontsize=12, fontweight="bold", color=NAVY)
box(0.2, 4.05, 2.4, 1.0, "FUENTES DE DATOS\nBinance · Gold API\nTwelve Data · Alpha Vantage", "#334155")
box(3.0, 4.05, 2.4, 1.0, "EDGE FUNCTIONS\nSupabase / Deno\nNormalización · secretos", TEAL)
box(5.8, 4.05, 2.4, 1.0, "POSTGRES + AUTH\nRLS · JWT · MFA\nRealtime · Storage · pg_cron", NAVY)
box(8.6, 4.05, 1.2, 1.0, "USUARIOS\nWeb\ny móvil", GOLD, fs=8)
arrow(2.6, 4.55, 3.0, 4.55); arrow(5.4, 4.55, 5.8, 4.55); arrow(8.2, 4.55, 8.6, 4.55)
box(0.2, 2.35, 2.4, 0.9, "CAPTURA\nCRM / leads\nRRSS (Meta API)", "#475569", fs=8)
box(3.0, 2.35, 2.4, 0.9, "PROCESAMIENTO\nCálculo de carteras\nValoración y alertas", TEAL, fs=8)
box(5.8, 2.35, 2.4, 0.9, "PRESENTACIÓN\nReact 19 + Vite 8\nTailwind 4 + Lucide", NAVY, fs=8)
box(8.6, 2.35, 1.2, 0.9, "SAAS\nHosting\nCDN", GOLD, fs=8)
arrow(2.6, 2.8, 3.0, 2.8); arrow(5.4, 2.8, 5.8, 2.8); arrow(8.2, 2.8, 8.6, 2.8)
box(1.7, 0.65, 6.6, 0.85, "OBSERVABILIDAD · AUDITORÍA · BACKUPS · CI/CD · SEGURIDAD (RLS, cifrado, secretos)",
    "#E2E8F0", fs=8.5, tc=NAVY)
ax.text(5, 0.25, "Flujo principal: proveedor → Edge Function → Postgres/Realtime → SPA → usuario",
        ha="center", fontsize=8, color=SLATE)
save(fig, "fig06_arquitectura.png")

# ---------------------------------------------------------------------------
# 7. Mapa conceptual del sistema
# ---------------------------------------------------------------------------
fig, ax = plt.subplots(figsize=(8.4, 6.2))
ax.set_xlim(-1.4, 1.4); ax.set_ylim(-1.4, 1.4); ax.axis("off")
ax.add_patch(Circle((0, 0), 0.33, fc=NAVY, ec="white", lw=2))
ax.text(0, 0, "GESTIÓN\nINTEGRAL\nTEC DATA", ha="center", va="center", color="white",
        fontsize=9.5, fontweight="bold", linespacing=1.25)
nodes = [
    ("Clientes\nCRM", 0.0, 1.08, TEAL), ("Carteras\nHoldings", 0.93, 0.72, GOLD),
    ("Activos\nCotizaciones", 1.12, -0.12, "#334155"), ("Mercado\nAPIs", 0.72, -0.92, "#EA580C"),
    ("Reportes\nKPIs", -0.12, -1.08, NAVY), ("Alertas\nUmbrales", -0.95, -0.65, RED),
    ("Seguridad\nRLS / MFA", -1.12, 0.12, "#475569"), ("Integraciones\nMeta / Email", -0.75, 0.9, "#7C3AED"),
]
for txt, x, y, c in nodes:
    ax.add_patch(FancyArrowPatch((0, 0), (x*0.78, y*0.78), arrowstyle="-",
                                 linewidth=1.2, color=SLATE, alpha=0.7))
    ax.add_patch(Circle((x, y), 0.26, fc=c, ec="white", lw=1.5))
    ax.text(x, y, txt, ha="center", va="center", color="white", fontsize=7.8,
            fontweight="bold", linespacing=1.3)
ax.set_title("Figura 7 · Mapa conceptual del sistema", fontsize=12, fontweight="bold", pad=10)
save(fig, "fig07_mapa_conceptual.png")

# ---------------------------------------------------------------------------
# 8. Diagrama entidad-relación simplificado
# ---------------------------------------------------------------------------
fig, ax = plt.subplots(figsize=(10.2, 5.4))
ax.set_xlim(0, 10); ax.set_ylim(0, 6); ax.axis("off")
ax.text(5, 5.72, "Figura 8 · Modelo entidad-relación (núcleo)", ha="center",
        fontsize=12, fontweight="bold")

def entity(x, y, w, h, title, fields, color):
    p = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.05,rounding_size=0.06",
                       linewidth=1.0, edgecolor=color, facecolor="white")
    ax.add_patch(p)
    ax.add_patch(plt.Rectangle((x, y + h - 0.34), w, 0.34, facecolor=color, edgecolor=color))
    ax.text(x + w/2, y + h - 0.17, title, ha="center", va="center", fontsize=8.6,
            color="white", fontweight="bold")
    ax.text(x + 0.08, y + h - 0.46, fields, ha="left", va="top", fontsize=7.1,
            color=NAVY, linespacing=1.32, family="DejaVu Sans Mono")

def relate(x1, y1, x2, y2, label=""):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle="<|-|>",
                                 mutation_scale=9, linewidth=1.1, color=SLATE))
    if label:
        ax.text((x1+x2)/2, (y1+y2)/2 + 0.12, label, ha="center", fontsize=6.8, color=SLATE)

entity(0.2, 3.55, 2.0, 1.6, "profiles", "id (uuid)\nrole\nfull_name\ncreated_at", NAVY)
entity(2.8, 3.55, 2.0, 1.6, "clients", "id (uuid)\nprofile_id\nrisk_profile\nkyc_status", TEAL)
entity(5.4, 3.55, 2.0, 1.6, "portfolios", "id (uuid)\nclient_id\nobjective\nbenchark", GOLD)
entity(8.0, 3.55, 1.8, 1.6, "holdings", "id\nportfolio_id\nasset_id\nquantity", "#334155")
entity(0.2, 0.75, 2.0, 1.5, "assets", "id\nticker\nname\nclass", "#7C3AED")
entity(2.8, 0.75, 2.0, 1.5, "quotes", "id\nasset_id\nprice\ntimestamp", "#EA580C")
entity(5.4, 0.75, 2.0, 1.5, "transactions", "id\nportfolio_id\ntype\namount", GREEN)
entity(8.0, 0.75, 1.8, 1.5, "alerts", "id\nuser_id\ncondition\nchannel", RED)
relate(2.2, 4.35, 2.8, 4.35, "1:N")
relate(4.8, 4.35, 5.4, 4.35, "1:N")
relate(7.4, 4.35, 8.0, 4.35, "1:N")
relate(1.2, 3.55, 1.2, 2.25, "1:N")
relate(3.8, 3.55, 3.8, 2.25, "1:N")
relate(6.4, 3.55, 6.4, 2.25, "1:N")
relate(4.8, 1.5, 5.4, 1.5, "N:1")
save(fig, "fig08_er.png")

# ---------------------------------------------------------------------------
# 9. Velocidad y burndown
# ---------------------------------------------------------------------------
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.8, 3.9))
sprints_n = np.arange(1, 9)
ideal = [120 - 15*i for i in range(9)]
real = [120, 108, 92, 78, 66, 47, 30, 14, 0]
ax1.plot(range(9), ideal, "--", color=SLATE, label="Ideal")
ax1.plot(range(9), real, "-o", color=TEAL, label="Real (planificado)", markersize=5)
ax1.set_xticks(range(9)); ax1.set_xticklabels(["0"] + [str(i) for i in sprints_n])
ax1.set_xlabel("Sprint"); ax1.set_ylabel("Puntos pendientes")
ax1.set_title("Burndown planificado", fontsize=10, fontweight="bold")
ax1.legend(frameon=False, fontsize=8); style_ax(ax1)
vel = [15, 14, 17, 16, 15, 18, 17, 16]
ax2.bar(sprints_n, vel, color=[NAVY if v < 17 else GOLD for v in vel])
ax2.axhline(np.mean(vel), color=RED, linestyle="--", linewidth=1.2,
            label=f"Media {np.mean(vel):.1f}")
ax2.set_xticks(sprints_n); ax2.set_xlabel("Sprint"); ax2.set_ylabel("Puntos completados")
ax2.set_title("Velocidad estimada", fontsize=10, fontweight="bold")
ax2.legend(frameon=False, fontsize=8); style_ax(ax2)
fig.suptitle("Figura 9 · Planificación ágil: burndown y velocidad", fontsize=12,
             fontweight="bold", y=1.02)
save(fig, "fig09_velocity.png")

# ---------------------------------------------------------------------------
# 10. Wireframe de interfaz
# ---------------------------------------------------------------------------
fig, ax = plt.subplots(figsize=(10.2, 5.2))
ax.set_xlim(0, 10); ax.set_ylim(0, 5); ax.axis("off")
ax.text(5, 4.82, "Figura 10 · Propuesta de interfaz: vista Dashboard", ha="center",
        fontsize=12, fontweight="bold")
ax.add_patch(plt.Rectangle((0.2, 0.25), 9.6, 4.35, facecolor="#F8FAFC", edgecolor=SLATE, linewidth=1.2))
ax.add_patch(plt.Rectangle((0.2, 0.25), 1.9, 4.35, facecolor=NAVY, edgecolor=NAVY))
ax.text(1.15, 4.25, "TEC DATA", ha="center", color="white", fontsize=10, fontweight="bold")
for i, m in enumerate(["Panel", "Carteras", "Clientes", "Activos", "Reportes", "Alertas", "Ajustes"]):
    ax.add_patch(FancyBboxPatch((0.42, 3.62 - i*0.46), 1.46, 0.34,
                                boxstyle="round,pad=0.02", fc="#1E293B", ec="none"))
    ax.text(1.15, 3.79 - i*0.46, m, ha="center", va="center", color="#CBD5E1", fontsize=8)
ax.add_patch(plt.Rectangle((2.25, 3.85), 7.3, 0.62, facecolor="white", edgecolor=LIGHT))
ax.text(2.45, 4.18, "Buenos días   ·   Fecha   ·   Estado: en vivo 14/14   ·   Ajustes", fontsize=8.5, color=NAVY, va="center")
for i, lbl in enumerate(["Al alza", "Mayor subida", "Mayor bajada", "Variación media"]):
    ax.add_patch(FancyBboxPatch((2.25 + i*1.85, 3.15), 1.68, 0.55,
                                boxstyle="round,pad=0.03", fc="white", ec=LIGHT))
    ax.text(3.09 + i*1.85, 3.42, lbl, ha="center", va="center", fontsize=7.3, color=SLATE)
ax.add_patch(FancyBboxPatch((2.25, 1.75), 4.6, 1.25, boxstyle="round,pad=0.03", fc="white", ec=LIGHT))
ax.text(4.55, 2.83, "Gráfico principal · velas / líneas / puntos", ha="center", fontsize=8, color=NAVY, fontweight="bold")
xx = np.linspace(2.5, 6.6, 60); yy = 2.1 + 0.22*np.sin(xx*2.4) + 0.05*xx
ax.plot(xx, yy, color=TEAL, linewidth=1.6)
ax.add_patch(FancyBboxPatch((7.05, 1.75), 2.5, 1.25, boxstyle="round,pad=0.03", fc="white", ec=LIGHT))
ax.text(8.3, 2.83, "Distribución de cartera", ha="center", fontsize=8, color=NAVY, fontweight="bold")
ax.add_patch(Circle((8.3, 2.22), 0.34, fc="none", ec=GOLD, lw=9))
for i in range(4):
    ax.add_patch(FancyBboxPatch((2.25 + i*1.85, 0.45), 1.68, 1.05,
                                boxstyle="round,pad=0.03", fc="white", ec=LIGHT))
    ax.text(3.09 + i*1.85, 0.98, f"Tarjeta {i+1}\nprecio + variación\nsparkline",
            ha="center", va="center", fontsize=7, color=SLATE, linespacing=1.3)
save(fig, "fig10_wireframe.png")

# ---------------------------------------------------------------------------
# 11. Pirámide de pruebas
# ---------------------------------------------------------------------------
fig, ax = plt.subplots(figsize=(8.6, 4.4))
ax.set_xlim(0, 10); ax.set_ylim(0, 5); ax.axis("off")
ax.text(5, 4.78, "Figura 11 · Estrategia de pruebas (pirámide)", ha="center",
        fontsize=12, fontweight="bold")
levels = [
    (3.55, 1.8, "Pruebas unitarias · Vitest · lógica de valoración y RLS", TEAL),
    (2.55, 3.0, "Pruebas de integración · Supabase local · contratos de API", NAVY),
    (1.55, 4.3, "Pruebas E2E · Playwright · flujos críticos de usuario", GOLD),
    (0.55, 5.6, "Pruebas exploratorias, carga, seguridad y UAT", "#EA580C"),
]
for y, w, txt, c in levels:
    x = (10 - w)/2
    ax.add_patch(FancyBboxPatch((x, y), w, 0.82, boxstyle="round,pad=0.04", fc=c, ec="white"))
    ax.text(5, y + 0.41, txt, ha="center", va="center", fontsize=8.2, color="white", fontweight="bold")
ax.text(5, 0.12, "Automatización en CI: push → lint → unit → integración → E2E → despliegue",
        ha="center", fontsize=7.8, color=SLATE)
save(fig, "fig11_pruebas.png")

# ---------------------------------------------------------------------------
# 12. Flujo de ingesta de datos
# ---------------------------------------------------------------------------
fig, ax = plt.subplots(figsize=(10.2, 4.2))
ax.set_xlim(0, 10); ax.set_ylim(0, 4.4); ax.axis("off")
ax.text(5, 4.12, "Figura 12 · Flujo de ingesta y publicación de cotizaciones",
        ha="center", fontsize=12, fontweight="bold")
steps = [
    (0.2, "1. Proveedor\nREST / WS", "#334155"),
    (2.2, "2. Edge Function\nfetch + normaliza", TEAL),
    (4.2, "3. tabla quotes\nUPSERT + índice", NAVY),
    (6.2, "4. Realtime\nBroadcast", GOLD),
    (8.2, "5. SPA\nReact Query", "#7C3AED"),
]
for x, txt, c in steps:
    ax.add_patch(FancyBboxPatch((x, 1.75), 1.6, 1.2, boxstyle="round,pad=0.08", fc=c, ec="white"))
    ax.text(x+0.8, 2.35, txt, ha="center", va="center", color="white", fontsize=8,
            fontweight="bold", linespacing=1.35)
for x in [1.8, 3.8, 5.8, 7.8]:
    arrow(x, 2.35, x+0.4, 2.35, color=SLATE)
ax.add_patch(FancyBboxPatch((2.2, 0.45), 3.6, 0.72, boxstyle="round,pad=0.05",
                            fc="#F1F5F9", ec=SLATE, linestyle="--"))
ax.text(4.0, 0.81, "Fallback: serie determinista (modo demo) si falla la API",
        ha="center", va="center", fontsize=8, color=NAVY)
ax.text(8.0, 0.81, "pg_cron cada 15 min · rate limit · caché", ha="center", fontsize=8, color=SLATE)
save(fig, "fig12_flujo_datos.png")

# ---------------------------------------------------------------------------
# 13. Ilustración de portada (alternativa programática)
# ---------------------------------------------------------------------------
fig, ax = plt.subplots(figsize=(12, 6.1))
ax.set_xlim(0, 12); ax.set_ylim(0, 6.1); ax.axis("off")
grad = np.zeros((610, 1200, 3))
for yy in range(610):
    t = yy / 610
    grad[610-1-yy, :, :] = [0.035 + 0.055*t, 0.075 + 0.09*t, 0.16 + 0.14*t]
ax.imshow(grad, extent=[0, 12, 0, 6.1], aspect="auto", zorder=0)
# rejilla tenue
for gx in np.arange(0, 12, 0.5):
    ax.plot([gx, gx], [0, 6.1], color="#38BDF8", alpha=0.045, lw=0.6, zorder=1)
for gy in np.arange(0, 6.1, 0.5):
    ax.plot([0, 12], [gy, gy], color="#38BDF8", alpha=0.045, lw=0.6, zorder=1)
# globo terráqueo wireframe
cx, cy, rad = 9.55, 3.35, 1.65
for k in range(-4, 5):
    w = math.sqrt(max(0, rad**2 - (k*0.33)**2))
    ax.add_patch(Ellipse((cx, cy), 2*w, 2*rad, fill=False, ec="#38BDF8", lw=0.5, alpha=0.30, zorder=2))
for lat in (-1.1, -0.55, 0, 0.55, 1.1):
    ax.add_patch(Ellipse((cx, cy), 2*rad, 0.30*math.sqrt(max(0.1, rad**2-lat**2)),
                             ec="#F6C344", lw=0.5, alpha=0.28, fill=False, zorder=2))
# velas japonesas estilizadas
rnd = mulberry32(20261219)
px = 0.5
for i in range(26):
    o = px
    c = px + (rnd() - 0.44) * 0.22
    hi, lo = max(o, c) + rnd()*0.12, min(o, c) - rnd()*0.12
    color = "#34D399" if c >= o else "#F87171"
    ax.plot([6.4+i*0.20, 6.4+i*0.20], [lo+0.25, hi+0.25], color=color, lw=1.1, alpha=0.85, zorder=3)
    ax.add_patch(plt.Rectangle((6.4+i*0.20-0.055, min(o, c)+0.25), 0.11,
                               max(0.018, abs(c-o)), fc=color, ec="none", alpha=0.95, zorder=3))
    px = c
# curva de tendencia y nodos
xv = np.linspace(6.4, 11.5, 200)
yv = 1.25 + 0.45*np.sin(xv*0.9) + 0.11*xv
ax.plot(xv, yv, color="#F6C344", lw=2.2, alpha=0.95, zorder=4)
ax.scatter([8.1, 9.3, 10.6], [1.25+0.45*np.sin(8.1*0.9)+0.11*8.1,
                              1.25+0.45*np.sin(9.3*0.9)+0.11*9.3,
                              1.25+0.45*np.sin(10.6*0.9)+0.11*10.6],
           s=55, color="#F6C344", edgecolor="white", lw=1.1, zorder=5)
# bloque de texto
ax.add_patch(plt.Rectangle((0.45, 0.55), 5.55, 4.55, facecolor="#0B1220", alpha=0.35,
                           edgecolor="#F6C344", lw=1.1, zorder=3))
ax.text(0.85, 4.42, "TEC DATA", color="#F6C344", fontsize=26, fontweight="bold", zorder=5)
ax.text(0.88, 3.92, "GESTIÓN INTEGRAL DE ACTIVOS FINANCIEROS", color="#E2E8F0",
        fontsize=11.5, fontweight="bold", zorder=5)
ax.plot([0.88, 2.25], [3.72, 3.72], color="#F6C344", lw=2, zorder=5)
ax.text(0.88, 3.25, "Plan de Trabajo para el Desarrollo y la", color="#CBD5E1", fontsize=11, zorder=5)
ax.text(0.88, 2.92, "Puesta en Producción de una Aplicación Web", color="#CBD5E1", fontsize=11, zorder=5)
ax.text(0.88, 2.59, "React · Vite · Tailwind · Lucide · Supabase", color="#94A3B8", fontsize=9.5, zorder=5)
ax.text(0.88, 1.25, "Versión 1.0   ·   Diciembre 2026", color="#F6C344", fontsize=9.5, zorder=5)
ax.text(0.88, 0.95, "Documento de planificación · Uso interno", color="#64748B", fontsize=8.2, zorder=5)
fig.savefig(os.path.join(OUT, "portada_tecdata.png"), dpi=170, facecolor="#0F172A")
plt.close(fig)
print("OK portada_tecdata.png")

# ---------------------------------------------------------------------------
# 14. Ilustración conceptual (alternativa programática)
# ---------------------------------------------------------------------------
fig, ax = plt.subplots(figsize=(9, 6.2))
ax.set_xlim(0, 9); ax.set_ylim(0, 6.2); ax.axis("off")
ax.add_patch(plt.Rectangle((0, 0), 9, 6.2, facecolor="#F8FAFC", edgecolor="none"))
ax.text(4.5, 5.78, "Plataforma integrada: una sola vista del negocio", ha="center",
        fontsize=13, fontweight="bold", color=NAVY)
# núcleo
ax.add_patch(FancyBboxPatch((3.15, 2.35), 2.7, 1.55,
                            boxstyle="round,pad=0.08,rounding_size=0.18", fc=NAVY, ec="white", lw=2))
ax.text(4.5, 3.30, "TEC DATA", ha="center", color="#F6C344", fontsize=15, fontweight="bold")
ax.text(4.5, 2.92, "Núcleo de gestión", ha="center", color="#E2E8F0", fontsize=9.5)
mods = [
    (4.5, 5.02, "Clientes y KYC", TEAL), (7.2, 4.15, "Carteras", GOLD),
    (7.2, 2.25, "Cotizaciones", "#EA580C"), (4.5, 0.95, "Reportes", "#7C3AED"),
    (1.8, 2.25, "Alertas", RED), (1.8, 4.15, "Seguridad", "#334155"),
]
for x, y, txt, c in mods:
    ax.add_patch(FancyArrowPatch((4.5, 3.12), (x, y), arrowstyle="-", lw=1.5, color="#CBD5E1"))
    ax.add_patch(FancyBboxPatch((x-1.05, y-0.42), 2.1, 0.84,
                                boxstyle="round,pad=0.05,rounding_size=0.10", fc=c, ec="white", lw=1.5))
    ax.text(x, y, txt, ha="center", va="center", color="white", fontsize=9, fontweight="bold")
ax.text(4.5, 0.32, "Fuentes de mercado  ·  Supabase  ·  React/Vite  ·  Cumplimiento",
        ha="center", fontsize=8.5, color=SLATE)
fig.savefig(os.path.join(OUT, "gestion_integral_concepto.png"), dpi=170)
plt.close(fig)
print("OK gestion_integral_concepto.png")

print("Todas las figuras generadas correctamente.")
