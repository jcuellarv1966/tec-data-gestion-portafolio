/**
 * Caché compartida de series históricas en Supabase (`market_history_cache`).
 *
 * Los proxies serverless de /api/*-history consultan primero esta tabla antes
 * de llamar al proveedor externo: así la cuota gratuita de Alpha Vantage
 * (25 req/día), Twelve Data (800 créditos/día) o Finnhub se consume una sola
 * vez por (proveedor, símbolo, rango) y no una vez por visitante.
 *
 * - Lectura: anon key (RLS permite SELECT a anon/authenticated).
 * - Escritura: SOLO SUPABASE_SERVICE_ROLE_KEY (nunca anon).
 * - Si la tabla o las credenciales no existen, todas las funciones degradan
 *   silenciosamente a null/false y los proxies siguen su flujo original.
 *
 * Requiere aplicar tools/010_market_history_cache.sql en Supabase.
 */

export const HISTORY_SHARED_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas

function config() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return { url, anonKey, serviceKey };
}

export function claveHistoricoCompartido(provider: string, identificador: string): string {
  return `${provider.toLowerCase()}|${identificador.toUpperCase()}`;
}

interface FilaCache {
  payload?: unknown;
  actualizado?: string;
}

/** Devuelve el payload cacheado si existe y no supera ttlMs; si no, null. */
export async function leerHistoricoCompartido<T = unknown>(
  provider: string,
  identificador: string,
  ttlMs = HISTORY_SHARED_TTL_MS,
): Promise<T | null> {
  const { url, anonKey, serviceKey } = config();
  const key = anonKey || serviceKey;
  if (!url || !key) return null;
  const cacheKey = claveHistoricoCompartido(provider, identificador);
  try {
    const res = await fetch(
      `${url}/rest/v1/market_history_cache?cache_key=eq.${encodeURIComponent(cacheKey)}&select=payload,actualizado`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(3000),
      },
    );
    if (!res.ok) return null;
    const filas: FilaCache[] = await res.json().catch(() => []);
    const fila = Array.isArray(filas) ? filas[0] : null;
    if (!fila || fila.payload === undefined || !fila.actualizado) return null;
    const edad = Date.now() - new Date(fila.actualizado).getTime();
    if (!Number.isFinite(edad) || edad < 0 || edad > ttlMs) return null;
    return fila.payload as T;
  } catch {
    return null;
  }
}

/** Persiste (upsert) el payload cacheado. Requiere SUPABASE_SERVICE_ROLE_KEY. */
export async function guardarHistoricoCompartido(
  provider: string,
  identificador: string,
  payload: unknown,
): Promise<boolean> {
  const { url, serviceKey } = config();
  if (!url || !serviceKey) return false;
  try {
    const res = await fetch(`${url}/rest/v1/market_history_cache`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        cache_key: claveHistoricoCompartido(provider, identificador),
        provider: provider.toLowerCase(),
        simbolo: identificador.split('|')[0],
        rango: identificador.split('|')[1] ?? '',
        payload,
        actualizado: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
