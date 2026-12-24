import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import type { Page } from '@playwright/test';

function storageKeySupabase(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const text = readFileSync(join(here, '..', '..', '.env'), 'utf8');
  const linea = text.split('\n').find((l) => l.startsWith('VITE_SUPABASE_URL='));
  const url = linea ? linea.split('=').slice(1).join('=').trim() : '';
  const ref = url.replace(/^https?:\/\//, '').split('.')[0];
  return `sb-${ref}-auth-token`;
}

function base64url(datos: unknown): string {
  return Buffer.from(JSON.stringify(datos)).toString('base64url');
}

/**
 * Siembra una sesión local de Supabase (JWT falso con expiración lejana)
 * para que ProtectedRoute permita el acceso en E2E sin un usuario real.
 * No se valida contra el servidor: las consultas que requieran datos
 * reales de Supabase fallarán y las páginas usan su respaldo local/mock.
 */
export async function seedSesionE2E(page: Page): Promise<void> {
  const ahora = Math.floor(Date.now() / 1000);
  const exp = ahora + 365 * 24 * 3600;
  const accessToken = `${base64url({ alg: 'HS256', typ: 'JWT' })}.${base64url({
    sub: 'e2e-user-id',
    email: 'e2e@tecdata.local',
    role: 'authenticated',
    exp,
    iat: ahora,
  })}.firmae2e`;
  const sesion = {
    access_token: accessToken,
    refresh_token: 'e2e-refresh-token',
    expires_in: 31536000,
    expires_at: exp,
    token_type: 'bearer',
    user: {
      id: 'e2e-user-id',
      aud: 'authenticated',
      role: 'authenticated',
      email: 'e2e@tecdata.local',
      app_metadata: { provider: 'email', providers: ['email'] },
      user_metadata: { full_name: 'Usuario E2E' },
      created_at: new Date().toISOString(),
    },
  };
  const clave = storageKeySupabase();
  await page.addInitScript(
    (args: [string, string]) => {
      try {
        localStorage.setItem(args[0], args[1]);
      } catch {
        /* almacenamiento no disponible en el contexto de prueba */
      }
    },
    [clave, JSON.stringify(sesion)] as [string, string],
  );
}
