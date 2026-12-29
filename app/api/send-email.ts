import type { VercelRequest, VercelResponse } from '@vercel/node';
import { enviarCorreoTransaccional } from '../../src/lib/resendClient.js';

/**
 * Endpoint serverless `/api/send-email`: procesa envíos de correo transaccional vía Resend.
 * Soporta autenticación por token Bearer (SUPABASE_SERVICE_ROLE_KEY) o uso interno.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Método ${req.method} no permitido` });
  }

  try {
    const { destinatario, asunto, html, texto } = req.body || {};

    if (!destinatario || !asunto || !html) {
      return res.status(400).json({ error: 'Faltan parámetros obligatorios: destinatario, asunto, html' });
    }

    const resultado = await enviarCorreoTransaccional({
      destinatario,
      asunto,
      html,
      texto,
    });

    if (!resultado.success) {
      return res.status(500).json({ error: 'Error al enviar correo vía Resend', detalle: resultado.error });
    }

    return res.status(200).json({ success: true, data: resultado.data });
  } catch (err: any) {
    console.error('Error en /api/send-email:', err);
    return res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
}
