# -*- coding: utf-8 -*-
"""
Pantallas adicionales de Tec Data (mantiene el mismo sistema de diseño que generar_imagenes.py).
"""
import os
import random
from PIL import Image, ImageDraw, ImageFont

OUT = "/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-integral/diseno_tecdat/imagenes"
os.makedirs(OUT, exist_ok=True)

C = {
    "bg":        (248, 250, 252),
    "surface":   (255, 255, 255),
    "border":    (226, 232, 240),
    "text":      (15, 23, 42),
    "text_m":    (100, 116, 139),
    "text_s":    (148, 163, 184),
    "muted":     (241, 245, 249),
    "primary":   (37, 99, 235),
    "primary_d": (29, 78, 216),
    "primary_l": (239, 246, 255),
    "success":   (16, 185, 129),
    "success_l": (232, 245, 233),
    "danger":    (244, 63, 94),
    "danger_l":  (253, 232, 237),
    "warning":   (245, 158, 11),
    "warning_l": (255, 251, 235),
    "ink":       (0, 0, 0),
}

W, H = 1440, 900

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
    elif kind == "key":
        d.rounded_rectangle([x+size*0.15, y+size*0.15, x+size*0.55, y+size*0.6], radius=4, outline=color, width=2)
        d.line([x+size*0.45, y+size*0.35, x+size*0.85, y+size*0.75], fill=color, width=2)
    elif kind == "credit":
        d.rounded_rectangle([x+size*0.15, y+size*0.2, x+size*0.85, y+size*0.8], radius=4, outline=color, width=2)
        for k in range(4):
            d.rectangle([x+size*0.2+k*0.16, y+size*0.35, x+size*0.3+k*0.16, y+size*0.45], fill=color)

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
# 12. PERFIL DE USUARIO Y PREFERENCIAS (RF-24)
# =====================================================================
def gen_perfil():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Perfil y preferencias", "Preferencias y umbrales por usuario · RF-24")
    sidebar(d, active=None)
    sx = 280; cw = W - sx - 40
    # tarjeta perfil
    rect(d, sx, 100, cw, 150, C["surface"], radius=16, outline=C["border"], ow=1)
    rect(d, sx+24, 120, 72, 72, C["primary_l"], radius=16)
    icon_placeholder(d, sx+36, 132, 48, C["primary"], "user")
    text(d, sx+112, 124, "María Gabriela Rojas", F_B, C["text"])
    text(d, sx+112, 148, "m.rojas@tecdata.com  ·  Gestor de cartera", F_S, C["text_m"])
    text(d, sx+112, 170, "Miembro desde 19 de diciembre de 2026", F_XS, C["text_s"])
    # botones acción perfil
    rect(d, sx+cw-170, 122, 146, 40, C["primary"], radius=10)
    text_c(d, sx+cw-97, 142, "Editar perfil", F_S, C["surface"])
    rect(d, sx+cw-170, 172, 146, 40, C["surface"], radius=10, outline=C["border"], ow=1)
    text_c(d, sx+cw-97, 192, "Cambiar contraseña", F_S, C["text_m"])
    # preferencias
    text(d, sx, 275, "Preferencias y umbrales", F_ST, C["text"])
    py = 305
    prefs = [
        ("Idioma", "Español (es-ES)", ["Español", "Inglés"]),
        ("Moneda de presentación", "USD", ["USD", "EUR", "CRC"]),
        ("Zona horaria", "America/Costa_Rica", ["America/Costa_Rica", "UTC"]),
        ("Tema de interfaz", "Claro", ["Claro", "Oscuro"]),
    ]
    for nom, val, opts in prefs:
        rect(d, sx, py, cw, 56, C["surface"], radius=12, outline=C["border"], ow=1)
        text(d, sx+24, py+16, nom, F_S, C["text_m"])
        text(d, sx+24, py+34, val, F_B, C["text"])
        text(d, sx+cw-140, py+28, " · ".join(opts), F_XS, C["text_s"], anchor="ra")
        py += 66
    # umbrales de alerta por defecto
    text(d, sx, py+10, "Umbrales de alerta predeterminados", F_ST, C["text"])
    py += 40
    umbrales = [
        ("Variación de precio", "+/- 2 %", C["primary"]),
        ("Volatilidad diaria", "> 2,5 %", C["warning"]),
        ("Caída acumulada (5d)", "-5 %", C["danger"]),
    ]
    cw2 = (cw - 2*20)//3
    mx = sx
    for nom, val, ac in umbrales:
        rect(d, mx, py, cw2, 90, C["surface"], radius=14, outline=C["border"], ow=1)
        text(d, mx+20, py+18, nom, F_S, C["text_m"])
        text(d, mx+20, py+42, val, F_NUM, ac)
        mx += cw2 + 20
    # botón guardar
    by = py + 106
    rect(d, sx, by, 220, 48, C["primary"], radius=12)
    text_c(d, sx+110, by+24, "Guardar preferencias", F_B, C["surface"])
    footer(d, W, H)
    save(img, "12_perfil_preferencias.png")

