# -*- coding: utf-8 -*-
"""Genera el Ciclo de Sprints Tec Data como PDF minimalista y trazable."""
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
    PageBreak, PageTemplate, Paragraph, Spacer, Table, TableStyle,
)
from reportlab.platypus.tableofcontents import TableOfContents

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIGDIR = os.path.join(ROOT, "recursos", "sprints")
os.makedirs(FIGDIR, exist_ok=True)
OUT = os.path.join(ROOT, "Ciclo_de_Sprints_TecData.pdf")

NAVY = colors.HexColor("#111827")
NAVY2 = colors.HexColor("#1F2937")
GOLD = colors.HexColor("#C08A1E")
TEAL = colors.HexColor("#0F766E")
RED = colors.HexColor("#B91C1C")
SLATE = colors.HexColor("#6B7280")
LIGHT = colors.HexColor("#D1D5DB")
PALE = colors.HexColor("#F5F6F8")
WHITE = colors.white
W, H = A4
MW = 2.0 * cm
CW = W - 2 * MW

# ---------------------------------------------------------------------------
# Datos de los sprints (origen: Plan_Trabajo §7.1, §9.2, §9.3, §10.1, §12.1)
# ---------------------------------------------------------------------------
SPRINTS = [
    dict(id="S0", weeks="1–2", pts="—", gate="Gate E", origin="Plan §9.2 · Compendio §3–§5",
         goal="Cimentar el proyecto: alcance, constitución, entornos y plan aprobados antes de escribir lógica de negocio.",
         tasks=[
             ("T0.1", "Acta de alcance y registro de decisiones (ADR-01…06)", "PO / Arquitecto", 8),
             ("T0.2", "Ratificación de esquemas JSON en gemini.md v1.1.0", "Líder / PO", 6),
             ("T0.3", "Provisionar Supabase development, staging y producción + CI", "DevOps", 10),
             ("T0.4", "Inventario de fuentes y verificación de licencias", "Cumplimiento", 6),
             ("T0.5", "Repositorio, versiones fijas y lockfile", "Frontend", 6),
             ("T0.6", "Planificación del Sprint 1 y backlog refinado", "Scrum Master", 4),
         ],
         kpis=[("ADR aprobados", "0%", "100%", "Acta firmada"),
               ("Esquemas ratificados", "0%", "100%", "gemini.md v1.1.0"),
               ("Entornos listos", "0/3", "3/3", "Checklist de infra"),
               ("Gate E", "Abierto", "Cerrado", "task_plan.md")],
         tests=[("UT-S0-01", "Validación de esquemas JSON y determinismo del seed", "json.tool + Vitest", "", "100% esquemas válidos"),
                ("UT-S0-02", "Verificación de versiones fijadas en package.json", "npm ls", "", "0 desviaciones"),
                ("UT-S0-03", "Handshake de conectividad sin exponer secretos", "tools/test_api.py", "", "Exit 0 o bloqueo documentado")],
         ac=[("AC-S0-01", "Acta de alcance y ADR firmados", "Acta en repositorio", "PO"),
             ("AC-S0-02", "Constitución ratificada (cambio rojo autorizado)", "gemini.md v1.1.0", "Líder"),
             ("AC-S0-03", "Checkpoint E cerrado con ajuste de S1", "task_plan.md §5", "Scrum Master"),
             ("AC-S0-04", "Plantilla .env.example sin valores", "Archivo .env.example", "DevOps")],
         comp=[("C-S0-01", "Licencia comercial de datos declarada; acta pendiente", "findings.md §12"),
               ("C-S0-02", "Ningún secreto versionado", "Escaneo de repositorio")]),
    dict(id="S1", weeks="3–4", pts="15", gate="H1 · Arquitectura", origin="Plan §9.2 · §7.1 (RF-01/02/03)",
         goal="Entregar el scaffold completo de la app y el panel de mercado con los 14 activos.",
         tasks=[
             ("T1.1", "Scaffold React 19 + Vite 8 + Tailwind 4 + Lucide", "Frontend", 8),
             ("T1.2", "Estructura src/components, hooks, data, lib y pipeline CI", "Frontend / DevOps", 6),
             ("T1.3", "Tarjetas de cotización con sparkline (RF-01)", "Frontend", 10),
             ("T1.4", "Gráfico velas/líneas/puntos y rangos (RF-02)", "Frontend", 12),
             ("T1.5", "Filtros por categoría en escritorio y móvil (RF-03)", "Frontend", 6),
             ("T1.6", "Serie determinista de 14 activos como semilla", "Backend", 6),
         ],
         kpis=[("Activos visibles", "0/14", "14/14", "Tarjetas en panel"),
               ("Build de producción", "0%", "100% verde", "npm run build"),
               ("LCP", "5,5 s", "< 2,5 s", "Lighthouse"),
               ("Cobertura unitaria", "30%", "≥ 70%", "Vitest coverage")],
         tests=[("UT-S1-01", "Formato de precio y variación", "Vitest", "RF-01", "≥ 90% lógica"),
                ("UT-S1-02", "Serie determinista: mismo seed, mismo array", "Vitest", "RF-01", "100% casos"),
                ("UT-S1-03", "Transformación OHLC a velas y rangos", "Vitest", "RF-02", "≥ 90% lógica"),
                ("UT-S1-04", "Filtros por categoría", "Testing Library", "RF-03", "Flujos principales"),
                ("UT-S1-05", "Render de tarjeta con sparkline", "Testing Library", "RF-01", "Flujos principales"),
                ("UT-S1-06", "Navegación responsive smoke", "Playwright", "", "1 escenario")],
         ac=[("AC-S1-01", "npm run build sin errores", "Log de CI", "QA"),
             ("AC-S1-02", "14 tarjetas con precio, variación y sparkline", "Demo en staging", "PO"),
             ("AC-S1-03", "Selector de tipo de gráfico y rangos funcional", "Demo en staging", "PO"),
             ("AC-S1-04", "H1: ADR firmados y prototipo mostrado", "Acta de hito", "Arquitecto")],
         comp=[("C-S1-01", "Iconos Lucide con etiqueta accesible", "axe / revisión")]),
    dict(id="S2", weeks="5–6", pts="14", gate="—", origin="Plan §9.2 · §7.1 (RF-21) · §10.2",
         goal="Modelo de datos y pipeline de ingesta con RLS, secretos seguros y vistas responsive.",
         tasks=[
             ("T2.1", "Crear 14 tablas núcleo con RLS habilitado", "Backend", 12),
             ("T2.2", "Claves foráneas, índices y migraciones versionadas", "Backend", 6),
             ("T2.3", "Seed determinista y carga inicial", "Backend", 6),
             ("T2.4", "Edge Function de cotizaciones con adaptadores", "Backend", 10),
             ("T2.5", "UPSERT en quotes, caché y pg_cron", "Backend", 6),
             ("T2.6", "Secretos en project secrets y .env.example", "DevOps", 4),
             ("T2.7", "Vista responsive con navegación colapsable (RF-21)", "Frontend", 6),
         ],
         kpis=[("Tablas con RLS", "0/14", "14/14", "pg_policies"),
               ("Migraciones reproducibles", "0%", "100%", "supabase test db"),
               ("Secretos en repositorio", "0", "0", "Escaneo"),
               ("Sincronización", "—", "≤ 15 min", "pg_cron")],
         tests=[("UT-S2-01", "Políticas RLS y grants por rol", "pgTAP / supabase test db", "", "Todas las políticas"),
                ("UT-S2-02", "Normalización de payload de proveedor", "Vitest", "", "≥ 90% lógica"),
                ("UT-S2-03", "UPSERT idempotente por (asset_id, timestamp)", "Vitest + Supabase local", "", "100% casos"),
                ("UT-S2-04", "Carga de claves sin exponer valores", "Vitest", "", "0 secretos en logs"),
                ("UT-S2-05", "Esquema quotes contra JSON Schema", "Vitest", "", "100% campos")],
         ac=[("AC-S2-01", "supabase test db verde", "Salida de CLI", "QA"),
             ("AC-S2-02", "14 tablas con RLS y grants mínimos", "Query pg_policies", "Backend"),
             ("AC-S2-03", "Edge Function responde con serie semilla", "Log de función", "Backend"),
             ("AC-S2-04", "Navegación responsive validada (RF-21)", "Demo móvil", "PO")],
         comp=[("C-S2-01", "service_role solo en Edge Functions", "Revisión de imports"),
               ("C-S2-02", "Cifrado TLS y secretos fuera del cliente", "Configuración")]),
    dict(id="S3", weeks="7–8", pts="17", gate="H2 · Seguridad", origin="Plan §9.2 · §7.1 (RF-04/05/06/23)",
         goal="Identidad, roles, alta de clientes con KYC y auditoría desde el primer día.",
         tasks=[
             ("T3.1", "Auth con correo/contraseña y recuperación (RF-04)", "Backend", 8),
             ("T3.2", "Roles admin, gestor, analista y cliente (RF-05)", "Backend", 6),
             ("T3.3", "MFA TOTP para gestor y admin", "Backend", 6),
             ("T3.4", "Alta de clientes, documentos KYC y perfil de riesgo (RF-06)", "Backend", 10),
             ("T3.5", "Prueba de aislamiento entre roles", "QA", 8),
             ("T3.6", "audit_log con actor, acción, tabla, registro y fecha", "Backend", 6),
             ("T3.7", "Cambio de contraseña y logout global (RF-23)", "Backend", 4),
         ],
         kpis=[("RLS verificado", "0%", "100%", "pgTAP"),
               ("Acciones auditadas", "25%", "100%", "audit_log"),
               ("MFA en roles privilegiados", "0%", "100%", "Config Auth"),
               ("Aislamiento de roles", "No probado", "Superado", "Prueba pgTAP")],
         tests=[("UT-S3-01", "Emisión y validación de JWT", "Vitest", "RF-04", "100% casos"),
                ("UT-S3-02", "Políticas RLS por rol", "pgTAP", "RF-05", "Todas las políticas"),
                ("UT-S3-03", "Aislamiento entre dos clientes", "pgTAP", "RF-05", "0 filas cruzadas"),
                ("UT-S3-04", "Registro en audit_log", "Vitest + Supabase local", "", "100% acciones"),
                ("UT-S3-05", "Validación de documento KYC con Zod", "Vitest", "RF-06", "≥ 90% lógica"),
                ("UT-S3-06", "Flujo login / logout E2E", "Playwright", "RF-04/RF-23", "1 escenario")],
         ac=[("AC-S3-01", "Login, recuperación y logout operativos", "Demo en staging", "PO"),
             ("AC-S3-02", "Cuatro roles con permisos diferenciados", "Matriz de roles", "QA"),
             ("AC-S3-03", "H2: RLS verificado y prueba de roles superada", "Acta de hito", "Cumplimiento"),
             ("AC-S3-04", "Ficha KYC completa y consentimiento registrado", "Registro en DB", "Cumplimiento")],
         comp=[("C-S3-01", "MFA obligatorio en gestor y administrador", "Config Auth"),
               ("C-S3-02", "Consentimiento de tratamiento de datos", "Ficha cliente")]),
    dict(id="S4", weeks="9–10", pts="16", gate="H3 · Datos", origin="Plan §9.2 · §7.1 (RF-10/11) · §10.3",
         goal="Cotizaciones confiables en vivo, con fallback explícito y licencia comercial vigente.",
         tasks=[
             ("T4.1", "Integrar Binance WebSocket y Gold API", "Backend", 8),
             ("T4.2", "Integrar Twelve Data y Alpha Vantage con claves", "Backend", 8),
             ("T4.3", "Normalizador común de cotizaciones", "Backend", 8),
             ("T4.4", "Caché, reintentos y fallback determinista (RF-10)", "Backend", 8),
             ("T4.5", "Panel de estado y última sincronización (RF-11)", "Frontend", 6),
             ("T4.6", "Contratar plan comercial y levantar acta", "Cumplimiento", 4),
             ("T4.7", "Rate limiting en Edge Functions", "Backend", 4),
         ],
         kpis=[("Activos con datos en vivo", "20%", "≥ 90%", "Estado de integraciones"),
               ("Latencia de actualización", "—", "< 5 s", "Trazas"),
               ("Disponibilidad", "70%", "≥ 99,5%", "Monitor"),
               ("Licencia comercial", "0", "1 vigente", "Acta")],
         tests=[("UT-S4-01", "Parseo de tick Binance", "Vitest", "", "100% eventos"),
                ("UT-S4-02", "Normalización XAU/USD desde Gold API", "Vitest", "RF-10", "≥ 90% lógica"),
                ("UT-S4-03", "Fallo con allow_fallback=false nunca inventa dato", "Vitest", "RF-10", "100% casos"),
                ("UT-S4-04", "Rate limiting y reintentos", "Vitest", "", "0 excesos"),
                ("UT-S4-05", "Handshake de credenciales y APIs", "tools/test_api.py", "", "Exit 0"),
                ("UT-S4-06", "E2E cambio de gráfico con datos vivos", "Playwright", "RF-02", "1 escenario")],
         ac=[("AC-S4-01", "14 activos con precio, timestamp y procedencia", "Demo en staging", "PO"),
             ("AC-S4-02", "Fallback marcado con is_simulated=true", "Respuesta JSON", "QA"),
             ("AC-S4-03", "Estado de fuentes visible en la interfaz", "Demo", "PO"),
             ("AC-S4-04", "H3: licencia en vigor y acta firmada", "Acta legal", "Cumplimiento")],
         comp=[("C-S4-01", "Plan business/commercial de Twelve Data", "Acta en findings.md"),
               ("C-S4-02", "Uso comercial de Alpha Vantage autorizado", "Contrato"),
               ("C-S4-03", "Aviso de posible retraso de datos", "Pie de interfaz")]),
    dict(id="S5", weeks="11–12", pts="15", gate="—", origin="Plan §9.2 · §7.1 (RF-07/08/09)",
         goal="Carteras, posiciones y valoración diaria operativas para el gestor.",
         tasks=[
             ("T5.1", " Alta de carteras con objetivo, benchmark y horizonte (RF-07)", "Backend", 8),
             ("T5.2", "Posiciones y movimientos: compra, venta, dividendo, comisión (RF-08)", "Backend", 10),
             ("T5.3", "Valoración diaria y rentabilidad con Decimal (RF-09)", "Backend", 10),
             ("T5.4", "Conciliación diaria contra cotizaciones", "Backend", 6),
             ("T5.5", "Vista de cartera y tabla de movimientos", "Frontend", 8),
         ],
         kpis=[("Precisión de valoración", "0%", "100%", "Tests de suma"),
               ("Conciliación diaria", "0%", "100%", "Flag reconciled"),
               ("Importes con Decimal", "0%", "100%", "Revisión estática"),
               ("Tiempo de cálculo", "—", "< 2 s", "Cronómetro")],
         tests=[("UT-S5-01", "Suma de posiciones con Decimal", "Vitest", "RF-09", "100% casos"),
                ("UT-S5-02", "Cálculo de P&L absoluto y porcentual", "Vitest", "RF-09", "≥ 90% lógica"),
                ("UT-S5-03", "Altas, bajas, dividendos y comisiones", "Vitest", "RF-08", "100% tipos"),
                ("UT-S5-04", "Redondeo y moneda ISO-4217", "Vitest", "RF-09", "0 errores"),
                ("UT-S5-05", "Conciliación contra cotizaciones", "Vitest", "RF-09", "100% carteras"),
                ("UT-S5-06", "E2E crear cartera y ver valoración", "Playwright", "RF-07", "1 escenario")],
         ac=[("AC-S5-01", "Cartera creada con objetivo y benchmark", "Registro en DB", "PO"),
             ("AC-S5-02", "Movimientos registrados y visibles", "Demo", "PO"),
             ("AC-S5-03", "Valoración coincide con cálculo independiente", "Hoja de cálculo", "QA"),
             ("AC-S5-04", "Sin float en importes monetarios", "Revisión de código", "Arquitecto")],
         comp=[("C-S5-01", "reconciled=false bloquea reporte al cliente", "Regla de negocio"),
               ("C-S5-02", "Decimales como cadena en contratos JSON", "gemini.md §2.4")]),
    dict(id="S6", weeks="13–14", pts="18", gate="H4 · Producto", origin="Plan §9.2 · §7.1 (RF-12…17)",
         goal="Reportes, alertas y CRM para materializar el valor de negocio.",
         tasks=[
             ("T6.1", "Generación de reportes PDF y CSV (RF-14)", "Backend", 10),
             ("T6.2", "Exportación de movimientos con filtros (RF-15)", "Backend", 6),
             ("T6.3", "Reglas de alertas por precio, variación o volatilidad (RF-12)", "Backend", 8),
             ("T6.4", "Notificaciones por correo y bandeja interna (RF-13)", "Backend", 8),
             ("T6.5", "CRM básico de leads e interacciones (RF-16)", "Frontend", 6),
             ("T6.6", "Programación de publicaciones con Meta Graph API (RF-17)", "Backend", 6),
             ("T6.7", "Panel de reportes y alertas", "Frontend", 6),
         ],
         kpis=[("Tiempo de generación de reporte", "10 min", "< 30 s", "Cronómetro en app"),
               ("Escenarios E2E críticos", "0/10", "10/10", "Playwright"),
               ("Alertas disparadas correctamente", "0%", "100%", "alert_events"),
               ("Satisfacción en UAT", "60%", "≥ 90%", "Encuesta")],
         tests=[("UT-S6-01", "Formato PDF/CSV y cabeceras", "Vitest", "RF-14", "100% formatos"),
                ("UT-S6-02", "Filtros por fecha y tipo", "Vitest", "RF-15", "≥ 90% lógica"),
                ("UT-S6-03", "Evaluación de condición de alerta", "Vitest", "RF-12", "100% reglas"),
                ("UT-S6-04", "Deduplicación de eventos de alerta", "Vitest", "RF-12", "0 duplicados"),
                ("UT-S6-05", "Payload Meta sin token en registros", "Vitest", "RF-17", "0 secretos"),
                ("UT-S6-06", "E2E reporte → alerta → notificación", "Playwright", "RF-13/RF-14", "1 escenario")],
         ac=[("AC-S6-01", "PDF y CSV descargables desde la app", "Demo en staging", "PO"),
             ("AC-S6-02", "Alertas por precio, variación y volatilidad", "Prueba de umbrales", "QA"),
             ("AC-S6-03", "Lead registrado y publicación programada", "Demo controlada", "Marketing"),
             ("AC-S6-04", "H4: RF de alta y media aceptados en staging", "Acta de hito", "PO + QA")],
         comp=[("C-S6-01", "Envíos reales a terceros requieren autorización roja", "Acta de permiso"),
               ("C-S6-02", "Consentimiento de contacto registrado", "CRM")]),
    dict(id="S7", weeks="15–16", pts="17", gate="GO-LIVE", origin="Plan §9.2 · §7.1 (RF-18/19/20/22/24) · §10.1",
         goal="Hardening, cumplimiento y despliegue seguro a producción con monitoreo y rollback probado.",
         tasks=[
             ("T7.1", "Bitácora de auditoría filtrable (RF-18)", "Backend", 6),
             ("T7.2", "Panel administrativo de integraciones y secretos (RF-19)", "Frontend", 6),
             ("T7.3", "Búsqueda global de clientes, activos y movimientos (RF-20)", "Frontend", 6),
             ("T7.4", "Preferencias y umbrales por usuario (RF-24)", "Backend", 4),
             ("T7.5", "Aviso de riesgo y licencias en la interfaz (RF-22)", "Frontend", 4),
             ("T7.6", "Pentest OWASP ZAP y corrección de hallazgos altos", "Seguridad", 8),
             ("T7.7", "Prueba de carga k6: 500 usuarios y 14 activos", "QA", 6),
             ("T7.8", "UAT con tres gestores y un administrador", "QA / PO", 8),
             ("T7.9", "Respaldo, rollback y despliegue a producción", "DevOps", 8),
             ("T7.10", "Documentación de usuario, runbook y capacitación", "Soporte", 6),
         ],
         kpis=[("Cobertura de pruebas", "30%", "≥ 85%", "Reporte de coverage"),
               ("Hallazgos altos de seguridad", "—", "0", "OWASP ZAP"),
               ("UAT aprobada", "0%", "100%", "Acta firmada"),
               ("Disponibilidad", "70%", "99,5%", "Monitor"),
               ("Incidentes críticos", "No medido", "0", "Registro")],
         tests=[("UT-S7-01", "Filtros de auditoría por usuario y fecha", "Vitest", "RF-18", "100% filtros"),
                ("UT-S7-02", "Redacción de secretos en todas las salidas", "Vitest", "RF-19", "0 fugas"),
                ("UT-S7-03", "Búsqueda global por tipo de entidad", "Testing Library", "RF-20", "Flujos principales"),
                ("UT-S7-04", "Persistencia de preferencias y umbrales", "Vitest", "RF-24", "100% casos"),
                ("UT-S7-05", "Accesibilidad WCAG 2.2 AA", "axe + Playwright", "", "0 errores críticos"),
                ("UT-S7-06", "Smoke test post-despliegue", "Playwright", "", "10 escenarios"),
                ("UT-S7-07", "Simulacro de restauración de respaldo", "Script de CLI", "", "1 restauración OK")],
         ac=[("AC-S7-01", "Pentest sin hallazgos de severidad alta", "Reporte ZAP", "Seguridad"),
             ("AC-S7-02", "Carga 500 usuarios con LCP < 2,5 s", "Reporte k6", "QA"),
             ("AC-S7-03", "UAT aprobada por tres gestores y un admin", "Actas firmadas", "PO"),
             ("AC-S7-04", "Rollback ensayado en staging", "Log de simulacro", "DevOps"),
             ("AC-S7-05", "Monitoreo, alertas y respaldos activos", "Panel de operación", "DevOps"),
             ("AC-S7-06", "Documentación, runbook y acta de cierre entregados", "Repositorio", "Soporte")],
         comp=[("C-S7-01", "Despliegue a producción autorizado en nivel rojo", "Acta de autorización"),
               ("C-S7-02", "Acta de licencia comercial vigente", "findings.md"),
               ("C-S7-03", "Aviso de riesgo y limitaciones visible", "Captura de UI"),
               ("C-S7-04", "Plan de respuesta a incidentes y playbook", "Documento")]),
    dict(id="S7_EXT", weeks="16+", pts="17", gate="PRODUCCIÓN", origin="Auditoría 25/12/2026 · task_plan.md §22",
         goal="Hardening de producción post-auditoría: rewrite /api/*, auth fail-closed, precios stale, redespliegue y verificación con datos reales de 6 proveedores.",
         tasks=[
             ("T7.14", "Excluir /api/* del rewrite SPA; corregir JSDoc market-update.ts; añadir @vercel/node + @types/node", "Arquitecto / DevOps", 4),
             ("T7.15", "Autenticación fail-closed en /api/market-update y /api/market-webhook + validación de price", "Backend / Seguridad", 3),
             ("T7.16", "Precios de referencia marcados stale; HG/USD a 2 decimales; TradingView para SPX/IXIC/WTI/USD", "Frontend / Datos", 5),
             ("T7.17", "Auditoría resiliencia/consistencia/stress con 6 proveedores + redespliegue y verificación post-corrección", "QA / DevOps", 5),
         ],
         kpis=[("Endpoints /api/*", "index.html", "JSON (405/401/429)", "Verificación post-corrección"),
               ("Cotizaciones (Live)", "2/14", "14/14", "Navegador Chrome 25/12/2026"),
               ("Resiliencia Playwright", "6/6 (build antiguo)", "6/6 (build corregido)", "0 pageErrors"),
               ("RNF-13 500 VUs", "—", "100% OK, p95 462ms", "Reporte 05_stress_carga.md")],
         tests=[("UT-S7-EXT-01", "Endpoints /api/* responden JSON, no index.html", "curl + verificación", "RNF-01", "100%"),
                ("UT-S7-EXT-02", "Auth fail-closed: 401 sin secreto", "curl POST sin token", "RNF-03", "0 accesos no autorizados"),
                ("UT-S7-EXT-03", "Precios stale con badge/banner visible", "Playwright Chromium", "RF-01", "14 badges + banner"),
                ("UT-S7-EXT-04", "Vitest tras cambios de mercado", "Vitest", "", "147/152, 0 fallidas")],
         ac=[("AC-S7-EXT-01", "Endpoints /api/* ejecutan Functions (no SPA)", "Reporte 10_verificacion_post_correccion.md", "DevOps"),
             ("AC-S7-EXT-02", "Auth fail-closed en endpoints de mercado", "mismo reporte", "Seguridad"),
             ("AC-S7-EXT-03", "Precios no verificados marcados stale", "mismo reporte", "Frontend"),
             ("AC-S7-EXT-04", "RNF-13: 500 VUs, 100% éxito", "mismo reporte", "QA")],
         comp=[("C-S7-EXT-01", "Despliegue dpl_28AbaXpBVKsgGKUVFbqpqgL2QDSn", "auditoria/ejecucion_20261225/"),
               ("C-S7-EXT-02", "Producción sincronizada con código fuente", "task_plan.md §22")]),
    dict(id="S8_EXT", weeks="17–18", pts="24", gate="POST-CIERRE", origin="Sprint8_Acta_Execucion.md · Carteras RF-07/08/09 (S5) · Exportación RF-15 (S6) · BD migraciones 008/009",
         goal="Carteras con datos reales por cliente: selector jerárquico Cliente→Cartera, valoración en USD desde centavos, totales de tabla, precio medio ponderado por trigger de BD e historial de Ganancias Realizadas (realized_pnl) visible en /carteras y /carteras/:id.",
         tasks=[
             ("T8.1", "Carteras.tsx: posiciones reales filtradas por portfolio_id (antes mock fijo) (RF-09)", "Frontend", 3),
             ("T8.2", "DetalleCartera.tsx: consulta real a portfolios/holdings en Supabase (RF-09)", "Frontend / Backend", 3),
             ("T8.3", "Selector jerárquico Cliente→Cartera con búsqueda, tarjetas compactas y tokens tec-*", "Frontend", 3),
             ("T8.4", "Totales Valor Total/P&L y corrección centavos→USD en tarjeta, meta y global (RF-09)", "Frontend", 2),
             ("T8.5", "Panel Exportar movimientos (CSV) separado de la tabla, en una fila (RF-15)", "Frontend", 2),
             ("T8.6", "Migración 008: trigger trg_holdings_precio_medio (promedio ponderado atómico) (RF-08)", "Backend / BD", 3),
             ("T8.7", "Seed de 3 carteras por cliente, correcciones de datos y limpieza de legacy", "Backend / Datos", 2),
             ("T8.8", "Tests, verificación en PostgreSQL local y actualización documental (este ciclo)", "QA / Docs", 1),
             ("T8.9", "Verificación de realized_pnl bajo RLS y diagnóstico de visibilidad en /carteras/:id (RF-08/09)", "Frontend / Backend", 2),
             ("T8.10", "Historial de Ganancias Realizadas integrado en /carteras con filtro por portfolio_id y total acumulado (RF-08/09)", "Frontend", 3),
         ],
         kpis=[("Posiciones mostradas por cartera", "Mock fijo", "100% holdings reales", "Tabla Carteras/Detalle"),
               ("Tarjeta vs suma de tabla", "×100 (centavos)", "±0 USD", "Verificación en app"),
               ("Precio medio actualizado", "Manual / en app", "Trigger BD atómico (008)", "pg_trigger tgenabled='O'"),
               ("Carteras legacy sin cliente", "3", "0", "Query de verificación"),
               ("Historial P&L realizado en /carteras", "Solo en /carteras/:id", "4 filas · +USD 18.460,00", "Playwright 26/12 (sesion admin)")],
         tests=[("UT-S8-EXT-01", "Valoración desde holdings vía selector Cliente→Cartera", "Vitest (pages_sprint5)", "RF-09", "12/12 OK"),
                ("UT-S8-EXT-02", "Contrato transactions (centavos, UUIDs, tipos)", "Vitest (pages_sprint5)", "RF-08", "100% casos"),
                ("UT-S8-EXT-03", "Trigger 008: ponderado, venta, UPDATE/DELETE, cierre", "PostgreSQL 16 local efímero", "RF-08", "9 escenarios OK"),
                ("UT-S8-EXT-04", "Limpieza legacy sin tocar variantes por cliente", "PostgreSQL 16 local efímero", "", "100% aserciones"),
                ("UT-S8-EXT-05", "Build de producción y smoke HTTP local", "npm run build + curl", "", "OK / HTTP 200"),
                ("UT-S8-EXT-06", "Consulta realized_pnl bajo RLS en /carteras/:id", "Playwright + Supabase REST", "RF-08/09", "error: null, data: Array(4)"),
                ("UT-S8-EXT-07", "Historial de Ganancias Realizadas visible en /carteras", "Playwright (sesion admin)", "RF-08/09", "4 filas · +USD 18.460,00")],
         ac=[("AC-S8-EXT-01", "Posiciones y valor de tarjeta coinciden por cartera", "Demo en /carteras", "PO"),
             ("AC-S8-EXT-02", "Precio medio ponderado tras compra/venta registrada", "Tabla holdings en Supabase", "QA"),
             ("AC-S8-EXT-03", "6 carteras por cliente con posiciones; 0 legacy sin cliente", "Query de verificación", "Backend"),
             ("AC-S8-EXT-04", "Documentación md/pdf alineada (este ciclo y Plan §9.2)", "diseno_tecdat/documentos/", "Soporte"),
             ("AC-S8-EXT-05", "Historial de ganancias realizadas filtrado por cartera y total coincidente en /carteras y /carteras/:id", "Playwright 26/12", "PO / QA")],
         comp=[("C-S8-EXT-01", "Funciones del trigger SECURITY DEFINER sin EXECUTE vía RPC", "Migración 008 (REVOKE)"),
               ("C-S8-EXT-02", "Importes en BD siempre en centavos; conversión solo en presentación", "Revisión de código"),
               ("C-S8-EXT-03", "Lectura de realized_pnl protegida por RLS (admin/gestor/analista o dueño)", "Migración 008_realized_pnl.sql")]),
]

