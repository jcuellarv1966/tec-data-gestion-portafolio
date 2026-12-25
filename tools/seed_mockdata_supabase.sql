-- ============================================================================
-- SCRIPT DE SEED: migrar datos hardcodeados (mockData.js) a Supabase
-- Proyecto: Tec Data · Gestión Integral de Activos Financieros
-- ============================================================================
-- Ejecutar en: Supabase → SQL Editor
-- Propósito: Insertar los datos de la vista Carteras (y otras vistas) que hoy
-- están hardcodeados en app/src/data/mockData.js directamente en las tablas
-- de Supabase, respetando las claves foráneas del esquema (001, 005, 007).
-- ============================================================================
-- IMPORTANTE: Este script asume que se ejecuta con un rol con privilegios
-- suficientes (por defecto el Editor SQL de Supabase usa postgres/superuser).
-- Si su rol no lo es, comente las líneas de SET session_replication_role.
-- ============================================================================

-- 1. Desactivar RLS y foreign keys temporalmente para poder insertar
--    como superuser sin que auth.uid() bloquee las políticas.
SET session_replication_role = replica;
SET row_security = off;

-- ============================================================================
-- TABLA: assets (catálogo de 14 activos) — PK: id, UK: simbolo
-- ============================================================================
INSERT INTO assets (id, simbolo, nombre, categoria, proveedor, estado,
                    precio_actual, cambio_pct, up, rango_min, rango_max,
                    creado_en, actualizado_en) VALUES
  ('55555555-5555-5555-5555-555555555501','XAU/USD','Oro','materia_prima','Gold API','stale',365775,0.27,true,364430,366210,now(),now()),
  ('55555555-5555-5555-5555-555555555502','BTC/USD','Bitcoin','cripto','Binance WS','stale',9743210,-1.15,false,9620000,9980000,now(),now()),
  ('55555555-5555-5555-5555-555555555503','SPX','S&P 500','indice','Twelve Data','stale',584210,0.42,true,580000,588000,now(),now()),
  ('55555555-5555-5555-5555-555555555504','IXIC','NASDAQ','indice','Twelve Data','stale',1835020,0.68,true,1820000,1840000,now(),now()),
  ('55555555-5555-5555-5555-555555555505','WTI/USD','Petróleo WTI','materia_prima','Alpha Vantage','stale',7185,0.90,true,7050,7210,now(),now()),
  ('55555555-5555-5555-5555-555555555506','HG/USD','Cobre','materia_prima','Gold API','stale',431,0.60,true,428,435,now(),now()),
  ('55555555-5555-5555-5555-555555555507','XAG/USD','Plata','materia_prima','Gold API','stale',3012,0.15,true,2980,3025,now(),now()),
  ('55555555-5555-5555-5555-555555555508','AAPL','Apple','accion','Twelve Data','stale',21850,1.20,true,21500,22000,now(),now()),
  ('55555555-5555-5555-5555-555555555509','MSFT','Microsoft','accion','Twelve Data','stale',38210,-0.30,false,37800,38500,now(),now()),
  ('55555555-5555-5555-5555-555555555510','GOOGL','Alphabet','accion','Twelve Data','stale',16840,0.55,true,16600,17000,now(),now()),
  ('55555555-5555-5555-5555-555555555511','AMZN','Amazon','accion','Twelve Data','stale',19470,2.10,true,19000,19600,now(),now()),
  ('55555555-5555-5555-5555-555555555512','NVDA','NVIDIA','accion','Twelve Data','stale',13420,-1.80,false,13000,13800,now(),now()),
  ('55555555-5555-5555-5555-555555555513','META','Meta','accion','Twelve Data','stale',51230,0.85,true,50500,51500,now(),now()),
  ('55555555-5555-5555-5555-555555555514','TSLA','Tesla','accion','Twelve Data','stale',24590,-2.40,false,24000,25000,now(),now())
ON CONFLICT (simbolo) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  categoria = EXCLUDED.categoria,
  proveedor = EXCLUDED.proveedor,
  estado = EXCLUDED.estado,
  precio_actual = EXCLUDED.precio_actual,
  cambio_pct = EXCLUDED.cambio_pct,
  up = EXCLUDED.up,
  rango_min = EXCLUDED.rango_min,
  rango_max = EXCLUDED.rango_max,
  actualizado_en = now();

