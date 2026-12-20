# -*- coding: utf-8 -*-
"""Renderiza pantallazos de la SPA Tec Data (estilo minimalista,responsive)."""
import math
import os
import random
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "pantallazos")
os.makedirs(OUT, exist_ok=True)

REG = "/System/Library/Fonts/SFNS.ttf"
BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
MONO = "/System/Library/Fonts/SFNSMono.ttf"

BG = (248, 250, 252)
WHITE = (255, 255, 255)
NAVY = (15, 23, 42)
NAVY2 = (30, 41, 59)
GOLD = (192, 138, 30)
GOLD_L = (254, 243, 214)
TEAL = (15, 118, 110)
TEAL_L = (227, 246, 243)
GREEN = (22, 163, 74)
GREEN_L = (230, 250, 238)
RED = (220, 38, 38)
RED_L = (254, 235, 235)
TEXT = (30, 41, 59)
MUTED = (100, 116, 139)
BORDER = (226, 232, 240)
PALE = (241, 245, 249)


class C:
    def __init__(self, w, h, scale=2, bg=BG):
        self.w, self.h, self.s = w, h, scale
        self.img = Image.new("RGB", (w * scale, h * scale), bg)
        self.d = ImageDraw.Draw(self.img)
        self.cache = {}

    def f(self, size, bold=False, mono=False):
        key = (size, bold, mono)
        if key not in self.cache:
            path = MONO if mono else (BOLD if bold else REG)
            self.cache[key] = ImageFont.truetype(path, int(size * self.s))
        return self.cache[key]

    def box(self, x, y, w, h, fill=WHITE, r=0, outline=None, ow=1):
        s = self.s
        rect = [int(x*s), int(y*s), int((x+w)*s), int((y+h)*s)]
        if r:
            self.d.rounded_rectangle(rect, radius=int(r*s), fill=fill, outline=outline, width=int(ow*s))
        else:
            self.d.rectangle(rect, fill=fill, outline=outline, width=int(ow*s))

    def txt(self, x, y, text, size=12, fill=TEXT, bold=False, mono=False, anchor="lt"):
        self.d.text((int(x*self.s), int(y*self.s)), text, font=self.f(size, bold, mono), fill=fill, anchor=anchor)

    def line(self, pts, fill=BORDER, width=1, joint="curve"):
        self.d.line([(int(x*self.s), int(y*self.s)) for x, y in pts], fill=fill, width=int(width*self.s), joint=joint)

    def circle(self, x, y, r, fill=None, outline=None, width=1):
        s = self.s
        self.d.ellipse([int((x-r)*s), int((y-r)*s), int((x+r)*s), int((y+r)*s)], fill=fill, outline=outline, width=int(width*s))

    def save(self, name):
        im = self.img.resize((self.w, self.h), Image.Resampling.LANCZOS)
        im.save(os.path.join(OUT, name), optimize=True)
        print("OK", name)


def icon(c, name, x, y, color=MUTED, size=16):
    """Iconos SVG simples estilo Lucide (trazo 1.6)."""
    s = size / 16.0
    def P(pts): c.line([(x+px*s, y+py*s) for px, py in pts], fill=color, width=1.6)
    if name == "home":
        P([(2,7),(8,2),(14,7)]); P([(4,6),(4,13),(12,13),(12,6)])
    elif name == "grid":
        for a in (2, 9):
            for b in (2, 9):
                c.box(x+a*s, y+b*s, 5*s, 5*s, fill=None, r=1*s, outline=color, ow=1.4)
    elif name == "users":
        c.circle(x+6*s, y+5*s, 2.7*s, outline=color, width=1.5)
        P([(1,14),(1,11),(4,9),(8,9),(11,11),(11,14)])
    elif name == "wallet":
        c.box(x+1*s, y+4*s, 14*s, 9*s, fill=None, r=2*s, outline=color, ow=1.5)
        P([(1,6),(15,6)]); c.circle(x+12*s, y+10*s, 1.1*s, fill=color)
    elif name == "chart":
        P([(2,14),(2,2)]); P([(2,14),(14,14)]); P([(4,10),(7,7),(10,9),(13,4)])
    elif name == "bell":
        P([(3,11),(3,7),(5,5),(5,3),(11,3),(11,5),(13,7),(13,11),(15,13),(1,13)])
        P([(6,15),(10,15)])
    elif name == "settings":
        c.circle(x+8*s, y+8*s, 3*s, outline=color, width=1.5)
        for a in range(0, 360, 45):
            r = math.radians(a)
            P([(x+(8+5*math.cos(r))*s, y+(8+5*math.sin(r))*s),
               (x+(8+7*math.cos(r))*s, y+(8+7*math.sin(r))*s)])
    elif name == "search":
        c.circle(x+7*s, y+7*s, 5*s, outline=color, width=1.5); P([(11,11),(15,15)])
    elif name == "plus":
        P([(8,2),(8,14)]); P([(2,8),(14,8)])
    elif name == "download":
        P([(8,2),(8,11)]); P([(4,8),(8,12),(12,8)]); P([(2,14),(14,14)])
    elif name == "up":
        P([(8,13),(8,3)]); P([(4,7),(8,3),(12,7)])
    elif name == "down":
        P([(8,3),(8,13)]); P([(4,9),(8,13),(12,9)])
    elif name == "lock":
        c.box(x+3*s, y+7*s, 10*s, 7*s, fill=None, r=1.5*s, outline=color, ow=1.5)
        P([(5,7),(5,5),(6,3),(10,3),(11,5),(11,7)])
    elif name == "shield":
        P([(8,2),(14,4),(14,8),(12,12),(8,15),(4,12),(2,8),(2,4)]); P([(5,8),(7,10),(11,6)])
    elif name == "check":
        P([(3,8),(6,11),(13,4)])
    elif name == "x":
        P([(4,4),(12,12)]); P([(12,4),(4,12)])
    elif name == "chevron":
        P([(6,4),(11,8),(6,12)])
    elif name == "filter":
        P([(2,4),(14,4)]); P([(4,8),(12,8)]); P([(6,12),(10,12)])
    elif name == "calendar":
        c.box(x+2*s, y+3*s, 12*s, 11*s, fill=None, r=1.5*s, outline=color, ow=1.5)
        P([(2,6),(14,6)]); P([(5,2),(5,5)]); P([(11,2),(11,5)])
    elif name == "mail":
        c.box(x+1*s, y+3*s, 14*s, 10*s, fill=None, r=1.5*s, outline=color, ow=1.5)
        P([(2,4),(8,9),(14,4)])
    elif name == "logout":
        P([(7,3),(3,3),(3,13),(7,13)]); P([(6,8),(14,8)]); P([(11,5),(14,8),(11,11)])
    elif name == "settings2":
        P([(2,4),(14,4)]); P([(2,12),(14,12)]); c.circle(x+6*s,y+4*s,1.8*s,fill=WHITE,outline=color,width=1.4); c.circle(x+11*s,y+12*s,1.8*s,fill=WHITE,outline=color,width=1.4)
    elif name == "file":
        P([(4,2),(10,2),(13,5),(13,14),(3,14),(3,2)]); P([(10,2),(10,5),(13,5)])
    elif name == "clock":
        c.circle(x+8*s,y+8*s,6*s,outline=color,width=1.5); P([(8,4),(8,8),(11,10)])


def badge(c, x, y, text, kind="green"):
    pal = {"green": (GREEN_L, GREEN), "red": (RED_L, RED), "gold": (GOLD_L, GOLD),
           "teal": (TEAL_L, TEAL), "gray": (PALE, MUTED)}
    bg, fg = pal[kind]
    w = 12 + len(text) * 6.3
    c.box(x, y, w, 19, fill=bg, r=9)
    c.txt(x+w/2, y+9.5, text, 9.2, fg, bold=True, anchor="mm")
    return w