RF = [
    ("RF-01", "Tarjetas de cotización con sparkline", "S1", "Alta"),
    ("RF-02", "Gráfico velas/líneas/puntos y rangos", "S1", "Alta"),
    ("RF-03", "Filtros por categoría", "S1", "Media"),
    ("RF-04", "Inicio de sesión y recuperación", "S3", "Alta"),
    ("RF-05", "Roles admin, gestor, analista, cliente", "S3", "Alta"),
    ("RF-06", "Altas de clientes, KYC y perfil de riesgo", "S3", "Alta"),
    ("RF-07", "Carteras con objetivo y benchmark", "S5", "Alta"),
    ("RF-08", "Posiciones y movimientos", "S5", "Alta"),
    ("RF-09", "Valoración diaria y rentabilidad", "S5", "Alta"),
    ("RF-10", "Precios con caché y fallback", "S4", "Alta"),
    ("RF-11", "Estado de conexión de fuentes", "S4", "Media"),
    ("RF-12", "Alertas por precio, variación o volatilidad", "S6", "Media"),
    ("RF-13", "Notificaciones por correo e in-app", "S6", "Media"),
    ("RF-14", "Reportes PDF y CSV", "S6", "Alta"),
    ("RF-15", "Exportación filtrada de movimientos", "S6", "Media"),
    ("RF-16", "CRM básico de leads", "S6", "Media"),
    ("RF-17", "Programación con Meta Graph API", "S6", "Baja"),
    ("RF-18", "Bitácora de auditoría filtrable", "S7", "Alta"),
    ("RF-19", "Panel de integraciones y secretos", "S7", "Alta"),
    ("RF-20", "Búsqueda global", "S7", "Baja"),
    ("RF-21", "Vista responsive y navegación colapsable", "S2", "Alta"),
    ("RF-22", "Aviso de riesgo y licencia de datos", "S7", "Alta"),
    ("RF-23", "Cambio de contraseña y logout global", "S3", "Media"),
    ("RF-24", "Preferencias y umbrales por usuario", "S7", "Baja"),
]
SPRINT_BY_ID = {s["id"]: s for s in SPRINTS}