-- ============================================================================
-- TABLA: profiles (usuario administrador propietario de los datos seed)
--    FK: id -> auth.users(id). Se inserta con UUID fijo; si auth.users no tiene
--    este UUID, la FK fallará a menos que se deshabilite (arriba lo hicimos).
-- ============================================================================
INSERT INTO profiles (id, email, nombre_completo, rol, telefono, creado_en, actualizado_en) VALUES
  ('11111111-1111-1111-1111-111111111111','admin@tecdata.com','Administrador Tec Data','admin',NULL,now(),now())
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- TABLA: clients (clientes con KYC y perfil de riesgo) — UK: documento
--    FK: profile_id -> profiles(id)
-- ============================================================================
INSERT INTO clients (id, profile_id, nombre, documento, correo, telefono,
                     perfil_riesgo, estado_kyc, estado_cuenta, fecha_contacto,
                     creado_en, actualizado_en) VALUES
  ('22222222-2222-2222-2222-222222222222','11111111-1111-1111-1111-111111111111',
   'María Gabriela Rojas','11.111.111-A','m.rojas@tecdata.com',NULL,
   'moderado','verificado','activo','2026-12-19',now(),now()),
  ('22222222-2222-2222-2222-222222222223','11111111-1111-1111-1111-111111111111',
   'Carlos Mendoza','98.765.432-B','c.mendoza@tecdata.com',NULL,
   'conservador','pendiente','activo','2026-12-17',now(),now()),
  ('22222222-2222-2222-2222-222222222224','11111111-1111-1111-1111-111111111111',
   'Lucía Fernández','45.123.789-C','l.fernandez@tecdata.com',NULL,
   'agresivo','verificado','activo','2026-12-15',now(),now()),
  ('22222222-2222-2222-2222-222222222225','11111111-1111-1111-1111-111111111111',
   'Andrés Solís','23.456.789-D','a.solis@tecdata.com',NULL,
   'moderado','rechazado','bloqueado','2026-12-14',now(),now()),
  ('22222222-2222-2222-2222-222222222226','11111111-1111-1111-1111-111111111111',
   'Elena Vargas','67.890.123-E','e.vargas@tecdata.com',NULL,
   'conservador','verificado','activo','2026-12-13',now(),now())
ON CONFLICT (documento) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  correo = EXCLUDED.correo,
  telefono = EXCLUDED.telefono,
  perfil_riesgo = EXCLUDED.perfil_riesgo,
  estado_kyc = EXCLUDED.estado_kyc,
  estado_cuenta = EXCLUDED.estado_cuenta,
  fecha_contacto = EXCLUDED.fecha_contacto,
  actualizado_en = now();

-- ============================================================================
-- TABLA: accounts (una cuenta por cliente) — PK: id
--    FK: client_id -> clients(id)
-- ============================================================================
INSERT INTO accounts (id, client_id, nombre, moneda, saldo_actual, creado_en, actualizado_en) VALUES
  ('33333333-3333-3333-3333-333333333333','22222222-2222-2222-2222-222222222222','Cuenta María Gabriela Rojas','USD',0,now(),now()),
  ('33333333-3333-3333-3333-333333333334','22222222-2222-2222-2222-222222222223','Cuenta Carlos Mendoza','USD',0,now(),now()),
  ('33333333-3333-3333-3333-333333333335','22222222-2222-2222-2222-222222222224','Cuenta Lucía Fernández','USD',0,now(),now()),
  ('33333333-3333-3333-3333-333333333336','22222222-2222-2222-2222-222222222225','Cuenta Andrés Solís','USD',0,now(),now()),
  ('33333333-3333-3333-3333-333333333337','22222222-2222-2222-2222-222222222226','Cuenta Elena Vargas','USD',0,now(),now())
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- TABLA: portfolios (carteras con objetivo, benchmark y horizonte) — PK: id
--    FK: account_id -> accounts(id)
--    Todas las carteras mock se asocian a la primera cuenta (María Gabriela Rojas).
-- ============================================================================
INSERT INTO portfolios (id, account_id, nombre, valor_actual, rentabilidad,
                        objetivo, objetivo_pct, benchmark, horizonte,
                        creado_en, actualizado_en) VALUES
  ('44444444-4444-4444-4444-444444444444','33333333-3333-3333-3333-333333333333',
   'Cartera Principal',8425000,6.20,10000000,84,'S&P 500','Largo plazo',now(),now()),
  ('44444444-4444-4444-4444-444444444445','33333333-3333-3333-3333-333333333333',
   'Cartera Conservadora',3210000,3.10,4000000,80,'Bonos del Tesoro','Corto plazo',now(),now()),
  ('44444444-4444-4444-4444-444444444446','33333333-3333-3333-3333-333333333333',
   'Cartera Agresiva',1530000,-1.50,5000000,30,'NASDAQ','Mediano plazo',now(),now())