def button(c, x, y, w, text, kind="primary", h=34, icon_name=None):
    if kind == "primary": bg, fg = NAVY, WHITE
    elif kind == "gold": bg, fg = GOLD, WHITE
    elif kind == "ghost": bg, fg = WHITE, TEXT
    else: bg, fg = TEAL, WHITE
    c.box(x, y, w, h, fill=bg, r=7)
    ix = x + 11
    if icon_name:
        icon(c, icon_name, ix, y + (h-16)/2, fg, 14); ix += 20
    c.txt(ix, y+h/2, text, 10.5, fg, bold=True, anchor="lm")
    return x+w


def inputbox(c, x, y, w, label, value, h=42, icon_name=None):
    c.txt(x, y, label, 10.5, TEXT, bold=True)
    yy = y + 17
    c.box(x, yy, w, h, fill=WHITE, r=7, outline=BORDER, ow=1)
    if icon_name:
        icon(c, icon_name, x+10, yy+(h-16)/2, MUTED, 14)
    c.txt(x+12 if not icon_name else x+34, yy+h/2, value, 11.5, TEXT if value else MUTED, anchor="lm")


def card(c, x, y, w, h, shadow=True):
    c.box(x+1, y+2, w, h, fill=(232, 236, 242), r=10)
    c.box(x, y, w, h, fill=WHITE, r=10, outline=BORDER, ow=1)


def spark(c, x, y, w, h, vals, color=TEAL, fill=False):
    lo, hi = min(vals), max(vals)
    rng = max(hi-lo, 1e-6)
    pts = [(x+i*w/(len(vals)-1), y+h-(v-lo)/rng*h) for i, v in enumerate(vals)]
    if fill:
        c.line(pts + [(x+w, y+h), (x, y+h)], fill=GOLD_L, width=1)
    c.line(pts, fill=color, width=1.8)


def candles(c, x, y, w, h, n=46, seed=7):
    rnd = random.Random(seed)
    price = 100.0
    data = []
    for _ in range(n):
        o = price
        cl = o + (rnd.random()-0.48)*4.2
        hi = max(o, cl) + rnd.random()*2.6
        lo = min(o, cl) - rnd.random()*2.6
        data.append((o, hi, lo, cl)); price = cl
    lo = min(d[2] for d in data); hi = max(d[1] for d in data)
    rng = hi-lo
    def Y(v): return y + h - (v-lo)/rng*h
    for g in range(5):
        gy = y + g*h/4
        c.line([(x,gy),(x+w,gy)], fill=(241,245,249), width=1)
    bw = w/n*0.58
    for i, (o, hh, ll, cl) in enumerate(data):
        cx = x + i*w/n + w/n/2
        col = GREEN if cl >= o else RED
        c.line([(cx,Y(hh)),(cx,Y(ll))], fill=col, width=1.3)
        y1, y2 = Y(max(o,cl)), Y(min(o,cl))
        c.box(cx-bw/2, y1, bw, max(1.6, y2-y1), fill=col)
    c.txt(x, y+h+7, "09:30", 9, MUTED)
    c.txt(x+w/2-12, y+h+7, "13:00", 9, MUTED)
    c.txt(x+w-34, y+h+7, "16:00", 9, MUTED)
    return data[-1][3]


def donut(c, x, y, r, parts, labels=True):
    start = -90
    for frac, color, label in parts:
        end = start + frac*360
        c.d.pieslice([int((x-r)*c.s), int((y-r)*c.s), int((x+r)*c.s), int((y+r)*c.s)],
                     start=start, end=end, fill=color)
        start = end
    c.circle(x, y, r*0.58, fill=WHITE)
    if labels:
        c.txt(x, y-7, "TOTAL", 8.5, MUTED, bold=True, anchor="mm")
        c.txt(x, y+9, "USD 503.324", 10, NAVY, bold=True, anchor="mm")


def shell(c, active, title, subtitle="", user="M. Rodríguez · Gestora"):
    """Barra lateral + cabecera. Devuelve (x, y, w, h) del área de contenido."""
    c.box(0, 0, 232, c.h, fill=NAVY)
    c.box(18, 24, 34, 34, fill=GOLD, r=8)
    c.txt(35, 41, "T", 20, WHITE, bold=True, anchor="mm")
    c.txt(62, 30, "TEC DATA", 13, WHITE, bold=True)
    c.txt(62, 46, "Gestión de activos", 8.5, (148, 163, 184))
    c.txt(20, 96, "MENÚ", 9, (100, 116, 139), bold=True)
    items = [("home", "Panel", "dashboard"), ("chart", "Mercado", "mercado"),
             ("users", "Clientes", "clientes"), ("wallet", "Carteras", "carteras"),
             ("file", "Reportes", "reportes"), ("bell", "Alertas", "alertas"),
             ("shield", "Auditoría", "auditoria"), ("settings", "Ajustes", "ajustes")]
    yy = 112
    for ic, label, key in items:
        sel = key == active
        if sel:
            c.box(12, yy-3, 208, 34, fill=NAVY2, r=7)
            c.box(12, yy-3, 3, 34, fill=GOLD, r=1)
        icon(c, ic, 24, yy+5, GOLD if sel else (148, 163, 184), 16)
        c.txt(50, yy+13, label, 11.5, WHITE if sel else (148, 163, 184), bold=sel)
        yy += 42
    c.line([(18, c.h-78),(214, c.h-78)], fill=(51,65,85), width=1)
    c.circle(31, c.h-46, 14, fill=GOLD)
    c.txt(31, c.h-46, "MR", 9, WHITE, bold=True, anchor="mm")
    c.txt(52, c.h-54, user.split(" · ")[0], 10.5, WHITE, bold=True)
    c.txt(52, c.h-40, user.split(" · ")[1] if " · " in user else "Usuario", 9, (148,163,184))
    icon(c, "logout", 202, c.h-52, (148,163,184), 15)

    c.box(232, 0, c.w-232, 66, fill=WHITE)
    c.line([(232, 66),(c.w, 66)], fill=BORDER, width=1)
    c.txt(256, 18, title, 19, NAVY, bold=True)
    if subtitle:
        c.txt(256, 44, subtitle, 10.5, MUTED)
    icon(c, "search", c.w-250, 25, MUTED, 17)
    c.txt(c.w-226, 33, "Buscar…", 10.5, MUTED)
    c.box(c.w-140, 15, 1, 36, fill=BORDER)
    icon(c, "bell", c.w-112, 24, MUTED, 17)
    c.circle(c.w-105, 21, 3.5, fill=RED)
    c.circle(c.w-52, 33, 16, fill=TEAL_L)
    c.txt(c.w-52, 33, "MR", 9, TEAL, bold=True, anchor="mm")
    return (256, 86, c.w-232-48, c.h-86-28)