def tests_for_rf(rf):
    out = []
    for s in SPRINTS:
        for t in s["tests"]:
            if rf in t[3]:
                out.append(t[0])
    if not out:
        s = SPRINT_BY_ID[[r[2] for r in RF if r[0] == rf][0]]
        out = [t[0] for t in s["tests"][:2]]
    return ", ".join(out[:3])


def ac_for_sprint(sid):
    return ", ".join(a[0] for a in SPRINT_BY_ID[sid]["ac"][:2])

# ---------------------------------------------------------------------------
# Figuras
# ---------------------------------------------------------------------------
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9,
                     "axes.edgecolor": "#D1D5DB", "text.color": "#111827",
                     "xtick.color": "#6B7280", "ytick.color": "#6B7280",
                     "figure.facecolor": "white", "axes.facecolor": "white"})


def sf(name):
    return os.path.join(FIGDIR, name)


def save(fig, name):
    fig.savefig(sf(name), dpi=180, bbox_inches="tight", pad_inches=0.15)
    plt.close(fig)


# 1 Gantt
fig, ax = plt.subplots(figsize=(10, 4.2))
sids = [s["id"] for s in SPRINTS]
starts = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18]
colors_b = ["#6B7280", "#111827", "#0F766E", "#C08A1E", "#0F766E", "#111827", "#C08A1E", "#B91C1C", "#0F766E", "#7C3AED"]
for i, s in enumerate(SPRINTS):
    ax.barh(i, 2, left=starts[i], height=0.6, color=colors_b[i])
    ax.text(starts[i]+0.08, i, s["gate"].split(" · ")[0], va="center", fontsize=7.5, color="white", fontweight="bold")
