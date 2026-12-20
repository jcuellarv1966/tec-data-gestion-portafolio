# -*- coding: utf-8 -*-
"""
Genera TODOS los pantallazos de la interfaz Tec Data (25 pantallas),
coincidiendo con el documento Flujo_Interface_TecData.pdf y añadiendo pantallas
adicionales para cubrir RF faltantes.
Sistema de diseño: azul petróleo, dorado acento, teal acciones, verde/rojo variaciones.
"""
import os
import random
from PIL import Image, ImageDraw, ImageFont

OUT = "/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-integral/diseno_tecdat/pantallazos"
os.makedirs(OUT, exist_ok=True)

# ---------- Paleta según el documento (azul petróleo, dorado, teal, verde/rojo) ----------
C = {
    "bg":        (248, 250, 252),   # slate-50
    "surface":   (255, 255, 255),
    "border":    (226, 232, 240),
    "text":      (15, 23, 42),      # slate-900
    "text_m":    (100, 116, 139),   # slate-500
    "text_s":    (148, 163, 184),   # slate-400
    "muted":     (241, 245, 249),
    "primary":   (6, 78, 115),      # azul petróleo (navegación)
    "primary_l": (219, 234, 247),   # azul claro
    "accent":    (217, 160, 44),    # dorado (acento)
    "accent_l":  (253, 242, 227),   # dorado claro
    "teal":      (14, 159, 142),    # teal (acciones)
    "teal_l":    (222, 245, 243),   # teal claro
    "success":   (16, 185, 129),    # verde (variaciones al alza / en vivo)
    "success_l": (232, 245, 233),
    "danger":    (244, 63, 94),     # rojo (variaciones a la baja / error)
    "danger_l":  (253, 232, 237),
    "warning":   (245, 158, 11),    # ámbar (conectando / sin credencial)
    "warning_l": (255, 251, 235),
    "dark":      (30, 41, 59),      # modo oscuro superficie
    "dark_text": (226, 232, 240),
}

W, H = 1440, 900
MOBILE_W, MOBILE_H = 390, 844

def font(sz, bold=True):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/System/Library/Fonts/SFNS.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

F_T  = font(20, True)
F_ST = font(16, True)
F_B  = font(14, True)
F_R  = font(14, False)
F_S  = font(12, False)
F_XS = font(11, False)
F_NUM= font(16, True)

def new_canvas(w=W, h=H, bg=C["bg"]):
    img = Image.new("RGB", (w, h), bg)
    return img, ImageDraw.Draw(img)

def rect(d, x, y, w, h, fill, radius=12, outline=None, ow=1):
    d.rounded_rectangle([x, y, x+w, y+h], radius=radius, fill=fill, outline=outline, width=ow)

def text(d, x, y, s, f, fill=C["text"], anchor="la"):
    d.text((x, y), s, font=f, fill=fill, anchor=anchor)

def text_c(d, x, y, s, f, fill=C["text"]):
    d.text((x, y), s, font=f, fill=fill, anchor="mm")

def pill(d, x, y, w, h, fill, txt, tf=C["text"], f=F_S, radius=999):
    rect(d, x, y, w, h, fill, radius=radius)
    text_c(d, x + w/2, y + h/2, txt, f, tf)

def icon_placeholder(d, x, y, size=24, color=C["primary"], kind="circle"):
    cx, cy = x + size/2, y + size/2
    r = size/2
    if kind == "circle":
        d.ellipse([x, y, x+size, y+size], outline=color, width=2)
        d.line([x+r*0.35, y+r*0.35, x+r*0.65, y+r*0.65], fill=color, width=3)
        d.line([x+r*0.65, y+r*0.35, x+r*0.35, y+r*0.65], fill=color, width=3)
    elif kind == "layout":
        d.rounded_rectangle([x+4, y+4, x+size-4, y+size-4], radius=3, outline=color, width=2)
    elif kind == "user":
        d.ellipse([cx-r*0.28, cy-r*0.55, cx+r*0.28, cy+r*0.28], outline=color, width=2)
        d.arc([cx-r*0.55, cy-r*0.55, cx+r*0.55, cy+r*0.55], start=180, end=360, width=2)
    elif kind == "bell":
        d.arc([cx-r*0.45, cy-r*0.5, cx+r*0.45, cy+r*0.05], start=200, end=340, width=2)
        d.line([cx, cy-r*0.5, cx, cy-r*0.05], fill=color, width=2)
    elif kind == "key":
        d.rounded_rectangle([x+size*0.15, y+size*0.15, x+size*0.55, y+size*0.6], radius=4, outline=color, width=2)
        d.line([x+size*0.45, y+size*0.35, x+size*0.85, y+size*0.75], fill=color, width=2)
    elif kind == "file":
        d.rounded_rectangle([x+size*0.15, y+size*0.15, x+size*0.85, y+size*0.85], radius=3, outline=color, width=2)
        d.line([x+size*0.45, y+size*0.2, x+size*0.45, y+size*0.8], fill=color, width=2)
        d.line([x+size*0.2, y+size*0.5, x+size*0.7, y+size*0.5], fill=color, width=2)
    elif kind == "refresh":
        d.arc([x+size*0.15, y+size*0.15, x+size*0.85, y+size*0.85], start=0, end=270, width=2)
        d.line([x+size*0.85, y+size*0.15, x+size*0.65, y+size*0.35], fill=color, width=2)
    elif kind == "search":
        d.arc([x+r*0.3, y+r*0.3, x+r*1.3, y+r*1.3], start=0, end=360, width=2)
        d.line([x+r*1.0, y+r*1.0, x+r*1.45, y+r*1.45], fill=color, width=2)
    elif kind == "send":
        d.line([x+size*0.2, y+size*0.8, x+size*0.8, y+size*0.5], fill=color, width=3)
        d.line([x+size*0.8, y+size*0.5, x+size*0.2, y+size*0.2], fill=color, width=3)
        d.line([x+size*0.5, y+size*0.55, x+size*0.8, y+size*0.5], fill=color, width=3)
    elif kind == "clock":
        d.ellipse([x+2, y+2, x+size-2, y+size-2], outline=color, width=2)
        d.line([cx, cy, cx+r*0.5, cy-r*0.4], fill=color, width=2)
        d.line([cx, cy, cx, cy-r*0.6], fill=color, width=2)
    elif kind == "shield":
        d.line([cx, y+size*0.1, cx-r*0.35, y+r*0.5], fill=color, width=2)
        d.line([cx-r*0.35, y+r*0.5, cx+r*0.35, y+r*0.5], fill=color, width=2)
        d.line([cx+r*0.35, y+r*0.5, cx, y+size*0.1], fill=color, width=2)
    elif kind == "trend_up":
        d.line([x+size*0.2, y+size*0.75, x+size*0.45, y+size*0.4], fill=color, width=3)
        d.line([x+size*0.45, y+size*0.4, x+size*0.7, y+size*0.55], fill=color, width=3)
        d.line([x+size*0.7, y+size*0.55, x+size*0.85, y+size*0.25], fill=color, width=3)
    elif kind == "trend_down":
        d.line([x+size*0.2, y+size*0.25, x+size*0.45, y+size*0.6], fill=color, width=3)
        d.line([x+size*0.45, y+size*0.6, x+size*0.7, y+size*0.45], fill=color, width=3)
        d.line([x+size*0.7, y+size*0.45, x+size*0.85, y+size*0.75], fill=color, width=3)
    elif kind == "play":
        d.polygon([(x+size*0.35, y+size*0.25), (x+size*0.35, y+size*0.75), (x+size*0.65, y+size*0.5)], fill=color)
    elif kind == "credit":
        d.rounded_rectangle([x+size*0.15, y+size*0.2, x+size*0.85, y+size*0.8], radius=4, outline=color, width=2)
        for k in range(4):
            d.rectangle([x+size*0.2+k*0.16, y+size*0.35, x+size*0.3+k*0.16, y+size*0.45], fill=color)
    elif kind == "donut":
        d.ellipse([x+4, y+4, x+size-4, y+size-4], outline=color, width=6)
        d.arc([x+4, y+4, x+size-4, y+size-4], start=-90, end=180, fill=None)

def header(d, title, subtitle=None, w=W, user="M. García · Gestor"):
    rect(d, 0, 0, w, 72, C["surface"])
    rect(d, 0, 72, w, 1, C["border"])
    rect(d, 28, 20, 34, 32, C["primary"], radius=6)
    text(d, 70, 36, "TEC DATA", F_B, C["text"])
    text(d, 70, 54, "Gestión Integral de Activos", F_XS, C["text_s"])
    bx = w//2 - 200
    rect(d, bx, 22, 400, 36, C["muted"], radius=10, outline=C["border"], ow=1)
    icon_placeholder(d, bx+12, 28, 16, C["text_m"], "search")
    text(d, bx+40, 40, "Buscar clientes, activos y movimientos…", F_S, C["text_m"])
    rect(d, w-150, 20, 122, 32, C["primary_l"], radius=8)
    text_c(d, w-89, 36, "Nuevo", F_S, C["primary"])
    ux = w-56
    rect(d, ux-26, 19, 46, 46, C["surface"], radius=22, outline=C["border"], ow=1)
    icon_placeholder(d, ux-14, 27, 20, C["primary"], "user")
    text(d, ux+4, 62, user, F_XS, C["text_m"], anchor="ma")

def sidebar(d, active=None, w=260):
    rect(d, 0, 72, w, H-72, C["surface"])
    rect(d, w, 72, 1, H-72, C["border"])
    items = [
        ("panel",      "Panel principal", "layout"),
        ("mercado",    "Mercado",         "layout"),
        ("clientes",   "Clientes",        "user"),
        ("carteras",   "Carteras",        "user"),
        ("alertas",    "Alertas",         "bell"),
        ("reportes",   "Reportes",        "file"),
        ("auditoria",  "Auditoría",       "shield"),
        ("ajustes",    "Preferencias",    "user"),
    ]
    yy = 102
    for key, label, kind in items:
        act = (key == active)
        rect(d, 20, yy, w-40, 52, C["primary_l"] if act else C["surface"], radius=10)
        if act:
            rect(d, 20, yy, 4, 52, C["primary"])
        icon_placeholder(d, 34, yy+14, 24, C["primary"] if act else C["text_m"], kind)
        text(d, 70, yy+26, label, F_B if act else F_R, C["primary"] if act else C["text"])
        yy += 62
    text(d, 20, H-44, "v1.0 · Tailwind CSS", F_XS, C["text_s"])

