# -*- coding: utf-8 -*-
"""
Genera el Catálogo de Estilos Tailwind CSS actualizado para Tec Data.
Incluye todos los tokens y componentes usados en las 25 pantallas de la SPA.
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm, cm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Image as RLImage,
    Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)

BASE = "/Users/jorgeeduardocuellarvelasquez/_SistemasPracticas/_tec-data-gestion-integral/diseno_tecdat"
IMG_DIR = os.path.join(BASE, "pantallazos")
OUT_DIR = os.path.join(BASE, "documentos")
os.makedirs(OUT_DIR, exist_ok=True)

# ---------- Paleta real usada en las pantallas ----------
TEC_BG   = colors.HexColor("#f8fafc")
TEC_SURF = colors.HexColor("#ffffff")
TEC_BORD = colors.HexColor("#e2e8f0")
TEC_TEXT = colors.HexColor("#0f172a")
TEC_MUT  = colors.HexColor("#64748b")
TEC_PRI  = colors.HexColor("#064e73")   # azul petróleo
TEC_PRI_L= colors.HexColor("#dbeaf7")
TEC_SUCC = colors.HexColor("#10b981")
TEC_SUCC_L=colors.HexColor("#ecfdf5")
TEC_DANGER=colors.HexColor("#f43f5e")
TEC_DANGER_L=colors.HexColor("#fce7f3")
TEC_WARN = colors.HexColor("#f59e0b")
TEC_WARN_L=colors.HexColor("#fffbeb")
TEC_TEAL = colors.HexColor("#0e9f8e")
TEC_TEAL_L=colors.HexColor("#ccfbf1")
TEC_DARK = colors.HexColor("#0f172a")
TEC_DARK_SURF=colors.HexColor("#1e293b")
TEC_DARK_BORD=colors.HexColor("#334155")

PAGE_W, PAGE_H = A4
MARGEN = 20*mm
CONTENT_W = PAGE_W - 2*MARGEN

def st(name, **kw):
    base = dict(fontName="Helvetica", fontSize=9.5, leading=13.5, textColor=TEC_TEXT, alignment=TA_JUSTIFY)
    base.update(kw)
    return ParagraphStyle(name, **base)

S_TITLE   = st("title", fontName="Helvetica-Bold", fontSize=23, leading=28, textColor=TEC_PRI, alignment=TA_LEFT)
S_SUB     = st("sub", fontSize=12.5, leading=17, textColor=TEC_MUT, alignment=TA_LEFT)
S_H1      = st("h1", fontName="Helvetica-Bold", fontSize=15, leading=19, textColor=TEC_PRI, spaceBefore=16, spaceAfter=7, alignment=TA_LEFT)
S_H2      = st("h2", fontName="Helvetica-Bold", fontSize=11, leading=14.5, textColor=TEC_TEXT, spaceBefore=11, spaceAfter=4, alignment=TA_LEFT)
S_BODY    = st("body")
S_BULLET  = st("bullet", leftIndent=12, bulletIndent=2, spaceAfter=3, alignment=TA_JUSTIFY)
S_CAPTION = st("caption", fontSize=8.5, leading=11, textColor=TEC_MUT, alignment=TA_CENTER, spaceBefore=2, spaceAfter=6)
S_CELL    = st("cell", fontSize=8, leading=10, textColor=TEC_TEXT, alignment=TA_LEFT)
S_CELL_B  = st("cellb", fontName="Helvetica-Bold", fontSize=8, leading=10, textColor=TEC_PRI, alignment=TA_LEFT)
S_CELL_H  = st("cellh", fontName="Helvetica-Bold", fontSize=8.5, leading=11, textColor=colors.white, alignment=TA_LEFT)
S_CODE    = st("code", fontName="Courier", fontSize=8, leading=10.5, textColor=colors.HexColor("#064e73"), alignment=TA_LEFT)

def P(txt, style=S_BODY):
    return Paragraph(txt, style)

def cabecera_pie(canv, doc, titulo_doc):
    canv.saveState()
    canv.setFillColor(TEC_PRI)
    canv.rect(0, PAGE_H-13*mm, PAGE_W, 13*mm, stroke=0, fill=1)
    canv.setFillColor(colors.white)
    canv.setFont("Helvetica-Bold", 8.5)
    canv.drawString(MARGEN, PAGE_H-8*mm, "TEC DATA  ·  Gestión Integral de Activos Financieros")
    canv.setFont("Helvetica", 7.5)
    canv.drawRightString(PAGE_W-MARGEN, PAGE_H-8*mm, titulo_doc)
    canv.setStrokeColor(TEC_BORD)
    canv.setLineWidth(0.5)
    canv.line(MARGEN, 13*mm, PAGE_W-MARGEN, 13*mm)
    canv.setFillColor(TEC_MUT)
    canv.setFont("Helvetica", 7.5)
    canv.drawString(MARGEN, 8.5*mm, "Catálogo de Estilos Tailwind CSS · v1.1 · 19 de diciembre de 2026")
    canv.drawRightString(PAGE_W-MARGEN, 8.5*mm, f"Página {doc.page}")
    canv.restoreState()

def pdf_catalogo():
    path = os.path.join(OUT_DIR, "Catalogo_Estilos_Tailwind_TecData.pdf")
    doc = BaseDocTemplate(path, pagesize=A4,
                          leftMargin=MARGEN, rightMargin=MARGEN,
                          topMargin=18*mm, bottomMargin=16*mm,
                          title="Catalogo de Estilos Tailwind - Tec Data",
                          author="Tec Data - Diseno UX/UI")
    frame = Frame(MARGEN, 16*mm, CONTENT_W, PAGE_H-34*mm, id="f2")
    doc.addPageTemplates([PageTemplate(id="p2", frames=[frame],
                                       onPage=lambda c,d: cabecera_pie(c,d,"Catalogo de Estilos Tailwind CSS"))])

    E = []

    # ---------- PORTADA ----------
    E.append(Spacer(1, 22*mm))
    banda = Table([[P("CATÁLOGO DE ESTILOS", st("ct", fontName="Helvetica-Bold", fontSize=24, leading=30, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Tailwind CSS — Sistema de diseño de la interfaz Tec Data", st("cs", fontSize=12, leading=16, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))],
                   [P("Tokens, componentes, variantes dark y clases utilitarias usadas en las 25 pantallas de la SPA",
                      st("ct2", fontName="Helvetica-Bold", fontSize=13, leading=18, textColor=colors.white, alignment=TA_LEFT))],
                   [P("Tailwind CSS 4.3.5 · Plugin @tailwindcss/vite · Diseño elegante, minimalista y responsive",
                      st("ct3", fontSize=9, leading=13, textColor=colors.HexColor("#bfdbfe"), alignment=TA_LEFT))]],
                  colWidths=[CONTENT_W])
    banda.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), TEC_PRI),
        ("TOPPADDING", (0,0), (-1,0), 14),
        ("BOTTOMPADDING", (0,-1), (-1,-1), 14),
        ("TOPPADDING", (0,1), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-2), 2),
        ("LEFTPADDING", (0,0), (-1,-1), 14),
        ("RIGHTPADDING", (0,0), (-1,-1), 14),
    ]))
    E.append(banda)
    E.append(Spacer(1, 12*mm))
    E.append(P("Este catálogo recopila los design tokens, componentes y clases utilitarias de Tailwind CSS que definen la "
               "interfaz visual de Tec Data. Incluye la paleta de colores (azul petróleo, dorado, teal, verde/rojo), tipografía, "
               "espaciado, componentes reutilizables, variantes dark (modo oscuro) y reglas de consistencia aplicadas en las "
               "25 pantallas de la SPA.", S_BODY))
    E.append(Spacer(1, 4*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(PageBreak())

    # ---------- 1. DESIGN TOKENS ----------
    E.append(P("1. Design Tokens (valores base)", S_H1))
    E.append(P("Los tokens se definen como variables CSS en el tema de Tailwind y se consumen mediante clases utilitarias.", S_BODY))

    # Colores semánticos
    E.append(P("1.1 Paleta de colores semánticos", S_H2))
    cols = [
        ("--color-primary", "#064e73", "Azul petróleo — navegación, botones primarios, elementos seleccionados"),
        ("--color-primary-light", "#dbeaf7", "Fondo de elementos activos / seleccionados"),
        ("--color-accent", "#d9a02c", "Dorado — acento, conectando, avisos secundarios"),
        ("--color-teal", "#0e9f8e", "Teal — acciones positivas, publicaciones, CRM"),
        ("--color-success", "#10b981", "Verde — variaciones al alza, estado en vivo, éxito"),
        ("--color-success-light", "#ecfdf5", "Fondo de badges de éxito"),
        ("--color-danger", "#f43f5e", "Rojo — variaciones a la baja, error, peligro"),
        ("--color-danger-light", "#fce7f3", "Fondo de badges de peligro"),
        ("--color-warning", "#f59e0b", "Ámbar — conectando, sin credencial, advertencia"),
        ("--color-warning-light", "#fffbeb", "Fondo de avisos y banderines"),
        ("--color-text", "#0f172a", "slate-900 — texto primario, títulos"),
        ("--color-text-muted", "#64748b", "slate-500 — texto secundario, subtítulos"),
        ("--color-text-soft", "#94a3b8", "slate-400 — texto desactivado"),
        ("--color-bg", "#f8fafc", "slate-50 — fondo general de la aplicación"),
        ("--color-surface", "#ffffff", "blanco — superficie de tarjetas y modales"),
        ("--color-border", "#e2e8f0", "slate-200 — bordes de tarjetas, inputs, divisores"),
    ]
    data = [[P("Token CSS", S_CELL_H), P("Valor", S_CELL_H), P("Uso semántico", S_CELL_H)]]
    for nombre, valor, uso in cols:
        data.append([P(nombre, S_CELL_B), P(valor, S_CODE), P(uso, S_CELL)])
    t = Table(data, colWidths=[4.6*cm, 3.0*cm, CONTENT_W-4.6*cm-3.0*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)

    # Colores modo oscuro
    E.append(Spacer(1, 5*mm))
    E.append(P("1.2 Colores modo oscuro (variantes dark)", S_H2))
    cols_dark = [
        ("dark:bg", "#0f172a", "Fondo general en modo oscuro"),
        ("dark:surface", "#1e293b", "Superficie de tarjetas y modales oscuro"),
        ("dark:border", "#334155", "Bordes en modo oscuro"),
        ("dark:text", "#f8fafc", "Texto primario en modo oscuro"),
        ("dark:text-muted", "#94a3b8", "Texto secundario en modo oscuro"),
        ("dark:primary", "#3b82f6", "Acento primario en modo oscuro (blue-500)"),
        ("dark:success", "#34d399", "Éxito en modo oscuro (emerald-400)"),
        ("dark:danger", "#f87171", "Peligro en modo oscuro (red-400)"),
        ("dark:warning", "#fbbf24", "Advertencia en modo oscuro (amber-400)"),
    ]
    data = [[P("Token CSS", S_CELL_H), P("Valor", S_CELL_H), P("Uso semántico", S_CELL_H)]]
    for nombre, valor, uso in cols_dark:
        data.append([P(nombre, S_CELL_B), P(valor, S_CODE), P(uso, S_CELL)])
    t = Table(data, colWidths=[4.6*cm, 3.0*cm, CONTENT_W-4.6*cm-3.0*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_DARK),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)
    E.append(Spacer(1, 5*mm))
    E.append(P("Aplicación: se usan variantes <code>dark:</code> de Tailwind (ej. <code>dark:bg-slate-900</code>, "
               "<code>dark:text-slate-100</code>) activadas por la clase <code>dark</code> en el elemento raíz.", S_CODE))

    E.append(PageBreak())

    # ---------- 2. TIPOS Y ESPACIADO ----------
    E.append(P("2. Tipografía y espaciado", S_H1))
    E.append(P("Tipografía sin-serif (SF Pro / Inter). Jerarquía de tamaños usada en las pantallas:", S_BODY))
    tipo = [
        ("text-2xl / font-bold", "20 px", "Títulos de pantalla (H1)"),
        ("text-xl / font-bold", "16 px", "Subtítulos de sección (H2)"),
        ("text-base / font-bold", "14 px", "Etiquetas de componente, valores destacados"),
        ("text-base", "14 px", "Cuerpo de párrafos y celdas de tabla"),
        ("text-sm", "12 px", "Etiquetas de formulario, leyendas, badges"),
        ("text-xs", "11 px", "Texto de ayuda, pie de página, metadatos"),
        ("font-mono", "monospace", "Cifras monetarias y códigos"),
    ]
    data = [[P("Clase Tailwind", S_CELL_H), P("Tamaño", S_CELL_H), P("Uso", S_CELL_H)]]
    for c_, sz, uso in tipo:
        data.append([P(c_, S_CELL_B), P(sz, S_CELL), P(uso, S_CELL)])
    t = Table(data, colWidths=[4.6*cm, 2.2*cm, CONTENT_W-4.6*cm-2.2*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)
    E.append(Spacer(1, 5*mm))
    lay = [
        ("p-4 / p-6", "16 / 24 px", "Relleno interno de tarjetas y contenedores"),
        ("px-4 / py-2", "16 / 8 px", "Relleno horizontal de botones e inputs"),
        ("gap-2 / gap-4 / gap-6", "8 / 16 / 24 px", "Separación entre elementos en flex/grid"),
        ("mb-2 / mb-4 / mb-6", "8 / 16 / 24 px", "Margen inferior entre bloques"),
        ("w-full", "100%", "Ancho completo de contenedor"),
        ("h-10 / h-12 / h-14", "40 / 48 / 56 px", "Altura de inputs y botones"),
        ("rounded-xl / rounded-2xl", "12 / 24 px", "Radio de borde de tarjetas y modales"),
        ("rounded-full", "9999 px", "Píldoras/badges y avatares circulares"),
        ("shadow-sm", "0 1px 2px rgba(0,0,0,0.05)", "Sombra sutil de tarjetas"),
    ]
    data = [[P("Clase Tailwind", S_CELL_H), P("Valor", S_CELL_H), P("Uso", S_CELL_H)]]
    for c_, v, uso in lay:
        data.append([P(c_, S_CELL_B), P(v, S_CELL), P(uso, S_CELL)])
    t = Table(data, colWidths=[4.4*cm, 3.0*cm, CONTENT_W-4.4*cm-3.0*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)
    E.append(Spacer(1, 4*mm))
    E.append(P("Layout principal: barra superior fija (<code>h-18</code>), barra lateral fija (<code>w-64</code> en escritorio, "
               "oculta en móvil), área de contenido con padding. Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px).", S_BODY))

    E.append(PageBreak())

    # ---------- 3. COMPONENTES ----------
    E.append(P("3. Componentes de interfaz", S_H1))
    comps = [
        ("Botón primario", "bg-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 dark:bg-blue-500",
         "Acciones principales: Iniciar sesión, Generar reporte, Guardar, Nueva regla"),
        ("Botón secundario", "bg-white text-slate-900 border border-slate-200 font-bold px-4 py-2 rounded-xl hover:bg-slate-50 dark:bg-slate-800 dark:text-white dark:border-slate-600",
         "Acciones secundarias: Cancelar, Volver, Descargar, Seguir"),
        ("Botón teal (acción)", "bg-teal text-white font-bold px-4 py-2 rounded-xl hover:teal-dark dark:bg-teal-dark",
         "Acciones positivas: Crear alerta, Programar publicación, Registrar cliente"),
        ("Input de texto", "bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:ring-2 focus:ring-primary focus:border-transparent outline-none dark:bg-slate-800 dark:text-white dark:border-slate-600",
         "Campos de formulario (correo, contraseña, nombre, monto)"),
        ("OTP input (6 dígitos)", "w-10 h-12 rounded-8 border border-slate-200 text-center font-mono text-slate-900 focus:ring-2 focus:ring-primary dark:bg-slate-800 dark:border-slate-600",
         "Código TOTP de verificación en dos pasos"),
        ("Tarjeta (card)", "bg-white border border-slate-200 rounded-xl p-4 shadow-sm dark:bg-slate-800 dark:border-slate-600",
         "Tarjetas de activo, métricas, paneles de contenido"),
        ("Badge / píldora estado", "px-2.5 py-0.5 rounded-full text-xs font-bold",
         "Estado de alerta (Activa/Disparada), estado de integración (Conectado)"),
        ("Badge éxito", "bg-success-light text-success", "Estado en vivo, verificado, éxito"),
        ("Badge peligro", "bg-danger-light text-danger", "Error, bloqueado, sin credencial, variación a la baja"),
        ("Badge advertencia", "bg-warning-light text-warning", "Conectando, pendiente KYC, advertencia"),
        ("Tabla", "bg-white border border-slate-200 rounded-xl overflow-hidden dark:bg-slate-800 dark:border-slate-600",
         "Listados de posiciones, movimientos, auditoría, reportes, clientes"),
        ("Fila de tabla zebra", "bg-slate-50 alternate con bg-white dark:bg-slate-900 alternate dark:bg-slate-800",
         "Filas alternadas para legibilidad en claro y oscuro"),
        ("Banderín aviso", "bg-warning-l border border-amber-200 text-amber-800 rounded-xl p-3 dark:bg-amber-900/20 dark:border-amber-500/30 dark:text-amber-200",
         "Modo simulación, aviso de riesgo y licencia de datos"),
        ("Barra lateral", "bg-white border-r border-slate-200 w-64 hidden md:block dark:bg-slate-900 dark:border-slate-700",
         "Navegación principal (oculta en móvil)"),
        ("Barra superior", "bg-white border-b border-slate-200 h-18 flex items-center justify-between px-6 dark:bg-slate-900 dark:border-slate-700",
         "Cabecera fija con logo, búsqueda y usuario"),
        ("Modal", "bg-white rounded-16 shadow-lg dark:bg-slate-800 dark:border dark:border-slate-600",
         "Nuevo movimiento, confirmaciones, formularios emergentes"),
        ("Chip de categoría", "bg-primary-light text-primary border border-primary rounded-8 px-3 py-1 text-sm font-medium dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-500",
         "Filtros por categoría en mercado"),
        ("Sparkline", "líneas de 2px con color primario/éxito/peligro", "Mini-gráfica de tendencia dentro de tarjetas"),
        ("Donut", "arco de 6-8px con trazo primario/éxito/advertencia", "Asignación de cartera por tipo de activo"),
        ("Icono accesible", "Lucide, trazo 1.6, 16–18 px, siempre con etiqueta de texto", "Iconografía consistente en botones y barras"),
    ]
    data = [[P("Componente", S_CELL_H), P("Clases Tailwind", S_CELL_H), P("Uso", S_CELL_H)]]
    for nombre, clases, uso in comps:
        data.append([P(nombre, S_CELL_B), P(clases, S_CODE), P(uso, S_CELL)])
    t = Table(data, colWidths=[3.4*cm, 8.6*cm, CONTENT_W-3.4*cm-8.6*cm], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), TEC_PRI),
        ("GRID", (0,0), (-1,-1), 0.5, TEC_BORD),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, TEC_SURF]),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
    ]))
    E.append(t)

    E.append(Spacer(1, 6*mm))
    E.append(HRFlowable(width="100%", thickness=1, color=TEC_BORD))
    E.append(P("Fin del catálogo · Tailwind CSS 4.3.5 · Tec Data · v1.1 · 19 de diciembre de 2026", S_CAPTION))

    doc.build(E)
    print("PDF generado:", path)

pdf_catalogo()
print("Hecho Catálogo de Estilos Tailwind actualizado")