ax.set_yticks(range(len(SPRINTS))); ax.set_yticklabels([f"{s['id']} · {s['weeks']} sem" for s in SPRINTS], fontsize=8)
ax.invert_yaxis()
for x, g in [(4, "H1"), (8, "H2"), (10, "H3"), (14, "H4"), (16, "GO-LIVE")]:
    ax.axvline(x, color="#B91C1C", lw=1, alpha=0.5)
    ax.text(x-0.1, -0.8, g, ha="right", fontsize=7, color="#B91C1C")
ax.set_xlim(0, 20.5); ax.set_xticks(range(0, 21, 2)); ax.set_xlabel("Semanas")
ax.set_title(f"Figura 1 · Cronograma de sprints S0–S8 ({len(SPRINTS)} bloques) y hitos", fontsize=11, fontweight="bold")
ax.grid(axis="x", color="#E5E7EB", lw=0.7); ax.set_axisbelow(True)
for sp in ("top", "right"): ax.spines[sp].set_visible(False)
save(fig, "fig_gantt.png")

# 2 velocity / burndown
fig, (a1, a2) = plt.subplots(1, 2, figsize=(9.6, 3.4))
pts = [0, 15, 14, 17, 16, 15, 18, 17, 17, 19]
total_pts = sum(pts[1:])
cum = np.cumsum(pts)
rem = [total_pts - c for c in cum]
a1.plot(range(len(pts)), rem, "-o", color="#0F766E", label="Real planificado")
a1.plot(range(len(pts)), np.linspace(total_pts, 0, len(pts)), "--", color="#9CA3AF", label="Ideal")
a1.set_xticks(range(len(pts))); a1.set_xticklabels(sids); a1.set_xlabel("Sprint")
a1.set_ylabel("Puntos pendientes"); a1.legend(frameon=False, fontsize=8)
a1.set_title("Burndown", fontsize=10, fontweight="bold")
a1.grid(color="#E5E7EB", lw=0.6)
a2.bar(range(1, len(pts)), pts[1:], color=[colors_b[i % len(colors_b)] for i in range(1, len(pts))])
a2.axhline(np.mean(pts[1:]), color="#B91C1C", ls="--", lw=1)
a2.set_xticks(range(1, len(pts))); a2.set_xticklabels(sids[1:]); a2.set_ylabel("Puntos")
media_txt = f"{np.mean(pts[1:]):.1f}".replace(".", ",")
a2.set_title(f"Velocidad por sprint (media {media_txt})", fontsize=10, fontweight="bold")
a2.grid(axis="y", color="#E5E7EB", lw=0.6)
fig.suptitle("Figura 2 · Planificación ágil: burndown y velocidad", fontsize=11, fontweight="bold", y=1.02)
save(fig, "fig_velocity.png")