def card(d, x, y, w, h, title, value, sub, accent=C["primary"]):
    rect(d, x, y, w, h, C["surface"], radius=14, outline=C["border"], ow=1)
    text(d, x+20, y+20, title, F_S, C["text_s"])
    text(d, x+20, y+50, value, F_NUM, C["text"])
    text(d, x+20, y+80, sub, F_XS, C["text_m"])
    sx_, sy_ = x+w-110, y+30
    pts = [(sx_+i*6, sy_+10+((i%3)*4)) for i in range(8)]
    for i in range(len(pts)-1):
        d.line([pts[i], pts[i+1]], fill=accent, width=2)

def footer(d, w=W, h=H):
    rect(d, 0, h-44, w, 44, C["surface"])
    rect(d, 0, h-44, w, 1, C["border"])
    text(d, 28, h-22, "Tec Data · Datos de referencia, no asesoramiento financiero.", F_XS, C["text_s"])
    text(d, w-220, h-22, "UTC 2026-12-19 · WCAG 2.2 AA", F_XS, C["text_s"], anchor="ra")

def save(img, name):
    p = os.path.join(OUT, name)
    img.save(p, "PNG", optimize=True)
    print("OK", p)

# =====================================================================
# 01 · ACCESO (/login) — RF-04 · S3
# =====================================================================
def gen_01_acceso():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    cw, ch = 420, 540
    cx, cy = (W-cw)//2, (H-ch)//2
    rect(d, cx, cy, cw, ch, C["surface"], radius=20, outline=C["border"], ow=1)
    rect(d, cx, cy, cw, 110, C["primary_l"], radius=20)
    rect(d, cx, cy+70, cw, 40, C["primary_l"])
    icon_placeholder(d, cx+cw//2-24, cy+20, 48, C["primary"], "user")
    text_c(d, cx+cw//2, cy+70, "Acceso", F_ST, C["text"])
    fx = cx + 40; fw = cw - 80; fy = cy + 140
    def campo(label, placeholder, y):
        text(d, fx, y, label, F_S, C["text_m"])
        rect(d, fx, y+22, fw, 48, C["muted"], radius=10, outline=C["border"], ow=1)
        text(d, fx+16, y+22+24, placeholder, F_R, C["text_m"], anchor="la")
        return y + 22 + 48 + 20
    y1 = campo("Correo electrónico", "nombre@tecdata.com", fy)
    y2 = campo("Contraseña", "············", y1)
    text(d, fx, y2, "Recordar sesión", F_S, C["text_m"])
    rect(d, fx, y2+4, 16, 16, C["surface"], radius=4, outline=C["border"], ow=1)
    text(d, fx+130, y2+8, "Acceso SSO", F_S, C["primary"], anchor="la")
    by = y2 + 50
    rect(d, fx, by, fw, 50, C["primary"], radius=12)
    text_c(d, fx+fw//2, by+25, "Iniciar sesión", F_B, C["surface"])
    ay = by + 70
    rect(d, fx, ay, fw, 56, C["warning_l"], radius=10)
    icon_placeholder(d, fx+16, ay+18, 20, C["warning"], "bell")
    text(d, fx+50, ay+16, "MFA activada: se requiere código TOTP", F_S, C["warning"], anchor="la")
    text(d, fx+50, ay+34, "Sin licencia comercial vigente — modo simulación", F_XS, C["text_m"], anchor="la")
    footer(d, W, H)
    save(img, "01_acceso.png")

# =====================================================================
# 02 · VERIFICACIÓN EN DOS PASOS (/login/verify) — RF-04 · S3
# =====================================================================
def gen_02_verificacion():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    cw, ch = 460, 480
    cx, cy = (W-cw)//2, (H-ch)//2
    rect(d, cx, cy, cw, ch, C["surface"], radius=20, outline=C["border"], ow=1)
    rect(d, cx, cy, cw, 90, C["primary_l"], radius=20)
    rect(d, cx, cy+50, cw, 40, C["primary_l"])
    icon_placeholder(d, cx+cw//2-24, cy+18, 48, C["primary"], "key")
    text_c(d, cx+cw//2, cy+52, "Verificación en dos pasos", F_ST, C["text"])
    fx = cx + 40; fw = cw - 80; fy = cy + 120
    text(d, fx, fy, "Código TOTP de 6 dígitos", F_S, C["text_m"])
    otp_y = fy + 22
    otp_w = 44; otp_gap = 10
    total = 6*otp_w + 5*otp_gap
    ox = fx + (fw - total)//2
    for i in range(6):
        rect(d, ox + i*(otp_w+otp_gap), otp_y, otp_w, 52, C["muted"], radius=8, outline=C["border"], ow=1)
        text_c(d, ox + i*(otp_w+otp_gap) + otp_w//2, otp_y + 26, "-", F_NUM, C["text_m"])
    text(d, fx, otp_y + 62, "No recibiste el código?", F_S, C["text_m"])
    text(d, fx+150, otp_y+62, "Reenviar código", F_S, C["primary"], anchor="la")
    by = otp_y + 110
    rect(d, fx, by, fw, 50, C["primary"], radius=12)
    text_c(d, fx+fw//2, by+25, "Verificar", F_B, C["surface"])
    ay = by + 70
    rect(d, fx, ay, fw, 1, C["border"])
    text_c(d, fx+fw//2, ay+24, "¿Olvidaste tu contraseña?", F_S, C["primary"])
    footer(d, W, H)
    save(img, "02_verificacion_dos_pasos.png")

# =====================================================================
# 03 · PANEL PRINCIPAL (/panel) — RF-01, RF-02, RF-03, RF-11 · S1/S4
# =====================================================================
def gen_03_panel_principal():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Panel principal", "Visión ejecutiva del mercado y carteras")
    sidebar(d, active="panel")
    sx = 280; cw = W - sx - 40
    sw = (cw - 3*20)//4
    metrics = [
        ("Activos bajo gestión", "USD 4.120.500", "+2,1% mes", C["primary"]),
        ("Rentabilidad YTD", "+8,4 %", "vs. benchmark", C["success"]),
        ("Activos en vivo", "14 / 14", "sincronizados", C["success"]),
        ("Conexión fuentes", "5 de 6", "operativas", C["warning"]),
    ]
    mx = sx
    for title, val, sub, ac in metrics:
        card(d, mx, 100, sw, 120, title, val, sub, ac)
        mx += sw + 20
    # gráfico de velas + donut
    gy = 240; gh = 380
    rect(d, sx, gy, cw, gh, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Mercado en tiempo real", F_B, C["text"])
    ax, ay = sx+24, gy+60
    aw, ah = cw-280, gh-100
    d.line([ax, ay+ah, ax+aw, ay+ah], fill=C["border"], width=1)
    d.line([ax, ay, ax, ay+ah], fill=C["border"], width=1)
    import random
    random.seed(7)
    px = ax; py = ay + ah//2; prev = py
    n = 40; step = aw // n
    velas = []
    for i in range(n):
        move = random.randint(-12, 14)
        ny = prev + move
        ny = max(ay+20, min(ay+ah-20, ny))
        velas.append((px, ny)); prev = ny; px += step
    for i in range(n):
        x, y = velas[i]
        nx, ny = velas[min(i+1, n-1)]
        up = ny >= y
        col = C["success"] if up else C["danger"]
        d.line([x+step//2, y, x+step//2, ny], fill=col, width=2)
        d.rectangle([x+2, min(y,ny)-4, x+step-2, max(y,ny)+4], fill=col)
    # donut asignación
    dx = ax + aw + 40
    d_outer = 200
    d_inner = 140
    dcx = dx + d_outer//2; dcy = gy + gh//2
    d.ellipse([dcx-d_outer//2, dcy-d_outer//2, dcx+d_outer//2, dcy+d_outer//2], outline=C["border"], width=2)
    d.arc([dcx-d_outer//2, dcy-d_outer//2, dcx+d_outer//2, dcy+d_outer//2], start=-90, end=120, fill=C["primary"], width=8)
    d.arc([dcx-d_outer//2, dcy-d_outer//2, dcx+d_outer//2, dcy+d_outer//2], start=120, end=240, fill=C["success"], width=8)
    d.arc([dcx-d_outer//2, dcy-d_outer//2, dcx+d_outer//2, dcy+d_outer//2], start=240, end=270, fill=C["warning"], width=8)
    text_c(d, dcx, dcy-8, "68%", F_NUM, C["primary"])
    text_c(d, dcx, dcy+14, "Acciones", F_XS, C["text_m"])
    text(d, dx, dcy+d_outer//2+14, "Acciones 68% · Bonos 22% · Alternativos 10%", F_XS, C["text_m"])
    footer(d, W, H)
    save(img, "03_panel_principal.png")

# =====================================================================
# 04 · MERCADO (/mercado) — RF-01, RF-03, RF-11 · S1/S4
# =====================================================================
def gen_04_mercado():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Mercado", "Cotizaciones con procedencia visible")
    sidebar(d, active="mercado")
    sx = 280; cw = W - sx - 40
    # chips de categoría
    text(d, sx, 100, "Categoría", F_S, C["text_m"])
    chips = ["Todos", "Materias primas", "Cripto", "Índices", "Acciones"]
    cx_ = sx; cy_ = 124
    for chip in chips:
        act = (chip == "Todos")
        wdt = 90
        rect(d, cx_, cy_, wdt, 34, C["primary_l"] if act else C["surface"], radius=8,
             outline=C["primary"] if act else C["border"], ow=1)
        text_c(d, cx_+wdt//2, cy_+17, chip, F_S, C["primary"] if act else C["text"])
        cx_ += wdt + 10
    # buscador
    rect(d, sx, 170, cw, 36, C["muted"], radius=8, outline=C["border"], ow=1)
    icon_placeholder(d, sx+12, 176, 16, C["text_m"], "search")
    text(d, sx+36, 186, "Buscar activos por símbolo o nombre…", F_S, C["text_m"])
    # tabla
    gy = 224
    rect(d, sx, gy, cw, 460, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Cotizaciones", F_B, C["text"])
    cols = ["Símbolo", "Precio", "Variación", "Sparkline", "Fuente", "Estado"]
    cxs = [sx+24, sx+180, sx+300, sx+440, sx+620, sx+760]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    activos = [
        ("XAU/USD", "3.657,75", "+0,27%", True, "Gold API", "En vivo", C["success"]),
        ("BTC/USD", "97.432,10", "-1,15%", False, "Binance WS", "En vivo", C["danger"]),
        ("SPX", "5.842,10", "+0,42%", True, "Twelve Data", "Caché", C["success"]),
        ("WTI/USD", "71,85", "+0,90%", True, "Alpha Vantage", "Conectando", C["warning"]),
        ("AAPL", "218,50", "+1,20%", True, "Twelve Data", "En vivo", C["success"]),
        ("MSFT", "382,10", "-0,30%", False, "Twelve Data", "Sin credencial", C["danger"]),
    ]
    py_ = cy_ + 32
    row_h = 52
    for simbolo, price, chg, up, src, estado, ecol in activos:
        rect(d, sx+20, py_, cw-40, row_h, C["muted"], radius=8)
        text(d, sx+40, py_+row_h//2, simbolo, F_B, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, price, F_R, C["text"], anchor="la")
        tcol = C["success"] if up else C["danger"]
        tico = "▲" if up else "▼"
        text(d, cxs[2], py_+row_h//2, f"{tico} {chg}", F_S, tcol, anchor="la")
        # sparkline mini
        sx2 = cxs[3]
        pts = [(sx2+i*7, py_+row_h//2+((i*7)%9)) for i in range(6)]
        for j in range(len(pts)-1):
            d.line([pts[j], pts[j+1]], fill=C["text_m"], width=2)
        text(d, cxs[4], py_+row_h//2, src, F_XS, C["text_m"], anchor="la")
        pill(d, cxs[5]-40, py_+row_h//2-10, 60, 22, C["success_l"] if estado=="En vivo" else (C["warning_l"] if estado=="Conectando" else C["danger_l"]),
             estado, C["success"] if estado=="En vivo" else (C["warning"] if estado=="Conectando" else C["danger"]), F_XS)
        py_ += row_h + 8
    footer(d, W, H)
    save(img, "04_mercado.png")

# =====================================================================
# 05 · DETALLE DE ACTIVO (/mercado/:symbol) — RF-02, RF-12 · S1/S6
# =====================================================================
def gen_05_detalle_activo():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "XAU/USD · Oro", "Cotización en vivo · Velas y alertas relacionadas")
    sidebar(d, active="mercado")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 100, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, 120, "Precio actual", F_S, C["text_s"])
    text(d, sx+24, 146, "USD 3.657,75", F_T, C["text"])
    text(d, sx+24, 176, "OHLC: 3.647,78 · 3.662,10 · 3.644,30 · 3.657,75  ·  Vol: 0", F_S, C["text_m"])
    bx = sx+cw-240
    rect(d, bx, 116, 100, 40, C["teal_l"], radius=10)
    text_c(d, bx+50, 136, "Crear alerta", F_S, C["teal"])
    rect(d, bx+110, 116, 100, 40, C["surface"], radius=10, outline=C["border"], ow=1)
    text_c(d, bx+160, 136, "Seguir", F_S, C["text"])
    gy = 220; gh = 360
    rect(d, sx, gy, cw, gh, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Gráfico de velas — Día", F_B, C["text"])
    ax, ay = sx+24, gy+60
    aw, ah = cw-48, gh-110
    d.line([ax, ay+ah, ax+aw, ay+ah], fill=C["border"], width=1)
    d.line([ax, ay, ax, ay+ah], fill=C["border"], width=1)
    import random
    random.seed(11)
    px = ax; py = ay + ah//2; prev = py
    n = 40; step = aw // n
    velas = []
    for i in range(n):
        move = random.randint(-14, 14)
        ny = prev + move
        ny = max(ay+20, min(ay+ah-20, ny))
        velas.append((px, ny)); prev = ny; px += step
    for i in range(n):
        x, y = velas[i]
        nx, ny = velas[min(i+1, n-1)]
        up = ny >= y
        col = C["success"] if up else C["danger"]
        d.line([x+step//2, y, x+step//2, ny], fill=col, width=2)
        d.rectangle([x+2, min(y,ny)-4, x+step-2, max(y,ny)+4], fill=col)
    # lista de alertas relacionadas
    ty = gy + gh + 20
    text(d, sx, ty, "Alertas relacionadas", F_S, C["text_m"])
    rect(d, sx, ty+24, cw, 100, C["surface"], radius=12, outline=C["border"], ow=1)
    alertas = [("Precio >", "100.000", "Correo", "Activa", C["success"]),
               ("Variación 24h >", "+1%", "In-app", "Activa", C["success"])]
    ay_ = ty + 40
    for cond, umb, canal, est, ecol in alertas:
        text(d, sx+20, ay_, cond, F_R, C["text_m"], anchor="la")
        text(d, sx+120, ay_, umb, F_R, C["text"], anchor="la")
        text(d, sx+200, ay_, canal, F_XS, C["text_s"], anchor="la")
        pill(d, sx+cw-100, ay_-6, 70, 20, C["success_l"], est, C["success"], F_XS)
        ay_ += 26
    footer(d, W, H)
    save(img, "05_detalle_activo.png")

# =====================================================================
# 06 · CLIENTES (/clientes) — RF-06 · S3
# =====================================================================
def gen_06_clientes():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Clientes", "Localizar fichas, revisar KYC y perfil de riesgo")
    sidebar(d, active="clientes")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 40, C["surface"], radius=8, outline=C["border"], ow=1)
    rect(d, sx+20, 108, 200, 24, C["muted"], radius=6)
    text(d, sx+34, 116, "Buscar clientes por nombre o documento…", F_XS, C["text_m"])
    rect(d, sx+cw-150, 104, 130, 32, C["primary"], radius=8)
    text_c(d, sx+cw-85, 120, "Nuevo cliente", F_B, C["surface"])
    gy = 160
    rect(d, sx, gy, cw, 520, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Listado de clientes", F_B, C["text"])
    cols = ["Cliente", "Documento", "Perfil", "KYC", "Estado", "Último contacto"]
    cxs = [sx+24, sx+220, sx+340, sx+440, sx+540, sx+660]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    clients = [
        ("María Gabriela Rojas", "12.345.678-A", "Moderado", "Verificado", "Activo", "18/12/2026", C["success"]),
        ("Carlos Mendoza", "98.765.432-B", "Conservador", "Pendiente", "Activo", "17/12/2026", C["warning"]),
        ("Lucía Fernández", "45.123.789-C", "Agresivo", "Verificado", "Activo", "15/12/2026", C["success"]),
        ("Andrés Solís", "23.456.789-D", "Moderado", "Rechazado", "Bloqueado", "14/12/2026", C["danger"]),
    ]
    py_ = cy_ + 32
    row_h = 48
    for i, cl in enumerate(clients):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=8)
        text(d, sx+40, py_+row_h//2, cl[0], F_B, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, cl[1], F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, cl[2], F_R, C["text_m"], anchor="la")
        kyc_col = C["success_l"] if cl[3]=="Verificado" else (C["warning_l"] if cl[3]=="Pendiente" else C["danger_l"])
        kyc_txt = C["success"] if cl[3]=="Verificado" else (C["warning"] if cl[3]=="Pendiente" else C["danger"])
        pill(d, cxs[3]-20, py_+row_h//2-10, 70, 22, kyc_col, cl[3], kyc_txt, F_XS)
        est_col = C["success_l"] if cl[4]=="Activo" else C["danger_l"]
        est_txt = C["success"] if cl[4]=="Activo" else C["danger"]
        pill(d, cxs[4]-20, py_+row_h//2-10, 70, 22, est_col, cl[4], est_txt, F_XS)
        text(d, cxs[5], py_+row_h//2, cl[5], F_R, C["text_m"], anchor="ra")
        py_ += row_h + 8
    footer(d, W, H)
    save(img, "06_clientes.png")

# =====================================================================
# 07 · NUEVO CLIENTE (/clientes/nuevo) — RF-06 · S3
# =====================================================================
def gen_07_nuevo_cliente():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Nuevo cliente", "Registro con KYC y consentimiento")
    sidebar(d, active="clientes")
    sx = 280; cw = W - sx - 40
    col_w = (cw - 20)//2
    def campo(x, y, label, placeholder, h=48, wdt=None):
        wdt = wdt or col_w
        text(d, x, y, label, F_S, C["text_m"])
        rect(d, x, y+20, wdt, h, C["muted"], radius=10, outline=C["border"], ow=1)
        text(d, x+14, y+20+h//2, placeholder, F_R, C["text_m"], anchor="la")
        return y + 20 + h + 20
    fy = 120
    y = fy
    y = campo(sx, y, "Nombres y apellidos", "María Gabriela Rojas")
    y2 = campo(sx+col_w+20, fy, "Correo electrónico", "m.rojas@tecdata.com")
    y = campo(sx, y, "Documento de identidad", "12.345.678-A")
    y2 = campo(sx+col_w+20, y2, "Perfil de riesgo", "Moderado")
    y = campo(sx, y, "Correo de contacto", "m.rojas@tecdata.com")
    y2 = campo(sx+col_w+20, y2, "Teléfono", "+506 0000 0000")
    # carga de documentos KYC
    text(d, sx, y+10, "Documentos KYC", F_S, C["text_m"])
    dy = y + 34
    docs = [("Identificación oficial", "ine.pdf"), ("Comprobante de domicilio", "domicilio.pdf")]
    dx = sx
    for nom, arch in docs:
        rect(d, dx, dy, col_w, 100, C["surface"], radius=12, outline=C["border"], ow=1)
        icon_placeholder(d, dx+20, dy+20, 40, C["text_m"], "file")
        text(d, dx+72, dy+20, nom, F_B, C["text"])
        text(d, dx+72, dy+42, arch, F_XS, C["text_m"])
        rect(d, dx+col_w-100, dy+28, 80, 34, C["primary_l"], radius=8)
        text_c(d, dx+col_w-60, dy+45, "Subir", F_S, C["primary"])
        dx += col_w + 20
    # consentimiento
    cy2 = dy + 116
    text(d, sx, cy2, "Consentimiento", F_S, C["text_m"])
    rect(d, sx, cy2+4, 16, 16, C["surface"], radius=4, outline=C["border"], ow=1)
    text(d, sx+26, cy2+4, "Autorizo el tratamiento de mis datos personales para fines KYC", F_S, C["text_m"])
    # botón
    by = cy2 + 50
    rect(d, sx, by, 200, 48, C["primary"], radius=12)
    text_c(d, sx+100, by+24, "Registrar cliente", F_B, C["surface"])
    footer(d, W, H)
    save(img, "07_nuevo_cliente.png")

# =====================================================================
# 08 · CARTERAS (/carteras) — RF-07, RF-09 · S5
# =====================================================================
def gen_08_carteras():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Carteras", "Comparar carteras, valoración y asignación")
    sidebar(d, active="carteras")
    sx = 280; cw = W - sx - 40
    sw = (cw - 20)//2
    cards_data = [
        ("Cartera Principal", "USD 84.250,00", "+6,2% YTD", "Objetivo: USD 100.000", C["primary"]),
        ("Cartera Conservadora", "USD 32.100,00", "+3,1% YTD", "Objetivo: USD 40.000", C["success"]),
    ]
    my_ = 100
    for title, val, pct, obj, ac in cards_data:
        rect(d, sx, my_, sw, 130, C["surface"], radius=16, outline=C["border"], ow=1)
        text(d, sx+24, my_+20, title, F_B, C["text"])
        text(d, sx+24, my_+44, val, F_NUM, C["text"])
        text(d, sx+24, my_+70, pct, F_S, C["success"])
        text(d, sx+24, my_+92, obj, F_XS, C["text_m"])
        rect(d, sx+sw-140, my_+40, 110, 60, C["muted"], radius=8)
        text(d, sx+sw-128, my_+48, "Asignación", F_XS, C["text_s"])
        d.ellipse([sx+sw-100, my_+62, sx+sw-72, my_+90], fill=C["primary"], width=6)
        d.arc([sx+sw-100, my_+62, sx+sw-72, my_+90], start=-90, end=160, fill=C["primary"], width=6)
        my_ += 150
    # tabla posiciones principales
    gy = 390
    rect(d, sx, gy, cw, 300, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Posiciones principales", F_B, C["text"])
    cols = ["Activo", "Cantidad", "Precio medio", "Último precio", "Valor", "P&L"]
    cxs = [sx+24, sx+160, sx+300, sx+440, sx+560, sx+700]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    pos = [("AAPL", "120", "210,50", "218,50", "26.220,00", "+960,00", True),
           ("MSFT", "60", "375,00", "382,10", "22.926,00", "+426,00", True),
           ("NVDA", "200", "128,00", "134,20", "26.840,00", "+1.240,00", True),
           ("BTC/USD", "0,25", "98.000,00", "97.432,10", "24.358,03", "-142,00", False)]
    py_ = cy_ + 32
    row_h = 44
    for i, p in enumerate(pos):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=8)
        text(d, sx+40, py_+row_h//2, p[0], F_B, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, p[1], F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, p[2], F_R, C["text_m"], anchor="la")
        text(d, cxs[3], py_+row_h//2, p[3], F_R, C["text"], anchor="la")
        text(d, cxs[4], py_+row_h//2, p[4], F_R, C["text"], anchor="ra")
        tcol = C["success"] if p[6] else C["danger"]
        text(d, cxs[5], py_+row_h//2, p[5], F_B, tcol, anchor="ra")
        py_ += row_h + 6
    footer(d, W, H)
    save(img, "08_carteras.png")

# =====================================================================
# 09 · DETALLE DE CARTERA (/carteras/:id) — RF-07, RF-08, RF-09 · S5
# =====================================================================
def gen_09_detalle_cartera():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Cartera Principal", "Supervisar posiciones, evolución y distribución")
    sidebar(d, active="carteras")
    sx = 280; cw = W - sx - 40
    sw = (cw - 2*20)//3
    metrics = [
        ("Valor de cartera", "USD 84.250,00", "+6,2% YTD", C["success"]),
        ("P&L no realizado", "USD 1.984,00", "+4,10%", C["success"]),
        ("Efectivo disponible", "USD 12.500,00", "disponible", C["primary"]),
    ]
    mx = sx
    for title, val, sub, ac in metrics:
        card(d, mx, 100, sw, 110, title, val, sub, ac)
        mx += sw + 20
    # gráfico evolución + donut
    gy = 230; gh = 320
    rect(d, sx, gy, cw, gh, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Evolución del valor (30 días)", F_B, C["text"])
    ax, ay = sx+24, gy+60
    aw, ah = cw-280, gh-100
    d.line([ax, ay+ah, ax+aw, ay+ah], fill=C["border"], width=1)
    d.line([ax, ay, ax, ay+ah], fill=C["border"], width=1)
    import random
    random.seed(11)
    pts = []
    py = ay + ah - 30
    for i in range(20):
        px = ax + (aw//19)*i
        py = py + random.randint(-10, 16)
        py = max(ay+20, min(ay+ah-20, py))
        pts.append((px, py))
    for i in range(len(pts)-1):
        d.line([pts[i], pts[i+1]], fill=C["primary"], width=3)
    # donut
    dx = ax + aw + 40
    dcx = dx + 100; dcy = gy + gh//2
    d.ellipse([dcx-80, dcy-80, dcx+80, dcx+80], outline=C["border"], width=2)
    d.arc([dcx-80, dcy-80, dcx+80, dcx+80], start=-90, end=180, fill=C["primary"], width=8)
    d.arc([dcx-80, dcy-80, dcx+80, dcx+80], start=180, end=270, fill=C["success"], width=8)
    text_c(d, dcx, dcy-6, "72%", F_NUM, C["primary"])
    text_c(d, dcx, dcy+10, "Renta fija", F_XS, C["text_m"])
    # tabla posiciones
    ty = gy + gh + 20
    text(d, sx, ty, "Posiciones", F_S, C["text_m"])
    rect(d, sx, ty+24, cw, 180, C["surface"], radius=12, outline=C["border"], ow=1)
    cols = ["Activo", "Cantidad", "Precio medio", "Último precio", "Valor", "P&L"]
    cxs = [sx+24, sx+140, sx+280, sx+420, sx+560, sx+700]
    cy_ = ty + 52
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    pos = [("AAPL", "120", "210,50", "218,50", "26.220,00", "+960,00", True),
           ("MSFT", "60", "375,00", "382,10", "22.926,00", "+426,00", True),
           ("NVDA", "200", "128,00", "134,20", "26.840,00", "+1.240,00", True),
           ("BTC/USD", "0,25", "98.000,00", "97.432,10", "24.358,03", "-142,00", False)]
    py_ = cy_ + 30
    row_h = 28
    for i, p in enumerate(pos):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=6)
        text(d, sx+40, py_+row_h//2, p[0], F_R, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, p[1], F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, p[2], F_R, C["text_m"], anchor="la")
        text(d, cxs[3], py_+row_h//2, p[3], F_R, C["text"], anchor="la")
        text(d, cxs[4], py_+row_h//2, p[4], F_R, C["text"], anchor="ra")
        tcol = C["success"] if p[6] else C["danger"]
        text(d, cxs[5], py_+row_h//2, p[5], F_B, tcol, anchor="ra")
        py_ += row_h + 4
    footer(d, W, H)
    save(img, "09_detalle_cartera.png")

# =====================================================================
# 10 · NUEVO MOVIMIENTO (/carteras/:id/movimientos/nuevo) — RF-08 · S5
# =====================================================================
def gen_10_nuevo_movimiento():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Nuevo movimiento", "Registrar compra, venta, dividendo o comisión")
    sidebar(d, active="carteras")
    sx = 280; cw = W - sx - 40
    # modal centrado
    mw, mh = 600, 560
    mx_, my_ = (W-mw)//2, (H-mh)//2
    rect(d, 0, 0, W, H, (0,0,0,0)) if False else None
    overlay = Image.new("RGBA", (W, H), (0,0,0,120))
    img.paste(overlay, (0,0))
    d = ImageDraw.Draw(img)
    rect(d, mx_, my_, mw, mh, C["surface"], radius=16)
    text(d, mx_+24, my_+24, "Nuevo movimiento", F_ST, C["text"])
    text(d, mx_+24, my_+48, "Cartera Principal · AAPL", F_XS, C["text_m"])
    fy = my_ + 80
    col_w = (mw - 48 - 20)//2
    def campo(x, y, label, placeholder, h=44, wdt=None):
        wdt = wdt or col_w
        text(d, x, y, label, F_S, C["text_m"])
        rect(d, x, y+18, wdt, h, C["muted"], radius=8, outline=C["border"], ow=1)
        text(d, x+12, y+18+h//2, placeholder, F_R, C["text_m"], anchor="la")
        return y + 18 + h + 16
    y = fy
    y = campo(sx, y, "Tipo", "Compra")
    y = campo(sx, y, "Activo", "AAPL")
    y = campo(sx, y, "Cantidad", "10")
    y2 = campo(sx+col_w+20, fy, "Precio", "218,50 USD")
    y2 = campo(sx+col_w+20, y2, "Comisión", "0,00 USD")
    y2 = campo(sx+col_w+20, y2, "Importe estimado", "2.185,00 USD")
    # checkbox revisión
    cy2 = y2 + 20
    rect(d, sx, cy2, 16, 16, C["surface"], radius=4, outline=C["border"], ow=1)
    text(d, sx+26, cy2, "He revisado los datos del movimiento", F_S, C["text_m"])
    # botones
    by = cy2 + 50
    rect(d, sx, by, col_w, 44, C["primary"], radius=8)
    text_c(d, sx+col_w//2, by+22, "Confirmar", F_B, C["surface"])
    rect(d, sx+col_w+20, by, col_w, 44, C["surface"], radius=8, outline=C["border"], ow=1)
    text_c(d, sx+col_w+20+col_w//2, by+22, "Cancelar", F_B, C["text_m"])
    footer(d, W, H)
    save(img, "10_nuevo_movimiento.png")

# =====================================================================
# 11 · REPORTES (/reportes) — RF-14, RF-15 · S6
# =====================================================================
def gen_11_reportes():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Reportes", "Generar y descargar informes PDF/CSV")
    sidebar(d, active="reportes")
    sx = 280; cw = W - sx - 40
    # filtros
    text(d, sx, 100, "Filtros", F_S, C["text_m"])
    fy = 124
    rect(d, sx, fy, (cw-20)//2, 44, C["muted"], radius=8, outline=C["border"], ow=1)
    text(d, sx+14, fy+22, "Desde 01/12/2026", F_R, C["text"], anchor="la")
    rect(d, sx+(cw-20)//2+20, fy, (cw-20)//2, 44, C["muted"], radius=8, outline=C["border"], ow=1)
    text(d, sx+(cw-20)//2+34, fy+22, "Hasta 19/12/2026", F_R, C["text"], anchor="la")
    # tipo y formato
    text(d, sx, fy+60, "Tipo de reporte", F_S, C["text_m"])
    opts = [("Estado de cartera", "PDF"), ("Movimientos", "CSV"), ("Auditoría", "PDF")]
    ox = sx; oy = fy + 84
    for t, fmt in opts:
        wdt = 130
        rect(d, ox, oy, wdt, 36, C["primary_l"], radius=8)
        text_c(d, ox+wdt//2, oy+18, f"{t} · {fmt}", F_S, C["primary"])
        ox += wdt + 12
    # botón generar
    by = oy + 50
    rect(d, sx, by, 200, 44, C["primary"], radius=8)
    text_c(d, sx+100, by+22, "Generar reporte", F_B, C["surface"])
    # lista de reportes
    gy = by + 60
    rect(d, sx, gy, cw, 300, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Reportes generados", F_B, C["text"])
    cols = ["Reporte", "Formato", "Fecha", "Estado", "Acción"]
    cxs = [sx+24, sx+260, sx+400, sx+540, sx+700]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    reps = [("Estado de cartera Q4", "PDF", "19/12/2026", "Listo", C["success"]),
            ("Movimientos noviembre", "CSV", "18/12/2026", "Listo", C["success"]),
            ("Auditoría de accesos", "PDF", "17/12/2026", "Listo", C["success"])]
    py_ = cy_ + 32
    row_h = 40
    for i, rep in enumerate(reps):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=6)
        text(d, sx+40, py_+row_h//2, rep[0], F_R, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, rep[1], F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, rep[2], F_R, C["text_m"], anchor="la")
        pill(d, cxs[3]-20, py_+row_h//2-9, 60, 20, C["success_l"], rep[3], C["success"], F_XS)
        rect(d, cxs[4], py_+row_h//2-9, 70, 20, C["primary_l"], radius=4)
        text_c(d, cxs[4]+35, py_+row_h//2+1, "Descargar", F_XS, C["primary"])
        py_ += row_h + 6
    footer(d, W, H)
    save(img, "11_reportes.png")

# =====================================================================
# 12 · ALERTAS (/alertas) — RF-12, RF-13 · S6
# =====================================================================
def gen_12_alertas():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Alertas", "Definir reglas y revisar disparos recientes")
    sidebar(d, active="alertas")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 44, C["surface"], radius=8, outline=C["border"], ow=1)
    rect(d, sx+cw-150, 104, 130, 36, C["primary"], radius=8)
    text_c(d, sx+cw-85, 122, "Nueva regla", F_B, C["surface"])
    gy = 160
    rect(d, sx, gy, cw, 520, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Reglas de alerta", F_B, C["text"])
    cols = ["Activo", "Condición", "Umbral", "Canal", "Estado", "Último disparo"]
    cxs = [sx+24, sx+180, sx+280, sx+400, sx+520, sx+680]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    reglas = [
        ("BTC/USD", "Precio >", "100.000", "Correo", "Activa", "—", C["text_m"]),
        ("XAU/USD", "Variación 24h >", "+1%", "Correo", "Disparada", "10:14 h", C["danger"]),
        ("AAPL", "Volatilidad >", "2,5%", "In-app", "Activa", "—", C["text_m"]),
        ("NVDA", "Precio <", "120,00", "Correo + in-app", "Disparada", "09:32 h", C["danger"]),
    ]
    py_ = cy_ + 32
    row_h = 52
    for i, regla in enumerate(reglas):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=8)
        simbolo, cond, umb, canal, estado, disparo, ecol = regla
        text(d, sx+40, py_+row_h//2, simbolo, F_B, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, cond, F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, umb, F_R, C["text"], anchor="la")
        text(d, cxs[3], py_+row_h//2, canal, F_R, C["text_m"], anchor="la")
        est_col = C["success_l"] if estado=="Activa" else C["danger_l"]
        est_txt = C["success"] if estado=="Activa" else C["danger"]
        pill(d, cxs[4]-20, py_+row_h//2-10, 70, 22, est_col, estado, est_txt, F_XS)
        text(d, cxs[5], py_+row_h//2, disparo, F_R, ecol, anchor="ra")
        py_ += row_h + 10
    # historial de eventos
    ty = gy + 360
    text(d, sx, ty, "Historial de eventos", F_S, C["text_m"])
    rect(d, sx, ty+24, cw, 140, C["surface"], radius=12, outline=C["border"], ow=1)
    eventos = [("10:14 h", "XAU/USD superó +1% en 24h", "Correo enviado", C["success"]),
               ("09:32 h", "NVDA cayó por debajo de 120,00", "Notificación in-app", C["danger"])]
    ey_ = ty + 52
    for ev in eventos:
        rect(d, sx+20, ey_, cw-40, 36, C["muted"], radius=6)
        text(d, sx+34, ey_+10, ev[0], F_R, C["text_m"], anchor="la")
        text(d, sx+100, ey_+10, ev[1], F_R, C["text"], anchor="la")
        text(d, sx+cw-100, ey_+22, ev[2], F_XS, C["text_s"], anchor="la")
        ey_ += 40
    footer(d, W, H)
    save(img, "12_alertas.png")

# =====================================================================
# 13 · AUDITORÍA E INTEGRACIONES (/auditoria) — RF-18, RF-19 · S7
# =====================================================================
def gen_13_auditoria():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Auditoría e integraciones", "Rastrear acciones sensibles y supervisar fuentes")
    sidebar(d, active="auditoria")
    sx = 280; cw = W - sx - 40
    col_w = (cw - 20)//2
    # pestañas
    ty = 100
    tabs = ["Bitácora", "Integraciones"]
    tx = sx
    for t in tabs:
        act = (t == "Bitácora")
        rect(d, tx, ty, col_w, 36, C["primary_l"] if act else C["surface"], radius=8,
             outline=C["primary"] if act else C["border"], ow=1)
        text_c(d, tx+col_w//2, ty+18, t, F_S, C["primary"] if act else C["text_m"])
        tx += col_w + 20
    # bitácora
    gy = 148
    rect(d, sx, gy, col_w, 520, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Bitácora de acciones", F_B, C["text"])
    cols = ["Hora", "Actor", "Acción", "Tabla"]
    cxs = [sx+24, sx+140, sx+240, sx+340]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+col_w-20, cy_+20], fill=C["border"], width=1)
    logs = [("10:14", "m.garcia", "Consulta cartera", "portfolios"),
            ("09:32", "a.lopez", "Alerta disparada", "alerts"),
            ("08:45", "admin", "Rotó secreto", "integrations"),
            ("08:12", "m.garcia", "Creó cliente", "clients")]
    py_ = cy_ + 32
    row_h = 44
    for i, log in enumerate(logs):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, col_w-40, row_h, bgc, radius=6)
        text(d, sx+34, py_+row_h//2, log[0], F_R, C["text_m"], anchor="la")
        text(d, cxs[1], py_+row_h//2, log[1], F_R, C["text"], anchor="la")
        text(d, cxs[2], py_+row_h//2, log[2], F_R, C["text_m"], anchor="la")
        text(d, cxs[3], py_+row_h//2, log[3], F_XS, C["text_s"], anchor="la")
        py_ += row_h + 6
    # integraciones
    ay = 148
    rect(d, sx+col_w+20, ay, col_w, 520, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+col_w+44, ay+24, "Estado de integraciones", F_B, C["text"])
    ints = [("Supabase", "Conectada", C["success"]),
            ("Gold API", "Conectada", C["success"]),
            ("Binance WS", "Conectada", C["success"]),
            ("Twelve Data", "Sin credenciales", C["text_m"]),
            ("Alpha Vantage", "Sin credenciales", C["text_m"]),
            ("Meta Graph API", "Configurada", C["primary"])]
    iy_ = ay + 64
    for nom, estado, ecol in ints:
        rect(d, sx+col_w+44, iy_, col_w-44, 40, C["muted"], radius=8)
        text(d, sx+col_w+58, iy_+20, nom, F_R, C["text"], anchor="la")
        est_col = C["success_l"] if estado=="Conectada" or estado=="Configurada" else C["surface"]
        est_txt = C["success"] if estado=="Conectada" or estado=="Configurada" else C["text_m"]
        pill(d, sx+col_w+col_w-60, iy_+8, 50, 24, est_col, estado, est_txt, F_XS)
        iy_ += 48
    footer(d, W, H)
    save(img, "13_auditoria_integraciones.png")

# =====================================================================
# 14 · PREFERENCIAS (/ajustes) — RF-22, RF-23, RF-24 · S3/S7
# =====================================================================
def gen_14_preferencias():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Preferencias", "Configurar perfil, seguridad, umbrales y apariencia")
    sidebar(d, active="ajustes")
    sx = 280; cw = W - sx - 40
    # tarjeta perfil
    rect(d, sx, 100, cw, 100, C["surface"], radius=16, outline=C["border"], ow=1)
    rect(d, sx+24, 120, 64, 64, C["primary_l"], radius=16)
    icon_placeholder(d, sx+36, 132, 40, C["primary"], "user")
    text(d, sx+104, 124, "María Gabriela Rojas", F_B, C["text"])
    text(d, sx+104, 148, "m.rojas@tecdata.com · Gestor", F_S, C["text_m"])
    # preferencias
    text(d, sx, 220, "Preferencias", F_ST, C["text"])
    fy = 244
    col_w = (cw - 20)//2
    def campo(x, y, label, placeholder, h=44, wdt=None):
        wdt = wdt or col_w
        text(d, x, y, label, F_S, C["text_m"])
        rect(d, x, y+18, wdt, h, C["muted"], radius=8, outline=C["border"], ow=1)
        text(d, x+12, y+18+h//2, placeholder, F_R, C["text_m"], anchor="la")
        return y + 18 + h + 16
    y = fy
    y = campo(sx, y, "Idioma", "Español (es-ES)")
    y = campo(sx, y, "Moneda", "USD")
    y = campo(sx, y, "Tema", "Claro · Oscuro")
    y2 = campo(sx+col_w+20, fy, "Umbral de variación", "+/- 2 %")
    y2 = campo(sx+col_w+20, y2, "Umbral de volatilidad", "> 2,5 %")
    y2 = campo(sx+col_w+20, y2, "Notificaciones", "Correo + in-app")
    # MFA
    text(d, sx, y+10, "Seguridad", F_ST, C["text"])
    sy2 = y + 34
    rect(d, sx, sy2, cw, 52, C["surface"], radius=10, outline=C["border"], ow=1)
    text(d, sx+24, sy2+10, "Autenticación en dos pasos (MFA)", F_S, C["text_m"])
    text(d, sx+24, sy2+30, "TOTP activado · Código de respaldo configurado", F_XS, C["text_s"])
    pill(d, sx+cw-100, sy2+14, 70, 24, C["success_l"], "Activado", C["success"], F_XS)
    # aviso legal
    ay = sy2 + 70
    rect(d, sx, ay, cw, 70, C["warning_l"], radius=10)
    icon_placeholder(d, sx+16, ay+18, 20, C["warning"], "bell")
    text(d, sx+46, ay+14, "Aviso legal: los datos pueden tener retraso y no constituyen asesoramiento financiero.", F_S, C["warning"], anchor="la")
    text(d, sx+46, ay+32, "Licencia comercial de datos: vigente (acta pendiente)", F_XS, C["text_m"], anchor="la")
    footer(d, W, H)
    save(img, "14_preferencias.png")

# =====================================================================
# 15 · PANEL MÓVIL (/panel 390px) — RF-01, RF-02, RF-03, RF-21 · S1/S2
# =====================================================================
def gen_15_panel_movil():
    img, d = new_canvas(MOBILE_W, MOBILE_H, C["bg"])
    rect(d, 0, 0, MOBILE_W, 60, C["surface"])
    rect(d, 0, 60, MOBILE_W, 1, C["border"])
    rect(d, 14, 16, 32, 28, C["primary"], radius=6)
    text(d, 54, 30, "TEC DATA", F_B, C["text"])
    icon_placeholder(d, MOBILE_W-42, 20, 20, C["primary"], "bell")
    cy = 80
    rect(d, 16, cy, MOBILE_W-32, 90, C["surface"], radius=14, outline=C["border"], ow=1)
    text(d, 32, cy+14, "Cartera Principal", F_S, C["text_m"])
    text(d, 32, cy+36, "USD 84.250,00", F_NUM, C["text"])
    text(d, 32, cy+58, "+6,2% YTD · 14 activos", F_XS, C["success"])
    icon_placeholder(d, MOBILE_W-40, cy+30, 30, C["text_m"], "layout")
    cy2 = cy + 106
    text(d, 16, cy2, "Mercado", F_ST, C["text"])
    cy3 = cy2 + 28
    activos_m = [("XAU/USD","3.657,75","+0,27%",True,C["success"]),
                 ("BTC/USD","97.432,10","-1,15%",False,C["danger"]),
                 ("SPX","5.842,10","+0,42%",True,C["success"]),
                 ("AAPL","218,50","+1,20%",True,C["success"])]
    cw2 = (MOBILE_W - 48)//2
    for i,(sym,pr,chg,up,ac) in enumerate(activos_m):
        col = i%2; row = i//2
        x = 16 + col*(cw2+16)
        y = cy3 + row*66
        rect(d, x, y, cw2, 56, C["surface"], radius=10, outline=C["border"], ow=1)
        text(d, x+14, y+14, sym, F_B, C["text"])
        text(d, x+14, y+34, pr, F_NUM, C["text"])
        tcol = C["success"] if up else C["danger"]
        text(d, x+cw2-90, y+14, chg, F_S, tcol, anchor="ra")
    by = MOBILE_H - 78
    rect(d, 0, by, MOBILE_W, 78, C["surface"])
    rect(d, 0, by, MOBILE_W, 1, C["border"])
    nav = [("panel", "Panel", True), ("mercado", "Mercado", False),
           ("clientes", "Clientes", False), ("ajustes", "Ajustes", False)]
    bw = MOBILE_W//4
    for i,(key,label,act) in enumerate(nav):
        x = i*bw
        rect(d, x, by, bw, 78, C["primary_l"] if act else C["surface"])
        icon_placeholder(d, x+bw//2-12, by+10, 24, C["primary"] if act else C["text_m"], "layout")
        text_c(d, x+bw//2, by+40, label, F_XS, C["primary"] if act else C["text_m"])
    save(img, "15_panel_movil.png")

# =====================================================================
# 16 · CLIENTES MÓVIL (/clientes 390px) — RF-06, RF-21 · S3/S2
# =====================================================================
def gen_16_clientes_movil():
    img, d = new_canvas(MOBILE_W, MOBILE_H, C["bg"])
    rect(d, 0, 0, MOBILE_W, 60, C["surface"])
    rect(d, 0, 60, MOBILE_W, 1, C["border"])
    rect(d, 14, 16, 32, 28, C["primary"], radius=6)
    text(d, 54, 30, "TEC DATA", F_B, C["text"])
    text(d, MOBILE_W-120, 30, "Clientes", F_B, C["text"])
    cy = 80
    rect(d, 16, cy, MOBILE_W-32, 44, C["muted"], radius=8)
    icon_placeholder(d, 28, cy+12, 20, C["text_m"], "search")
    text(d, 56, cy+22, "Buscar clientes…", F_XS, C["text_m"])
    cy2 = cy + 60
    text(d, 16, cy2, "Listado", F_ST, C["text"])
    cy3 = cy2 + 28
    clients_m = [("María Gabriela Rojas", "Moderado", "Activo", C["success"]),
                 ("Carlos Mendoza", "Conservador", "Pendiente KYC", C["warning"]),
                 ("Lucía Fernández", "Agresivo", "Activo", C["success"])]
    for i, (nom, perfil, estado, ecol) in enumerate(clients_m):
        y = cy3 + i*66
        rect(d, 16, y, MOBILE_W-32, 56, C["surface"], radius=10, outline=C["border"], ow=1)
        text(d, 32, y+14, nom, F_B, C["text"], anchor="la")
        text(d, 32, y+34, perfil, F_XS, C["text_m"], anchor="la")
        pill(d, MOBILE_W-120, y+12, 90, 28, C["success_l"] if estado=="Activo" else C["warning_l"],
             estado, C["success"] if estado=="Activo" else C["warning"], F_XS)
    by = MOBILE_H - 78
    rect(d, 0, by, MOBILE_W, 78, C["surface"])
    rect(d, 0, by, MOBILE_W, 1, C["border"])
    nav = [("panel", "Panel", False), ("clientes", "Clientes", True),
           ("alertas", "Alertas", False), ("ajustes", "Ajustes", False)]
    bw = MOBILE_W//4
    for i,(key,label,act) in enumerate(nav):
        x = i*bw
        rect(d, x, by, bw, 78, C["primary_l"] if act else C["surface"])
        icon_placeholder(d, x+bw//2-12, by+10, 24, C["primary"] if act else C["text_m"], "layout")
        text_c(d, x+bw//2, by+40, label, F_XS, C["primary"] if act else C["text_m"])
    save(img, "16_clientes_movil.png")

# =====================================================================
# PANTALLAS ADICIONALES (17-25) — cubren RF faltantes
# =====================================================================

# 17 · BÚSQUEDA GLOBAL (/buscar) — RF-20 · S7
def gen_17_busqueda_global():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Búsqueda global", "Buscar clientes, activos y movimientos")
    sidebar(d, active="panel")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 70, C["surface"], radius=14, outline=C["border"], ow=1)
    rect(d, sx+20, 116, 44, 44, C["primary_l"], radius=10)
    icon_placeholder(d, sx+30, 126, 24, C["primary"], "search")
    text(d, sx+80, 128, "clientes, activos, movimientos…", F_B, C["text"], anchor="la")
    text(d, sx+80, 152, "Resultados instantáneos por tipo de entidad", F_XS, C["text_m"], anchor="la")
    gy = 200
    cats = [("Clientes", [("María Gabriela Rojas", "m.rojas@email.com", "Activo"),
                          ("Carlos Mendoza", "c.mendoza@email.com", "Activo")]),
            ("Activos", [("AAPL · Apple", "218,50 · +1,20%", "Acciones"),
                         ("XAU/USD · Oro", "3.657,75 · +0,27%", "Materias primas")]),
            ("Movimientos", [("Compra AAPL · 120 ud.", "26.220,00", "18/12/2026")])]
    cy = gy
    for titulo, items in cats:
        text(d, sx, cy, titulo, F_ST, C["text"])
        cy += 28
        rect(d, sx, cy, cw, 46*len(items)+12, C["surface"], radius=12, outline=C["border"], ow=1)
        yy = cy + 14
        for it in items:
            rect(d, sx+20, yy, cw-40, 44, C["surface"], radius=8)
            text(d, sx+34, yy+10, it[0], F_B, C["text"], anchor="la")
            text(d, sx+34, yy+28, it[1], F_XS, C["text_m"], anchor="la")
            pill(d, sx+cw-110, yy+8, 80, 28, C["muted"], it[2], C["text_s"], F_XS)
            yy += 48
        cy = yy + 16
    footer(d, W, H)
    save(img, "17_busqueda_global.png")

# 18 · ESTADO DE FUENTES (/fuentes) — RF-10, RF-11 · S4
def gen_18_estado_fuentes():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Estado de fuentes", "Conectividad y latencia de proveedores de datos")
    sidebar(d, active="panel")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 70, C["surface"], radius=12, outline=C["border"], ow=1)
    text(d, sx+24, 116, "Estado general", F_S, C["text_m"])
    text(d, sx+24, 136, "5 de 6 fuentes operativas · Última sincronización: hace 2 min", F_B, C["text"])
    gy = 190
    rect(d, sx, gy, cw, 480, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Detalle de proveedores", F_B, C["text"])
    provs = [
        ("Supabase", "Backend y autenticación", "Operativa", "12 ms", C["success"]),
        ("Gold API", "Metales y materias primas", "Operativa", "828 ms", C["success"]),
        ("Binance WS", "Criptomonedas (tiempo real)", "Operativa", "708 ms", C["success"]),
        ("Twelve Data", "Acciones y divisas", "Sin credenciales", "—", C["text_m"]),
        ("Alpha Vantage", "Datos fundamentales", "Sin credenciales", "—", C["text_m"]),
        ("Meta Graph API", "Redes sociales", "Configurada", "1,2 s", C["primary"]),
    ]
    py_ = gy + 60
    row_h = 62
    for prov in provs:
        nom, tipo, estado, lat, col = prov
        rect(d, sx+20, py_, cw-40, row_h, C["muted"], radius=10)
        rect(d, sx+20, py_, 6, row_h, col)
        text(d, sx+40, py_+14, nom, F_B, C["text"], anchor="la")
        text(d, sx+40, py_+34, tipo, F_XS, C["text_m"], anchor="la")
        text(d, sx+cw-260, py_+14, estado, F_R, col if estado not in ("Sin credenciales",) else C["text_m"], anchor="ra")
        text(d, sx+cw-260, py_+34, lat, F_XS, C["text_s"], anchor="ra")
        py_ += row_h + 10
    footer(d, W, H)
    save(img, "18_estado_fuentes.png")

# 19 · RECUPERACIÓN DE CONTRASEÑA (/login/recuperar) — RF-04 · S3
def gen_19_recuperacion():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    cw, ch = 460, 420
    cx, cy = (W-cw)//2, (H-ch)//2
    rect(d, cx, cy, cw, ch, C["surface"], radius=20, outline=C["border"], ow=1)
    rect(d, cx, cy, cw, 90, C["primary_l"], radius=20)
    rect(d, cx, cy+50, cw, 40, C["primary_l"])
    icon_placeholder(d, cx+cw//2-24, cy+18, 48, C["primary"], "key")
    text_c(d, cx+cw//2, cy+52, "Recuperar contraseña", F_ST, C["text"])
    fx = cx + 40; fw = cw - 80; fy = cy + 120
    text(d, fx, fy, "Correo electrónico", F_S, C["text_m"])
    rect(d, fx, fy+22, fw, 48, C["muted"], radius=10, outline=C["border"], ow=1)
    text(d, fx+16, fy+22+24, "nombre@tecdata.com", F_R, C["text_m"], anchor="la")
    by = fy + 90
    rect(d, fx, by, fw, 50, C["primary"], radius=12)
    text_c(d, fx+fw//2, by+25, "Enviar enlace", F_B, C["surface"])
    ay = by + 70
    rect(d, fx, ay, fw, 56, C["primary_l"], radius=10)
    icon_placeholder(d, fx+16, ay+18, 20, C["primary"], "bell")
    text(d, fx+50, ay+16, "Enlace válido por 60 minutos", F_S, C["primary"], anchor="la")
    text(d, fx+50, ay+34, "No compartas el enlace con terceros", F_XS, C["text_m"], anchor="la")
    footer(d, W, H)
    save(img, "19_recuperacion_contrasena.png")

# 20 · NUEVA REGLA DE ALERTA (/alertas/nueva) — RF-12 · S6
def gen_20_nueva_alerta():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Nueva regla de alerta", "Definir condición, umbral y canal de notificación")
    sidebar(d, active="alertas")
    sx = 280; cw = W - sx - 40
    col_w = (cw - 20)//2
    def campo(x, y, label, placeholder, h=44, wdt=None):
        wdt = wdt or col_w
        text(d, x, y, label, F_S, C["text_m"])
        rect(d, x, y+18, wdt, h, C["muted"], radius=8, outline=C["border"], ow=1)
        text(d, x+12, y+18+h//2, placeholder, F_R, C["text_m"], anchor="la")
        return y + 18 + h + 16
    fy = 120
    y = fy
    y = campo(sx, y, "Activo", "BTC/USD")
    y = campo(sx, y, "Condición", "Precio mayor a")
    y = campo(sx, y, "Umbral", "100.000 USD")
    y2 = campo(sx+col_w+20, fy, "Canal", "Correo + in-app")
    y2 = campo(sx+col_w+20, y2, "Frecuencia", "Cada 15 min")
    y2 = campo(sx+col_w+20, y2, "Vigente desde", "19/12/2026")
    y2 = campo(sx+col_w+20, y2, "Vigente hasta", "19/03/2027")
    by = max(y, y2) + 40
    rect(d, sx, by, col_w, 44, C["primary"], radius=8)
    text_c(d, sx+col_w//2, by+22, "Crear regla", F_B, C["surface"])
    rect(d, sx+col_w+20, by, col_w, 44, C["surface"], radius=8, outline=C["border"], ow=1)
    text_c(d, sx+col_w+20+col_w//2, by+22, "Cancelar", F_B, C["text_m"])
    # resumen
    ry = by + 60
    rect(d, sx, ry, cw, 80, C["teal_l"], radius=10)
    icon_placeholder(d, sx+16, ry+22, 24, C["teal"], "bell")
    text(d, sx+54, ry+16, "Regla activa: se notificará cuando BTC/USD supere 100.000 USD", F_B, C["teal"], anchor="la")
    text(d, sx+54, ry+38, "Canal: Correo + in-app · Vigencia: 19/12/2026 → 19/03/2027", F_XS, C["text_m"], anchor="la")
    footer(d, W, H)
    save(img, "20_nueva_regla_alerta.png")

# 21 · VISTA PREVIA DE REPORTE (/reportes/:id/preview) — RF-14 · S6
def gen_21_vista_previa_reporte():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Vista previa de reporte", "Estado de cartera Q4 · PDF")
    sidebar(d, active="reportes")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 52, C["surface"], radius=12, outline=C["border"], ow=1)
    rect(d, sx+20, 114, 34, 24, C["success_l"], radius=6)
    text_c(d, sx+37, 126, "Listo", F_XS, C["success"])
    text(d, sx+70, 114, "Reporte generado el 19/12/2026 · 245 KB", F_S, C["text_m"])
    rect(d, sx+cw-150, 106, 130, 40, C["primary"], radius=10)
    text_c(d, sx+cw-85, 126, "Descargar PDF", F_B, C["surface"])
    # área preview
    gy = 170
    pw, ph = cw-40, 560
    rect(d, sx+20, gy, pw, ph, C["surface"], radius=10, outline=C["border"], ow=1)
    rect(d, sx+20, gy, pw, 70, C["primary"], radius=0)
    rect(d, sx+20, gy+70, pw, 40, C["primary_l"] if False else C["primary"], radius=0)
    text(d, sx+40, gy+24, "TEC DATA", F_B, C["surface"])
    text(d, sx+40, gy+48, "Estado de Cartera — Q4 2026", F_XS, C["primary_l"])
    ry = gy + 130
    text(d, sx+40, ry, "Resumen de posiciones", F_B, C["text"])
    ry += 30
    cols = ["Activo", "Cantidad", "Valor", "P&L"]
    cx_ = sx+40
    cxs = [cx_, cx_+200, cx_+420, cx_+620]
    for i, col in enumerate(cols):
        text(d, cxs[i], ry, col, F_S, C["text_s"])
    ry += 20
    filas = [("AAPL", "120", "26.220,00", "+960,00"),
             ("MSFT", "60", "22.926,00", "+426,00"),
             ("NVDA", "200", "26.840,00", "+1.240,00"),
             ("BTC/USD", "0,25", "24.358,03", "-142,00")]
    for f_ in filas:
        rect(d, sx+40, ry, pw-80, 26, C["muted"], radius=6)
        for j, v in enumerate(f_):
            colf = C["success"] if j==3 and v.startswith("+") else (C["danger"] if j==3 and v.startswith("-") else C["text"])
            text(d, cxs[j], ry+13, v, F_XS, colf, anchor="la" if j<2 else "ra")
        ry += 32
    ry += 20
    text(d, sx+40, ry, "Valor total de cartera: USD 84.250,00", F_B, C["text"])
    text(d, sx+40, ry+24, "Rentabilidad YTD: +6,2% · Efectivo: USD 12.500,00", F_S, C["text_m"])
    rect(d, sx+20, gy+ph-50, pw, 50, C["muted"], radius=0)
    text(d, sx+40, gy+ph-36, "Tec Data · Datos de referencia, no asesoramiento financiero.", F_XS, C["text_s"])
    text(d, sx+40, gy+ph-20, "Generado el 19/12/2026 · UTC", F_XS, C["text_s"])
    footer(d, W, H)
    save(img, "21_vista_previa_reporte.png")

# 22 · CRM DE LEADS (/leads) — RF-16 · S6
def gen_22_crm_leads():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "CRM de leads", "Captación y seguimiento de clientes potenciales")
    sidebar(d, active="clientes")
    sx = 280; cw = W - sx - 40
    sw = (cw - 3*20)//4
    metrics = [
        ("Leads totales", "42", "+5 este mes", C["primary"]),
        ("Contactados", "28", "67% respuesta", C["success"]),
        ("En negociación", "9", "activos", C["warning"]),
        ("Convertidos", "5", "clientes nuevos", C["teal"]),
    ]
    mx = sx
    for title, val, sub, ac in metrics:
        card(d, mx, 100, sw, 110, title, val, sub, ac)
        mx += sw + 20
    # tabla leads
    gy = 230
    rect(d, sx, gy, cw, 460, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Leads en pipeline", F_B, C["text"])
    cols = ["Lead", "Empresa", "Estado", "Valor estimado", "Último contacto", "Gestor"]
    cxs = [sx+24, sx+180, sx+340, sx+480, sx+640, sx+780]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    leads = [("Carlos Ruiz", "Inversiones Ruiz", "Contactado", "USD 50.000", "18/12/2026", "M. García"),
             ("Ana López", "López Capital", "En negociación", "USD 120.000", "17/12/2026", "M. García"),
             ("Pedro Sánchez", "Sánchez Asesores", "Nuevo", "USD 30.000", "16/12/2026", "A. López")]
    py_ = cy_ + 32
    row_h = 48
    for i, lead in enumerate(leads):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=8)
        text(d, sx+40, py_+row_h//2, lead[0], F_B, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, lead[1], F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, lead[2], F_R, C["text_m"], anchor="la")
        text(d, cxs[3], py_+row_h//2, lead[3], F_R, C["text"], anchor="la")
        text(d, cxs[4], py_+row_h//2, lead[4], F_R, C["text_m"], anchor="la")
        text(d, cxs[5], py_+row_h//2, lead[5], F_XS, C["text_s"], anchor="la")
        py_ += row_h + 8
    footer(d, W, H)
    save(img, "22_crm_leads.png")

# 23 · PUBLICACIONES PROGRAMADAS (/publicaciones) — RF-17 · S6
def gen_23_publicaciones():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Publicaciones", "Programar contenidos vía Meta Graph API")
    sidebar(d, active="reportes")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 80, C["surface"], radius=14, outline=C["border"], ow=1)
    rect(d, sx+20, 116, 12, 48, C["teal"])
    text(d, sx+48, 118, "Meta Graph API", F_B, C["text"])
    text(d, sx+48, 140, "Conectada · Página: Cetpro TEC DATA", F_S, C["text_m"])
    text(d, sx+cw-150, 118, "Próxima: 20/12/2026 10:00", F_S, C["text_m"], anchor="ra")
    text(d, sx+cw-150, 138, "2 pendientes", F_XS, C["text_s"], anchor="ra")
    text(d, sx, 200, "Nueva publicación", F_ST, C["text"])
    fy = 228
    col_w = (cw - 20)//2
    def campo(x, y, label, placeholder, h=44, wdt=None):
        wdt = wdt or col_w
        text(d, x, y, label, F_S, C["text_m"])
        rect(d, x, y+18, wdt, h, C["muted"], radius=8, outline=C["border"], ow=1)
        text(d, x+12, y+18+h//2, placeholder, F_R, C["text_m"], anchor="la")
        return y + 18 + h + 16
    y = fy
    y = campo(sx, y, "Texto de la publicación", "Descubre las oportunidades del oro y Bitcoin esta semana…", h=66)
    y2 = campo(sx+col_w+20, fy, "Fecha y hora", "20/12/2026 10:00")
    y2 = campo(sx+col_w+20, y2, "Canal", "Facebook · Cetpro TEC DATA")
    rect(d, sx+col_w+20, y2+10, col_w, 90, C["muted"], radius=10)
    icon_placeholder(d, sx+col_w+40, y2+28, 40, C["text_m"], "play")
    text(d, sx+col_w+90, y2+26, "Agregar video o imagen", F_S, C["text"])
    text(d, sx+col_w+90, y2+46, "MP4 · JPG · PNG · Máx. 100 MB", F_XS, C["text_m"])
    by = y + 20
    rect(d, sx, by, 200, 44, C["primary"], radius=8)
    text_c(d, sx+100, by+22, "Programar publicación", F_B, C["surface"])
    gy = by + 60
    rect(d, sx, gy, cw, 260, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Publicaciones programadas", F_B, C["text"])
    cols = ["Contenido", "Canal", "Fecha", "Estado"]
    cxs = [sx+24, sx+280, sx+440, sx+580]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    pubs = [("Oportunidades de inversión Q4 2026", "Facebook", "20/12/2026 10:00", "Programada"),
            ("Análisis del precio del oro", "Facebook", "22/12/2026 09:00", "Programada")]
    py_ = cy_ + 32
    row_h = 44
    for i, p in enumerate(pubs):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=8)
        text(d, sx+40, py_+row_h//2, p[0], F_R, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, p[1], F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, p[2], F_R, C["text_m"], anchor="la")
        pill(d, cxs[3]-20, py_+row_h//2-9, 80, 20, C["primary_l"], p[3], C["primary"], F_XS)
        py_ += row_h + 8
    footer(d, W, H)
    save(img, "23_publicaciones.png")

# 24 · MODO OSCURO (/ajustes/tema) — RF-22 · S7
def gen_24_modo_oscuro():
    img, d = new_canvas(W, H, C["dark"])
    user = "M. García · Gestor"
    rect(d, 0, 0, W, 72, C["surface"]) if False else None
    rect(d, 0, 0, W, 72, C["dark"])
    rect(d, 0, 72, W, 1, C["border"])
    rect(d, 28, 20, 34, 32, C["primary"], radius=6)
    text(d, 70, 36, "TEC DATA", F_B, C["dark_text"])
    text(d, 70, 54, "Gestión Integral de Activos", F_XS, C["text_s"])
    bx = W//2 - 200
    rect(d, bx, 22, 400, 36, C["bg"], radius=10, outline=C["border"], ow=1)
    icon_placeholder(d, bx+12, 28, 16, C["text_s"], "search")
    text(d, bx+40, 40, "Buscar clientes, activos y movimientos…", F_S, C["text_s"])
    rect(d, W-150, 20, 122, 32, C["primary_l"], radius=8)
    text_c(d, W-89, 36, "Nuevo", F_S, C["primary"])
    ux = W-56
    rect(d, ux-26, 19, 46, 46, C["surface"], radius=22, outline=C["border"], ow=1)
    icon_placeholder(d, ux-14, 27, 20, C["primary"], "user")
    text(d, ux+4, 62, user, F_XS, C["text_s"], anchor="ma")
    rect(d, 0, 72, 260, H-72, C["surface"]) if False else None
    rect(d, 0, 72, 260, H-72, C["dark"])
    rect(d, 260, 72, 1, H-72, C["border"])
    yy = 102
    items = [("panel", "Panel principal", "layout"), ("mercado", "Mercado", "layout"), ("alertas", "Alertas", "bell")]
    for key, label, kind in items:
        act = (key=="panel")
        rect(d, 20, yy, 220, 52, C["primary_l"] if act else C["bg"], radius=10)
        if act:
            rect(d, 20, yy, 4, 52, C["primary"])
        icon_placeholder(d, 34, yy+14, 24, C["primary"] if act else C["text_s"], kind)
        text(d, 70, yy+26, label, F_B if act else F_R, C["dark_text"] if act else C["text_s"])
        yy += 62
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 340, C["dark"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, 120, "Tema de interfaz: Oscuro", F_ST, C["dark_text"])
    text(d, sx+24, 146, "Variantes dark de las clases Tailwind aplicadas con consistencia", F_XS, C["text_s"])
    ejemplos = [("bg-slate-50", "bg-slate-900", "Fondo general"),
                ("text-slate-900", "text-slate-100", "Texto primario"),
                ("border-slate-200", "border-slate-700", "Bordes"),
                ("bg-white", "bg-slate-800", "Superficie tarjetas"),
                ("text-blue-600", "text-blue-400", "Acento primario oscuro")]
    ey = 180
    cxs = [sx+24, sx+300, sx+560]
    for i, col in enumerate(["Clase claro", "Clase oscuro", "Elemento"]):
        text(d, cxs[i], ey, col, F_S, C["text_s"])
    d.line([sx+20, ey+20, sx+cw-20, ey+20], fill=C["border"], width=1)
    py_ = ey + 32
    row_h = 40
    for claro, oscuro, elem in ejemplos:
        rect(d, sx+20, py_, cw-40, row_h, C["bg"], radius=8)
        text(d, sx+40, py_+row_h//2, claro, F_R, C["text_m"], anchor="la")
        text(d, cxs[1], py_+row_h//2, oscuro, F_R, C["primary"], anchor="la")
        text(d, cxs[2], py_+row_h//2, elem, F_R, C["text_s"], anchor="la")
        py_ += row_h + 8
    # preview tarjeta oscuro
    py2 = py_ + 30
    rect(d, sx, py2, cw, 160, C["dark"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, py2+20, "Vista previa: tarjeta en modo oscuro", F_S, C["text_s"])
    rect(d, sx+24, py2+48, 200, 80, C["bg"], radius=10)
    text(d, sx+40, py2+60, "XAU/USD", F_B, C["dark_text"])
    text(d, sx+40, py2+82, "3.657,75", F_NUM, C["primary"])
    text(d, sx+130, py2+60, "▲ +0,27%", F_S, C["success"], anchor="ra")
    footer(d, W, H)
    save(img, "24_modo_oscuro.png")

# 25 · AVISO DE RIESGO Y LICENCIA (/aviso-riesgo) — RF-22 · S7
def gen_25_aviso_riesgo():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Aviso de riesgo y licencia", "Información legal y de cumplimiento de datos")
    sidebar(d, active="ajustes")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 120, C["warning_l"], radius=14)
    icon_placeholder(d, sx+20, 116, 32, C["warning"], "bell")
    text(d, sx+68, 112, "Aviso de riesgo", F_ST, C["warning"])
    text(d, sx+68, 136, "Los datos de mercado pueden tener retraso y no constituyen asesoramiento financiero.", F_S, C["warning"], anchor="la")
    text(d, sx+68, 156, "Tec Data no se hace responsable por decisiones de inversión basadas en esta información.", F_XS, C["text_m"], anchor="la")
    # licencia
    text(d, sx, 240, "Licencia comercial de datos", F_ST, C["text"])
    ly = 268
    rect(d, sx, ly, cw, 100, C["surface"], radius=12, outline=C["border"], ow=1)
    text(d, sx+24, ly+18, "Proveedor", F_S, C["text_m"])
    text(d, sx+24, ly+40, "Gold API · Twelve Data · Binance · Alpha Vantage · Meta Graph API", F_XS, C["text_s"], anchor="la")
    text(d, sx+cw-150, ly+18, "Estado", F_S, C["text_m"], anchor="ra")
    pill(d, sx+cw-100, ly+36, 70, 24, C["success_l"], "Vigente", C["success"], F_XS)
    text(d, sx+cw-150, ly+62, "Acta pendiente de archivo", F_XS, C["text_m"], anchor="ra")
    # modos de datos
    text(d, sx, 388, "Modos de datos", F_ST, C["text"])
    my_ = 416
    modos = [("En vivo", "Datos de proveedores comerciales", C["success"], "Licencia vigente"),
             ("Caché", "Datos almacenados localmente", C["warning"], "Hasta 15 min de antelación"),
             ("Fallback", "Serie determinista simulada", C["text_m"], "Sin licencia comercial"),
             ("Error", "Proveedor no disponible", C["danger"], "Sin datos")]
    col_w = (cw - 2*20)//2
    mx_ = sx
    for i, (nom, desc, col, nota) in enumerate(modos):
        colx = mx_ + (i%2)*(col_w+20)
        rowy = my_ + (i//2)*70
        rect(d, colx, rowy, col_w, 56, C["surface"], radius=10, outline=C["border"], ow=1)
        rect(d, colx, rowy, 6, 56, col)
        text(d, colx+20, rowy+14, nom, F_B, C["text"], anchor="la")
        text(d, colx+20, rowy+34, desc, F_XS, C["text_m"], anchor="la")
        text(d, colx+col_w-100, rowy+28, nota, F_XS, C["text_s"], anchor="ra")
    footer(d, W, H)
    save(img, "25_aviso_riesgo_licencia.png")

# =====================================================================
# Ejecutar todo
# =====================================================================
gen_01_acceso()
gen_02_verificacion()
gen_03_panel_principal()
gen_04_mercado()
gen_05_detalle_activo()
gen_06_clientes()
gen_07_nuevo_cliente()
gen_08_carteras()
gen_09_detalle_cartera()
gen_10_nuevo_movimiento()
gen_11_reportes()
gen_12_alertas()
gen_13_auditoria()
gen_14_preferencias()
gen_15_panel_movil()
gen_16_clientes_movil()
gen_17_busqueda_global()
gen_18_estado_fuentes()
gen_19_recuperacion()
gen_20_nueva_alerta()
gen_21_vista_previa_reporte()
gen_22_crm_leads()
gen_23_publicaciones()
gen_24_modo_oscuro()
gen_25_aviso_riesgo()
print("\nTodos los pantallazos generados en:", OUT)
