# -*- coding: utf-8 -*-
"""
Generador de pantallazos (mockups) de la interfaz frontend de Tec Data.
Sistema de diseño: elegante, minimalista, responsive, inspirado en Tailwind CSS.
"""
import os
from PIL import Image, ImageDraw, ImageFont

OUT = "/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-integral/diseno_tecdat/imagenes"
os.makedirs(OUT, exist_ok=True)

# ---------- Paleta (Tailwind) ----------
C = {
    "bg":        (248, 250, 252),   # slate-50
    "surface":   (255, 255, 255),   # white
    "border":    (226, 232, 240),   # slate-200
    "text":      (15, 23, 42),      # slate-900
    "text_m":    (100, 116, 139),   # slate-500
    "text_s":    (148, 163, 184),   # slate-400
    "muted":     (241, 245, 249),   # slate-100
    "primary":   (37, 99, 235),     # blue-600
    "primary_l": (239, 246, 255),   # blue-50
    "success":   (16, 185, 129),    # emerald-500
    "success_l": (232, 245, 233),   # emerald-50
    "danger":    (244, 63, 94),     # rose-500
    "danger_l":  (253, 232, 237),   # rose-50
    "warning":   (245, 158, 11),    # amber-500
    "warning_l": (255, 251, 235),   # amber-50
}

W, H = 1440, 900
MOBILE_W, MOBILE_H = 390, 844

# ---------- Fuentes ----------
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

# ---------- Utilidades ----------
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
    elif kind == "trend_up":
        d.line([x+size*0.2, y+size*0.75, x+size*0.45, y+size*0.4], fill=color, width=3)
        d.line([x+size*0.45, y+size*0.4, x+size*0.7, y+size*0.55], fill=color, width=3)
        d.line([x+size*0.7, y+size*0.55, x+size*0.85, y+size*0.25], fill=color, width=3)
    elif kind == "trend_down":
        d.line([x+size*0.2, y+size*0.25, x+size*0.45, y+size*0.6], fill=color, width=3)
        d.line([x+size*0.45, y+size*0.6, x+size*0.7, y+size*0.45], fill=color, width=3)
        d.line([x+size*0.7, y+size*0.45, x+size*0.85, y+size*0.75], fill=color, width=3)
    elif kind == "shield":
        d.line([cx, y+size*0.1, cx-r*0.35, y+r*0.5], fill=color, width=2)
        d.line([cx-r*0.35, y+r*0.5, cx+r*0.35, y+r*0.5], fill=color, width=2)
        d.line([cx+r*0.35, y+r*0.5, cx, y+size*0.1], fill=color, width=2)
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