ON CONFLICT (id) DO UPDATE SET
  valor_actual = EXCLUDED.valor_actual,
  rentabilidad = EXCLUDED.rentabilidad,
  objetivo = EXCLUDED.objetivo,
  objetivo_pct = EXCLUDED.objetivo_pct,
  benchmark = EXCLUDED.benchmark,
  horizonte = EXCLUDED.horizonte,
  actualizado_en = now();

-- ============================================================================
-- TABLA: quotes (cotizaciones en vivo de los 14 activos) — UK: (asset_id, timestamp)
--    FK: asset_id -> assets(id)
-- ============================================================================
INSERT INTO quotes (id, asset_id, precio, cambio_pct, timestamp, is_simulated, proveedor, creado_en) VALUES
  ('66666666-6666-6666-6666-666666666601','55555555-5555-5555-5555-555555555501',365775,0.27,'2026-12-25 10:00:00+00',true,'Gold API',now()),
  ('66666666-6666-6666-6666-666666666602','55555555-5555-5555-5555-555555555502',9743210,-1.15,'2026-12-25 10:00:00+00',true,'Binance WS',now()),
  ('66666666-6666-6666-6666-666666666603','55555555-5555-5555-5555-555555555503',584210,0.42,'2026-12-25 10:00:00+00',true,'Twelve Data',now()),
  ('66666666-6666-6666-6666-666666666604','55555555-5555-5555-5555-555555555504',1835020,0.68,'2026-12-25 10:00:00+00',true,'Twelve Data',now()),
  ('66666666-6666-6666-6666-666666666605','55555555-5555-5555-5555-555555555505',7185,0.90,'2026-12-25 10:00:00+00',true,'Alpha Vantage',now()),
  ('66666666-6666-6666-6666-666666666606','55555555-5555-5555-5555-555555555506',431,0.60,'2026-12-25 10:00:00+00',true,'Gold API',now()),
  ('66666666-6666-6666-6666-666666666607','55555555-5555-5555-5555-555555555507',3012,0.15,'2026-12-25 10:00:00+00',true,'Gold API',now()),
  ('66666666-6666-6666-6666-666666666608','55555555-5555-5555-5555-555555555508',21850,1.20,'2026-12-25 10:00:00+00',true,'Twelve Data',now()),
  ('66666666-6666-6666-6666-666666666609','55555555-5555-5555-5555-555555555509',38210,-0.30,'2026-12-25 10:00:00+00',true,'Twelve Data',now()),
  ('66666666-6666-6666-6666-666666666610','55555555-5555-5555-5555-555555555510',16840,0.55,'2026-12-25 10:00:00+00',true,'Twelve Data',now()),
  ('66666666-6666-6666-6666-666666666611','55555555-5555-5555-5555-555555555511',19470,2.10,'2026-12-25 10:00:00+00',true,'Twelve Data',now()),
  ('66666666-6666-6666-6666-666666666612','55555555-5555-5555-5555-555555555512',13420,-1.80,'2026-12-25 10:00:00+00',true,'Twelve Data',now()),
  ('66666666-6666-6666-6666-666666666613','55555555-5555-5555-5555-555555555513',51230,0.85,'2026-12-25 10:00:00+00',true,'Twelve Data',now()),
  ('66666666-6666-6666-6666-666666666614','55555555-5555-5555-5555-555555555514',24590,-2.40,'2026-12-25 10:00:00+00',true,'Twelve Data',now())
ON CONFLICT (asset_id, timestamp) DO UPDATE SET
  precio = EXCLUDED.precio,
  cambio_pct = EXCLUDED.cambio_pct,
  proveedor = EXCLUDED.proveedor;

-- ============================================================================
-- TABLA: holdings (posiciones por cartera y activo) — UK: (portfolio_id, asset_id)
--    FK: portfolio_id -> portfolios(id), asset_id -> assets(id)
--    Todas las posiciones se asignan a "Cartera Principal".
-- ============================================================================
INSERT INTO holdings (id, portfolio_id, asset_id, cantidad, precio_medio,
                      precio_ultimo, valor, pnl, up, creado_en, actualizado_en) VALUES
  ('77777777-7777-7777-7777-777777777701','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555508',
   120,21050,21850,2622000,96000,true,now(),now()),
  ('77777777-7777-7777-7777-777777777702','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555509',
   60,37500,38210,2292600,42600,true,now(),now()),
  ('77777777-7777-7777-7777-777777777703','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555512',
   200,12800,13420,2684000,124000,true,now(),now()),
  ('77777777-7777-7777-7777-777777777704','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555502',
   0.25,9800000,9743210,2435803,-14200,false,now(),now()),
  ('77777777-7777-7777-7777-777777777705','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555501',
   10,3620000,365775,3657750,37750,true,now(),now())