# ---------------------------------------------------------------------------
# 01 Login
# ---------------------------------------------------------------------------
def s01():
    c = C(1440, 900, bg=WHITE)
    c.box(0, 0, 620, c.h, fill=NAVY)
    for gx in range(40, 620, 40):
        c.line([(gx,0),(gx,c.h)], fill=(30,41,59), width=1)
    for gy in range(40, c.h, 40):
        c.line([(0,gy),(620,gy)], fill=(30,41,59), width=1)
    c.box(60, 60, 34, 34, fill=GOLD, r=8)
    c.txt(77, 77, "T", 19, WHITE, bold=True, anchor="mm")
    c.txt(104, 68, "TEC DATA", 13, WHITE, bold=True)
    c.txt(60, 190, "Gestión integral", 32, WHITE, bold=True)
    c.txt(60, 236, "de activos financieros", 32, GOLD, bold=True)
    c.box(60, 300, 60, 3, fill=GOLD)
    c.txt(60, 330, "Carteras, cotizaciones y clientes en una sola vista.", 12, (203,213,225))
    c.txt(60, 354, "Segura, determinista y diseñada para gestores.", 12, (203,213,225))
    spark(c, 60, 430, 500, 130, [10,14,12,18,16,22,20,26,24,30,28,34,32,38,36,44], GOLD, True)
    c.txt(60, 600, "DATOS EN VIVO", 10, GOLD, bold=True)
    c.txt(60, 622, "14 activos  ·  4 fuentes  ·  99,5% disponibilidad", 11, (203,213,225))
    c.txt(60, 830, "© 2026 Tec Data · Uso interno", 10, (100,116,139))

    c.txt(760, 250, "Bienvenido de nuevo", 27, NAVY, bold=True)
    c.txt(760, 292, "Ingresa tus credenciales para continuar", 12, MUTED)
    inputbox(c, 760, 340, 440, "Correo electrónico", "nombre@tecdata.pe", 44, "mail")
    inputbox(c, 760, 424, 440, "Contraseña", "••••••••••••", 44, "lock")
    c.txt(760, 492, "¿Olvidaste tu contraseña?", 11, TEAL, bold=True)
    c.box(760, 526, 16, 16, fill=TEAL, r=3)
    c.txt(782, 529, "Recordar sesión", 10.5, TEXT)
    button(c, 760, 566, 440, "Iniciar sesión", "primary", 46)
    c.line([(760, 650),(1200,650)], fill=BORDER, width=1)
    c.txt(980, 668, "o continúa con", 10, MUTED, anchor="mm")
    c.box(760, 694, 440, 42, fill=WHITE, r=7, outline=BORDER)
    c.txt(980, 715, "SSO corporativo (SAML)", 11, TEXT, bold=True, anchor="mm")
    c.box(760, 790, 440, 48, fill=TEAL_L, r=8)
    icon(c, "shield", 776, 803, TEAL, 16)
    c.txt(804, 807, "Protegido con MFA y cifrado TLS", 10.5, TEAL, bold=True)
    c.save("01_login.png")


# ---------------------------------------------------------------------------
# 02 MFA
# ---------------------------------------------------------------------------
def s02():
    c = C(1440, 900, bg=BG)
    c.box(470, 170, 500, 560, fill=WHITE, r=16, outline=BORDER)
    c.box(670, 210, 100, 100, fill=TEAL_L, r=50)
    icon(c, "lock", 712, 246, TEAL, 34)
    c.txt(720, 334, "Verificación en dos pasos", 21, NAVY, bold=True, anchor="mm")
    c.txt(720, 366, "Ingresa el código de 6 dígitos enviado a", 11, MUTED, anchor="mm")
    c.txt(720, 384, "tu aplicación de autenticación", 11, MUTED, anchor="mm")
    for i in range(6):
        x = 558 + i*56
        c.box(x, 418, 44, 56, fill=PALE, r=8, outline=TEAL if i < 3 else BORDER, ow=2)
        c.txt(x+22, 446, "8" if i < 3 else "", 22, NAVY, bold=True, anchor="mm")
    button(c, 558, 506, 324, "Verificar identidad", "teal", 44)
    c.txt(720, 574, "¿No recibiste el código?", 10.5, MUTED, anchor="mm")
    c.txt(720, 594, "Reenviar código", 11, TEAL, bold=True, anchor="mm")
    c.line([(510, 630),(930,630)], fill=BORDER)
    c.txt(720, 654, "Tec Data · Acceso seguro", 10, MUTED, anchor="mm")
    c.save("02_mfa.png")


