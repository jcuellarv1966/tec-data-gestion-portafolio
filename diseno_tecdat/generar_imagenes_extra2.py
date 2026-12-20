# -*- coding: utf-8 -*-
"""
Pantallas adicionales #2 de Tec Data (mantiene el mismo sistema de diseño).
Cubre RF-17 (publicaciones Meta), RF-13 (notificaciones), RF-19 (integraciones),
detalle de cliente, estado de fuentes y modo oscuro.
"""
import os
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
    "dark_bg":   (15, 23, 42),
    "dark_surf": (30, 41, 59),
    "dark_bord": (51, 65, 85),
    "dark_text": (226, 232, 240),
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
    elif kind == "play":
        d.polygon([(x+size*0.35, y+size*0.25), (x+size*0.35, y+size*0.75), (x+size*0.65, y+size*0.5)], fill=color)
    elif kind == "send":
        d.line([x+size*0.2, y+size*0.8, x+size*0.8, y+size*0.5], fill=color, width=3)
        d.line([x+size*0.8, y+size*0.5, x+size*0.2, y+size*0.2], fill=color, width=3)
        d.line([x+size*0.5, y+size*0.55, x+size*0.8, y+size*0.5], fill=color, width=3)
    elif kind == "clock":
        d.ellipse([x+2, y+2, x+size-2, y+size-2], outline=color, width=2)
        d.line([cx, cy, cx+r*0.5, cy-r*0.4], fill=color, width=2)
        d.line([cx, cy, cx, cy-r*0.6], fill=color, width=2)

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
# 18. PUBLICACIONES / REDES SOCIALES (RF-17, Meta Graph API)
# =====================================================================
def gen_publicaciones():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Publicaciones y contenidos", "Programación de publicaciones vía Meta Graph API · RF-17")
    sidebar(d, active=None)
    sx = 280; cw = W - sx - 40
    # tarjeta estado de integración Meta
    rect(d, sx, 100, cw, 80, C["surface"], radius=14, outline=C["border"], ow=1)
    rect(d, sx+20, 116, 12, 48, C["success"])
    text(d, sx+48, 118, "Meta Graph API", F_B, C["text"])
    text(d, sx+48, 140, "Conectado · Página: Cetpro TEC DATA", F_S, C["text_m"])
    text(d, sx+cw-150, 118, "Próxima publicación: 20/12/2026 10:00", F_S, C["text_m"], anchor="ra")
    text(d, sx+cw-150, 138, "2 publicaciones pendientes", F_XS, C["text_s"], anchor="ra")
    # formulario nueva publicación
    text(d, sx, 200, "Nueva publicación", F_ST, C["text"])
    fy = 228
    col_w = (cw - 20)//2
    def campo(x, y, label, placeholder, h=48, wdt=None):
        wdt = wdt or col_w
        text(d, x, y, label, F_S, C["text_m"])
        rect(d, x, y+20, wdt, h, C["muted"], radius=10, outline=C["border"], ow=1)
        text(d, x+14, y+20+h//2, placeholder, F_R, C["text_m"], anchor="la")
        return y + 20 + h + 20
    y = fy
    y = campo(sx, y, "Texto de la publicación", "Descubre las oportunidades del oro y Bitcoin esta semana…", h=72)
    y2 = campo(sx+col_w+20, fy, "Fecha y hora", "20/12/2026 10:00")
    y2 = campo(sx+col_w+20, y2, "Canal", "Facebook · Página Cetpro TEC DATA")
    # adjunto multimedia
    rect(d, sx+col_w+20, y2+10, col_w, 110, C["muted"], radius=12)
    icon_placeholder(d, sx+col_w+40, y2+28, 40, C["text_m"], "play")
    text(d, sx+col_w+90, y2+26, "Agregar video o imagen", F_S, C["text"])
    text(d, sx+col_w+90, y2+46, "MP4 · JPG · PNG · Máx. 100 MB", F_XS, C["text_m"])
    # botón programar
    by = y + 20
    rect(d, sx, by, 200, 48, C["primary"], radius=12)
    text_c(d, sx+100, by+24, "Programar publicación", F_B, C["surface"])
    # lista de publicaciones programadas
    gy = by + 70
    rect(d, sx, gy, cw, 260, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Publicaciones programadas", F_B, C["text"])
    cols = ["Contenido", "Canal", "Fecha", "Estado"]
    cxs = [sx+24, sx+300, sx+460, sx+600]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    pubs = [
        ("Oportunidades de inversión Q4 2026", "Facebook", "20/12/2026 10:00", "Programada"),
        ("Análisis del precio del oro", "Facebook", "22/12/2026 09:00", "Programada"),
        ("Cartera modelo: rentabilidad noviembre", "Facebook", "18/12/2026 14:00", "Publicada"),
    ]
    py_ = cy_ + 32
    row_h = 44
    for i, p in enumerate(pubs):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=8)
        text(d, sx+40, py_+row_h//2, p[0], F_R, C["text"], anchor="la")
        text(d, cxs[1], py_+row_h//2, p[1], F_R, C["text_m"], anchor="la")
        text(d, cxs[2], py_+row_h//2, p[2], F_R, C["text_m"], anchor="la")
        est_col = C["success_l"] if p[3]=="Publicada" else C["primary_l"]
        est_txt = C["success"] if p[3]=="Publicada" else C["primary"]
        pill(d, cxs[3]-20, py_+row_h//2-10, 90, 22, est_col, p[3], est_txt, F_XS)
        py_ += row_h + 8
    footer(d, W, H)
    save(img, "18_publicaciones_meta.png")

# =====================================================================
# 19. BANDEJA DE NOTIFICACIONES (RF-13)
# =====================================================================
def gen_notificaciones():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Notificaciones", "Bandeja interna de notificaciones y alertas · RF-13")
    sidebar(d, active="alertas")
    sx = 280; cw = W - sx - 40
    # filtro y contador
    rect(d, sx, 100, cw, 52, C["surface"], radius=12, outline=C["border"], ow=1)
    text(d, sx+20, 116, "Todas · Leídas · No leídas  ·  3 sin leer", F_S, C["text_m"])
    rect(d, sx+cw-150, 106, 130, 40, C["primary"], radius=10)
    text_c(d, sx+cw-85, 126, "Marcar todo leído", F_B, C["surface"])
    # lista de notificaciones
    gy = 170
    rect(d, sx, gy, cw, 520, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Notificaciones recientes", F_B, C["text"])
    nots = [
        ("Alerta disparada: XAU/USD", "El oro superó +1% en 24h. Revisa tu posición.", "10:14 h", False, C["danger"]),
        ("Cartera valorada", "Valoración diaria disponible: +6,2 % YTD.", "09:32 h", True, C["success"]),
        ("Publicación programada", "Tu contenido se publicará hoy a las 10:00.", "08:45 h", False, C["primary"]),
        ("Nuevo cliente", "María Gabriela Rojas ha completado su KYC.", "18/12/2026", True, C["text_m"]),
        ("Integración desconectada", "Twelve Data requiere credenciales válidas.", "17/12/2026", False, C["warning"]),
        ("Informe generado", "Estado de cartera Q4 listo para descargar.", "16/12/2026", True, C["text_m"]),
    ]
    cy_ = gy + 60
    for i, (titulo, cuerpo, hora, leida, col) in enumerate(nots):
        bgc = C["surface"] if leida else C["primary_l"]
        rect(d, sx+20, cy_, cw-40, 72, bgc, radius=10)
        rect(d, sx+20, cy_, 6, 72, col)
        icon_placeholder(d, sx+42, cy_+24, 28, col, "bell")
        text(d, sx+84, cy_+14, titulo, F_B, C["text"], anchor="la")
        text(d, sx+84, cy_+34, cuerpo, F_XS, C["text_m"], anchor="la")
        text(d, sx+cw-100, cy_+14, hora, F_S, C["text_s"], anchor="ra")
        if not leida:
            d.ellipse([sx+cw-50, cy_+36, sx+cw-34, cy_+52], fill=col)
        cy_ += 80
    footer(d, W, H)
    save(img, "19_notificaciones.png")

# =====================================================================
# 20. CONFIGURACIÓN DE INTEGRACIONES (RF-19)
# =====================================================================
def gen_integraciones():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Integraciones y secretos", "Configuración de proveedores y credenciales · RF-19")
    sidebar(d, active="admin")
    sx = 280; cw = W - sx - 40
    # aviso secreto
    rect(d, sx, 100, cw, 56, C["warning_l"], radius=10)
    icon_placeholder(d, sx+16, 113, 20, C["warning"], "shield")
    text(d, sx+46, 109, "Los secretos se almacenan en Supabase project secrets y nunca se envían al navegador.", F_S, C["warning"], anchor="la")
    # tabla de integraciones
    gy = 170
    rect(d, sx, gy, cw, 520, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Proveedores conectados", F_B, C["text"])
    cols = ["Proveedor", "Tipo", "Estado", "Última sincronización", "Acción"]
    cxs = [sx+24, sx+220, sx+380, sx+560, sx+740]
    cy_ = gy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    ints = [
        ("Supabase", "Backend / Auth", "Conectada", "19/12/2026 10:00", C["success"]),
        ("Gold API", "Datos de mercado", "Conectada", "19/12/2026 09:58", C["success"]),
        ("Binance WS", "Datos cripto (tiempo real)", "Conectada", "19/12/2026 09:59", C["success"]),
        ("Twelve Data", "Datos de mercado", "Sin credenciales", "—", C["text_m"]),
        ("Alpha Vantage", "Datos fundamentales", "Sin credenciales", "—", C["text_m"]),
        ("Meta Graph API", "Redes sociales", "Configurada", "18/12/2026 16:20", C["primary"]),
    ]
    py_ = cy_ + 32
    row_h = 52
    for i, ins in enumerate(ints):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=8)
        nom, tipo, estado, sync, col = ins
        text(d, sx+40, py_+14, nom, F_B, C["text"], anchor="la")
        text(d, sx+40, py_+34, tipo, F_XS, C["text_m"], anchor="la")
        est_col = C["success_l"] if estado=="Conectada" or estado=="Configurada" else C["surface"]
        est_txt = C["success"] if estado=="Conectada" or estado=="Configurada" else C["text_m"]
        pill(d, cxs[2]-20, py_+row_h//2-12, 100, 24, est_col, estado, est_txt, F_XS)
        text(d, cxs[3], py_+row_h//2, sync, F_R, C["text_m"], anchor="la")
        btn_txt = "Configurar" if estado=="Sin credenciales" else ("Rotar" if nom=="Supabase" else "Ver")
        rect(d, cxs[4], py_+row_h//2-14, 70, 30, C["primary_l"], radius=6)
        text_c(d, cxs[4]+35, py_+row_h//2+1, btn_txt, F_XS, C["primary"])
        py_ += row_h + 10
    footer(d, W, H)
    save(img, "20_integraciones_secretos.png")

# =====================================================================
# 21. DETALLE DE CLIENTE (CRM drill-down)
# =====================================================================
def gen_detalle_cliente():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "María Gabriela Rojas", "Detalle de cliente y cartera asociada · CRM")
    sidebar(d, active="clientes")
    sx = 280; cw = W - sx - 40
    # header cliente
    rect(d, sx, 100, cw, 110, C["surface"], radius=16, outline=C["border"], ow=1)
    rect(d, sx+24, 120, 64, 64, C["primary_l"], radius=16)
    icon_placeholder(d, sx+36, 132, 40, C["primary"], "user")
    text(d, sx+104, 124, "María Gabriela Rojas", F_B, C["text"])
    text(d, sx+104, 148, "m.rojas@tecdata.com · +506 0000 0000", F_S, C["text_m"])
    text(d, sx+104, 170, "Costa Rica · Miembro desde 18/12/2026", F_XS, C["text_s"])
    pill(d, sx+cw-150, 128, 110, 30, C["success_l"], "Cliente activo", C["success"], F_S)
    # KPIs cliente
    sw = (cw - 3*20)//4
    metrics = [
        ("Valor de cartera", "USD 42.000,00", "+4,2 % mes", C["success"]),
        ("Posiciones", "8", "activos distintos", C["primary"]),
        ("Riesgo", "Moderado", "perfil asignado", C["warning"]),
        ("Último contacto", "18/12/2026", "reunión de seguimiento", C["text_m"]),
    ]
    my = 230
    mx = sx
    for title, val, sub, ac in metrics:
        card(d, mx, my, sw, 100, title, val, sub, ac)
        mx += sw + 20
    # acciones rápidas
    text(d, sx, 350, "Acciones rápidas", F_ST, C["text"])
    ay = 378
    accs = [("Asignar cartera", C["primary"]), ("Enviar reporte", C["success"]), ("Programar llamada", C["warning"]), ("Editar perfil", C["text_m"])]
    ax = sx
    for nom, ac in accs:
        rect(d, ax, ay, 150, 40, C["surface"], radius=10, outline=C["border"], ow=1)
        text_c(d, ax+75, ay+20, nom, F_S, ac)
        ax += 160
    # historial de interacciones
    text(d, sx, 440, "Historial de interacciones", F_ST, C["text"])
    hy = 468
    rect(d, sx, hy, cw, 220, C["surface"], radius=16, outline=C["border"], ow=1)
    cols = ["Fecha", "Tipo", "Asunto", "Usuario", "Nota"]
    cxs = [sx+24, sx+140, sx+260, sx+420, sx+560]
    cy_ = hy + 60
    for i, col in enumerate(cols):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["border"], width=1)
    hist = [
        ("18/12/2026", "Llamada", "Seguimiento de cartera", "M. García", "Interesada en metales preciosos"),
        ("17/12/2026", "Email", "Envío de reporte mensual", "Sistema", "PDF entregado correctamente"),
        ("15/12/2026", "Reunión", "Apertura de cuenta", "A. López", "KYC completado y verificado"),
    ]
    py_ = cy_ + 32
    row_h = 40
    for i, h_ in enumerate(hist):
        bgc = C["muted"] if i%2==0 else C["surface"]
        rect(d, sx+20, py_, cw-40, row_h, bgc, radius=8)
        text(d, sx+40, py_+row_h//2, h_[0], F_R, C["text_m"], anchor="la")
        text(d, cxs[1], py_+row_h//2, h_[1], F_R, C["text"], anchor="la")
        text(d, cxs[2], py_+row_h//2, h_[2], F_R, C["text"], anchor="la")
        text(d, cxs[3], py_+row_h//2, h_[3], F_R, C["text_m"], anchor="la")
        text(d, cxs[4], py_+row_h//2, h_[4], F_XS, C["text_s"], anchor="la")
        py_ += row_h + 6
    footer(d, W, H)
    save(img, "21_detalle_cliente.png")

# =====================================================================
# 22. ESTADO DE FUENTES DE MERCADO (RF-11)
# =====================================================================
def gen_fuentes():
    img, d = new_canvas(W, H)
    rect(d, 0, 0, W, H, C["bg"])
    header(d, "Estado de fuentes de mercado", "Conectividad y latencia de proveedores de datos · RF-11")
    sidebar(d, active=None)
    sx = 280; cw = W - sx - 40
    # resumen general
    rect(d, sx, 100, cw, 70, C["surface"], radius=12, outline=C["border"], ow=1)
    text(d, sx+24, 116, "Estado general", F_S, C["text_m"])
    text(d, sx+24, 136, "5 de 6 fuentes operativas  ·  Última sincronización: hace 2 min", F_B, C["text"])
    # tarjetas por proveedor
    gy = 190
    rect(d, sx, gy, cw, 480, C["surface"], radius=16, outline=C["border"], ow=1)
    text(d, sx+24, gy+24, "Detalle de proveedores", F_B, C["text"])
    provs = [
        ("Supabase", "Backend y autenticación", "Operativa", "12 ms", C["success"], "JWT + RLS"),
        ("Gold API", "Metales y materias primas", "Operativa", "828 ms", C["success"], "XAU, XAG, WTI, HG"),
        ("Binance WS", "Criptomonedas (tiempo real)", "Operativa", "708 ms", C["success"], "BTC/USDT"),
        ("Twelve Data", "Acciones y divisas", "Sin credenciales", "—", C["text_m"], "Requiere plan business"),
        ("Alpha Vantage", "Datos fundamentales", "Sin credenciales", "—", C["text_m"], "Límite gratuito alcanzado"),
        ("Meta Graph API", "Redes sociales", "Configurada", "1,2 s", C["primary"], "Publicaciones programadas"),
    ]
    py_ = gy + 60
    row_h = 62
    for prov in provs:
        nom, tipo, estado, lat, col, detalle = prov
        rect(d, sx+20, py_, cw-40, row_h, C["muted"], radius=10)
        # barra de estado a la izquierda
        rect(d, sx+20, py_, 6, row_h, col)
        text(d, sx+40, py_+14, nom, F_B, C["text"], anchor="la")
        text(d, sx+40, py_+34, tipo, F_XS, C["text_m"], anchor="la")
        text(d, sx+cw-300, py_+14, estado, F_R, col if estado!="Sin credenciales" else C["text_m"], anchor="ra")
        text(d, sx+cw-300, py_+34, lat, F_XS, C["text_s"], anchor="ra")
        text(d, sx+cw-150, py_+row_h//2, detalle, F_XS, C["text_s"], anchor="ra")
        py_ += row_h + 10
    footer(d, W, H)
    save(img, "22_estado_fuentes.png")

# =====================================================================
# 23. MODO OSCURO (tema oscuro)
# =====================================================================
def gen_modo_oscuro():
    img, d = new_canvas(W, H, C["dark_bg"])
    user = "M. García · Gestor"
    # header oscuro
    rect(d, 0, 0, W, 72, C["dark_surf"])
    rect(d, 0, 72, W, 1, C["dark_bord"])
    rect(d, 28, 20, 34, 32, C["primary"], radius=6)
    text(d, 70, 36, "TEC DATA", F_B, C["dark_text"])
    text(d, 70, 54, "Gestión Integral de Activos", F_XS, C["text_s"])
    bx = W//2 - 200
    rect(d, bx, 22, 400, 36, C["dark_bg"], radius=10, outline=C["dark_bord"], ow=1)
    icon_placeholder(d, bx+12, 28, 16, C["text_m"], "search")
    text(d, bx+40, 40, "Buscar clientes, activos y movimientos…", F_S, C["text_s"])
    rect(d, W-150, 20, 122, 32, C["primary_l"], radius=8)
    text_c(d, W-89, 36, "Nuevo", F_S, C["primary"])
    ux = W-56
    rect(d, ux-26, 19, 46, 46, C["dark_surf"], radius=22, outline=C["dark_bord"], ow=1)
    icon_placeholder(d, ux-14, 27, 20, C["primary"], "user")
    text(d, ux+4, 62, user, F_XS, C["text_s"], anchor="ma")
    # sidebar oscuro
    rect(d, 0, 72, 260, H-72, C["dark_surf"])
    rect(d, 260, 72, 1, H-72, C["dark_bord"])
    yy = 102
    items = [("dashboard","Panel de mercado","layout"), ("carteras","Carteras","user"), ("alertas","Alertas","bell")]
    for key, label, kind in items:
        act = (key=="dashboard")
        rect(d, 20, yy, 220, 52, C["primary_l"] if act else C["dark_bg"], radius=10)
        if act:
            rect(d, 20, yy, 4, 52, C["primary"])
        icon_placeholder(d, 34, yy+14, 24, C["primary"] if act else C["text_s"], kind)
        text(d, 70, yy+26, label, F_B if act else F_R, C["dark_text"] if act else C["text_s"])
        yy += 62
    sx = 280; cw = W - sx - 40
    # tarjeta modo oscuro
    rect(d, sx, 100, cw, 340, C["dark_surf"], radius=16, outline=C["dark_bord"], ow=1)
    text(d, sx+24, 120, "Tema de interfaz: Oscuro", F_ST, C["dark_text"])
    text(d, sx+24, 146, "La aplicación admite modo claro y oscuro. Las mismas clases Tailwind se aplican con variantes dark:.",
        F_XS, C["text_s"])
    ejemplos = [
        ("bg-slate-50", "bg-slate-900", "Fondo general"),
        ("text-slate-900", "text-slate-100", "Texto primario"),
        ("border-slate-200", "border-slate-700", "Bordes de tarjetas"),
        ("bg-white", "bg-slate-800", "Superficie de tarjetas"),
        ("text-blue-600", "text-blue-400", "Acento primario en oscuro"),
    ]
    ey = 180
    cols_e = [("Clase claro", "Clase oscuro", "Elemento")]
    cx_ = sx+24
    cxs = [cx_, cx_+260, cx_+520]
    cy_ = ey
    for i, col in enumerate(cols_e[0]):
        text(d, cxs[i], cy_, col, F_S, C["text_s"])
    d.line([sx+20, cy_+20, sx+cw-20, cy_+20], fill=C["dark_bord"], width=1)
    py_ = cy_ + 32
    row_h = 40
    for claro, oscuro, elem in ejemplos:
        rect(d, sx+20, py_, cw-40, row_h, C["dark_bg"], radius=8)
        text(d, sx+40, py_+row_h//2, claro, F_R, C["text_m"], anchor="la")
        text(d, cxs[1], py_+row_h//2, oscuro, F_R, C["primary"], anchor="la")
        text(d, cxs[2], py_+row_h//2, elem, F_R, C["text_s"], anchor="la")
        py_ += row_h + 8
    # preview tarjeta en oscuro
    py2 = py_ + 30
    rect(d, sx, py2, cw, 160, C["dark_surf"], radius=16, outline=C["dark_bord"], ow=1)
    text(d, sx+24, py2+20, "Vista previa: tarjeta de activo en modo oscuro", F_S, C["text_s"])
    rect(d, sx+24, py2+48, 200, 80, C["dark_bg"], radius=10)
    text(d, sx+40, py2+60, "XAU/USD", F_B, C["dark_text"])
    text(d, sx+40, py2+82, "3.657,75", F_NUM, C["primary"])
    text(d, sx+130, py2+60, "▲ +0,27%", F_S, C["success"], anchor="ra")
    footer(d, W, H)
    save(img, "23_modo_oscuro.png")

# ---------- Ejecutar ----------
gen_publicaciones()
gen_notificaciones()
gen_integraciones()
gen_detalle_cliente()
gen_fuentes()
gen_modo_oscuro()
print("\nNuevas imágenes generadas en:", OUT)
