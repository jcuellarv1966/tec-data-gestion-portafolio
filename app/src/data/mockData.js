export const ACTIVOS = [
  { simbolo: 'XAU/USD', nombre: 'Oro', precio: '3.657,75', cambio: '+0,27%', up: true, proveedor: 'Gold API', estado: 'stale', rangoDia: { min: '3.644,30', max: '3.662,10' } },
  { simbolo: 'BTC/USD', nombre: 'Bitcoin', precio: '97.432,10', cambio: '-1,15%', up: false, proveedor: 'Binance WS', estado: 'stale', rangoDia: { min: '96.200,00', max: '99.800,00' } },
  { simbolo: 'SPX', nombre: 'S&P 500', precio: '5.842,10', cambio: '+0,42%', up: true, proveedor: 'Twelve Data', estado: 'stale', rangoDia: { min: '5.800,00', max: '5.880,00' } },
  { simbolo: 'IXIC', nombre: 'NASDAQ', precio: '18.350,20', cambio: '+0,68%', up: true, proveedor: 'Twelve Data', estado: 'stale', rangoDia: { min: '18.200,00', max: '18.400,00' } },
  { simbolo: 'WTI/USD', nombre: 'Petróleo WTI', precio: '71,85', cambio: '+0,90%', up: true, proveedor: 'Alpha Vantage', estado: 'stale', rangoDia: { min: '70,50', max: '72,10' } },
  { simbolo: 'HG/USD', nombre: 'Cobre', precio: '4,31', cambio: '+0,60%', up: true, proveedor: 'Gold API', estado: 'stale', rangoDia: { min: '4,28', max: '4,35' } },
  { simbolo: 'XAG/USD', nombre: 'Plata', precio: '30,12', cambio: '+0,15%', up: true, proveedor: 'Gold API', estado: 'stale', rangoDia: { min: '29,80', max: '30,25' } },
  { simbolo: 'AAPL', nombre: 'Apple', precio: '218,50', cambio: '+1,20%', up: true, proveedor: 'Twelve Data', estado: 'stale', rangoDia: { min: '215,00', max: '220,00' } },
  { simbolo: 'MSFT', nombre: 'Microsoft', precio: '382,10', cambio: '-0,30%', up: false, proveedor: 'Twelve Data', estado: 'stale', rangoDia: { min: '378,00', max: '385,00' } },
  { simbolo: 'GOOGL', nombre: 'Alphabet', precio: '168,40', cambio: '+0,55%', up: true, proveedor: 'Twelve Data', estado: 'stale', rangoDia: { min: '166,00', max: '170,00' } },
  { simbolo: 'AMZN', nombre: 'Amazon', precio: '194,70', cambio: '+2,10%', up: true, proveedor: 'Twelve Data', estado: 'stale', rangoDia: { min: '190,00', max: '196,00' } },
  { simbolo: 'NVDA', nombre: 'NVIDIA', precio: '134,20', cambio: '-1,80%', up: false, proveedor: 'Twelve Data', estado: 'stale', rangoDia: { min: '130,00', max: '138,00' } },
  { simbolo: 'META', nombre: 'Meta', precio: '512,30', cambio: '+0,85%', up: true, proveedor: 'Twelve Data', estado: 'stale', rangoDia: { min: '505,00', max: '515,00' } },
  { simbolo: 'TSLA', nombre: 'Tesla', precio: '245,90', cambio: '-2,40%', up: false, proveedor: 'Twelve Data', estado: 'stale', rangoDia: { min: '240,00', max: '250,00' } },
];

export const CARTERAS = [
  { id: 1, nombre: 'Cartera Principal', valor: 'USD 84.250,00', rentabilidad: '+6,2%', objetivo: 'USD 100.000', objetivoPct: 84, objetivoTexto: 'USD 100.000' },
  { nombre: 'Cartera Conservadora', valor: 'USD 32.100,00', rentabilidad: '+3,1%', objetivo: 'USD 40.000', objetivoPct: 80 },
  { nombre: 'Cartera Agresiva', valor: 'USD 15.300,00', rentabilidad: '-1,5%', objetivo: 'USD 50.000', objetivoPct: 30 },
];

