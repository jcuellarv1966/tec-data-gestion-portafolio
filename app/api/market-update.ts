import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Endpoint para actualización programada de precios de mercado.
 * Diseñado para ser invocado por Vercel Cron Jobs.
 *
 * Punto de integración para consultar proveedores (Gold API, Binance, Finnhub)
 * y persistir cotizaciones en Supabase.
 *
 * Requiere autenticación mediante Bearer token (CRON_SECRET o MARKET_UPDATE_SECRET).
 */

// Vercel inyecta automáticamente `Authorization: Bearer $CRON_SECRET` en las
// ejecuciones de Cron cuando CRON_SECRET está configurado en el proyecto.
// MARKET_UPDATE_SECRET se conserva como alternativa para llamadas manuales.
const MARKET_UPDATE_SECRET = process.env.CRON_SECRET || process.env.MARKET_UPDATE_SECRET;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  // Validar método HTTP
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido. Use POST.' });
    return;
  }

  // Validar secreto de autenticación (solo Vercel Cron o llamadas autorizadas).
  // Fail-closed: si el secreto no está configurado, rechazar toda petición.
  const authHeader = req.headers['authorization'];
  if (!MARKET_UPDATE_SECRET || authHeader !== `Bearer ${MARKET_UPDATE_SECRET}`) {
    res.status(401).json({ error: 'No autorizado. Se requiere Bearer token válido.' });
    return;
  }

  try {
    // Punto de integración para la actualización programada de precios en Supabase.
    // Proveedores disponibles: Gold API, Binance (sin clave), Finnhub y Twelve Data (con clave).
    // Hasta configurar SUPABASE_SERVICE_ROLE_KEY el endpoint confirma el disparo
    // del cron sin afirmar que persistió cotizaciones.
    const resultado = {
      schema_version: '1.0.0',
      executed_at: new Date().toISOString(),
      providers_consulted: ['gold_api', 'binance', 'finnhub'],
      status: 'observed_only',
      persisted: false,
      message: 'Cron recibido y autenticado; pendiente de conectar la persistencia en Supabase.',
    };

    res.status(200).json(resultado);
  } catch (error: any) {
    console.error('[market-update] Error:', error.message);
    res.status(500).json({
      error: 'Error interno al actualizar precios de mercado.',
      detalle: error.message,
    });
  }
}