# ---------------------------------------------------------------------------
# 03 Dashboard
# ---------------------------------------------------------------------------
def s03():
    c = C(1440, 900)
    x, y, w, h = shell(c, "dashboard", "Buenos días, Marcela", "Viernes, 19 de diciembre de 2026")
    kpis = [("ACTIVOS AL ALZA", "9 / 14", "+2 vs. ayer", GREEN),
            ("MAYOR SUBIDA", "+3,84%", "NVIDIA", GREEN),
            ("MAYOR BAJADA", "-1,12%", "Petróleo WTI", RED),
            ("VARIACIÓN MEDIA", "+1,27%", "14 activos", TEAL)]
    kw = (w-3*14)/4
    for i, (lab, val, det, col) in enumerate(kpis):
        kx = x+i*(kw+14)
        card(c, kx, y, kw, 96)
        c.txt(kx+16, y+16, lab, 9, MUTED, bold=True)
        c.txt(kx+16, y+38, val, 23, col, bold=True)
        c.txt(kx+16, y+70, det, 9.5, MUTED)
    cy = y+112
    card(c, x, cy, w*0.63, 356)
    c.txt(x+18, cy+16, "Gráfico de cotizaciones", 13, NAVY, bold=True)
    c.txt(x+18, cy+38, "Bitcoin · BTC/USD", 10, MUTED)
    for i, t in enumerate(["Velas", "Líneas", "Puntos"]):
        bx = x+w*0.63-230+i*72
        c.box(bx, cy+12, 66, 26, fill=NAVY if i==0 else PALE, r=5)
        c.txt(bx+33, cy+25, t, 9.5, WHITE if i==0 else MUTED, bold=True, anchor="mm")
    for i, t in enumerate(["Día","Semana","Mes","3M","1A","5A"]):
        bx = x+18+i*52
        c.box(bx, cy+52, 46, 24, fill=TEAL_L if i==2 else WHITE, r=5, outline=TEAL_L if i==2 else BORDER)
        c.txt(bx+23, cy+64, t, 8.8, TEAL if i==2 else MUTED, bold=(i==2), anchor="mm")
    candles(c, x+18, cy+92, w*0.63-40, 215)
    c.txt(x+18, cy+330, "USD 67.432,18   +2,41%", 12, GREEN, bold=True)
    ax = x+w*0.63+14
    aw = w-w*0.63-14
    card(c, ax, cy, aw, 356)
    c.txt(ax+16, cy+16, "Distribución de cartera", 12, NAVY, bold=True)
    donut(c, ax+aw/2, cy+150, 72, [(0.40,GOLD,""),(0.25,TEAL,""),(0.10,NAVY2,""),(0.15,(148,163,184),""),(0.10,RED,"")])
    for i,(lab,col) in enumerate([("Renta variable",GOLD),("Renta fija",TEAL),("Alternativos",NAVY2),("Materias primas",(148,163,184)),("Cripto",RED)]):
        yy = cy+250+(i//3)*20
        xx = ax+16+(i%3)*(aw/3)
        c.circle(xx+4, yy+5, 4, fill=col)
        c.txt(xx+13, yy, lab, 8.6, MUTED)
    ty = cy+372
    c.txt(x, ty, "Cotizaciones", 13, NAVY, bold=True)
    c.txt(x+w-90, ty+2, "Ver todas →", 10, TEAL, bold=True)
    assets = [("Oro","XAU/USD","$3.657,75","+0,27%",GOLD),("Bitcoin","BTC/USD","$67.432,18","+2,41%",(240,132,12)),
              ("S&P 500","SPX","5.346,89","+0,64%",(124,58,237)),("NVIDIA","NVDA","$121,68","+3,84%",GREEN),
              ("Apple","AAPL","$226,84","-0,32%",TEXT),("Petróleo","WTI","$78,36","-1,12%",(37,99,235))]
    cw = (w-3*12)/4
    for i,(nm,tk,pr,ch,col) in enumerate(assets):
        cx = x+(i%4)*(cw+12); cy2 = ty+26+(i//4)*116
        card(c, cx, cy2, cw, 104)
        c.circle(cx+22, cy2+22, 12, fill=col)
        c.txt(cx+22, cy2+22, nm[0], 10, WHITE, bold=True, anchor="mm")
        c.txt(cx+42, cy2+12, nm, 11, NAVY, bold=True)
        c.txt(cx+42, cy2+29, tk, 9, MUTED)
        c.txt(cx+16, cy2+54, pr, 15, NAVY, bold=True)
        c.txt(cx+cw-16, cy2+58, ch, 10, GREEN if "+" in ch else RED, bold=True, anchor="rt")
        spark(c, cx+16, cy2+78, cw-32, 18, [8,10,9,12,11,14,13,16], GREEN if "+" in ch else RED)
    c.save("03_dashboard.png")


# ---------------------------------------------------------------------------
# 04 Mercado
# ---------------------------------------------------------------------------
def s04():
    c = C(1440, 900)
    x, y, w, h = shell(c, "mercado", "Mercado", "Cotizaciones en vivo · 14 activos")
    c.box(x, y, w, 42, fill=WHITE, r=8, outline=BORDER)
    for i,t in enumerate(["Todos","Materias primas","Cripto","Índices","Magníficas"]):
        bx = x+12+i*116
        c.box(bx, y+8, 108, 26, fill=NAVY if i==0 else PALE, r=5)
        c.txt(bx+54, y+21, t, 9.5, WHITE if i==0 else MUTED, bold=(i==0), anchor="mm")
    icon(c, "search", x+w-190, y+13, MUTED, 15)
    c.txt(x+w-166, y+21, "Buscar activo…", 10, MUTED)
    button(c, x+w-70, y+6, 60, "Filtros", "ghost", 30, "filter")
    ty = y+58
    cols = [x+14, x+250, x+470, x+650, x+830, x+w-120]
    c.box(x, ty, w, 34, fill=PALE, r=6)
    for cx, t in zip(cols, ["ACTIVO","TICKER","PRECIO","VARIACIÓN","TENDENCIA (7D)","FUENTE"]):
        c.txt(cx, ty+11, t, 9, MUTED, bold=True)
    rows = [("Oro","XAU/USD","3.657,75","+0,27%",GOLD,"Gold API"),
            ("Plata","XAG/USD","30,74","+0,84%",(148,163,184),"Gold API"),
            ("Bitcoin","BTC/USD","67.432,18","+2,41%",(240,132,12),"Binance"),
            ("S&P 500","SPX","5.346,89","+0,64%",(124,58,237),"Twelve Data"),
            ("NASDAQ","IXIC","16.832,71","+1,12%",(56,189,248),"Twelve Data"),
            ("Apple","AAPL","226,84","-0,32%",TEXT,"Twelve Data"),
            ("Microsoft","MSFT","431,56","+0,91%",(56,189,248),"Twelve Data"),
            ("NVIDIA","NVDA","121,68","+3,84%",GREEN,"Twelve Data"),
            ("Tesla","TSLA","248,15","-1,04%",RED,"Twelve Data"),
            ("Petróleo WTI","WTI/USD","78,36","-1,12%",(37,99,235),"Alpha Vantage")]
    for i,(nm,tk,pr,ch,col,src) in enumerate(rows):
        ry = ty+34+i*54
        if i%2==0: c.box(x, ry, w, 54, fill=(255,255,255))
        c.line([(x,ry+54),(x+w,ry+54)], fill=BORDER, width=1)
        c.circle(cols[0]+10, ry+27, 12, fill=col)
        c.txt(cols[0]+10, ry+27, nm[0], 9.5, WHITE, bold=True, anchor="mm")
        c.txt(cols[0]+30, ry+21, nm, 11, NAVY, bold=True)
        c.txt(cols[0]+30, ry+36, tk, 8.8, MUTED)
        c.txt(cols[2], ry+21, pr, 11, NAVY, bold=True, mono=True)
        c.txt(cols[3], ry+21, ch, 10.5, GREEN if "+" in ch else RED, bold=True)
        vals = [6+((i*7+j*3)%9) for j in range(14)]
        spark(c, cols[4], ry+18, 150, 22, vals, GREEN if "+" in ch else RED)
        badge(c, cols[5], ry+18, "En vivo", "green")
    c.save("04_mercado.png")


# ---------------------------------------------------------------------------
# 05 Detalle de activo
# ---------------------------------------------------------------------------
def s05():
    c = C(1440, 900)
    x, y, w, h = shell(c, "mercado", "Bitcoin · BTC/USD", "Detalle del activo · datos de Binance")
    card(c, x, y, w, 300)
    c.circle(x+34, y+32, 16, fill=(240,132,12)); c.txt(x+34,y+32,"₿",16,WHITE,bold=True,anchor="mm")
    c.txt(x+62, y+18, "Bitcoin", 17, NAVY, bold=True)
    c.txt(x+62, y+42, "BTC/USD · Criptomoneda", 10, MUTED)
    c.txt(x+w-30, y+22, "USD 67.432,18", 22, NAVY, bold=True, anchor="rt")
    c.txt(x+w-30, y+48, "+1.584,20 (+2,41%)", 11, GREEN, bold=True, anchor="rt")
    button(c, x+w-170, y+70, 140, "Crear alerta", "gold", 32, "bell")
    candles(c, x+20, y+100, w-40, 165)
    sy = y+320
    stats = [("APERTURA","66.120,40"),("MÁXIMO","68.010,00"),("MÍNIMO","65.980,20"),
             ("VOLUMEN","28.4B"),("FUENTE","Binance WS"),("ÚLTIMA ACT.","12:04:38 UTC")]
    sw = (w-5*12)/6
    for i,(lab,val) in enumerate(stats):
        sx = x+i*(sw+12)
        card(c, sx, sy, sw, 74)
        c.txt(sx+12, sy+12, lab, 8.6, MUTED, bold=True)
        c.txt(sx+12, sy+36, val, 12, NAVY, bold=True)
    c.txt(x, sy+100, "Órdenes y alertas relacionadas", 12, NAVY, bold=True)
    card(c, x, sy+124, w, 130)
    for i,(t,st) in enumerate([("Alerta: BTC > 70.000 USD","Activa"),("Alerta: caída diaria > 5%","Activa"),("Informe semanal de cripto","Programado")]):
        yy = sy+146+i*34
        icon(c,"bell",x+16,yy+2,TEAL,14)
        c.txt(x+40, yy+4, t, 10.5, TEXT)
        badge(c, x+w-110, yy, st, "teal" if st=="Activa" else "gray")
    c.save("05_activo_detalle.png")


# ---------------------------------------------------------------------------
# 06 Clientes
# ---------------------------------------------------------------------------
def s06():
    c = C(1440, 900)
    x, y, w, h = shell(c, "clientes", "Clientes", "Gestión de fichas, KYC y perfil de riesgo")
    button(c, x+w-150, y, 150, "Nuevo cliente", "primary", 36, "plus")
    c.box(x, y+50, w, 40, fill=WHITE, r=8, outline=BORDER)
    icon(c,"search",x+14,y+61,MUTED,15); c.txt(x+38,y+69,"Buscar por nombre, RUC o correo…",10,MUTED)
    for i,t in enumerate(["Todos","Activos","Pendientes KYC"]):
        bx = x+w-330+i*106
        c.box(bx,y+7,100,26,fill=NAVY if i==0 else PALE,r=5)
        c.txt(bx+50,y+20,t,9,WHITE if i==0 else MUTED,bold=(i==0),anchor="mm")
    cols=[x+16,x+250,x+470,x+650,x+840,x+w-110]
    c.box(x,y+106,w,34,fill=PALE,r=6)
    for cx,t in zip(cols,["CLIENTE","DOCUMENTO","CORREO","PERFIL","KYC","ESTADO"]):
        c.txt(cx,y+117,t,9,MUTED,bold=True)
    data=[("Marcela Rodríguez","RUC 20501234567","m.rodriguez@empresa.pe","Moderado","Verificado"),
          ("Carlos Mendoza","DNI 45678912","c.mendoza@correo.pe","Conservador","Verificado"),
          ("Inversiones Delta SAC","RUC 20601123987","contacto@delta.pe","Agresivo","Pendiente"),
          ("Lucía Fernández","DNI 78234561","l.fernandez@correo.pe","Moderado","Verificado"),
          ("Grupo Horizonte EIRL","RUC 20556789012","admin@horizonte.pe","Conservador","En revisión"),
          ("Javier Solís","DNI 11223344","j.solis@correo.pe","Agresivo","Verificado")]
    for i,row in enumerate(data):
        ry=y+140+i*58
        if i%2==0: c.box(x,ry,w,58,fill=WHITE)
        c.line([(x,ry+58),(x+w,ry+58)],fill=BORDER,width=1)
        c.circle(cols[0]+12,ry+29,13,fill=TEAL_L); c.txt(cols[0]+12,ry+29,row[0][0],10,TEAL,bold=True,anchor="mm")
        c.txt(cols[0]+34,ry+23,row[0],10.8,NAVY,bold=True)
        c.txt(cols[0]+34,ry+39,"Cliente desde 2024",8.8,MUTED)
        for j in (1,2,3): c.txt(cols[j],ry+29,row[j],9.8,TEXT)
        badge(c,cols[4],ry+20,"OK" if row[4]=="Verificado" else row[4],"green" if row[4]=="Verificado" else "gold")
        badge(c,cols[5],ry+20,"Activo","teal")
    c.save("06_clientes.png")


# ---------------------------------------------------------------------------
# 07 Nuevo cliente (formulario)
# ---------------------------------------------------------------------------
def s07():
    c = C(1440, 900)
    x, y, w, h = shell(c, "clientes", "Nuevo cliente", "Formulario de alta · KYC y perfil de riesgo")
    card(c, x, y, w*0.66, 580)
    c.txt(x+20, y+18, "Datos del cliente", 14, NAVY, bold=True)
    c.line([(x+20,y+48),(x+w*0.66-20,y+48)],fill=BORDER)
    inputbox(c,x+20,y+64,270,"Nombre completo","Ej. Ana Torres")
    inputbox(c,x+310,y+64,270,"Tipo de documento","RUC / DNI")
    inputbox(c,x+20,y+148,270,"Número de documento","2050…")
    inputbox(c,x+310,y+148,270,"Correo electrónico","ana@empresa.pe")
    inputbox(c,x+20,y+232,270,"Teléfono","+51 999 888 777")
    inputbox(c,x+310,y+232,270,"País","Perú")
    c.txt(x+20,y+308,"Perfil de riesgo",10.5,TEXT,bold=True)
    for i,(lab,col) in enumerate([("Conservador",TEAL),("Moderado",GOLD),("Agresivo",RED)]):
        bx=x+20+i*190
        sel = i==1
        c.box(bx,y+330,176,38,fill=TEAL_L if sel else WHITE,r=7,outline=col if sel else BORDER,ow=2)
        c.circle(bx+18,y+349,6,fill=col if sel else WHITE,outline=col,width=2)
        c.txt(bx+34,y+343,lab,10.5,TEXT,bold=sel)
    c.txt(x+20,y+396,"Documentación KYC",10.5,TEXT,bold=True)
    c.box(x+20,y+418,w*0.66-40,60,fill=PALE,r=8,outline=BORDER)
    icon(c,"file",x+38,y+438,GOLD,20)
    c.txt(x+68,y+436,"Arrastra los archivos o haz clic para subir",10.5,TEXT)
    c.txt(x+68,y+454,"DNI / RUC · Comprobante de domicilio · Declaración de riesgo",8.8,MUTED)
    c.box(x+20,y+510,16,16,fill=TEAL,r=3); c.txt(x+44,y+513,"Autorizo el tratamiento de mis datos personales",10,TEXT)
    button(c,x+20,y+540,150,"Cancelar","ghost",36)
    button(c,x+186,y+540,170,"Guardar cliente","primary",36,"check")
    ax=x+w*0.66+16
    aw=w-w*0.66-16
    card(c,ax,y,aw,580)
    c.txt(ax+18,y+18,"Resumen",13,NAVY,bold=True)
    c.line([(ax+18,y+48),(ax+aw-18,y+48)],fill=BORDER)
    for i,(k,v) in enumerate([("Estado","Borrador"),("Perfil","Moderado"),("KYC","Pendiente"),("Carteras","0"),("Asesor","M. Rodríguez")]):
        yy=y+70+i*46
        c.txt(ax+18,yy,k,9.5,MUTED)
        c.txt(ax+aw-18,yy,v,10.5,NAVY,bold=True,anchor="rt")
    c.box(ax+18,y+320,aw-36,110,fill=GOLD_L,r=8)
    icon(c,"shield",ax+34,y+338,GOLD,18)
    c.txt(ax+62,y+336,"Verificación requerida",10.5,GOLD,bold=True)
    c.txt(ax+34,y+366,"El cliente no podrá operar hasta completar",9.5,TEXT)
    c.txt(ax+34,y+382,"el KYC y la firma del consentimiento.",9.5,TEXT)
    c.save("07_cliente_nuevo.png")


# ---------------------------------------------------------------------------
# 08 Carteras
# ---------------------------------------------------------------------------
def s08():
    c = C(1440, 900)
    x, y, w, h = shell(c, "carteras", "Carteras", "Valoración, asignación y rentabilidad")
    button(c, x+w-150, y, 150, "Nueva cartera", "primary", 36, "plus")
    cw=(w-2*16)/3
    cards=[("Cartera Crecimiento","Moderado","USD 248.500","+6,42%",0.40,0.25,0.35),
           ("Renta estable","Conservador","USD 156.800","+2,18%",0.20,0.55,0.25),
           ("Oportunidades tech","Agresivo","USD 98.024","+11,70%",0.65,0.05,0.30)]
    for i,(nm,prof,val,chg,a,b,cc) in enumerate(cards):
        cx=x+i*(cw+16)
        card(c,cx,y+50,cw,250)
        c.txt(cx+16,y+68,nm,13,NAVY,bold=True)
        badge(c,cx+cw-92,y+66,prof,"teal" if prof=="Conservador" else "gold" if prof=="Moderado" else "red")
        c.txt(cx+16,y+110,val,20,NAVY,bold=True)
        c.txt(cx+16,y+140,chg,11,GREEN,bold=True)
        donut(c,cx+70,y+205,46,[(a,GOLD,""),(b,TEAL,""),(cc,NAVY2,"")],labels=False)
        c.txt(cx+150,y+185,"Renta variable",9,MUTED)
        c.txt(cx+150,y+207,"Renta fija",9,MUTED)
        c.txt(cx+150,y+229,"Alternativos",9,MUTED)
        c.circle(cx+144,y+189,4,fill=GOLD); c.circle(cx+144,y+211,4,fill=TEAL); c.circle(cx+144,y+233,4,fill=NAVY2)
        button(c,cx+16,y+262,120,"Ver detalle","ghost",30)
    c.txt(x,y+330,"Principales posiciones",13,NAVY,bold=True)
    card(c,x,y+356,w,220)
    cols=[x+18,x+430,x+650,x+840,x+w-130]
    for cx,t in zip(cols,["ACTIVO","CANTIDAD","PRECIO","VALOR","P&L"]):
        c.txt(cx,y+376,t,9,MUTED,bold=True)
    pos=[("NVIDIA","120","121,68","14.601,60","+1.984,00"),("Microsoft","40","431,56","17.262,40","+820,40"),
         ("Oro","12 oz","3.657,75","43.893,00","+1.204,00"),("Bitcoin","0,42","67.432,18","28.321,52","+2.410,00")]
    for i,row in enumerate(pos):
        ry=y+404+i*42
        c.line([(x+16,ry+40),(x+w-16,ry+40)],fill=BORDER,width=1)
        for j,v in enumerate(row):
            c.txt(cols[j],ry+10,v,10.5, GREEN if j==4 else NAVY, bold=(j in (0,4)))
    c.save("08_carteras.png")


# ---------------------------------------------------------------------------
# 09 Detalle de cartera
# ---------------------------------------------------------------------------
def s09():
    c = C(1440, 900)
    x, y, w, h = shell(c, "carteras", "Cartera Crecimiento", "Marcela Rodríguez · perfil moderado · benchmark S&P 500")
    kpis=[("VALOR DE MERCADO","USD 248.500,40"),("P&L NO REALIZADO","+15.284,20"),("RENTABILIDAD","+6,42%"),("EFECTIVO","USD 12.500,00")]
    kw=(w-3*14)/4
    for i,(lab,val) in enumerate(kpis):
        kx=x+i*(kw+14); card(c,kx,y,kw,88)
        c.txt(kx+14,y+14,lab,8.8,MUTED,bold=True)
        c.txt(kx+14,y+40,val,16,GREEN if i in (1,2) else NAVY,bold=True)
    card(c,x,y+106,w*0.62,300)
    c.txt(x+18,y+122,"Evolución de la cartera (6 meses)",12,NAVY,bold=True)
    spark(c,x+20,y+170,w*0.62-40,180,[20,24,22,28,26,32,30,36,34,40,38,44,42,48,50,54],TEAL,True)
    for i,l in enumerate(["ENE","FEB","MAR","ABR","MAY","JUN"]):
        c.txt(x+20+i*(w*0.62-60)/5,y+360,l,8.5,MUTED)
    ax=x+w*0.62+14; aw=w-w*0.62-14
    card(c,ax,y+106,aw,300)
    c.txt(ax+16,y+122,"Distribución",12,NAVY,bold=True)
    donut(c,ax+aw/2,y+238,80,[(0.40,GOLD,""),(0.25,TEAL,""),(0.15,(148,163,184),""),(0.10,(124,58,237),""),(0.10,RED,"")])
    card(c,x,y+424,w,220)
    c.txt(x+18,y+440,"Posiciones actuales",12,NAVY,bold=True)
    button(c,x+w-140,y+436,120,"Nuevo movimiento","gold",30,"plus")
    cols=[x+18,x+420,x+620,x+820,x+w-130]
    for cx,t in zip(cols,["ACTIVO","CANTIDAD","PRECIO MEDIO","ÚLTIMO PRECIO","VALOR"]):
        c.txt(cx,y+478,t,9,MUTED,bold=True)
    pos=[("Apple AAPL","120","210,50","226,84","27.220,80"),("NVIDIA NVDA","60","110,20","121,68","7.300,80"),
         ("Oro XAU/USD","8","3.480,00","3.657,75","29.262,00"),("S&P 500 SPY","30","520,10","534,89","16.046,70")]
    for i,row in enumerate(pos):
        ry=y+504+i*34
        c.line([(x+16,ry+32),(x+w-16,ry+32)],fill=BORDER,width=1)
        for j,v in enumerate(row): c.txt(cols[j],ry+8,v,10,NAVY if j else TEXT,bold=(j==0))
    c.save("09_cartera_detalle.png")


# ---------------------------------------------------------------------------
# 10 Movimiento (modal)
# ---------------------------------------------------------------------------
def s10():
    c = C(1440, 900)
    x, y, w, h = shell(c, "carteras", "Cartera Crecimiento", "Registro de movimientos")
    c.box(x, y, w, h, fill=(15,23,42))
    c.box(x+(w-560)/2, y+60, 560, 570, fill=WHITE, r=14)
    mx=x+(w-560)/2+24
    c.txt(mx, y+84, "Nuevo movimiento", 17, NAVY, bold=True)
    c.txt(mx, y+112, "La operación quedará registrada en la bitácora de auditoría", 10, MUTED)
    icon(c,"x",x+(w-560)/2+524,y+84,NAVY,18)
    inputbox(c,mx,y+150,244,"Cartera","Cartera Crecimiento")
    inputbox(c,mx+272,y+150,240,"Fecha","19/12/2026")
    c.txt(mx,y+232,"Tipo de movimiento",10.5,TEXT,bold=True)
    for i,t in enumerate(["Compra","Venta","Dividendo","Comisión"]):
        bx=mx+i*124
        c.box(bx,y+256,116,34,fill=NAVY if i==0 else PALE,r=6)
        c.txt(bx+58,y+273,t,9.8,WHITE if i==0 else MUTED,bold=(i==0),anchor="mm")
    inputbox(c,mx,y+314,244,"Activo","NVIDIA (NVDA)")
    inputbox(c,mx+272,y+314,240,"Cantidad","12")
    inputbox(c,mx,y+398,244,"Precio unitario (USD)","121,68")
    inputbox(c,mx+272,y+398,240,"Comisión (USD)","2,50")
    c.box(mx,y+474,512,66,fill=PALE,r=8)
    c.txt(mx+14,y+486,"Importe estimado",9.5,MUTED)
    c.txt(mx+14,y+506,"USD 1.460,16",15,NAVY,bold=True)
    c.txt(mx+330,y+506,"Reversible: sí",9.5,TEAL,bold=True)
    c.box(mx,y+558,16,16,fill=TEAL,r=3)
    c.txt(mx+24,y+561,"He revisado los datos antes de confirmar",9.8,TEXT)
    button(c,mx,y+588,150,"Cancelar","ghost",36)
    button(c,mx+170,y+588,190,"Confirmar movimiento","teal",36,"check")
    c.save("10_movimiento_nuevo.png")


# ---------------------------------------------------------------------------
# 11 Reportes
# ---------------------------------------------------------------------------
def s11():
    c = C(1440, 900)
    x, y, w, h = shell(c, "reportes", "Reportes", "Generación y exportación de informes de cartera")
    card(c,x,y,w,96)
    for i,(lab,val) in enumerate([("PERIODO","01/12 – 19/12/2026"),("CARTERA","Cartera Crecimiento"),("FORMATO","PDF / CSV")]):
        bx=x+18+i*((w-36)/3)
        c.txt(bx,y+16,lab,9,MUTED,bold=True)
        c.box(bx,y+34,(w-36)/3-24,36,fill=WHITE,r=6,outline=BORDER)
        c.txt(bx+12,y+47,val,10.5,TEXT)
    button(c,x+w-160,y+36,140,"Generar reporte","primary",38,"download")
    c.txt(x,y+116,"Reportes generados",13,NAVY,bold=True)
    card(c,x,y+142,w,330)
    cols=[x+18,x+300,x+500,x+680,x+w-120]
    for cx,t in zip(cols,["NOMBRE","CARTERA","PERIODO","FECHA","ACCIONES"]):
        c.txt(cx,y+162,t,9,MUTED,bold=True)
    reps=[("Informe mensual dic-26","Cartera Crecimiento","Diciembre 2026","19/12/2026"),
          ("Resumen trimestral Q4","Renta estable","Oct–Dic 2026","15/12/2026"),
          ("Detalle de movimientos","Oportunidades tech","Noviembre 2026","02/12/2026"),
          ("Informe de cumplimiento","Todas","2026","28/11/2026")]
    for i,row in enumerate(reps):
        ry=y+196+i*64
        c.line([(x+16,ry+62),(x+w-16,ry+62)],fill=BORDER,width=1)
        icon(c,"file",cols[0],ry+18,TEAL,17)
        c.txt(cols[0]+26,ry+20,row[0],10.5,NAVY,bold=True)
        c.txt(cols[1],ry+24,row[1],9.8,TEXT)
        c.txt(cols[2],ry+24,row[2],9.8,TEXT)
        c.txt(cols[3],ry+24,row[3],9.8,TEXT)
        badge(c,cols[4],ry+16,"Listo","green")
    c.box(x,y+494,w*0.55,150,fill=WHITE,r=10,outline=BORDER)
    c.txt(x+18,y+510,"Tiempo de generación",11,NAVY,bold=True)
    c.txt(x+18,y+538,"Promedio: 4,2 s · Objetivo < 30 s",10,MUTED)
    spark(c,x+18,y+566,int(w*0.55)-36,60,[5,6,4,7,5,4,6,5,4,5],TEAL,True)
    c.save("11_reportes.png")


# ---------------------------------------------------------------------------
# 12 Alertas
# ---------------------------------------------------------------------------
def s12():
    c = C(1440, 900)
    x, y, w, h = shell(c, "alertas", "Alertas", "Reglas de precio, variación y volatilidad")
    button(c,x+w-150,y,150,"Nueva alerta","primary",36,"plus")
    card(c,x,y+50,w,300)
    cols=[x+18,x+340,x+560,x+760,x+w-130]
    for cx,t in zip(cols,["CONDICIÓN","ACTIVO","CANAL","ESTADO","ÚLTIMO DISPARO"]):
        c.txt(cx,y+70,t,9,MUTED,bold=True)
    alerts=[("Precio > 70.000 USD","Bitcoin","Correo + app","Activa","18/12 14:32"),
            ("Caída diaria > 5%","NVIDIA","App","Activa","—"),
            ("Oro > 3.700 USD","Oro XAU/USD","Correo","Pausada","12/12 09:10"),
            ("Volatilidad 5d > 8%","Tesla","App","Activa","16/12 16:45")]
    for i,row in enumerate(alerts):
        ry=y+104+i*58
        c.line([(x+16,ry+56),(x+w-16,ry+56)],fill=BORDER,width=1)
        c.txt(cols[0],ry+16,row[0],10.5,NAVY,bold=True)
        c.txt(cols[1],ry+18,row[1],10,TEXT)
        c.txt(cols[2],ry+18,row[2],10,TEXT)
        badge(c,cols[3],ry+10,row[3],"green" if row[3]=="Activa" else "gray")
        c.txt(cols[4],ry+18,row[4],9.8,MUTED)
    ax=x; ay=y+374
    card(c,ax,ay,w*0.62,300)
    c.txt(ax+18,ay+18,"Nueva regla (vista previa)",12,NAVY,bold=True)
    inputbox(c,ax+18,ay+52,200,"Activo","Seleccionar activo…")
    inputbox(c,ax+240,ay+52,200,"Condición","Mayor que / Menor que")
    inputbox(c,ax+18,ay+136,200,"Umbral","0,00")
    inputbox(c,ax+240,ay+136,200,"Canal","Correo + app")
    button(c,ax+18,ay+222,150,"Guardar regla","teal",36,"check")
    bx=x+w*0.62+14
    card(c,bx,ay,w-w*0.62-14,300)
    c.txt(bx+18,ay+18,"Eventos recientes",12,NAVY,bold=True)
    for i,t in enumerate(["BTC superó 70.000 USD","Alerta creada: NVIDIA","Oro pausada por usuario","Volatilidad Tesla 9,2%"]):
        yy=ay+56+i*52
        c.circle(bx+26,yy+10,5,fill=GOLD)
        c.txt(bx+44,yy+4,t,10,TEXT)
        c.txt(bx+44,yy+22,"Hace %d h"%(i+1),8.5,MUTED)
    c.save("12_alertas.png")


# ---------------------------------------------------------------------------
# 13 Auditoría y administración
# ---------------------------------------------------------------------------
def s13():
    c = C(1440, 900)
    x, y, w, h = shell(c, "auditoria", "Auditoría e integraciones", "Trazabilidad y estado de fuentes")
    c.box(x,y,w,38,fill=WHITE,r=8,outline=BORDER)
    for i,t in enumerate(["Bitácora","Integraciones","Seguridad"]):
        bx=x+10+i*120
        c.box(bx,y+6,110,26,fill=NAVY if i==0 else PALE,r=5)
        c.txt(bx+55,y+19,t,9.5,WHITE if i==0 else MUTED,bold=(i==0),anchor="mm")
    c.txt(x,y+56,"Bitácora de acciones sensibles",12,NAVY,bold=True)
    card(c,x,y+80,w,300)
    cols=[x+16,x+170,x+400,x+610,x+830,x+w-120]
    for cx,t in zip(cols,["FECHA","ACTOR","ACCIÓN","TABLA","REGISTRO","RESULTADO"]):
        c.txt(cx,y+98,t,9,MUTED,bold=True)
    logs=[("19/12 12:04","M. Rodríguez","INSERT","transactions","tx_8842","OK"),
          ("19/12 11:52","Admin","UPDATE","profiles","usr_119","OK"),
          ("19/12 10:30","Sistema","UPSERT","quotes","btc_19/12","OK"),
          ("18/12 17:14","M. Rodríguez","DELETE","alerts","alt_042","OK"),
          ("18/12 15:03","Admin","LOGIN","auth","usr_001","OK")]
    for i,row in enumerate(logs):
        ry=y+126+i*48
        c.line([(x+16,ry+46),(x+w-16,ry+46)],fill=BORDER,width=1)
        for j,v in enumerate(row): c.txt(cols[j],ry+12,v,9.8,GREEN if j==5 else TEXT)
    c.txt(x,y+404,"Estado de integraciones",12,NAVY,bold=True)
    card(c,x,y+428,w,220)
    ints=[("Supabase Auth","Conectada",GREEN),("Twelve Data","Conectada",GREEN),
          ("Gold API","Conectada",GREEN),("Binance WS","Conectando…",GOLD),
          ("Alpha Vantage","Sin credencial",RED)]
    for i,(nm,st,col) in enumerate(ints):
        bx=x+18+(i%3)*((w-36)/3); yy=y+450+(i//3)*76
        c.box(bx,yy,(w-36)/3-16,64,fill=WHITE,r=8,outline=BORDER)
        c.circle(bx+16,yy+18,5,fill=col)
        c.txt(bx+30,yy+12,nm,10,NAVY,bold=True)
        c.txt(bx+16,yy+38,st,9.2,col,bold=True)
    c.save("13_auditoria_admin.png")


# ---------------------------------------------------------------------------
# 14 Preferencias
# ---------------------------------------------------------------------------
def s14():
    c = C(1440, 900)
    x, y, w, h = shell(c, "ajustes", "Preferencias", "Perfil, umbrales y apariencia")
    card(c,x,y,w*0.6,520)
    c.txt(x+20,y+18,"Perfil de usuario",13,NAVY,bold=True)
    c.line([(x+20,y+48),(x+w*0.6-20,y+48)],fill=BORDER)
    inputbox(c,x+20,y+64,240,"Nombre","Marcela Rodríguez")
    inputbox(c,x+278,y+64,240,"Correo","m.rodriguez@tecdata.pe")
    c.txt(x+20,y+150,"Rol",10.5,TEXT,bold=True)
    badge(c,x+20,y+172,"Gestora","teal")
    c.txt(x+20,y+216,"Seguridad",12,NAVY,bold=True)
    c.box(x+20,y+244,w*0.6-40,50,fill=TEAL_L,r=8)
    icon(c,"shield",x+38,y+258,TEAL,20)
    c.txt(x+68,y+254,"Autenticación en dos pasos",10.5,TEXT,bold=True)
    c.txt(x+68,y+272,"Activada · TOTP",9,MUTED)
    c.box(x+w*0.6-90,y+256,52,26,fill=TEAL,r=13)
    c.circle(x+w*0.6-64,y+269,10,fill=WHITE)
    c.txt(x+20,y+322,"Umbrales de alerta",12,NAVY,bold=True)
    inputbox(c,x+20,y+346,220,"Variación diaria (%)","5,0")
    inputbox(c,x+258,y+346,220,"Volatilidad 5d (%)","8,0")
    button(c,x+20,y+436,170,"Guardar cambios","primary",38,"check")
    ax=x+w*0.6+16; aw=w-w*0.6-16
    card(c,ax,y,aw,520)
    c.txt(ax+18,y+18,"Apariencia",13,NAVY,bold=True)
    c.txt(ax+18,y+50,"Tema",10,TEXT,bold=True)
    for i,t in enumerate(["Claro","Oscuro","Sistema"]):
        bx=ax+18+i*((aw-36)/3)
        c.box(bx,y+72,(aw-36)/3-8,40,fill=TEAL_L if i==0 else PALE,r=6,outline=TEAL if i==0 else BORDER)
        c.txt(bx+((aw-36)/3-8)/2,y+92,t,9.8,TEAL if i==0 else MUTED,bold=(i==0),anchor="mm")
    c.txt(ax+18,y+140,"Idioma",10,TEXT,bold=True)
    c.box(ax+18,y+160,aw-36,38,fill=WHITE,r=6,outline=BORDER)
    c.txt(ax+30,y+174,"Español (es-ES)",10.5,TEXT)
    c.txt(ax+18,y+226,"Accesibilidad",12,NAVY,bold=True)
    for i,t in enumerate(["Alto contraste","Reducir animaciones","Texto grande"]):
        yy=y+254+i*40
        c.box(ax+18,yy,16,16,fill=TEAL if i==1 else WHITE,r=3,outline=TEAL,ow=1)
        c.txt(ax+44,yy+3,t,10,TEXT)
    c.box(ax+18,y+400,aw-36,74,fill=GOLD_L,r=8)
    icon(c,"shield",ax+34,y+420,GOLD,18)
    c.txt(ax+62,y+418,"Aviso legal",10.5,GOLD,bold=True)
    c.txt(ax+34,y+446,"Los datos pueden tener retraso y no constituyen",9,TEXT)
    c.txt(ax+34,y+460,"asesoramiento financiero.",9,TEXT)
    c.save("14_preferencias.png")


# ---------------------------------------------------------------------------
# 15 Móvil dashboard
# ---------------------------------------------------------------------------
def s15():
    c = C(390, 844, scale=3, bg=BG)
    c.box(0,0,390,58,fill=NAVY)
    c.box(14,14,28,28,fill=GOLD,r=7); c.txt(28,28,"T",15,WHITE,bold=True,anchor="mm")
    c.txt(50,20,"TEC DATA",11,WHITE,bold=True)
    icon(c,"bell",340,20,WHITE,16)
    c.circle(372,28,14,fill=TEAL_L); c.txt(372,28,"MR",8,TEAL,bold=True,anchor="mm")
    c.txt(18,74,"Buenos días, Marcela",18,NAVY,bold=True)
    c.txt(18,98,"Viernes, 19 de diciembre",10,MUTED)
    c.box(18,120,354,32,fill=WHITE,r=8,outline=BORDER)
    icon(c,"search",30,128,MUTED,14); c.txt(52,130,"Buscar activo o cliente…",10,MUTED)
    for i,(lab,val) in enumerate([("AL ALZA","9/14"),("MEJOR","+3,84%"),("MEDIA","+1,27%")]):
        bx=18+i*120
        card(c,bx,166,112,72)
        c.txt(bx+10,178,lab,8,MUTED,bold=True)
        c.txt(bx+10,198,val,15,GREEN if i<2 else TEAL,bold=True)
    card(c,18,252,354,218)
    c.txt(32,266,"Gráfico de cotizaciones",11,NAVY,bold=True)
    c.txt(32,284,"Bitcoin · BTC/USD",9,MUTED)
    candles(c,32,306,322,130,seed=5)
    c.txt(18,490,"Cotizaciones",13,NAVY,bold=True)
    chips=["Todos","Cripto","Acciones","Commodities"]
    for i,t in enumerate(chips):
        bx=18+i*90
        c.box(bx,514,84,26,fill=NAVY if i==0 else WHITE,r=13,outline=BORDER)
        c.txt(bx+42,527,t,8.5,WHITE if i==0 else MUTED,bold=(i==0),anchor="mm")
    assets=[("Bitcoin","$67.432,18","+2,41%",(240,132,12)),("Oro","$3.657,75","+0,27%",GOLD),
            ("NVIDIA","$121,68","+3,84%",GREEN),("S&P 500","5.346,89","+0,64%",(124,58,237))]
    for i,(nm,pr,ch,col) in enumerate(assets):
        yy=552+i*62
        card(c,18,yy,354,54)
        c.circle(38,yy+27,12,fill=col); c.txt(38,yy+27,nm[0],9,WHITE,bold=True,anchor="mm")
        c.txt(60,yy+14,nm,10.5,NAVY,bold=True); c.txt(60,yy+32,pr,9.5,MUTED)
        c.txt(352,yy+27,ch,10,GREEN,bold=True,anchor="rt")
    c.box(0,796,390,48,fill=WHITE)
    c.line([(0,796),(390,796)],fill=BORDER,width=1)
    for i,(ic,lab) in enumerate([("home","Panel"),("chart","Mercado"),("wallet","Carteras"),("users","Clientes")]):
        cx=48+i*98
        icon(c,ic,cx-8,806,TEAL if i==0 else MUTED,16)
        c.txt(cx+14,810,lab,8,TEAL if i==0 else MUTED,bold=(i==0))
    c.save("15_movil_dashboard.png")


# ---------------------------------------------------------------------------
# 16 Móvil clientes
# ---------------------------------------------------------------------------
def s16():
    c = C(390, 844, scale=3, bg=BG)
    c.box(0,0,390,58,fill=NAVY)
    c.box(14,14,28,28,fill=GOLD,r=7); c.txt(28,28,"T",15,WHITE,bold=True,anchor="mm")
    c.txt(50,20,"TEC DATA",11,WHITE,bold=True)
    icon(c,"bell",340,20,WHITE,16)
    c.txt(18,74,"Clientes",18,NAVY,bold=True)
    c.txt(18,98,"6 fichas activas",10,MUTED)
    c.box(18,120,354,34,fill=WHITE,r=8,outline=BORDER)
    icon(c,"search",30,129,MUTED,14); c.txt(52,131,"Buscar cliente…",10,MUTED)
    button(c,258,120,114,"Nuevo","primary",34,"plus")
    data=[("Marcela Rodríguez","Moderado","OK"),("Carlos Mendoza","Conservador","OK"),
          ("Inversiones Delta","Agresivo","Pend."),("Lucía Fernández","Moderado","OK"),
          ("Grupo Horizonte","Conservador","Revisión")]
    for i,(nm,pf,ky) in enumerate(data):
        yy=170+i*104
        card(c,18,yy,354,92)
        c.circle(40,yy+28,15,fill=TEAL_L); c.txt(40,yy+28,nm[0],11,TEAL,bold=True,anchor="mm")
        c.txt(66,yy+18,nm,11,NAVY,bold=True)
        c.txt(66,yy+38,"Perfil "+pf,9,MUTED)
        badge(c,66,yy+58,ky,"green" if ky=="OK" else "gold")
        icon(c,"chevron",350,yy+40,MUTED,14)
    c.box(0,796,390,48,fill=WHITE)
    c.line([(0,796),(390,796)],fill=BORDER,width=1)
    for i,(ic,lab) in enumerate([("home","Panel"),("chart","Mercado"),("wallet","Carteras"),("users","Clientes")]):
        cx=48+i*98
        icon(c,ic,cx-8,806,TEAL if i==3 else MUTED,16)
        c.txt(cx+14,810,lab,8,TEAL if i==3 else MUTED,bold=(i==3))
    c.save("16_movil_clientes.png")


if __name__ == "__main__":
    for fn in [s01,s02,s03,s04,s05,s06,s07,s08,s09,s10,s11,s12,s13,s14,s15,s16]:
        fn()
    print("Pantallazos generados en", OUT)