ON CONFLICT (portfolio_id, asset_id) DO UPDATE SET
  cantidad = EXCLUDED.cantidad,
  precio_medio = EXCLUDED.precio_medio,
  precio_ultimo = EXCLUDED.precio_ultimo,
  valor = EXCLUDED.valor,
  pnl = EXCLUDED.pnl,
  up = EXCLUDED.up,
  actualizado_en = now();

-- ============================================================================
-- TABLA: transactions (movimientos: compra, venta, dividendos, comisiones)
--    FK: portfolio_id -> portfolios(id), asset_id -> assets(id)
-- ============================================================================
INSERT INTO transactions (id, portfolio_id, asset_id, tipo, cantidad, precio,
                          valor, estado, fecha, creado_en) VALUES
  ('88888888-8888-8888-8888-888888888801','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555508',
   'compra',10,21850,218500,'completado','2026-12-19 10:14:00+00',now()),
  ('88888888-8888-8888-8888-888888888802','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555501',
   'venta',1.5,365775,548663,'completado','2026-12-18 16:32:00+00',now()),
  ('88888888-8888-8888-8888-888888888803','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555502',
   'compra',0.05,9743210,487161,'completado','2026-12-18 09:05:00+00',now()),
  ('88888888-8888-8888-8888-888888888804','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555509',
   'compra',5,38210,191050,'completado','2026-12-17 14:22:00+00',now()),
  ('88888888-8888-8888-8888-888888888805','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555512',
   'venta',20,13420,268400,'completado','2026-12-16 11:10:00+00',now()),
  ('88888888-8888-8888-8888-888888888806','44444444-4444-4444-4444-444444444444','55555555-5555-5555-5555-555555555514',
   'compra',8,24590,196720,'pendiente','2026-12-15 08:45:00+00',now())
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- TABLA: alerts (reglas de alerta por precio y variación)
--    FK: profile_id -> profiles(id)
-- ============================================================================
INSERT INTO alerts (id, profile_id, simbolo, condicion, umbral, estado, notificacion,
                    creado_en, actualizado_en) VALUES
  ('99999999-9999-9999-9999-999999999901','11111111-1111-1111-1111-111111111111','BTC/USD','precio >',100000,'activa','correo',now(),now()),
  ('99999999-9999-9999-9999-999999999902','11111111-1111-1111-1111-111111111111','XAU/USD','variacion_24h >',1,'disparada','correo',now(),now()),
  ('99999999-9999-9999-9999-999999999903','11111111-1111-1111-1111-111111111111','AAPL','volatilidad >',2.5,'activa','in-app',now(),now()),
  ('99999999-9999-9999-9999-999999999904','11111111-1111-1111-1111-111111111111','NVDA','precio <',120,'disparada','correo+in-app',now(),now()),
  ('99999999-9999-9999-9999-999999999905','11111111-1111-1111-1111-111111111111','TSLA','variacion_24h >',3,'activa','in-app',now(),now())
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- TABLA: reports (reportes PDF y CSV generados)
--    FK: profile_id -> profiles(id)
-- ============================================================================
INSERT INTO reports (id, profile_id, nombre, formato, tamaño_kb, fecha, estado,
                     creado_en) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','11111111-1111-1111-1111-111111111111',
   'Estado de cartera Q4','pdf',245,'2026-12-19','listo',now()),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaab','11111111-1111-1111-1111-111111111111',
   'Movimientos noviembre','csv',112,'2026-12-18','listo',now()),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaac','11111111-1111-1111-1111-111111111111',
   'Auditoría de accesos','pdf',410,'2026-12-17','listo',now()),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaad','11111111-1111-1111-1111-111111111111',
   'Valoración mensual','pdf',312,'2026-12-15','listo',now())
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- TABLA: leads (CRM — registro de interacciones y leads de clientes)
-- ============================================================================
INSERT INTO leads (id, nombre, empresa, estado, valor, fecha, gestor, creado_en, actualizado_en) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb','Carlos Ruiz','Inversiones Ruiz','Contactado','USD 50.000','2026-12-18','M. García',now(),now()),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc','Ana López','López Capital','En negociación','USD 120.000','2026-12-17','M. García',now(),now()),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd','Pedro Sánchez','Sánchez Asesores','Nuevo','USD 30.000','2026-12-16','A. López',now(),now()),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe','Elena Vargas','Vargas & Asociados','Pendiente','USD 45.000','2026-12-14','M. García',now(),now())
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- TABLA: integrations (estado de integraciones y secretos de proveedores) — UK: nombre
-- ============================================================================
INSERT INTO integrations (id, nombre, tipo, estado, ultima_sinc, creado_en, actualizado_en) VALUES
  ('cccccccc-cccc-cccc-cccc-cccccccccccc','Supabase','backend_auth','conectada',now(),now(),now()),
  ('cccccccc-cccc-cccc-cccc-cccccccccccd','Gold API','datos_mercado','conectada',now(),now(),now()),
  ('cccccccc-cccc-cccc-cccc-ccccccccccce','Binance WS','datos_cripto','conectada',now(),now(),now()),
  ('cccccccc-cccc-cccc-cccc-cccccccccccf','Twelve Data','datos_mercado','conectada',now(),now(),now()),
  ('cccccccc-cccc-cccc-cccc-ccccccccccg0','Alpha Vantage','datos_fundamentales','conectada',now(),now(),now()),
  ('cccccccc-cccc-cccc-cccc-ccccccccccg1','Meta Graph API','redes_sociales','configurada',now(),now(),now())