export const POSICIONES = [
  { activo: 'AAPL', cantidad: '120', precioMedio: '210,50', precioUltimo: '218,50', valor: '26.220,00', pnl: '+960,00', up: true },
  { activo: 'MSFT', cantidad: '60', precioMedio: '375,00', precioUltimo: '382,10', valor: '22.926,00', pnl: '+426,00', up: true },
  { activo: 'NVDA', cantidad: '200', precioMedio: '128,00', precioUltimo: '134,20', valor: '26.840,00', pnl: '+1.240,00', up: true },
  { activo: 'BTC/USD', cantidad: '0,25', precioMedio: '98.000,00', precioUltimo: '97.432,10', valor: '24.358,03', pnl: '-142,00', up: false },
  { activo: 'XAU/USD', cantidad: '10,0', precioMedio: '3.620,00', precioUltimo: '3.657,75', valor: '36.577,50', pnl: '+377,50', up: true },
];

export const MOVIMIENTOS = [
  { fecha: '19/12/2026 10:14', activo: 'AAPL', tipo: 'Compra', cantidad: '10', precio: '218,50', valor: '2.185,00', estado: 'Completado', color: 'text-tec-success' },
  { fecha: '18/12/2026 16:32', activo: 'XAU/USD', tipo: 'Venta', cantidad: '1,5', precio: '3.657,75', valor: '5.486,63', estado: 'Completado', color: 'text-tec-success' },
  { fecha: '18/12/2026 09:05', activo: 'BTC/USD', tipo: 'Compra', cantidad: '0,05', precio: '97.432,10', valor: '4.871,61', estado: 'Completado', color: 'text-tec-success' },
  { fecha: '17/12/2026 14:22', activo: 'MSFT', tipo: 'Compra', cantidad: '5', precio: '382,10', valor: '1.910,50', estado: 'Completado', color: 'text-tec-success' },
  { fecha: '16/12/2026 11:10', activo: 'NVDA', tipo: 'Venta', cantidad: '20', precio: '134,20', valor: '2.684,00', estado: 'Completado', color: 'text-tec-danger' },
  { fecha: '15/12/2026 08:45', activo: 'TSLA', tipo: 'Compra', cantidad: '8', precio: '245,90', valor: '1.967,20', estado: 'Pendiente', color: 'text-tec-warning' },
];

export const ALERTAS = [
  { simbolo: 'BTC/USD', condicion: 'Precio >', umbral: '100.000', estado: 'Activa', notificacion: 'Correo', disparo: '—', color: 'text-tec-success' },
  { simbolo: 'XAU/USD', condicion: 'Variación 24h >', umbral: '+1%', estado: 'Disparada', notificacion: 'Correo', disparo: '10:14 h', color: 'text-tec-danger' },
  { simbolo: 'AAPL', condicion: 'Volatilidad >', umbral: '2,5%', estado: 'Activa', notificacion: 'In-app', disparo: '—', color: 'text-tec-success' },
  { simbolo: 'NVDA', condicion: 'Precio <', umbral: '120,00', estado: 'Disparada', notificacion: 'Correo + in-app', disparo: '09:32 h', color: 'text-tec-danger' },
  { simbolo: 'TSLA', condicion: 'Variación 24h >', umbral: '+3%', estado: 'Activa', notificacion: 'In-app', disparo: '—', color: 'text-tec-success' },
];

export const REPORTES = [
  { nombre: 'Estado de cartera Q4', formato: 'PDF', fecha: '19/12/2026', tamaño: '245 KB', estado: 'Listo', color: 'text-tec-success' },
  { nombre: 'Movimientos noviembre', formato: 'CSV', fecha: '18/12/2026', tamaño: '112 KB', estado: 'Listo', color: 'text-tec-success' },
  { nombre: 'Auditoría de accesos', formato: 'PDF', fecha: '17/12/2026', tamaño: '410 KB', estado: 'Listo', color: 'text-tec-success' },
  { nombre: 'Valoración mensual', formato: 'PDF', fecha: '15/12/2026', tamaño: '312 KB', estado: 'Listo', color: 'text-tec-success' },
];

export const PUBLICACIONES = [
  { simbolo: 'Oportunidades de inversión Q4 2026', canal: 'Facebook', fecha: '20/12/2026 10:00', estado: 'Programada', color: 'text-tec-primary' },
  { simbolo: 'Análisis del precio del oro', canal: 'Facebook', fecha: '22/12/2026 09:00', estado: 'Programada', color: 'text-tec-primary' },
  { simbolo: 'Cartera modelo: rentabilidad noviembre', canal: 'Facebook', fecha: '18/12/2026 14:00', estado: 'Publicada', color: 'text-tec-success' },
];