def sidebar(d, active="dashboard", w=260):
    rect(d, 0, 72, w, H-72, C["surface"])
    rect(d, w, 72, 1, H-72, C["border"])
    items = [
        ("dashboard",  "Panel de mercado", "layout"),
        ("carteras",   "Carteras",         "user"),
        ("clientes",   "Clientes",         "user"),
        ("valoracion", "Valoración",       "trend_up"),
        ("movimientos","Movimientos",      "file"),
        ("alertas",    "Alertas",          "bell"),
        ("reportes",   "Reportes",         "file"),
        ("admin",      "Administración",   "shield"),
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
    text(d, 20, H-44, "v1.0.0  ·  Tailwind 4", F_XS, C["text_s"])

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
    text(d, w-220, h-22, "UTC 2026-12-19  ·  WCAG 2.2 AA", F_XS, C["text_s"], anchor="ra")

def save(img, name):
    p = os.path.join(OUT, name)
    img.save(p, "PNG", optimize=True)
    print("OK", p)

# =====================================================================
# 1. LOGIN / ACCESO (RF-04, RF-23)
# =====================================================================
def gen_login():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    cw, ch = 420, 540
    cx, cy = (W-cw)//2, (H-ch)//2
    rect(d, cx, cy, cw, ch, C["surface"], radius=20, outline=C["border"], ow=1)
    rect(d, cx, cy, cw, 120, C["primary_l"], radius=20)
    rect(d, cx, cy+80, cw, 40, C["primary_l"])
    text_c(d, cx+cw//2, cy+46, "Tec Data", F_T, C["primary"])
    text_c(d, cx+cw//2, cy+80, "Iniciar sesión", F_ST, C["text"])
    fx = cx + 40; fw = cw - 80; fy = cy + 150
    def campo(label, placeholder, y):
        text(d, fx, y, label, F_S, C["text_m"])
        rect(d, fx, y+22, fw, 48, C["muted"], radius=10, outline=C["border"], ow=1)
        text(d, fx+16, y+22+24, placeholder, F_R, C["text_m"], anchor="la")
        return y + 22 + 48 + 20
    y1 = campo("Correo electrónico", "nombre@tecdata.com", fy)
    y2 = campo("Contraseña", "············", y1)
    text(d, fx, y2, "Recordar sesión", F_S, C["text_m"])
    rect(d, fx, y2+4, 16, 16, C["surface"], radius=4, outline=C["border"], ow=1)
    text(d, fx+130, y2+8, "¿Olvidaste tu contraseña?", F_S, C["primary"], anchor="la")
    by = y2 + 50
    rect(d, fx, by, fw, 50, C["primary"], radius=12)
    text_c(d, fx+fw//2, by+25, "Entrar", F_B, C["surface"])
    dy = by + 70
    text(d, fx, dy, "o continuar con", F_XS, C["text_s"])
    rect(d, fx, dy+16, 90, 1, C["border"])
    rect(d, fx+fw-90, dy+16, 90, 1, C["border"])
    sy2 = dy + 40
    rect(d, fx, sy2, fw, 48, C["surface"], radius=12, outline=C["border"], ow=1)
    rect(d, fx+14, sy2+12, 24, 24, C["muted"], radius=6)
    text(d, fx+50, sy2+24, "Google Workspace", F_S, C["text"])
    ay = sy2 + 70
    rect(d, fx, ay, fw, 60, C["warning_l"], radius=10)
    icon_placeholder(d, fx+16, ay+14, 20, C["warning"], "bell")
    text(d, fx+50, ay+16, "Sin licencia comercial vigente", F_S, C["warning"], anchor="la")
    text(d, fx+50, ay+34, "los datos de mercado se mostrarán en modo simulación.", F_XS, C["text_m"], anchor="la")
    footer(d, W, H)
    save(img, "01_login.png")

# =====================================================================
# 2. DASHBOARD / PANEL DE MERCADO (RF-01, RF-02, RF-03, RF-10, RF-11)
# =====================================================================
def gen_dashboard():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Panel de mercado", "14 activos en tiempo real · 19 de diciembre de 2026")
    sidebar(d, active="dashboard")
    sx = 280
    cw = W - sx - 40
    sw = (cw - 3*20)//4
    metrics = [
        ("Activos bajo gestión", "USD 4.120.500", "+2,1% mes", C["primary"]),
        ("Rentabilidad acumulada", "+8,4 %", "vs. benchmark", C["success"]),
        ("Activos en vivo", "14 / 14", "sincronizados", C["success"]),
        ("Alertas activas", "3", "2 críticas · 1 info", C["warning"]),
    ]
    mx = sx
    for title, val, sub, ac in metrics:
        card(d, mx, 100, sw, 130, title, val, sub, ac)
        mx += sw + 20
    fy = 250
    rect(d, sx, fy, cw, 52, C["surface"], radius=12, outline=C["border"], ow=1)
    text(d, sx+20, fy+26, "Ver todo · Materias primas · Cripto · Índices · Acciones", F_S, C["text_m"])
    text(d, sx+cw-200, fy+26, "Actualizado hace 2 min", F_XS, C["text_s"], anchor="ra")
    icon_placeholder(d, sx+cw-40, fy+14, 24, C["primary"], "refresh")
    text(d, sx, 330, "Cotizaciones", F_ST, C["text"])
    text(d, sx, 352, "Precio, variación 24h y tendencia intradía", F_XS, C["text_m"])
    col_w = (cw - 20)//2
    activos = [
        ("XAU/USD", "Oro", "3.657,75", "+0,27%", True, C["success"]),
        ("BTC/USD", "Bitcoin", "97.432,10", "-1,15%", False, C["danger"]),
        ("SPX", "S&P 500", "5.842,10", "+0,42%", True, C["success"]),
        ("IXIC", "NASDAQ", "18.350,20", "+0,68%", True, C["success"]),
        ("WTI/USD", "Petróleo WTI", "71,85", "+0,90%", True, C["success"]),
        ("AAPL", "Apple", "218,50", "+1,20%", True, C["success"]),
        ("MSFT", "Microsoft", "382,10", "-0,30%", False, C["danger"]),
        ("GOOGL", "Alphabet", "168,40", "+0,55%", True, C["success"]),
        ("AMZN", "Amazon", "194,70", "+2,10%", True, C["success"]),
        ("NVDA", "NVIDIA", "134,20", "-1,80%", False, C["danger"]),
        ("META", "Meta", "512,30", "+0,85%", True, C["success"]),
        ("TSLA", "Tesla", "245,90", "-2,40%", False, C["danger"]),
        ("XAG/USD", "Plata", "30,12", "+0,15%", True, C["success"]),
        ("HG/USD", "Cobre", "4,312", "+0,60%", True, C["success"]),
    ]
    gy = 380
    row_h = 86
    gap = 14
    for i, (sym, nom, price, chg, up, ac) in enumerate(activos):
        col = i % 2
        row = i // 2
        x = sx + col*(col_w+gap)
        y = gy + row*(row_h+gap)
        rect(d, x, y, col_w, row_h, C["surface"], radius=12, outline=C["border"], ow=1)
        text(d, x+20, y+22, sym, F_B, C["text"])
        text(d, x+20, y+44, nom, F_XS, C["text_m"])
        sx2, sy2 = x+col_w-150, y+22
        pts = [(sx2+j*7, sy2+14+((j*7)%9)) for j in range(8)]
        for j in range(len(pts)-1):
            d.line([pts[j], pts[j+1]], fill=ac, width=2)
        text(d, x+col_w-140, y+20, price, F_NUM, C["text"], anchor="ra")
        tcol = C["success"] if up else C["danger"]
        tico = "▲" if up else "▼"
        text(d, x+col_w-140, y+46, f"{tico} {chg}", F_S, tcol, anchor="ra")
        rect(d, x+col_w-30, y+row_h/2-10, 20, 20, C["muted"], radius=6)
        for k in range(3):
            d.ellipse([x+col_w-26+k*7, y+row_h/2-3, x+col_w-22+k*7, y+row_h/2+1], fill=C["text_s"])
    rect(d, sx, H-90, cw, 36, C["warning_l"], radius=8)
    icon_placeholder(d, sx+14, H-82, 16, C["warning"], "bell")
    text(d, sx+40, H-74, "Modo simulación activado — datos de referencia, no precio vigente.", F_S, C["warning"], anchor="la")
    footer(d, W, H)
    save(img, "02_dashboard_mercado.png")

# =====================================================================
# 3. DETALLE DE ACTIVO / GRÁFICO (RF-02)
# =====================================================================
def gen_chart():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "XAU/USD · Oro", "Cotización en vivo · Gráfico de velas, líneas y puntos")
    sidebar(d, active="dashboard")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 100, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, 120, "Precio actual", F_S, C["text_s"])
    text(d, sx+24, 146, "USD 3.657,75", F_T, C["text"])
    text(d, sx+24, 176, "Variación 24h: +0,27%  ·  Máx: 3.662,10  ·  Mín: 3.644,30", F_S, C["text_m"])
    bx = sx+cw-240
    rect(d, bx, 116, 100, 40, C["primary_l"], radius=10)
    text_c(d, bx+50, 136, "Comprar", F_S, C["primary"])
    rect(d, bx+110, 116, 100, 40, C["surface"], radius=10, outline=C["border"], ow=1)
    text_c(d, bx+160, 136, "Vender", F_S, C["text"])
    rect(d, bx+220, 116, 20, 40, C["muted"], radius=10)
    icon_placeholder(d, bx+230, 126, 20, C["text_m"], "layout")
    gy = 230; gh = 360
    rect(d, sx, gy, cw, gh, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+22, "Rango: Día  ·  Fuente: Gold API  ·  Estado: live", F_XS, C["text_s"])
    ax, ay = sx+24, gy+60
    aw, ah = cw-48, gh-110
    d.line([ax, ay+ah, ax+aw, ay+ah], fill=C["border"], width=1)
    d.line([ax, ay, ax, ay+ah], fill=C["border"], width=1)
    import random
    random.seed(7)
    px = ax; py = ay + ah//2; prev = py
    velas = []
    n = 40
    step = aw // n
    for i in range(n):
        move = random.randint(-14, 14)
        ny = prev + move
        ny = max(ay+20, min(ay+ah-20, ny))
        velas.append((px, ny))
        prev = ny
        px += step
    for i in range(n):
        x, y = velas[i]
        nx, ny = velas[min(i+1, n-1)]
        up = ny >= y
        col = C["success"] if up else C["danger"]
        d.line([x+step//2, y, x+step//2, ny], fill=col, width=2)
        d.rectangle([x+2, min(y,ny)-4, x+step-2, max(y,ny)+4], fill=col)
    text(d, ax-40, ay+10, "3.670", F_XS, C["text_m"], anchor="ra")
    text(d, ax-40, ay+ah-10, "3.640", F_XS, C["text_m"], anchor="ra")
    text(d, ax-40, ay+ah//2, "3.655", F_XS, C["text_m"], anchor="ra")
    ty = gy + gh + 20
    text(d, sx, ty, "Tipo de gráfico", F_S, C["text_m"])
    opts = ["Velas", "Línea", "Puntos", "Rangos"]
    ox = sx; oy = ty + 24
    for o in opts:
        wdt = 70
        act = (o == "Velas")
        rect(d, ox, oy, wdt, 34, C["primary_l"] if act else C["surface"], radius=8,
             outline=C["primary"] if act else C["border"], ow=1)
        text_c(d, ox+wdt//2, oy+17, o, F_S, C["primary"] if act else C["text"])
        ox += wdt + 10
    footer(d, W, H)
    save(img, "03_detalle_activo_grafico.png")

# =====================================================================
# 4. ALTA DE CLIENTE / KYC (RF-06)
# =====================================================================
def gen_cliente():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Alta de cliente", "KYC documental y perfil de riesgo · RF-06")
    sidebar(d, active="clientes")
    sx = 280; cw = W - sx - 40
    pasos = ["1. Datos personales", "2. Documentos KYC", "3. Perfil de riesgo", "4. Revisión"]
    px = sx
    for i, p in enumerate(pasos):
        done = i < 1
        act = (i == 1)
        circ = 26
        rect(d, px, 100, circ, circ, C["success"] if done else (C["primary"] if act else C["muted"]), radius=13)
        text_c(d, px+circ//2, 100+circ//2, str(i+1) if not done else "✓", F_S, C["surface"])
        text(d, px+circ+12, 106, p, F_S, C["primary"] if act else C["text_m"])
        if i < len(pasos)-1:
            d.line([px+circ+8, 113, px+circ+120-8, 113], fill=C["border"], width=1)
        px += 140
    fy = 160
    col_w = (cw - 20)//2
    def campo(x, y, label, placeholder, h=48, wdt=None):
        wdt = wdt or col_w
        text(d, x, y, label, F_S, C["text_m"])
        rect(d, x, y+20, wdt, h, C["muted"], radius=10, outline=C["border"], ow=1)
        text(d, x+14, y+20+h//2, placeholder, F_R, C["text_m"], anchor="la")
        return y + 20 + h + 20
    y = fy
    y = campo(sx, y, "Nombres y apellidos", "María Gabriela Rojas")
    y2 = campo(sx+col_w+20, fy, "Correo electrónico", "m.rojas@email.com")
    y = campo(sx, y, "Número de documento (DNI/Pasaporte)", "12.345.678-A")
    y2 = campo(sx+col_w+20, y2, "Teléfono", "+506 0000 0000")
    y = campo(sx, y, "Fecha de nacimiento", "1985-04-12")
    y2 = campo(sx+col_w+20, y2, "País de residencia", "Costa Rica")
    text(d, sx, y+10, "Documentos KYC", F_S, C["text_m"])
    dy = y + 34
    docs = [("Identificación oficial", "ine_pdf.png"), ("Comprobante de domicilio", "domicilio_pdf.png")]
    dx = sx
    for nom, arch in docs:
        rect(d, dx, dy, col_w, 110, C["surface"], radius=12, outline=C["border"], ow=1)
        icon_placeholder(d, dx+20, dy+20, 40, C["text_m"], "file")
        text(d, dx+72, dy+24, nom, F_B, C["text"])
        text(d, dx+72, dy+46, arch, F_XS, C["text_m"])
        rect(d, dx+col_w-110, dy+34, 90, 34, C["primary_l"], radius=8)
        text_c(d, dx+col_w-65, dy+51, "Subir", F_S, C["primary"])
        dx += col_w + 20
    ry = dy + 124
    text(d, sx, ry, "Perfil de riesgo del inversor", F_S, C["text_m"])
    ry2 = ry + 24
    riesgos = ["Conservador", "Moderado", "Agresivo"]
    rx = sx
    for r in riesgos:
        act = (r == "Moderado")
        wdt = 130
        rect(d, rx, ry2, wdt, 40, C["primary_l"] if act else C["surface"], radius=10,
             outline=C["primary"] if act else C["border"], ow=1)
        text_c(d, rx+wdt//2, ry2+20, r, F_S, C["primary"] if act else C["text"])
        rx += wdt + 12
    by = ry2 + 60
    rect(d, sx, by, col_w, 48, C["primary"], radius=12)
    text_c(d, sx+col_w//2, by+24, "Guardar y continuar", F_B, C["surface"])
    rect(d, sx+col_w+20, by, col_w, 48, C["surface"], radius=12, outline=C["border"], ow=1)
    text_c(d, sx+col_w+20+col_w//2, by+24, "Cancelar", F_B, C["text_m"])
    footer(d, W, H)
    save(img, "04_alta_cliente_kyc.png")

# =====================================================================
# 5. CARTERAS Y POSICIONES (RF-07, RF-08)
# =====================================================================
def gen_carteras():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Carteras", "Carteras, posiciones y movimientos · RF-07 / RF-08")
    sidebar(d, active="carteras")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 100, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, 120, "Cartera Principal", F_ST, C["text"])
    text(d, sx+24, 144, "Valor total  ·  Objetivo: USD 100.000", F_XS, C["text_m"])
    text(d, sx+cw-240, 120, "USD 84.250,00", F_NUM, C["text"], anchor="ra")
    text(d, sx+cw-240, 148, "Rentabilidad YTD +6,2 %", F_S, C["success"], anchor="ra")
    rect(d, sx+cw-240, 172, 140, 10, C["success_l"], radius=5)
    rect(d, sx+cw-240, 172, int(140*0.62), 10, C["success"], radius=5)
    ty = 220
    tabs = ["Resumen", "Posiciones", "Movimientos", "Rendimiento"]
    tx = sx
    for t in tabs:
        act = (t == "Posiciones")
        rect(d, tx, ty, 140, 40, C["primary_l"] if act else C["surface"], radius=10,
             outline=C["primary"] if act else C["border"], ow=1)
        text_c(d, tx+70, ty+20, t, F_S, C["primary"] if act else C["text_m"])
        tx += 150
    gy = 280
    rect(d, sx, gy, cw, 400, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Posiciones actuales", F_B, C["text"])
    cols = ["Activo", "Cantidad", "Precio medio", "Último precio", "Valor", "P&L"]
    cxs = [sx+24, sx+174, sx+324, sx+484, sx+644, sx+804]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    posiciones = [
        ("AAPL", "120", "210,50", "218,50", "26.220,00", "+960,00", True),
        ("MSFT", "60", "375,00", "382,10", "22.926,00", "+426,00", True),
        ("NVDA", "200", "128,00", "134,20", "26.840,00", "+1.240,00", True),
        ("BTC/USD", "0,25", "98.000,00", "97.432,10", "24.358,03", "-142,00", False),
        ("XAU/USD", "10,0", "3.620,00", "3.657,75", "36.577,50", "+377,50", True),
    ]
    py_ = cy_ + 32
    row_h = 44
    for simbolo, cant, pm, pp, val, pnl, up in posiciones:
        idx = posiciones.index((simbolo,cant,pm,pp,val,pnl,up))
        rect(d, sx+20, py_, cw-40, row_h, C["muted"] if idx%2==0 else C["surface"], radius=8)
        tcol = C["success"] if up else C["danger"]
        tico = "+" if up else "-"
        vals = [simbolo, cant, pm, pp, val, f"{tico}{pnl}"]
        for i, v in enumerate(vals):
            colf = tcol if i == 5 else C["text"]
            ff = F_B if i in (0,4,5) else F_R
            text(d, cxs[i], py_+row_h//2, v, ff, colf, anchor="la" if i<4 else "ra")
        py_ += row_h + 6
    footer(d, W, H)
    save(img, "05_carteras_posiciones.png")

# =====================================================================
# 6. VALORACIÓN DIARIA / RENTABILIDAD (RF-09)
# =====================================================================
def gen_valoracion():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Valoración diaria", "Rentabilidad y P&L de carteras · RF-09")
    sidebar(d, active="valoracion")
    sx = 280; cw = W - sx - 40
    sw = (cw - 3*20)//4
    metrics = [
        ("Valor de cartera", "USD 84.250,00", "+6,2 % YTD", C["success"]),
        ("Efectivo disponible", "USD 12.500,00", "disponible", C["primary"]),
        ("Ganancia no realizada", "USD 1.984,00", "+4,10 %", C["success"]),
        ("Última valoración", "19/12/2026", "reconciliada", C["text_m"]),
    ]
    mx = sx
    for title, val, sub, ac in metrics:
        card(d, mx, 100, sw, 120, title, val, sub, ac)
        mx += sw + 20
    gy = 240; gh = 320
    rect(d, sx, gy, cw, gh, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Evolución del valor de la cartera (30 días)", F_B, C["text"])
    ax, ay = sx+24, gy+60
    aw, ah = cw-48, gh-110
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
    text(d, ax-30, ay+10, "88.000", F_XS, C["text_m"], anchor="ra")
    text(d, ax-30, ay+ah-10, "78.000", F_XS, C["text_m"], anchor="ra")
    text(d, ax+aw//2, ay+ah+18, "Últimos 30 días", F_XS, C["text_m"], anchor="ma")
    ty = gy + gh + 24
    text(d, sx, ty, "Valoración por activo", F_S, C["text_m"])
    ty2 = ty + 24
    rect(d, sx, ty2, cw, 150, C["surface"], radius=12, outline=C["border"], ow=1)
    headers_v = ["Activo", "Cantidad", "Último precio", "Valor de mercado", "P&L", "% P&L"]
    cx_ = sx + 20
    cxs = [cx_, cx_+120, cx_+260, cx_+420, cx_+600, cx_+740]
    for i, h in enumerate(headers_v):
        text(d, cxs[i], ty2+22, h, F_XS, C["text_s"])
    filas = [("AAPL","120","218,50","26.220,00","+960,00","+3,8%"),
             ("MSFT","60","382,10","22.926,00","+426,00","+1,9%"),
             ("NVDA","200","134,20","26.840,00","+1.240,00","+4,9%"),
             ("BTC/USD","0,25","97.432,10","24.358,03","-142,00","-0,6%"),
             ("XAU/USD","10,0","3.657,75","36.577,50","+377,50","+1,0%")]
    fy_ = ty2 + 52
    for i, fila in enumerate(filas):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, fy_, cw-40, 30, bgc, radius=6)
        for j, v in enumerate(fila):
            colf = C["success"] if j==4 and v.startswith("+") else (C["danger"] if j==4 and v.startswith("-") else C["text"])
            text(d, cxs[j], fy_+15, v, F_XS, colf, anchor="la" if j<3 else "ra")
        fy_ += 34
    footer(d, W, H)
    save(img, "06_valoracion_diaria.png")

# =====================================================================
# 7. ALERTAS (RF-12, RF-13)
# =====================================================================
def gen_alertas():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Alertas y notificaciones", "Reglas de alerta por precio, variación o volatilidad · RF-12 / RF-13")
    sidebar(d, active="alertas")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 70, C["surface"], radius=12, outline=C["border"], ow=1)
    text(d, sx+24, 116, "Alertas activas", F_S, C["text_m"])
    text(d, sx+24, 136, "5 reglas configuradas  ·  2 disparadas hoy", F_B, C["text"])
    rect(d, sx+cw-150, 112, 130, 44, C["primary"], radius=10)
    text_c(d, sx+cw-85, 134, "Nueva alerta", F_B, C["surface"])
    gy = 190
    rect(d, sx, gy, cw, 400, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Reglas de alerta", F_B, C["text"])
    cols = ["Activo", "Condición", "Umbral", "Estado", "Notificación", "Último disparo"]
    cxs = [sx+24, sx+164, sx+284, sx+404, sx+524, sx+684]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    reglas = [
        ("BTC/USD", "Precio >", "100.000", "Activa", "Correo + in-app", "—", C["text_m"]),
        ("XAU/USD", "Variación 24h >", "+1%", "Disparada", "Correo", "10:14 h", C["danger"]),
        ("AAPL", "Volatilidad >", "2,5%", "Activa", "In-app", "—", C["text_m"]),
        ("NVDA", "Precio <", "120,00", "Disparada", "Correo + in-app", "09:32 h", C["danger"]),
        ("TSLA", "Variación 24h >", "+3%", "Activa", "In-app", "—", C["text_m"]),
    ]
    py_ = cy_ + 32
    row_h = 52
    for regla in reglas:
        simbolo, cond, umb, estado, notif, disparo, ecol = regla
        idx = reglas.index(regla)
        rect(d, sx+20, py_, cw-40, row_h, C["muted"] if idx%2==0 else C["surface"], radius=8)
        text(d, sx+40, py_+row_h//2, simbolo, F_B, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, cond, F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, umb, F_R, C["text"], anchor="la")
        est_col = C["success_l"] if estado=="Activa" else C["danger_l"]
        est_txt = C["success"] if estado=="Activa" else C["danger"]
        pill(d, cxs[3]-30, py_+row_h//2-12, 80, 24, est_col, estado, est_txt, F_XS)
        text(d, cxs[4], py_+row_h//2, notif, F_R, C["text_m"], anchor="la")
        text(d, cxs[5], py_+row_h//2, disparo, F_R, ecol, anchor="ra")
        py_ += row_h + 10
    footer(d, W, H)
    save(img, "07_alertas.png")

# =====================================================================
# 8. REPORTES PDF / CSV (RF-14, RF-15)
# =====================================================================
def gen_reportes():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Reportes", "Generación de reportes PDF y CSV · RF-14 / RF-15")
    sidebar(d, active="reportes")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 140, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, 120, "Tipo de reporte", F_S, C["text_m"])
    opts = [("Estado de cartera", "PDF", "Resumen de posiciones y valoración"),
            ("Movimientos", "CSV", "Exportación filtrada de transacciones"),
            ("Auditoría", "PDF", "Bitácora de acciones y accesos")]
    ox = sx + 24; oy = 150
    owdt = (cw - 48 - 2*20)//3
    for t, fmt, desc in opts:
        rect(d, ox, oy, owdt, 80, C["muted"], radius=12)
        text(d, ox+16, oy+16, t, F_B, C["text"])
        text(d, ox+16, oy+40, desc, F_XS, C["text_m"])
        rect(d, ox+owdt-70, oy+22, 50, 30, C["primary_l"], radius=8)
        text_c(d, ox+owdt-45, oy+37, fmt, F_S, C["primary"])
        ox += owdt + 20
    fy = 270
    text(d, sx, fy, "Filtros", F_S, C["text_m"])
    fy2 = fy + 24
    rect(d, sx, fy2, (cw-20)//2, 52, C["surface"], radius=10, outline=C["border"], ow=1)
    text(d, sx+16, fy2+26, "Desde 01/12/2026", F_R, C["text"], anchor="la")
    rect(d, sx+(cw-20)//2+20, fy2, (cw-20)//2, 52, C["surface"], radius=10, outline=C["border"], ow=1)
    text(d, sx+(cw-20)//2+36, fy2+26, "Hasta 19/12/2026", F_R, C["text"], anchor="la")
    by = fy2 + 90
    rect(d, sx, by, 220, 50, C["primary"], radius=12)
    text_c(d, sx+110, by+25, "Generar reporte", F_B, C["surface"])
    gy = by + 70
    rect(d, sx, gy, cw, 300, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Reportes generados recientemente", F_B, C["text"])
    cols = ["Reporte", "Formato", "Fecha", "Tamaño", "Estado", "Acción"]
    cxs = [sx+24, sx+224, sx+384, sx+504, sx+604, sx+744]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    reps = [("Estado de cartera Q4", "PDF", "19/12/2026", "245 KB", "Listo", C["success"]),
            ("Movimientos noviembre", "CSV", "18/12/2026", "112 KB", "Listo", C["success"]),
            ("Auditoría de accesos", "PDF", "17/12/2026", "410 KB", "Listo", C["success"]),
            ("Valoración mensual", "PDF", "15/12/2026", "312 KB", "Listo", C["success"])]
    py_ = cy_ + 32
    row_h = 44
    for rep in reps:
        idx = reps.index(rep)
        rect(d, sx+20, py_, cw-40, row_h, C["muted"] if idx%2==0 else C["surface"], radius=8)
        text(d, sx+40, py_+row_h//2, rep[0], F_R, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, rep[1], F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, rep[2], F_R, C["text_m"], anchor="la")
        text(d, cxs[3], py_+row_h//2, rep[3], F_R, C["text_m"], anchor="la")
        pill(d, cxs[4]-20, py_+row_h//2-10, 60, 20, C["success_l"], rep[4], C["success"], F_XS)
        rect(d, cxs[5], py_+row_h//2-10, 70, 30, C["primary_l"], radius=6)
        text_c(d, cxs[5]+35, py_+row_h//2+5, "Descargar", F_XS, C["primary"])
        py_ += row_h + 8
    footer(d, W, H)
    save(img, "08_reportes.png")

# =====================================================================
# 9. PANEL ADMINISTRATIVO / AUDITORÍA (RF-18, RF-19, RF-22)
# =====================================================================
def gen_admin():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Administración", "Integraciones, secretos y bitácora de auditoría · RF-18 / RF-19 / RF-22")
    sidebar(d, active="admin")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 62, C["warning_l"], radius=10)
    icon_placeholder(d, sx+16, 116, 20, C["warning"], "bell")
    text(d, sx+46, 112, "Aviso de riesgo: los datos de mercado pueden tener retraso y no constituyen asesoramiento financiero.", F_S, C["warning"], anchor="la")
    text(d, sx+46, 130, "Licencia comercial de datos: vigente (acta pendiente de archivo).", F_XS, C["text_m"], anchor="la")
    col_w = (cw - 20)//2
    iy = 180
    rect(d, sx, iy, col_w, 360, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, iy+24, "Integraciones y secretos", F_B, C["text"])
    text(d, sx+24, iy+48, "Panel de estado de proveedores · RF-19", F_XS, C["text_m"])
    ints = [("Supabase", "Conectado", C["success"]),
            ("Gold API", "Conectado", C["success"]),
            ("Twelve Data", "Sin credenciales", C["text_m"]),
            ("Alpha Vantage", "Sin credenciales", C["text_m"]),
            ("Binance WS", "Conectado", C["success"]),
            ("Meta Graph API", "Configurado", C["primary"])]
    iy2 = iy + 84
    for nom, estado, ecol in ints:
        rect(d, sx+20, iy2, col_w-40, 40, C["muted"], radius=8)
        text(d, sx+34, iy2+20, nom, F_R, C["text"], anchor="la")
        est_col = C["success_l"] if estado=="Conectado" else C["surface"]
        est_txt = C["success"] if estado=="Conectado" else C["text_m"]
        pill(d, sx+col_w-90, iy2+8, 60, 24, est_col, estado, est_txt, F_XS)
        iy2 += 48
    rect(d, sx+20, iy2+10, col_w-40, 36, C["primary_l"], radius=8)
    text_c(d, sx+20+(col_w-40)//2, iy2+28, "Rotar secretos de proveedores", F_XS, C["primary"])
    ay = 180
    rect(d, sx+col_w+20, ay, col_w, 360, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+col_w+44, ay+24, "Bitácora de auditoría", F_B, C["text"])
    text(d, sx+col_w+44, ay+48, "Acciones filtradas por usuario y fecha · RF-18", F_XS, C["text_m"])
    ay2 = ay + 84
    cols_a = ["Hora", "Actor", "Acción", "Tabla"]
    cx_ = sx+col_w+44
    cxs = [cx_, cx_+120, cx_+240, cx_+360]
    cy_ = ay2
    for i, col in enumerate(cols_a):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+col_w+24, cy_+18, sx+col_w+col_w-20, cy_+18], fill=C["border"], width=1)
    logs = [("10:14", "m.garcia", "Consulta cartera", "portfolios"),
            ("09:32", "a.lopez", "Alerta disparada", "alerts"),
            ("08:45", "admin", "Rotó secreto", "integrations"),
            ("08:12", "m.garcia", "Creó cliente", "clients")]
    py_ = cy_ + 28
    row_h = 40
    for log in logs:
        idx = logs.index(log)
        rect(d, sx+col_w+24, py_, col_w-44, row_h, C["muted"] if idx%2==0 else C["surface"], radius=6)
        for j, v in enumerate(log):
            text(d, cxs[j], py_+row_h//2, v, F_XS, C["text"], anchor="la")
        py_ += row_h + 6
    footer(d, W, H)
    save(img, "09_admin_auditoria.png")

# =====================================================================
# 10. VISTA MÓVIL RESPONSIVE (RF-21)
# =====================================================================
def gen_mobile():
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
    text(d, 32, cy+58, "+6,2 % YTD · 14 activos", F_XS, C["success"])
    icon_placeholder(d, MOBILE_W-40, cy+30, 30, C["text_m"], "layout")
    cy2 = cy + 106
    text(d, 16, cy2, "Cotizaciones", F_ST, C["text"])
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
    nav = [("dashboard", "Panel", True), ("carteras", "Carteras", False),
           ("alertas", "Alertas", False), ("admin", "Admin", False)]
    bw = MOBILE_W//4
    for i,(key,label,act) in enumerate(nav):
        x = i*bw
        rect(d, x, by, bw, 78, C["primary_l"] if act else C["surface"])
        icon_placeholder(d, x+bw//2-12, by+10, 24, C["primary"] if act else C["text_m"], "layout")
        text_c(d, x+bw//2, by+40, label, F_XS, C["primary"] if act else C["text_m"])
    save(img, "10_mobile_responsive.png")

# =====================================================================
# 11. BÚSQUEDA GLOBAL (RF-20)
# =====================================================================
def gen_busqueda():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Búsqueda global", "Buscar clientes, activos y movimientos · RF-20")
    sidebar(d, active="dashboard")
    sx = 280; cw = W - sx - 40
    rect(d, sx, 100, cw, 70, C["surface"], radius=14, outline=C["border"], ow=1)
    rect(d, sx+20, 116, 44, 44, C["primary_l"], radius=10)
    icon_placeholder(d, sx+30, 126, 24, C["primary"], "search")
    text(d, sx+80, 128, "clientes, activos, movimientos…", F_B, C["text"], anchor="la")
    text(d, sx+80, 152, "Resultados instantáneos por tipo de entidad", F_XS, C["text_m"], anchor="la")
    gy = 200
    cats = [("Clientes", [("María Gabriela Rojas", "m.rojas@email.com", "Activo"),
                          ("Carlos Mendoza", "c.mendoza@email.com", "Activo"),
                          ("Lucía Fernández", "l.fernandez@email.com", "Pendiente")]),
            ("Activos", [("AAPL · Apple", "218,50 · +1,20%", "Acciones"),
                         ("XAU/USD · Oro", "3.657,75 · +0,27%", "Materias primas"),
                         ("BTC/USD · Bitcoin", "97.432,10 · -1,15%", "Cripto")]),
            ("Movimientos", [("Compra AAPL · 120 ud.", "26.220,00", "18/12/2026"),
                             ("Venta XAU/USD · 1,5 ud.", "5.486,63", "17/12/2026")])]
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
    save(img, "11_busqueda_global.png")

# ---------- Ejecutar todos ----------
gen_login()
gen_dashboard()
gen_chart()
gen_cliente()
gen_carteras()
gen_valoracion()
gen_alertas()
gen_reportes()
gen_admin()
gen_mobile()
gen_busqueda()
print("\nTodas las imágenes generadas en:", OUT)
