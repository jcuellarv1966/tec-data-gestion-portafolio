import { Resend } from 'resend';

// Inicializar cliente Resend con variable de entorno
const apiKey = process.env.RESEND_API_KEY || '';
export const resend = new Resend(apiKey);

interface EnviarCorreoParams {
  destinatario: string;
  asunto: string;
  html: string;
  texto?: string;
}

/**
 * Envía un correo electrónico transaccional utilizando Resend API.
 */
export async function enviarCorreoTransaccional({ destinatario, asunto, html, texto }: EnviarCorreoParams) {
  try {
    const { data, error } = await resend.emails.send({
      from: 'Tec Data <onboarding@resend.dev>', // Dominio por defecto de pruebas en Resend
      to: [destinatario],
      subject: asunto,
      html,
      text: texto || html.replace(/<[^>]*>?/gm, ''),
    });

    if (error) {
      console.error('[Resend] Error al enviar correo:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (err: any) {
    console.error('[Resend] Excepción al enviar correo:', err);
    return { success: false, error: err.message || err };
  }
}
