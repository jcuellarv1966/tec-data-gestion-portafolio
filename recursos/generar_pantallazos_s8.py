# -*- coding: utf-8 -*-
"""Actualiza y regenera pantallazos 08 y 09 con selector jerárquico, P&L realizado e historial."""
import os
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

    def line(self, pts, fill=BORDER, width=1):
        self.d.line([(int(x*self.s), int(y*self.s)) for x, y in pts], fill=fill, width=int(width*self.s))

    def save(self, name):
        self.img.save(os.path.join(OUT, name), quality=95)

def generar_08_carteras():
    c = C(1280, 960)
    # Header & Nav
    c.box(0, 0, 1280, 60, fill=NAVY)
    c.txt(30, 20, "TD TEC DATA", size=16, bold=True, fill=WHITE)
    c.txt(200, 22, "Inicio    Servicios    Nosotros    Contacto", size=12, fill=WHITE)
    c.txt(1100, 20, "Administrador · Activo", size=12, fill=WHITE)

    # Sidebar
    c.box(0, 60, 220, 900, fill=WHITE, outline=BORDER)
    c.txt(24, 85, "Dashboard", size=13, fill=MUTED)
    c.txt(24, 125, "Mercado", size=13, fill=MUTED)
    c.txt(24, 165, "Clientes", size=13, fill=MUTED)
    c.box(16, 195, 188, 40, fill=TEAL_L, r=8)
    c.txt(24, 207, "Carteras", size=13, bold=True, fill=TEAL)
    c.txt(24, 245, "Alertas", size=13, fill=MUTED)
    c.txt(24, 285, "Reportes", size=13, fill=MUTED)
    c.txt(24, 325, "Auditoría", size=13, fill=MUTED)
    c.txt(24, 365, "Preferencias", size=13, fill=MUTED)

    # Main Title
    c.txt(250, 85, "Carteras de Inversión", size=22, bold=True, fill=NAVY)
    c.txt(250, 112, "Gestión de portafolios, posiciones consolidadas y rentabilidad desde Supabase (datos reales)", size=12, fill=MUTED)

    # Valor Consolidado
    c.box(250, 140, 1000, 85, fill=NAVY, r=12)
    c.txt(275, 155, "VALOR TOTAL CONSOLIDADO", size=10, bold=True, fill=(203, 213, 225))
    c.txt(275, 175, "USD 1.008.334,77", size=26, bold=True, mono=True, fill=WHITE)
    c.txt(275, 202, "Portafolios valorados desde holdings, transacciones y cotizaciones de Supabase.", size=11, fill=(203, 213, 225))
    c.txt(920, 162, "RENTABILIDAD GLOBAL", size=9, bold=True, fill=(203, 213, 225))
    c.txt(920, 182, "+0,80%", size=14, bold=True, fill=(16, 185, 129))
    c.txt(1080, 162, "ACTIVOS EN CARTERA", size=9, bold=True, fill=(203, 213, 225))
    c.txt(1080, 182, "32 posiciones", size=14, bold=True, fill=WHITE)

    # Selector Jerárquico
    c.box(250, 240, 1000, 65, fill=WHITE, r=10, outline=BORDER)
    c.txt(270, 262, "CLIENTE", size=10, bold=True, fill=MUTED)
    c.box(330, 252, 260, 40, fill=PALE, r=8, outline=BORDER)
    c.txt(342, 264, "Cliente 22222222", size=12, bold=True, fill=TEXT)
    c.txt(630, 262, "CARTERA", size=10, bold=True, fill=MUTED)
    c.box(690, 252, 260, 40, fill=PALE, r=8, outline=BORDER)
    c.txt(702, 264, "Cartera Inicial", size=12, bold=True, fill=TEXT)

    # Cartera Card / Detalle
    c.box(250, 320, 1000, 180, fill=WHITE, r=10, outline=BORDER)
    c.txt(275, 338, "CARTERA SELECCIONADA", size=10, bold=True, fill=MUTED)
    c.txt(275, 355, "Cartera Inicial", size=16, bold=True, fill=NAVY)
    c.txt(275, 375, "Cliente: Cliente 22222222", size=12, fill=MUTED)
    c.txt(275, 410, "VALOR ACTUAL", size=10, bold=True, fill=MUTED)
    c.txt(275, 428, "USD 27.765,00", size=20, bold=True, mono=True, fill=TEAL)

    # Métricas Cartera
    c.box(500, 335, 160, 65, fill=PALE, r=8, outline=BORDER)
    c.txt(515, 345, "RENTABILIDAD", size=9, bold=True, fill=MUTED)
    c.txt(515, 365, "-0,11%", size=14, bold=True, fill=RED)

    c.box(680, 335, 160, 65, fill=PALE, r=8, outline=BORDER)
    c.txt(695, 345, "PROGRESO AL OBJETIVO", size=9, bold=True, fill=MUTED)
    c.txt(695, 365, "100%", size=14, bold=True, fill=TEXT)

    c.box(860, 335, 160, 65, fill=PALE, r=8, outline=BORDER)
    c.txt(875, 345, "BENCHMARK", size=9, bold=True, fill=MUTED)
    c.txt(875, 365, "NASDAQ", size=14, bold=True, fill=TEXT)

    c.box(1040, 335, 185, 65, fill=PALE, r=8, outline=BORDER)
    c.txt(1055, 345, "HORIZONTE", size=9, bold=True, fill=MUTED)
    c.txt(1055, 365, "Mediano plazo", size=13, bold=True, fill=TEXT)

    # Progreso barra
    c.txt(275, 465, "Progreso hacia la meta: 100% completado · falta 0%", size=11, bold=True, fill=TEXT)
    c.box(275, 485, 955, 8, fill=BORDER, r=4)
    c.box(275, 485, 955, 8, fill=TEAL, r=4)

    # Historial de Ganancias Realizadas (NUEVO S8_EXT)
    c.box(250, 520, 1000, 280, fill=WHITE, r=10, outline=BORDER)
    c.txt(275, 540, "Historial de Ganancias Realizadas (4)", size=14, bold=True, fill=NAVY)
    c.txt(275, 560, "Operaciones de venta cerradas y su beneficio/pérdida consolidado", size=11, fill=MUTED)
    c.box(1085, 538, 145, 24, fill=GREEN_L, r=12)
    c.txt(1097, 544, "Supabase realized_pnl", size=9, bold=True, fill=GREEN)

    # Tabla realized_pnl
    c.line([(275, 595), (1225, 595)], fill=BORDER, width=1)
    headers = ["FECHA", "ACTIVO", "CANTIDAD", "PRECIO COMPRA PROM.", "PRECIO VENTA", "GANANCIA REALIZADA", "RETORNO"]
    xs = [275, 390, 480, 570, 720, 880, 1120]
    for h, x in zip(headers, xs):
        c.txt(x, 605, h, size=10, bold=True, fill=MUTED)

    filas_realizadas = [
        ("26/12/2026", "AAPL", "50", "USD 218,60", "USD 400,00", "+USD 9.070,00", "+82,98%"),
        ("26/12/2026", "AAPL", "25", "USD 218,60", "USD 350,00", "+USD 3.285,00", "+60,11%"),
        ("26/12/2026", "AAPL", "25", "USD 218,60", "USD 300,00", "+USD 2.035,00", "+37,24%"),
        ("26/12/2026", "AAPL", "50", "USD 218,60", "USD 300,00", "+USD 4.070,00", "+0,00%"),
    ]
    y = 635
    for row in filas_realizadas:
        c.txt(xs[0], y, row[0], size=11, mono=True, fill=MUTED)
        c.txt(xs[1], y, row[1], size=11, bold=True, fill=TEXT)
        c.txt(xs[2], y, row[2], size=11, mono=True, fill=MUTED)
        c.txt(xs[3], y, row[3], size=11, mono=True, fill=MUTED)
        c.txt(xs[4], y, row[4], size=11, bold=True, mono=True, fill=TEXT)
        c.box(xs[5]-5, y-3, 115, 22, fill=GREEN_L, r=6)
        c.txt(xs[5], y, row[5], size=11, bold=True, mono=True, fill=GREEN)
        c.txt(xs[6], y, row[6], size=11, bold=True, mono=True, fill=TEXT)
        y += 28

    # Pie tabla
    c.line([(275, 755), (1225, 755)], fill=BORDER, width=2)
    c.txt(570, 768, "TOTAL · GANANCIA REALIZADA ACUMULADA", size=10, bold=True, fill=NAVY)
    c.box(875, 762, 125, 26, fill=GREEN_L, r=6)
    c.txt(882, 768, "+USD 18.460,00", size=11, bold=True, mono=True, fill=GREEN)

    c.save("08_carteras.png")
    print("Generado 08_carteras.png")