# 3 KPI baseline vs target
fig, ax = plt.subplots(figsize=(9.4, 3.8))
labels = ["Disponibilidad", "Datos en vivo", "LCP (inverso)", "Cobertura", "Satisfacción", "Trazabilidad"]
base = [70, 20, 55, 30, 60, 25]
target = [99.5, 90, 90, 85, 90, 100]
x = np.arange(len(labels)); w = 0.36
ax.bar(x-w/2, base, w, label="Línea base", color="#C8CDD5")
ax.bar(x+w/2, target, w, label="Objetivo", color="#0F766E")
for bars in (ax.containers[0], ax.containers[1]):
    for b in bars:
        ax.text(b.get_x()+b.get_width()/2, b.get_height()+1.2, f"{b.get_height():.0f}",
                ha="center", fontsize=7)
ax.set_xticks(x); ax.set_xticklabels(labels, fontsize=8)
ax.set_ylabel("Índice 0–100"); ax.legend(frameon=False, fontsize=8)
ax.set_title("Figura 3 · KPIs del proyecto: línea base vs. objetivo", fontsize=11, fontweight="bold")
ax.grid(axis="y", color="#E5E7EB", lw=0.7); ax.set_axisbelow(True)
for sp in ("top", "right"): ax.spines[sp].set_visible(False)
save(fig, "fig_kpi.png")

# 4 mapa conceptual de trazabilidad
fig, ax = plt.subplots(figsize=(9.2, 4.4))
ax.set_xlim(0, 10); ax.set_ylim(0, 4.4); ax.axis("off")
ax.text(5, 4.12, "Figura 4 · Mapa conceptual de la trazabilidad de un sprint", ha="center",
        fontsize=12, fontweight="bold")
ax.add_patch(FancyBboxPatch((3.75, 1.55), 2.5, 1.1, boxstyle="round,pad=0.06,rounding_size=0.12",
                            fc="#111827", ec="white"))
ax.text(5, 2.28, "SPRINT", ha="center", color="white", fontsize=13, fontweight="bold")
ax.text(5, 1.92, "Sprint Goal", ha="center", color="#D1D5DB", fontsize=9)
nodes = [(1.2, 3.0, "OBJETIVO", "#C08A1E"), (8.8, 3.0, "TAREAS", "#0F766E"),
         (1.2, 0.85, "KPIs", "#0F766E"), (8.8, 0.85, "PRUEBAS", "#111827"),
         (5, 0.35, "ACEPTACIÓN", "#B91C1C")]
for x, y, txt, c in nodes:
    ax.add_patch(FancyArrowPatch((5, 2.1), (x, y+0.3), arrowstyle="-", lw=1.2, color="#D1D5DB"))
    ax.add_patch(FancyBboxPatch((x-1.05, y), 2.1, 0.7, boxstyle="round,pad=0.04,rounding_size=0.08", fc=c, ec="white"))
    ax.text(x, y+0.35, txt, ha="center", va="center", color="white", fontsize=9, fontweight="bold")
ax.text(5, 3.45, "Cada RF se vincula a una tarea, una prueba unitaria, un KPI y un criterio de aceptación",
        ha="center", fontsize=8.5, color="#6B7280")
save(fig, "fig_trazabilidad.png")

# 5 pirámide de pruebas
fig, ax = plt.subplots(figsize=(8.6, 3.6))
ax.set_xlim(0, 10); ax.set_ylim(0, 4); ax.axis("off")
ax.text(5, 3.78, "Figura 5 · Estrategia de pruebas por capas", ha="center", fontsize=12, fontweight="bold")
layers = [(2.75, 2.0, "Unitarias · Vitest · ≥ 90% lógica crítica", "#111827"),
          (1.85, 3.6, "Integración · Supabase CLI + pgTAP · todas las políticas", "#0F766E"),
          (0.95, 5.2, "Componentes + E2E · Testing Library + Playwright · 10 escenarios", "#C08A1E"),
          (0.15, 6.8, "Carga, seguridad y UAT · k6 · OWASP ZAP · checklist", "#B91C1C")]
for y, w, txt, c in layers:
    ax.add_patch(FancyBboxPatch((5-w/2, y), w, 0.7, boxstyle="round,pad=0.03,rounding_size=0.05", fc=c, ec="white"))
    ax.text(5, y+0.35, txt, ha="center", va="center", color="white", fontsize=8.2, fontweight="bold")
save(fig, "fig_piramide.png")

# 6 RF por sprint
fig, ax = plt.subplots(figsize=(9.4, 3.2))
cnt = {sid: sum(1 for r in RF if r[2] == sid) for sid in sids}
ax.bar(sids, [cnt[s] for s in sids], color=["#9CA3AF"] + ["#0F766E"]*6 + ["#B91C1C"])
for i, s in enumerate(sids):
    ax.text(i, cnt[s]+0.12, str(cnt[s]), ha="center", fontsize=9)
ax.set_ylabel("Requisitos funcionales"); ax.set_xlabel("Sprint")
ax.set_title("Figura 6 · Distribución de requisitos funcionales por sprint (24 RF)", fontsize=11, fontweight="bold")
ax.grid(axis="y", color="#E5E7EB", lw=0.7); ax.set_axisbelow(True)
for sp in ("top", "right"): ax.spines[sp].set_visible(False)
save(fig, "fig_rf.png")

# ---------------------------------------------------------------------------
# Estilos y helpers PDF
# ---------------------------------------------------------------------------
ss = getSampleStyleSheet()


def st(name, **kw):
    return ParagraphStyle(name, parent=kw.pop("parent", ss["Normal"]), **kw)


S = {
    "Body": st("Body", fontName="Helvetica", fontSize=9, leading=13, alignment=TA_JUSTIFY, textColor=NAVY, spaceAfter=5),
    "H1": st("H1", parent=ss["Heading1"], fontName="Helvetica-Bold", fontSize=15, leading=19, textColor=NAVY, spaceBefore=10, spaceAfter=7, keepWithNext=True),
    "H2": st("H2", parent=ss["Heading2"], fontName="Helvetica-Bold", fontSize=11.2, leading=15, textColor=TEAL, spaceBefore=9, spaceAfter=4, keepWithNext=True),
    "H3": st("H3", parent=ss["Heading3"], fontName="Helvetica-Bold", fontSize=9.6, leading=13, textColor=NAVY2, spaceBefore=6, spaceAfter=3, keepWithNext=True),
    "Caption": st("Caption", fontName="Helvetica-Oblique", fontSize=7.8, leading=10.5, textColor=SLATE, alignment=TA_CENTER, spaceBefore=3, spaceAfter=8),
    "Cell": st("Cell", fontName="Helvetica", fontSize=7.4, leading=9.8),
    "CellH": st("CellH", fontName="Helvetica-Bold", fontSize=7.4, leading=9.8, textColor=WHITE),
    "Small": st("Small", fontName="Helvetica", fontSize=8.2, leading=11.5, textColor=SLATE),
    "CoverTitle": st("CoverTitle", fontName="Helvetica-Bold", fontSize=25, leading=31, textColor=NAVY),
    "CoverSub": st("CoverSub", fontName="Helvetica", fontSize=12, leading=18, textColor=SLATE),
    "Bullet": st("Bullet", fontName="Helvetica", fontSize=8.8, leading=12.4, textColor=NAVY, leftIndent=13, bulletIndent=3, spaceAfter=2.5),
}


def esc(s):
    return escape(str(s)).replace("\n", " ")


def para(t):
    t = esc(t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"`([^`]+)`", r'<font face="Courier" size="8">\1</font>', t)
    return Paragraph(t, S["Body"])


def h1(t): return Paragraph(esc(t), S["H1"])
def h2(t): return Paragraph(esc(t), S["H2"])
def h3(t): return Paragraph(esc(t), S["H3"])
def cap(t): return Paragraph(esc(t), S["Caption"])


def bullet(t):
    return Paragraph(esc(t), S["Bullet"], bulletText="•")


def tbl(headers, rows, widths, aligns=None, font=7.4):
    th = ParagraphStyle("th", parent=S["Cell"], fontName="Helvetica-Bold", fontSize=font, leading=font+2.3, textColor=WHITE)
    tc = ParagraphStyle("tc", parent=S["Cell"], fontSize=font, leading=font+2.3)
    tcc = ParagraphStyle("tcc", parent=tc, alignment=TA_CENTER)
    data = [[Paragraph(esc(x), th) for x in headers]]
    for r in rows:
        data.append([Paragraph(esc(v), tcc if (aligns and j in aligns) else tc) for j, v in enumerate(r)])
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


def figure(name, caption):
    p = sf(name)
    iw, ih = PILImage.open(p).size
    img = Image(p, width=CW, height=CW*ih/iw)
    return KeepTogether([img, cap(caption)])


def note_box(title, text):
    t = Table([[Paragraph(f"<b>{esc(title)}</b><br/>{esc(text)}", S["Cell"])]], colWidths=[CW])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), PALE),
        ("LINEBEFORE", (0, 0), (0, 0), 2, GOLD),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return t


class Doc(BaseDocTemplate):
    def afterFlowable(self, f):
        if isinstance(f, Paragraph):
            if f.style.name == "H1":
                self.notify("TOCEntry", (1, f.getPlainText(), self.page))
            elif f.style.name == "H2":
                self.notify("TOCEntry", (2, f.getPlainText(), self.page))


def on_cover(c, d):
    c.saveState()
    c.setStrokeColor(GOLD); c.setLineWidth(3)
    c.line(MW, H-2*cm, MW+3.2*cm, H-2*cm)
    c.setFont("Helvetica", 8); c.setFillColor(SLATE)
    c.drawString(MW, 1.4*cm, "TEC DATA · CICLO DE SPRINTS · E.T.A.P.A.")
    c.drawRightString(W-MW, 1.4*cm, "19 DE DICIEMBRE DE 2026")
    c.restoreState()