# =====================================================================
# 13. MOVIMIENTOS Y TRANSACCIONES (RF-08, RF-15)
# =====================================================================
def gen_movimientos():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Movimientos", "Historial de transacciones y exportación filtrada · RF-08 / RF-15")
    sidebar(d, active="movimientos")
    sx = 280; cw = W - sx - 40
    # filtros rápidos
    rect(d, sx, 100, cw, 52, C["surface"], radius=12, outline=C["border"], ow=1)
    text(d, sx+20, 116, "Todos los movimientos  ·  Últimos 30 días  ·  Exportar CSV", F_S, C["text_m"])
    rect(d, sx+cw-150, 106, 130, 40, C["primary"], radius=10)
    text_c(d, sx+cw-85, 126, "Exportar CSV", F_B, C["surface"])
    # tabla de movimientos
    gy = 170
    rect(d, sx, gy, cw, 520, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Movimientos recientes", F_B, C["text"])
    cols = ["Fecha", "Activo", "Tipo", "Cantidad", "Precio", "Valor", "Estado"]
    cxs = [sx+24, sx+140, sx+240, sx+340, sx+460, sx+560, sx+680]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    movs = [
        ("19/12/2026 10:14", "AAPL", "Compra", "10", "218,50", "2.185,00", "Completado"),
        ("18/12/2026 16:32", "XAU/USD", "Venta", "1,5", "3.657,75", "5.486,63", "Completado"),
        ("18/12/2026 09:05", "BTC/USD", "Compra", "0,05", "97.432,10", "4.871,61", "Completado"),
        ("17/12/2026 14:22", "MSFT", "Compra", "5", "382,10", "1.910,50", "Completado"),
        ("16/12/2026 11:10", "NVDA", "Venta", "20", "134,20", "2.684,00", "Completado"),
        ("15/12/2026 08:45", "TSLA", "Compra", "8", "245,90", "1.967,20", "Pendiente"),
    ]
    py_ = cy_ + 32
    row_h = 44
    for i, m in enumerate(movs):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=8)
        fecha, activo, tipo, cant, precio, valor, estado = m
        tcol = C["success"] if tipo=="Compra" else C["danger"]
        text(d, sx+40, py_+row_h//2, fecha, F_R, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, activo, F_B, C["text"], anchor="la")
        pill(d, cxs[2]-10, py_+row_h//2-10, 70, 22, C["primary_l"], tipo, C["primary"], F_XS)
        text(d, cxs[3], py_+row_h//2, cant, F_R, C["text_m"], anchor="la")
        text(d, cxs[4], py_+row_h//2, precio, F_R, C["text"], anchor="ra")
        text(d, cxs[5], py_+row_h//2, valor, F_R, C["text"], anchor="ra")
        est_col = C["success_l"] if estado=="Completado" else C["warning_l"]
        est_txt = C["success"] if estado=="Completado" else C["warning"]
        pill(d, cxs[6]-20, py_+row_h//2-10, 80, 22, est_col, estado, est_txt, F_XS)
        py_ += row_h + 8
    footer(d, W, H)
    save(img, "13_movimientos.png")

# =====================================================================
# 14. CREAR ALERTA (RF-12, RF-13)
# =====================================================================
def gen_crear_alerta():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Nueva alerta", "Crear regla de alerta por precio, variación o volatilidad · RF-12 / RF-13")
    sidebar(d, active="alertas")
    sx = 280; cw = W - sx - 40
    col_w = (cw - 20)//2
    # formulario izquierda
    fy = 120
    def campo(x, y, label, placeholder, h=48, wdt=None, tipo="text"):
        wdt = wdt or col_w
        text(d, x, y, label, F_S, C["text_m"])
        rect(d, x, y+20, wdt, h, C["muted"], radius=10, outline=C["border"], ow=1)
        text(d, x+14, y+20+h//2, placeholder, F_R, C["text_m"], anchor="la")
        return y + 20 + h + 20
    y = fy
    y = campo(sx, y, "Activo", "BTC/USD")
    y = campo(sx, y, "Condición", "Precio mayor a")
    y = campo(sx, y, "Umbral", "100.000 USD")
    y2 = campo(sx+col_w+20, fy, "Notificación", "Correo + in-app")
    y2 = campo(sx+col_w+20, y2, "Frecuencia", "Cada 15 min")
    y2 = campo(sx+col_w+20, y2, "Vigente desde", "19/12/2026")
    y2 = campo(sx+col_w+20, y2, "Vigente hasta", "19/03/2027")
    # canal de notificación pills
    text(d, sx+col_w+20, y2+10, "Canales activos", F_S, C["text_m"])
    cy2 = y2 + 34
    chs = [("Correo electrónico", True), ("Notificación in-app", True), ("SMS", False)]
    cx2 = sx+col_w+20
    for nom, act in chs:
        rect(d, cx2, cy2, 150, 34, C["primary_l"] if act else C["surface"], radius=8,
             outline=C["primary"] if act else C["border"], ow=1)
        text_c(d, cx2+75, cy2+17, nom, F_S, C["primary"] if act else C["text_m"])
        cx2 += 160
    # botón crear
    by = max(y, y2) + 40
    rect(d, sx, by, col_w, 48, C["primary"], radius=12)
    text_c(d, sx+col_w//2, by+24, "Crear alerta", F_B, C["surface"])
    rect(d, sx+col_w+20, by, col_w, 48, C["surface"], radius=12, outline=C["border"], ow=1)
    text_c(d, sx+col_w+20+col_w//2, by+24, "Cancelar", F_B, C["text_m"])
    # resumen regla
    ry = by + 70
    rect(d, sx, ry, cw, 100, C["success_l"], radius=12)
    icon_placeholder(d, sx+20, ry+22, 28, C["success"], "bell")
    text(d, sx+64, ry+22, "Regla activa: se notificará cuando BTC/USD supere 100.000 USD", F_B, C["success"], anchor="la")
    text(d, sx+64, ry+46, "Canal: Correo + in-app  ·  Vigencia: 19/12/2026 → 19/03/2027", F_XS, C["text_m"], anchor="la")
    footer(d, W, H)
    save(img, "14_crear_alerta.png")

# =====================================================================
# 15. CRM / GESTIÓN DE CLIENTES (RF-16)
# =====================================================================
def gen_crm():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Clientes y CRM", "Cartera de clientes, leads e interacciones · RF-16")
    sidebar(d, active="clientes")
    sx = 280; cw = W - sx - 40
    # KPIs crm
    sw = (cw - 3*20)//4
    metrics = [
        ("Clientes activos", "24", "+2 este mes", C["primary"]),
        ("Leads pendientes", "8", "por contactar", C["warning"]),
        ("Interacciones hoy", "14", "llamadas · emails", C["success"]),
        ("Tasa de conversión", "68 %", "mes anterior", C["text_m"]),
    ]
    mx = sx
    for title, val, sub, ac in metrics:
        card(d, mx, 100, sw, 110, title, val, sub, ac)
        mx += sw + 20
    # tabla clientes
    gy = 230
    rect(d, sx, gy, cw, 460, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Lista de clientes", F_B, C["text"])
    cols = ["Cliente", "Correo", "Perfil de riesgo", "Cartera", "Estado", "Último contacto"]
    cxs = [sx+24, sx+220, sx+400, sx+540, sx+660, sx+790]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    clients = [
        ("María Gabriela Rojas", "m.rojas@email.com", "Moderado", "USD 42.000", "Activo", "18/12/2026"),
        ("Carlos Mendoza", "c.mendoza@email.com", "Conservador", "USD 28.500", "Activo", "17/12/2026"),
        ("Lucía Fernández", "l.fernandez@email.com", "Agresivo", "USD 65.000", "Pendiente KYC", "15/12/2026"),
        ("Andrés Solís", "a.solis@email.com", "Moderado", "USD 15.200", "Activo", "14/12/2026"),
        ("Elena Vargas", "e.vargas@email.com", "Conservador", "USD 33.700", "Activo", "13/12/2026"),
    ]
    py_ = cy_ + 32
    row_h = 44
    for i, cl in enumerate(clients):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=8)
        text(d, sx+40, py_+row_h//2, cl[0], F_B, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, cl[1], F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, cl[2], F_R, C["text_m"], anchor="la")
        text(d, cxs[3], py_+row_h//2, cl[3], F_R, C["text"], anchor="ra")
        est_col = C["success_l"] if cl[4]=="Activo" else C["warning_l"]
        est_txt = C["success"] if cl[4]=="Activo" else C["warning"]
        pill(d, cxs[4]-20, py_+row_h//2-10, 90, 22, est_col, cl[4], est_txt, F_XS)
        text(d, cxs[5], py_+row_h//2, cl[5], F_R, C["text_m"], anchor="ra")
        py_ += row_h + 8
    footer(d, W, H)
    save(img, "15_crm_clientes.png")

# =====================================================================
# 16. RECUPERACIÓN DE CONTRASEÑA (RF-04)
# =====================================================================
def gen_recuperacion():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    cw, ch = 460, 420
    cx, cy = (W-cw)//2, (H-ch)//2
    rect(d, cx, cy, cw, ch, C["surface"], radius=20, outline=C["border"], ow=1)
    rect(d, cx, cy, cw, 100, C["primary_l"], radius=20)
    rect(d, cx, cy+60, cw, 40, C["primary_l"])
    icon_placeholder(d, cx+cw//2-24, cy+22, 48, C["primary"], "key")
    text_c(d, cx+cw//2, cy+72, "Recuperar contraseña", F_ST, C["text"])
    text_c(d, cx+cw//2, cy+94, "Ingresa tu correo para restablecer el acceso", F_XS, C["text_m"])
    fx = cx + 40; fw = cw - 80; fy = cy + 140
    text(d, fx, fy, "Correo electrónico", F_S, C["text_m"])
    rect(d, fx, fy+22, fw, 48, C["muted"], radius=10, outline=C["border"], ow=1)
    text(d, fx+16, fy+22+24, "nombre@tecdata.com", F_R, C["text_m"], anchor="la")
    by = fy + 90
    rect(d, fx, by, fw, 50, C["primary"], radius=12)
    text_c(d, fx+fw//2, by+25, "Enviar enlace de recuperación", F_B, C["surface"])
    ay = by + 70
    rect(d, fx, ay, fw, 56, C["primary_l"], radius=10)
    icon_placeholder(d, fx+16, ay+18, 20, C["primary"], "bell")
    text(d, fx+50, ay+16, "Se enviará un enlace válido por 60 minutos.", F_S, C["primary"], anchor="la")
    text(d, fx+50, ay+34, "No compartas el enlace con terceros.", F_XS, C["text_m"], anchor="la")
    sy2 = ay + 76
    rect(d, fx, sy2, fw, 1, C["border"])
    text_c(d, fx+fw//2, sy2+24, "¿Recuerdas tu contraseña?", F_XS, C["text_m"])
    text_c(d, fx+fw//2, sy2+44, "Iniciar sesión", F_S, C["primary"])
    save(img, "16_recuperacion_contrasena.png")

# =====================================================================
# 17. VISTA PREVIA DE REPORTE (RF-14)
# =====================================================================
def gen_prev_reporte():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Vista previa de reporte", "Estado de cartera Q4 · PDF · RF-14")
    sidebar(d, active="reportes")
    sx = 280; cw = W - sx - 40
    # barra de acciones reporte
    rect(d, sx, 100, cw, 52, C["surface"], radius=12, outline=C["border"], ow=1)
    rect(d, sx+20, 114, 34, 24, C["success_l"], radius=6)
    text_c(d, sx+37, 126, "Listo", F_XS, C["success"])
    text(d, sx+70, 114, "Reporte generado el 19/12/2026 · 245 KB", F_S, C["text_m"])
    rect(d, sx+cw-150, 106, 130, 40, C["primary"], radius=10)
    text_c(d, sx+cw-85, 126, "Descargar PDF", F_B, C["surface"])
    rect(d, sx+cw-290, 106, 130, 40, C["surface"], radius=10, outline=C["border"], ow=1)
    text_c(d, sx+cw-225, 126, "Enviar por correo", F_B, C["text_m"])
    # área de preview (simula hoja PDF)
    gy = 170
    pw, ph = cw-40, 560
    rect(d, sx+20, gy, pw, ph, C["surface"], radius=10, outline=C["border"], ow=1)
    # encabezado del reporte simulado
    rect(d, sx+20, gy, pw, 70, C["primary"], radius=0)
    rect(d, sx+20, gy+70, pw, 40, C["primary_d"], radius=0)
    text(d, sx+40, gy+24, "TEC DATA", F_B, C["surface"])
    text(d, sx+40, gy+48, "Estado de Cartera — Cuarto Trimestre 2026", F_XS, C["primary_l"])
    # contenido simulado del reporte
    ry = gy + 130
    text(d, sx+40, ry, "Resumen de posiciones", F_B, C["text"])
    ry += 30
    cols = ["Activo", "Cantidad", "Valor de mercado", "P&L"]
    cx_ = sx+40
    cxs = [cx_, cx_+200, cx_+420, cx_+620]
    for i, col in enumerate(cols):
        text(d, cxs[i], ry, col, F_S, C["text_s"])
    ry += 20
    filas = [("AAPL", "120", "26.220,00", "+960,00"),
             ("MSFT", "60", "22.926,00", "+426,00"),
             ("NVDA", "200", "26.840,00", "+1.240,00"),
             ("BTC/USD", "0,25", "24.358,03", "-142,00"),
             ("XAU/USD", "10,0", "36.577,50", "+377,50")]
    for f_ in filas:
        rect(d, sx+40, ry, pw-80, 26, C["muted"], radius=6)
        for j, v in enumerate(f_):
            colf = C["success"] if j==3 and v.startswith("+") else (C["danger"] if j==3 and v.startswith("-") else C["text"])
            text(d, cxs[j], ry+13, v, F_XS, colf, anchor="la" if j<2 else "ra")
        ry += 32
    ry += 20
    text(d, sx+40, ry, "Valor total de cartera: USD 84.250,00", F_B, C["text"])
    text(d, sx+40, ry+24, "Rentabilidad YTD: +6,2 %  ·  Efectivo: USD 12.500,00", F_S, C["text_m"])
    # pie del reporte simulado
    rect(d, sx+20, gy+ph-50, pw, 50, C["muted"], radius=0)
    text(d, sx+40, gy+ph-36, "Tec Data · Datos de referencia, no asesoramiento financiero.", F_XS, C["text_s"])
    text(d, sx+40, gy+ph-20, "Generado el 19/12/2026 · Fuente: Supabase + Gold API · UTC", F_XS, C["text_s"])
    footer(d, W, H)
    save(img, "17_prev_reporte.png")

# ---------- Ejecutar ----------
gen_perfil()
gen_movimientos()
gen_crear_alerta()
gen_crm()
gen_recuperacion()
gen_prev_reporte()
print("\nNuevas imágenes generadas en:", OUT)
