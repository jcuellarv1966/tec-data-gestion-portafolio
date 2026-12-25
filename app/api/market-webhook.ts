import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Endpoint para recibir webhooks de proveedores de datos de mercado.
 *
 * Diseñado para recibir notificaciones push de proveedores cuando hay actualizaciones
 * de precios, reduciendo la necesidad de polling frecuente.
 *
 * Configuración en el proveedor externo:
 *   URL del webhook: https://tec-data-gestion-portafolio-r1ym.vercel.app/api/market-webhook
 *   Método: POST
 *   Content-Type: application/json
 *
 * Requiere autenticación mediante header de seguridad.
 */

const MARKET_WEBHOOK_SECRET = process.env.MARKET_WEBHOOK_SECRET;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  // Validar método HTTP
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido. Use POST.' });
    return;
  }

  // Validar secreto de autenticación del webhook.
  // Fail-closed: si el secreto no está configurado, rechazar toda petición.
  const authHeader = req.headers['authorization'];
  if (!MARKET_WEBHOOK_SECRET || authHeader !== `Bearer ${MARKET_WEBHOOK_SECRET}`) {
    res.status(401).json({ error: 'No autorizado. Se requiere Bearer token válido.' });
    return;
  }

  try {
    const payload = req.body;

    if (!payload) {
      res.status(400).json({ error: 'Cuerpo de la petición vacío.' });
      return;
    }

    // Estructura esperada del webhook:
    // {
    //   "provider": "gold_api|binance|finnhub|twelve_data",
    //   "symbol": "XAU/USD",
    //   "price": "3657.75",
    //   "timestamp": "2026-12-22T12:00:00Z"
    // }

    const { provider, symbol, price, timestamp } = payload;

    if (!provider || !symbol || !price) {
      res.status(400).json({
        error: 'Campos requeridos faltantes: provider, symbol, price.',
      });
      return;
    }

    const precioNum = Number(price);
    if (!Number.isFinite(precioNum) || precioNum <= 0) {
      res.status(400).json({ error: 'El campo price debe ser un número positivo.' });
      return;
    }

    // Aquí se integraría la lógica para guardar el precio en Supabase
    // Ejemplo: await supabase.from('quotes').insert({ ... })

    const resultado = {
      schema_version: '1.0.0',
      received_at: new Date().toISOString(),
      provider,
      symbol,
      price: precioNum,
      timestamp,
      status: 'procesado',
      persisted: false,
      message: 'Webhook validado; pendiente de conectar la persistencia en Supabase.',
    };

    console.log('[market-webhook] Webhook procesado:', JSON.stringify(resultado, null, 2));

    res.status(200).json(resultado);
  } catch (error: any) {
    console.error('[market-webhook] Error:', error.message);
    res.status(500).json({
      error: 'Error interno al procesar webhook de mercado.',
      detalle: error.message,
    });
  }
}