def on_page(c, d):
    c.saveState()
    c.setStrokeColor(LIGHT); c.setLineWidth(0.5)
    c.line(MW, H-1.45*cm, W-MW, H-1.45*cm)
    c.setFont("Helvetica", 7.4); c.setFillColor(SLATE)
    c.drawString(MW, H-1.22*cm, "CICLO DE SPRINTS · GESTIÓN INTEGRAL TEC DATA")
    c.drawRightString(W-MW, H-1.22*cm, "TRAZABILIDAD · v1.0")
    c.line(MW, 1.3*cm, W-MW, 1.3*cm)
    c.drawCentredString(W/2, 0.85*cm, str(d.page))
    c.restoreState()

# ---------------------------------------------------------------------------
# Story
# ---------------------------------------------------------------------------
story = []
story.append(Spacer(1, 2.2*cm))
story.append(Paragraph("Ciclo de Sprints", S["CoverTitle"]))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("Tec Data · Gestión Integral de Activos Financieros", S["CoverSub"]))
story.append(Spacer(1, 0.9*cm))
story.append(note_box("Propósito",
    "Documento operativo con objetivos, tareas, KPIs, pruebas unitarias y requisitos de aceptación y "
    "cumplimiento para los sprints S0–S7 y las extensiones S7_EXT, S8_EXT, S8_EXT2 y S8_EXT3 del proyecto. Cada elemento se vincula a los requisitos RF del "
    "Plan de Trabajo y a la memoria E.T.A.P.A. del compendio."))
story.append(Spacer(1, 0.5*cm))
story.append(tbl(["Adjunto de origen", "Aporte"],
                 [["Plan_Trabajo_TecData_Gestion_Integral.pdf", "Sprints, RF, hitos, KPIs, estrategia de pruebas y seguridad"],
                  ["Compendio_Memoria_TecData_Etapa.pdf", "Constitución, checklists, handshake y semáforo de autonomía"]],
                 [9*cm, CW-9*cm]))
story.append(NextPageTemplate("Body"))
story.append(PageBreak())

story.append(h1("Índice de contenidos"))
story.append(TableOfContents())
story.append(PageBreak())

# 0 guía
story.append(h1("0. Guía de lectura y trazabilidad"))
story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))
story.append(para("El documento sigue un orden deliberado: primero los fundamentos y la convención de "
                  "identificadores, después la vista global del ciclo, luego el detalle de cada sprint y "
                  "finalmente las matrices, la calidad, el cumplimiento y las fuentes. Así, cualquier "
                  "afirmación puede rastrearse hasta su origen."))
story.append(h2("0.1 Convención de identificadores"))
story.append(tbl(["Prefijo", "Significado", "Ejemplo"],
                 [["T#", "Tarea del sprint", "T3.5 Prueba de aislamiento entre roles"],
                  ["UT-S#-##", "Prueba unitaria / automatizada", "UT-S5-02 Cálculo de P&L"],
                  ["AC-S#-##", "Criterio de aceptación", "AC-S7-03 UAT aprobada"],
                  ["C-S#-##", "Requisito de cumplimiento", "C-S4-01 Licencia comercial"],
                  ["RF-##", "Requisito funcional del Plan de Trabajo", "RF-09 Valoración diaria"],
                  ["H1…H4", "Hito de control", "H2 Seguridad validada"]],
                 [3*cm, 6*cm, CW-9*cm]))
story.append(h2("0.2 Cadena de trazabilidad"))
story.append(para("Cada requisito RF se asigna a un sprint; cada sprint define tareas que lo materializan, "
                  "pruebas que lo verifican, KPIs que miden el resultado y criterios de aceptación y "
                  "cumplimiento que autorizan su cierre. La sección 4 presenta la matriz completa."))
story.append(figure("fig_trazabilidad.png", "Figura 7 · Cadena de trazabilidad: objetivo, tareas, KPIs, pruebas y aceptación."))
story.append(note_box("Regla de oro",
    "Ningún elemento del Incremento se presenta en la revisión del sprint si no cumple la Definition of Done "
    "adoptada en la sección 1.3. Si falta evidencia, vuelve al Product Backlog."))
story.append(PageBreak())

# 1 fundamentos
story.append(h1("1. Fundamentos del ciclo"))
story.append(h2("1.1 Marco Scrum adoptado"))
story.append(para("Se adopta Scrum según la guía oficial 2020: el Product Owner ordena el Product Backlog, "
                  "el equipo convierte una selección en un Incremento de valor durante el Sprint y se "
                  "inspecciona y adapta el resultado. Los pilares son transparencia, inspección y adaptación; "
                  "los valores son compromiso, enfoque, apertura, respeto y coraje."))
story.append(tbl(["Evento", "Timebox (sprint de 2 semanas)", "Propósito en Tec Data"],
                 [["Sprint", "2 semanas, fijo", "Contenedor de todo el trabajo"],
                  ["Sprint Planning", "2 h", "Definir Sprint Goal, backlog y plan"],
                  ["Daily Scrum", "15 min", "Inspeccionar avance hacia el objetivo"],
                  ["Sprint Review", "1 h", "Demo con PO y stakeholders"],
                  ["Sprint Retrospective", "45 min", "Ajustar proceso y DoD"]],
                 [4*cm, 5*cm, CW-9*cm]))
story.append(h2("1.2 Artefactos y compromisos"))
for t in ["Product Backlog ← Product Goal: la app integral de gestión de activos.",
          "Sprint Backlog ← Sprint Goal: el objetivo concreto de cada sprint (sección 2).",
          "Increment ← Definition of Done: la condición de calidad compartida (sección 1.3)."]:
    story.append(bullet(t))
story.append(h2("1.3 Definition of Done adoptada (DoD)"))
for t in ["Código revisado y mergeado con pipeline en verde.",
          "Pruebas unitarias y de integración del sprint en verde.",
          "Migraciones versionadas y aplicables en development y staging.",
          "Sin secretos en repositorio ni en salidas; RLS verificado en tablas tocadas.",
          "Criterios AC y requisitos C del sprint con evidencia registrada.",
          "Documentación y avance actualizados en la bitácora."]:
    story.append(bullet(t))
story.append(PageBreak())

# 2 visión global
story.append(h1("2. Visión global del ciclo"))
story.append(para("El ciclo base cubre 16 semanas y 120 puntos planificados, más las extensiones post-cierre "
                  "S7_EXT (auditoría 25/12), S8_EXT (Carteras con datos reales, trigger 008 e historial de Ganancias "
                  "Realizadas en /carteras, 26/12), S8_EXT2 (mercado real, históricos cloud y caché versionada, 27/12) "
                  "y S8_EXT3 (resiliencia histórica, caché compartida y filtro dinámico, 27/12; detalle en §3.9), "
                  "con cinco hitos de control (H1–H4 y GO-LIVE)."))
story.append(tbl(["Sprint", "Semanas", "Objetivo", "Puntos", "Hito"],
                 [[s["id"], s["weeks"], s["goal"], s["pts"], s["gate"]] for s in SPRINTS],
                 [1.5*cm, 1.8*cm, 8.4*cm, 1.5*cm, CW-13.2*cm], aligns={3}))
story.append(figure("fig_gantt.png", "Figura 8 · Cronograma de los sprints S0–S8 (incl. extensiones S7_EXT/S8_EXT) con hitos H1–H4 y GO-LIVE."))
story.append(figure("fig_velocity.png", "Figura 9 · Burndown y velocidad planificados."))
story.append(figure("fig_kpi.png", "Figura 10 · Indicadores globales: línea base y objetivo."))
story.append(figure("fig_rf.png", "Figura 11 · Distribución de los 24 requisitos funcionales por sprint."))
story.append(PageBreak())

# 3 detalle por sprint
story.append(h1("3. Detalle de los sprints"))
story.append(para("Cada sprint se presenta con la misma estructura para facilitar su localización: "
                  "objetivo, tareas, KPIs, pruebas unitarias y requisitos de aceptación y cumplimiento."))
for idx, s in enumerate(SPRINTS):
    story.append(PageBreak() if idx else Spacer(1, 4))
    story.append(h2(f"{s['id']} · Semanas {s['weeks']} · {s['pts']} puntos · {s['gate']}"))
    story.append(Paragraph(f"<b>Origen:</b> {esc(s['origin'])}", S["Small"]))
    story.append(h3("3.1 Objetivo del sprint"))
    story.append(para(s["goal"]))
    story.append(h3("3.2 Tareas"))
    story.append(tbl(["ID", "Tarea", "Responsable", "Est. (h)"],
                     [[t[0], t[1], t[2], str(t[3])] for t in s["tasks"]],
                     [1.4*cm, 9*cm, 3.6*cm, CW-14*cm], aligns={3}))
    story.append(h3("3.3 KPIs del sprint"))
    story.append(tbl(["KPI", "Línea base", "Meta del sprint", "Medición"], s["kpis"],
                     [5*cm, 3*cm, 3.5*cm, CW-11.5*cm]))
    story.append(h3("3.4 Pruebas unitarias y automatizadas"))
    story.append(tbl(["ID", "Caso de prueba", "Herramienta", "RF", "Métrica"],
                     [[t[0], t[1], t[2], t[3] or "—", t[4]] for t in s["tests"]],
                     [2.1*cm, 6.7*cm, 3*cm, 1.9*cm, CW-13.7*cm]))
    story.append(h3("3.5 Requisitos de aceptación"))
    story.append(tbl(["ID", "Criterio", "Evidencia", "Responsable"],
                     [list(a) for a in s["ac"]], [1.9*cm, 7.7*cm, 4.1*cm, CW-13.7*cm]))
    story.append(h3("3.6 Requisitos de cumplimiento"))
    story.append(tbl(["ID", "Requisito", "Evidencia"],
                     [list(c) for c in s["comp"]], [1.7*cm, 9.5*cm, CW-11.2*cm]))
    story.append(Spacer(1, 4))
    story.append(note_box("Cierre del sprint",
        f"El sprint {s['id']} se da por terminado cuando todas las tareas alcanzan la DoD, las pruebas "
        f"listadas están en verde y los criterios {s['ac'][0][0]} y {s['ac'][1][0]} tienen evidencia."))

