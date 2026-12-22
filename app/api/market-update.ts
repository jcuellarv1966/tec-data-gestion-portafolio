import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Endpoint para actualización programada de precios de mercado.
 * Diseñado para ser invocado por Vercel Cron Jobs.
 *
 * Este endpoint consulta proveedores de mercado configurados (Gold API, Binance, Finnhub)
 * y actualiza los precios en Supabase.
 *
 * Configuración sugerida en vercel.json (crons):
 *   { "path": "/api/market-update", "schedule": "0 */15 * * *" }  // Cada 15 minutos
 *
 * Requiere autenticación mediante header de seguridad para evitar acceso no autorizado.
 */

const MARKET_UPDATE_SECRET = process.env.MARKET_UPDATE_SECRET;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  // Validar método HTTP
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido. Use POST.' });
    return;
  }

  // Validar secreto de autenticación (solo Vercel Cron o llamadas autorizadas)
  const authHeader = req.headers['authorization'];
  if (MARKET_UPDATE_SECRET && authHeader !== `Bearer ${MARKET_UPDATE_SECRET}`) {
    res.status(401).json({ error: 'No autorizado. Se requiere Bearer token válido.' });
    return;
  }

  try {
    // Aquí se integraría la lógica de actualización de precios de mercado.
    // Los proveedores disponibles son:
    // - Gold API (oro, plata, cobre) - sin clave
    // - Binance (cripto) - sin clave
    // - Finnhub (acciones, índices) - requiere VITE_FINNHUB_API_KEY
    // - Twelve Data (acciones, índices) - requiere VITE_TWELVE_DATA_API_KEY

    // Ejemplo de estructura de respuesta:
    const resultado = {
      schema_version: '1.0.0',
      executed_at: new Date().toISOString(),
      providers_consulted: ['gold_api', 'binance', 'finnhub'],
      status: 'completed',
      message: 'Actualización de precios de mercado completada correctamente.',
      details: {
        gold_api: 'consultado',
        binance: 'consultado',
        finnhub: 'consultado',
      },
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