ON CONFLICT (nombre) DO UPDATE SET
  tipo = EXCLUDED.tipo,
  estado = EXCLUDED.estado,
  ultima_sinc = EXCLUDED.ultima_sinc,
  actualizado_en = now();

-- ============================================================================
-- TABLA: audit_log (bitácora de auditoría)
-- ============================================================================
INSERT INTO audit_log (id, hora, actor, accion, tabla, registro_id, detalles, creado_en) VALUES
  ('dddddddd-dddd-dddd-dddd-dddddddddddd',now(),'m.garcia','Consulta cartera','portfolios',NULL,
   '{"origen":"mockData.js","migrado":true}',now()),
  ('dddddddd-dddd-dddd-dddd-ddddddddddde',now(),'a.lopez','Alerta disparada','alerts',NULL,
   '{"origen":"mockData.js","migrado":true}',now()),
  ('dddddddd-dddd-dddd-dddd-dddddddddddf',now(),'admin','Rotó secreto','integrations',NULL,
   '{"origen":"mockData.js","migrado":true}',now()),
  ('dddddddd-dddd-dddd-dddd-ddddddddddd0',now(),'m.garcia','Creó cliente','clients',NULL,
   '{"origen":"mockData.js","migrado":true}',now())
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 2. Restaurar RLS y foreign keys
-- ============================================================================
SET session_replication_role = origin;
SET row_security = on;

-- ============================================================================
-- 3. VERIFICACIÓN: conteo de filas insertadas por tabla
-- ============================================================================
SELECT 'assets'      AS tabla, count(*) AS filas FROM assets
UNION ALL SELECT 'profiles', count(*) FROM profiles
UNION ALL SELECT 'clients', count(*) FROM clients
UNION ALL SELECT 'accounts', count(*) FROM accounts
UNION ALL SELECT 'portfolios', count(*) FROM portfolios
UNION ALL SELECT 'quotes', count(*) FROM quotes
UNION ALL SELECT 'holdings', count(*) FROM holdings
UNION ALL SELECT 'transactions', count(*) FROM transactions
UNION ALL SELECT 'alerts', count(*) FROM alerts
UNION ALL SELECT 'reports', count(*) FROM reports
UNION ALL SELECT 'leads', count(*) FROM leads
UNION ALL SELECT 'integrations', count(*) FROM integrations
UNION ALL SELECT 'audit_log', count(*) FROM audit_log
ORDER BY tabla;

-- ============================================================================
-- 4. VERIFICACIÓN: carteras y sus posiciones (vista Carteras)
-- ============================================================================
SELECT p.id, p.nombre, p.valor_actual, p.rentabilidad, p.objetivo, p.objetivo_pct,
       p.benchmark, p.horizonte
FROM portfolios p
ORDER BY p.nombre;

SELECT h.id, h.portfolio_id, a.simbolo AS activo, h.cantidad, h.precio_medio,
       h.precio_ultimo, h.valor, h.pnl, h.up
FROM holdings h
JOIN assets a ON a.id = h.asset_id
ORDER BY h.valor DESC;

-- ============================================================================
-- FIN DEL SCRIPT
-- ============================================================================