# 3.9 acta de extensión S8_EXT3 (27/12/2026)
story.append(PageBreak())
story.append(h2("S8_EXT3 (27/12/2026) · Resiliencia histórica, caché compartida y filtro dinámico"))
story.append(Paragraph("<b>Origen:</b> task_plan.md §26 · progress.md · continuación de S8_EXT2 (T8.11–T8.22)", S["Small"]))
story.append(h3("3.9.1 Objetivo y despliegues"))
story.append(para("Acotar los errores de API en la primera carga, proteger las cuotas de los proveedores históricos "
                  "por visitante y conservar los activos manuales/Supabase en el filtro «Acciones» y en la caché "
                  "de cotizaciones. **Sprints de origen:** S5, S6 y S7 · **ADR:** ADR-05 §7, ADR-06 §7. "
                  "**Estado:** completado y desplegado en Preview (`dpl_7coVpFEF2eqRKEMzSATwzsYcb6q7`) y "
                  "Production (`dpl_14G9YpcU8e7ixxXqzvqsd3hRUaEk`, `dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX`), "
                  "alias `https://tec-data-gestion-portafolio-r1ym.vercel.app`."))
story.append(h3("3.9.2 Tareas ejecutadas (T8.23–T8.30)"))
story.append(tbl(["ID", "Sprint origen", "RF/RNF", "Cambio", "Archivos", "Estado"],
    [["T8.23", "S7", "RF-02, RNF-03",
      "Nuevo proxy de velas Finnhub /stock/candle por rango, caché memoria 5 min + CDN s-maxage=300 y breaker 403/429→503; la clave actual no habilita /stock/candle (403), por lo que hoy cortocircuita con 503 sin entregar velas",
      "app/api/finnhub-history/[symbol].ts (nuevo), app/vite.config.ts (middleware /api/finnhub-history)",
      "Completado (limitado por plan Finnhub)"],
     ["T8.24", "S7", "RNF-03",
      "Finnhub como primera fuente con FINNHUB_PROXIES; breakers finnhubBlockedUntil / nasdaqBlockedUntil de 5 min; histFailAt 15 s → 60 s; limpiarCacheHistoricos() reinicia ambos",
      "app/src/hooks/useHistoricalData.ts",
      "Completado"],
     ["T8.25", "S7", "RNF-03, RNF-05",
      "Tabla Supabase market_history_cache (TTL 6 h, SELECT público RLS, escritura solo con SUPABASE_SERVICE_ROLE_KEY, degradación silenciosa)",
      "tools/010_market_history_cache.sql (nuevo), app/src/lib/historyCacheServer.ts (nuevo)",
      "Completado en código · activación pendiente"],
     ["T8.26", "S7", "RNF-03",
      "Caché compartida integrada en los 4 proxies históricos (alpha, twelve, nasdaq, finnhub), con import ESM .js para Node26 de Vercel Functions",
      "app/api/alpha-history/[symbol].ts, app/api/twelve-history/[symbol].ts, app/api/nasdaq-history/[symbol].ts, app/api/finnhub-history/[symbol].ts",
      "Completado"],
     ["T8.27", "S6", "RF-03",
      "Filtro «Acciones» dinámico por símbolo en lugar de lista fija; incluye ANT (Anthropic) y SHOP (Shopify) procedentes de Supabase assets",
      "app/src/components/pages/Mercado.tsx",
      "Completado"],
     ["T8.28", "S5", "RF-01, RF-10",
      "conCustoms(base) preserva los activos manuales/Supabase en estado inicial, cache hits y snapshots, evitando que ANT/SHOP desaparezcan con la caché de 14 activos semilla",
      "app/src/hooks/useLiveMarketData.ts",
      "Completado"],
     ["T8.29", "S7", "RNF-03, RNF-04",
      "+8 tests (Finnhub primero, breakers Finnhub/Nasdaq, caché compartida, ANT en categoría Acciones); total 155 passed | 5 skipped en 16 archivos",
      "app/src/hooks/useHistoricalData.test.ts, app/src/lib/historyCacheServer.test.ts (nuevo), app/src/components/pages/pages_sprint6_coverage.test.tsx",
      "Completado"],
     ["T8.30", "S7", "RNF-03, RNF-05",
      "6 variables replicadas a Preview (5 Config + ALPHA_VANTAGE_API_KEY como Secret), ALPHA_VANTAGE_API_KEY añadida a app/.env y redespliegue Preview + Production",
      "app/.env, Vercel (Preview/Production)",
      "Completado"]],
    [1.3*cm, 1.6*cm, 2.0*cm, 5.4*cm, 4.0*cm, CW-14.3*cm], font=7.0))
story.append(h3("3.9.3 Tabla de verificación"))
story.append(tbl(["Verificación", "Resultado", "Evidencia"],
    [["/mercado en Production", "14/14 (Live)", "Navegador real sobre https://tec-data-gestion-portafolio-r1ym.vercel.app"],
     ["Catálogo Supabase y filtro «Acciones»", "«Todos» 16 · «Acciones» 9; ANT live 157,14 · Twelve Data (Live)", "Mercado.tsx + useLiveMarketData.ts (conCustoms) en dpl_CEBY5gLKofu2dxtLK7KYPxsS3vZX"],
     ["Errores de API en primera carga", "Reducidos de ~20+ a 8 (Nasdaq 502 y Finnhub 503 acotados a 2 del primer lote)", "useHistoricalData.ts, useHistoricalData.test.ts"],
     ["/api/alpha-history/USO?range=1M", "HTTP 200 real", "Smoke test en Production"],
     ["/api/nasdaq-history/SPY?range=1M", "HTTP 200 real", "Smoke test en Preview"],
     ["/api/twelve-history/USO", "HTTP 429 (cuota diaria agotada)", "Smoke test; refuerza la activación de caché compartida"],
     ["/api/finnhub-history/[symbol]", "HTTP 503 unavailable (403 del plan Finnhub)", "Circuit breaker servidor: cortocircuito sin velas"],
     ["Build, tipado y pruebas", "vercel build limpio · tsc --noEmit 0 errores · Vitest 155 passed | 5 skipped", "CLI local (16 archivos, +8 tests)"]],
    [5.0*cm, 3.5*cm, CW-8.5*cm], font=7.0))
story.append(h3("3.9.4 Pendientes y limitaciones"))
for t in ["**Activar la caché compartida:** ejecutar `tools/010_market_history_cache.sql` en Supabase y configurar "
          "`SUPABASE_SERVICE_ROLE_KEY` en Vercel; hasta entonces `historyCacheServer.ts` degrada silenciosamente "
          "y los proxies no comparten respuestas.",
          "**Plan Finnhub:** la clave actual no habilita `/stock/candle` (`403`); `/api/finnhub-history` solo actúa "
          "como cortocircuito (`503`) y no entrega velas hasta mejorar el plan.",
          "**Cuotas de proveedores:** Alpha Vantage (25 req/día) y Twelve Data (800 créditos/día) siguen expuestos "
          "a pasos sin caché compartida (`429` ya observado en `/api/twelve-history/USO`).",
          "**Bloqueos de go-live previos:** RNF-11 (contrato Twelve Data), firma del checklist, rotación de claves "
          "`VITE_*` y auditoría de seguridad se mantienen sin cambios (§22.3, ADR-06 §7)."]:
    story.append(bullet(t))
story.append(note_box("Cierre del acta S8_EXT3",
    "Las tareas T8.23–T8.30 cumplen la DoD con evidencia en Producción y Preview; la activación de "
    "market_history_cache queda condicionada a la ejecución del SQL 010 y a la configuración de "
    "SUPABASE_SERVICE_ROLE_KEY en Vercel. Referencia canónica: architecture/task_plan.md §26 y architecture/progress.md."))

# 4 matriz de trazabilidad
story.append(PageBreak())
story.append(h1("4. Matriz de trazabilidad RF → Sprint → Prueba → Aceptación"))
story.append(para("Los 24 requisitos funcionales del Plan de Trabajo se vinculan al sprint que los entrega, "
                  "a las pruebas que los verifican y a los criterios de aceptación del sprint. Esta tabla "
                  "es el índice de localización del documento."))
story.append(tbl(["RF", "Requisito", "Prioridad", "Sprint", "Pruebas", "Aceptación"],
                 [[r[0], r[1], r[3], r[2], tests_for_rf(r[0]), ac_for_sprint(r[2])] for r in RF],
                 [1.4*cm, 5.6*cm, 1.8*cm, 1.4*cm, 3.2*cm, CW-13.4*cm]))
