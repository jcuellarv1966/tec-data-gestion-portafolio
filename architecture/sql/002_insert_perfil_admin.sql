-- ============================================================================
-- Migración 002 — Insertar perfil administrador
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- Fecha: 2026-12-21
-- Ejecutar en Supabase SQL Editor
-- ============================================================================

INSERT INTO profiles (id, email, nombre_completo, rol)
VALUES (
  'a3dfb3a8-1a04-4b2e-aa51-42ed8dfecd16',
  'jcuellarv1966@gmail.com',
  'Administrador',
  'admin'
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  nombre_completo = EXCLUDED.nombre_completo,
  rol = EXCLUDED.rol,
  actualizado_en = NOW();

-- Verificar que se insertó correctamente
SELECT id, email, nombre_completo, rol, creado_en
FROM profiles
WHERE id = 'a3dfb3a8-1a04-4b2e-aa51-42ed8dfecd16';

-- ============================================================================
-- FIN DE MIGRACIÓN 002
-- ============================================================================