export const CLIENTES = [
  { nombre: 'María Gabriela Rojas', correo: 'm.rojas@tecdata.com', perfil: 'Moderado', estado: 'Activo', color: 'text-tec-success' },
  { nombre: 'Carlos Mendoza', documento: '98.765.432-B', perfil: 'Conservador', kyc: 'Pendiente', estado: 'Activo', contacto: '17/12/2026' },
  { nombre: 'Lucía Fernández', documento: '45.123.789-C', perfil: 'Agresivo', kyc: 'Verificado', estado: 'Activo', contacto: '15/12/2026' },
  { nombre: 'Andrés Solís', documento: '23.456.789-D', perfil: 'Moderado', kyc: 'Rechazado', estado: 'Bloqueado', contacto: '14/12/2026' },
  { nombre: 'Elena Vargas', documento: '67.890.123-E', perfil: 'Conservador', kyc: 'Verificado', estado: 'Activo', contacto: '13/12/2026' },
];

export const AUDITORIA = [
  { hora: '10:14 h', actor: 'm.garcia', accion: 'Consulta cartera', tabla: 'portfolios' },
  { hora: '09:32 h', actor: 'a.lopez', accion: 'Alerta disparada', tabla: 'alerts' },
  { hora: '08:45 h', actor: 'admin', accion: 'Rotó secreto', tabla: 'integrations' },
  { hora: '08:12 h', actor: 'm.garcia', accion: 'Creó cliente', tabla: 'clients' },
  { hora: '07:30 h', actor: 'admin', accion: 'Rotó secreto', tabla: 'integrations' },
  { hora: '08:12 h', actor: 'm.garcia', accion: 'Creó cliente', tabla: 'clients' },
];

export const INTEGRACIONES = [
  { nombre: 'Supabase', tipo: 'Backend / Auth', estado: 'Conectada', última: '19/12/2026 10:00', color: 'text-tec-success' },
  { nombre: 'Gold API', tipo: 'Datos de mercado', estado: 'Conectada', última: '19/12/2026 09:58', color: 'text-tec-success' },
  { nombre: 'Binance WS', tipo: 'Datos cripto (tiempo real)', estado: 'Conectada', última: '19/12/2026 09:59', color: 'text-tec-success' },
  { nombre: 'Twelve Data', tipo: 'Datos de mercado', estado: 'Conectada', última: '21/12/2026 12:00', color: 'text-tec-success' },
  { nombre: 'Alpha Vantage', tipo: 'Datos fundamentales', estado: 'Conectada', última: '21/12/2026 12:00', color: 'text-tec-success' },
  { nombre: 'Meta Graph API', tipo: 'Redes sociales', estado: 'Configurada', última: '18/12/2026 16:20', color: 'text-tec-primary' },
];

export const REPORTES_LISTA = [
  { nombre: 'Estado de cartera Q4', formato: 'PDF', fecha: '19/12/2026', tamaño: '245 KB', estado: 'Listo', color: 'text-tec-success' },
  { nombre: 'Movimientos noviembre', formato: 'CSV', fecha: '18/12/2026', tamaño: '112 KB', estado: 'Listo', color: 'text-tec-success' },
  { nombre: 'Auditoría de accesos', formato: 'PDF', fecha: '17/12/2026', tamaño: '410 KB', estado: 'Listo', color: 'text-tec-success' },
  { nombre: 'Valoración mensual', formato: 'PDF', fecha: '15/12/2026', tamaño: '312 KB', estado: 'Listo', color: 'text-tec-success' },
];

export const LEADS = [
  { nombre: 'Carlos Ruiz', empresa: 'Inversiones Ruiz', estado: 'Contactado', valor: 'USD 50.000', fecha: '18/12/2026', gestor: 'M. García' },
  { nombre: 'Ana López', empresa: 'López Capital', estado: 'En negociación', valor: 'USD 120.000', fecha: '17/12/2026', gestor: 'M. García' },
  { nombre: 'Pedro Sánchez', empresa: 'Sánchez Asesores', estado: 'Nuevo', valor: 'USD 30.000', fecha: '16/12/2026', gestor: 'A. López' },
  { nombre: 'Elena Vargas', empresa: 'Vargas & Asociados', estado: 'Pendiente', valor: 'USD 45.000', fecha: '14/12/2026', gestor: 'M. García' },
];

export const PUBLICACIONES_META = [
  { contenido: 'Oportunidades de inversión Q4 2026', canal: 'Facebook', fecha: '20/12/2026 10:00', estado: 'Programada', color: 'text-tec-primary' },
  { contenido: 'Análisis del precio del oro', canal: 'Facebook', fecha: '22/12/2026 09:00', estado: 'Programada', color: 'text-tec-primary' },
  { nombre: 'Cartera modelo: rentabilidad noviembre', formato: 'PDF', fecha: '18/12/2026 14:00', estado: 'Publicada', color: 'text-tec-success' },
];