story.append(Spacer(1, 8))
story.append(note_box("Trazabilidad de cumplimiento",
    "Los requisitos C-S#-## no se derivan de un RF sino de obligaciones legales, de seguridad o de licencias. "
    "Su evidencia se registra en findings.md y en el acta de cierre; ninguno puede omitirse aunque el RF "
    "asociado esté completo."))

# 5 calidad
story.append(PageBreak())
story.append(h1("5. Estrategia de pruebas y métricas de entrega"))
story.append(figure("fig_piramide.png", "Figura 12 · Pirámide de pruebas adoptada para el ciclo."))
story.append(tbl(["Nivel", "Herramienta", "Qué se verifica", "Meta"],
                 [["Unitarias", "Vitest 5.x", "Lógica de valoración, normalización y validaciones", "≥ 90% lógica crítica"],
                  ["Integración", "Supabase CLI + pgTAP", "RLS, triggers, Edge Functions y contratos", "Todas las políticas"],
                  ["Componentes", "Testing Library", "Tarjetas, filtros, formularios y estados", "Flujos principales"],
                  ["E2E", "Playwright", "Login → cartera → reporte → alerta", "10 escenarios"],
                  ["Carga", "k6", "500 usuarios concurrentes y 14 activos", "LCP < 2,5 s"],
                  ["Seguridad", "OWASP ZAP", "Inyección, XSS, RLS bypass, secretos", "0 hallazgos altos"],
                  ["Accesibilidad", "axe + Playwright", "WCAG 2.2 nivel AA", "0 errores críticos"],
                  ["UAT", "Checklist manual", "Aceptación de gestores y administradores", "100% RF altos"]],
                 [2.6*cm, 3.5*cm, 6.7*cm, CW-12.8*cm]))
story.append(h2("5.1 Métricas DORA adaptadas"))
for t in ["Change lead time: desde el commit hasta staging (objetivo ≤ 1 día).",
          "Deployment frequency: al menos una entrega por sprint; en producción tras GO-LIVE.",
          "Failed deployment recovery time: objetivo ≤ 1 h con rollback probado.",
          "Change fail rate: objetivo 0 despliegues que requieran intervención inmediata.",
          "Deployment rework rate: objetivo 0 retrabajos por incidente en producción."]:
    story.append(bullet(t))
story.append(note_box("Advertencia DORA",
    "Las métricas se usan para mejorar el proceso, no como meta financiera ni como herramienta de "
    "comparación entre equipos; se registran en la retrospectiva de cada sprint."))

# 6 cumplimiento
story.append(PageBreak())
story.append(h1("6. Seguridad, cumplimiento y autorizaciones"))
story.append(tbl(["Ámbito", "Control adoptado", "Sprint", "Evidencia"],
                 [["Autenticación", "Supabase Auth + JWT + MFA TOTP", "S3", "Config Auth y UT-S3-01"],
                  ["Autorización", "RLS en todas las tablas; service_role solo en Edge Functions", "S2–S3", "pgTAP"],
                  ["Secretos", "Project secrets y .env.example sin valores", "S2 / S7", "UT-S2-04 / UT-S7-02"],
                  ["Datos de mercado", "Licencia comercial vigente antes de mostrar a clientes", "S4", "Acta en findings.md"],
                  ["Dinero", "Decimal/cadenas; prohibido float en importes", "S5", "UT-S5-01/04"],
                  ["Comunicaciones", "Envíos reales a terceros requieren nivel rojo", "S6", "Acta de permiso"],
                  ["Despliegue", "Producción requiere autorización explícita", "S7", "Acta de autorización"],
                  ["Accesibilidad", "WCAG 2.2 AA", "S7", "UT-S7-05"]],
                 [3*cm, 7.2*cm, 2*cm, CW-12.2*cm]))
story.append(para("La guía OWASP Top 10 (versión 2025) se usa como referencia para el pentest del Sprint 7; "
                  "WCAG 2.2 es la recomendación W3C publicada como estándar y adoptada por el equipo como "
                  "nivel AA para la interfaz."))

# 7 cierre
story.append(PageBreak())
story.append(h1("7. Cierre del ciclo y GO-LIVE"))
story.append(tbl(["Hito", "Semana", "Criterio de aceptación", "Responsable"],
                 [["H1 · Arquitectura", "4", "ADR firmados y prototipo de panel funcionando", "PO + Arquitecto"],
                  ["H2 · Seguridad", "8", "RLS verificado y prueba de roles superada", "Cumplimiento"],
                  ["H3 · Datos", "10", "Cotizaciones en vivo con fallback y licencia en vigor", "Backend + Cumplimiento"],
                  ["H4 · Producto", "14", "RF de alta y media aceptados en staging", "PO + QA"],
                  ["GO-LIVE", "16", "UAT aprobada, monitoreo activo y rollback probado", "Dirección"]],
                 [4*cm, 1.8*cm, 8.2*cm, CW-14*cm]))
story.append(h2("7.1 Lista de verificación final"))
for t in ["24 RF implementados y aceptados con su evidencia.",
          "Cobertura ≥ 85% en lógica crítica y 10 escenarios E2E en verde.",
          "Pentest sin hallazgos altos y prueba de carga de 500 usuarios superada.",
          "Licencia comercial de datos vigente con acta firmada.",
          "UAT aprobada por tres gestores y un administrador.",
          "Respaldo, monitoreo y plan de rollback operativos.",
          "Documentación de usuario, runbook y acta de cierre entregados."]:
    story.append(bullet(t))

# 8 fuentes
story.append(PageBreak())
story.append(h1("8. Fuentes consultadas"))
story.append(para("Fuentes oficiales accedidas el 19 de diciembre de 2026 para validar los marcos de "
                  "trabajo, herramientas y estándares citados en este documento."))
story.append(tbl(["#", "Fuente", "URL", "Uso"],
                 [["1", "The 2020 Scrum Guide", "https://scrumguides.org/scrum-guide.html", "Sprints, eventos, artefactos y DoD"],
                  ["2", "Vitest Guide", "https://vitest.dev/guide/", "Pruebas unitarias y cobertura"],
                  ["3", "Testing Library", "https://testing-library.com/docs/", "Pruebas centradas en el usuario"],
                  ["4", "Playwright Docs", "https://playwright.dev/docs/intro", "E2E, paralelización y reportes"],
                  ["5", "DORA metrics", "https://dora.dev/guides/dora-metrics-four-keys/", "Métricas de entrega"],
                  ["6", "OWASP Top 10 2025", "https://owasp.org/www-project-top-ten/", "Pentest del Sprint 7"],
                  ["7", "WCAG 2.2 (W3C)", "https://www.w3.org/TR/WCAG22/", "Accesibilidad AA"],
                  ["8", "Supabase RLS", "https://supabase.com/docs/guides/database/postgres/row-level-security", "Políticas y pruebas pgTAP"],
                  ["9", "Plan_Trabajo_TecData_Gestion_Integral.pdf", "Adjunto local", "Sprints, RF, KPIs e hitos"],
                  ["10", "Compendio_Memoria_TecData_Etapa.pdf", "Adjunto local", "Constitución y memoria E.T.A.P.A."]],
                 [1*cm, 4.4*cm, 7.4*cm, CW-12.8*cm]))
story.append(Spacer(1, 8))
story.append(note_box("Nota metodológica",
    "Los datos de sprints, requisitos y KPIs provienen de los PDF adjuntos; las prácticas de prueba y los "
    "estándares se contrastaron con documentación oficial. El documento es reproducible con esos insumos."))

# anexo
story.append(PageBreak())
story.append(h1("9. Anexo · Plantilla de acta de sprint"))
story.append(tbl(["Campo", "Contenido"],
                 [["Sprint / fechas", "S# · dd/mm/aaaa – dd/mm/aaaa"],
                  ["Sprint Goal", "Objetivo acordado en la planificación"],
                  ["Historias comprometidas", "IDs y puntos"],
                  [" Historias completadas", "IDs y puntos"],
                  ["Velocidad", "Puntos completados"],
                  ["Pruebas", "UT ejecutadas, coverage y fallos"],
                  ["Aceptación", "AC y C con evidencia"],
                  ["Demo", "Funcionalidades mostradas"],
                  ["Retrospectiva", "Qué funcionó / qué mejorar / acciones"],
                  ["Firma", "Product Owner · Fecha"]],
                 [5.2*cm, CW-5.2*cm]))

# construcción
doc = Doc(OUT, pagesize=A4, title="Ciclo de Sprints · Tec Data",
          author="Piloto del Sistema", subject="Objetivos, tareas, KPIs, pruebas y aceptación por sprint",
          creator="OpenCode + ReportLab + matplotlib")
fc = Frame(MW, 0, W-2*MW, H, id="cover", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
fb = Frame(MW, 1.5*cm, CW, H-3*cm, id="body", leftPadding=0, rightPadding=0, topPadding=0.3*cm, bottomPadding=0)
doc.addPageTemplates([PageTemplate(id="Cover", frames=[fc], onPage=on_cover),
                      PageTemplate(id="Body", frames=[fb], onPage=on_page)])
doc.multiBuild(story)
print("PDF:", OUT)
print("Bytes:", os.path.getsize(OUT))