def generar_09_detalle_cartera():
    c = C(1280, 960)
    # Header & Nav
    c.box(0, 0, 1280, 60, fill=NAVY)
    c.txt(30, 20, "TD TEC DATA", size=16, bold=True, fill=WHITE)
    c.txt(200, 22, "Inicio    Servicios    Nosotros    Contacto", size=12, fill=WHITE)
    c.txt(1100, 20, "Administrador · Activo", size=12, fill=WHITE)

    # Sidebar
    c.box(0, 60, 220, 900, fill=WHITE, outline=BORDER)
    c.txt(24, 85, "Dashboard", size=13, fill=MUTED)
    c.txt(24, 125, "Mercado", size=13, fill=MUTED)
    c.txt(24, 165, "Clientes", size=13, fill=MUTED)
    c.box(16, 195, 188, 40, fill=TEAL_L, r=8)
    c.txt(24, 207, "Carteras", size=13, bold=True, fill=TEAL)
    c.txt(24, 245, "Alertas", size=13, fill=MUTED)
    c.txt(24, 285, "Reportes", size=13, fill=MUTED)
    c.txt(24, 325, "Auditoría", size=13, fill=MUTED)
    c.txt(24, 365, "Preferencias", size=13, fill=MUTED)

    # Main Title
    c.txt(250, 85, "Cartera Inicial", size=22, bold=True, fill=NAVY)
    c.txt(250, 112, "Supervisar posiciones, valoración calculada desde holdings y saldo de la cuenta (T2.2)", size=12, fill=MUTED)
    c.box(1020, 80, 115, 36, fill=TEAL, r=8)
    c.txt(1035, 92, "+ Movimiento", size=11, bold=True, fill=WHITE)
    c.box(1145, 80, 105, 36, fill=WHITE, r=8, outline=BORDER)
    c.txt(1160, 92, "Reporte PDF", size=11, bold=True, fill=TEXT)

    # 4 Cards Métricas
    cards = [
        ("VALOR TOTAL", "USD 27.765,00", "-0,11% sobre costo base", RED),
        ("P&L NO REALIZADO (ABIERTO)", "-USD 30,00", "Suma del P&L de posiciones activas", RED),
        ("P&L REALIZADO (CERRADO)", "+USD 18.460,00", "Ganancias netas por ventas ejecutadas", GREEN),
        ("SALDO DE LA CUENTA", "USD 0,00", "Saldo registrado en la cuenta", TEXT),
    ]
    x_card = 250
    for titulo, val, desc, color in cards:
        c.box(x_card, 140, 235, 100, fill=WHITE, r=10, outline=BORDER)
        c.txt(x_card+15, 155, titulo, size=9, bold=True, fill=MUTED)
        c.txt(x_card+15, 178, val, size=18, bold=True, mono=True, fill=color)
        c.txt(x_card+15, 210, desc, size=10, fill=MUTED)
        x_card += 250

    # Historial de Ganancias Realizadas (DetalleCartera)
    c.box(250, 260, 1000, 280, fill=WHITE, r=10, outline=BORDER)
    c.txt(275, 280, "Historial de Ganancias Realizadas (4)", size=14, bold=True, fill=NAVY)
    c.txt(275, 300, "Operaciones de venta cerradas y su beneficio/pérdida consolidado", size=11, fill=MUTED)
    c.box(1085, 278, 145, 24, fill=GREEN_L, r=12)
    c.txt(1097, 284, "Supabase realized_pnl", size=9, bold=True, fill=GREEN)

    c.line([(275, 335), (1225, 335)], fill=BORDER, width=1)
    headers = ["FECHA", "ACTIVO", "CANTIDAD", "PRECIO COMPRA PROM.", "PRECIO VENTA", "GANANCIA REALIZADA", "RETORNO"]
    xs = [275, 390, 480, 570, 720, 880, 1120]
    for h, x in zip(headers, xs):
        c.txt(x, 345, h, size=10, bold=True, fill=MUTED)

    filas_realizadas = [
        ("26/12/2026", "AAPL", "50", "USD 218,60", "USD 400,00", "+USD 9.070,00", "+82,98%"),
        ("26/12/2026", "AAPL", "25", "USD 218,60", "USD 350,00", "+USD 3.285,00", "+60,11%"),
        ("26/12/2026", "AAPL", "25", "USD 218,60", "USD 300,00", "+USD 2.035,00", "+37,24%"),
        ("26/12/2026", "AAPL", "50", "USD 218,60", "USD 300,00", "+USD 4.070,00", "+0,00%"),
    ]
    y = 375
    for row in filas_realizadas:
        c.txt(xs[0], y, row[0], size=11, mono=True, fill=MUTED)
        c.txt(xs[1], y, row[1], size=11, bold=True, fill=TEXT)
        c.txt(xs[2], y, row[2], size=11, mono=True, fill=MUTED)
        c.txt(xs[3], y, row[3], size=11, mono=True, fill=MUTED)
        c.txt(xs[4], y, row[4], size=11, bold=True, mono=True, fill=TEXT)
        c.box(xs[5]-5, y-3, 115, 22, fill=GREEN_L, r=6)
        c.txt(xs[5], y, row[5], size=11, bold=True, mono=True, fill=GREEN)
        c.txt(xs[6], y, row[6], size=11, bold=True, mono=True, fill=TEXT)
        y += 28

    c.line([(275, 495), (1225, 495)], fill=BORDER, width=2)
    c.txt(570, 508, "TOTAL · GANANCIA REALIZADA ACUMULADA", size=10, bold=True, fill=NAVY)
    c.box(875, 502, 125, 26, fill=GREEN_L, r=6)
    c.txt(882, 508, "+USD 18.460,00", size=11, bold=True, mono=True, fill=GREEN)

    c.save("09_detalle_cartera.png")
    print("Generado 09_detalle_cartera.png")

if __name__ == "__main__":
    generar_08_carteras()
    generar_09_detalle_cartera()
    print("Pantallazos 08 y 09 regenerados con éxito.")
