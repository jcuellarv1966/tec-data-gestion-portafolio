import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  HISTORY_SHARED_TTL_MS,
  claveHistoricoCompartido,
  guardarHistoricoCompartido,
  leerHistoricoCompartido,
} from './historyCacheServer';

const ENV_KEYS = [
  'SUPABASE_URL',
  'VITE_SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'VITE_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
] as const;

describe('historyCacheServer — caché compartida en Supabase', () => {
  const copiaEnv: Record<string, string | undefined> = {};

  afterEach(() => {
    vi.unstubAllGlobals();
    for (const k of ENV_KEYS) {
      if (copiaEnv[k] === undefined) delete process.env[k];
      else process.env[k] = copiaEnv[k];
    }
  });

  function configurarEnv() {
    for (const k of ENV_KEYS) copiaEnv[k] = process.env[k];
    process.env.SUPABASE_URL = 'https://demo.supabase.co';
    process.env.VITE_SUPABASE_ANON_KEY = 'anon-key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-key';
  }

  it('construye la clave normalizada del proveedor', () => {
    expect(claveHistoricoCompartido('Alpha-Vantage', 'aapl|1M')).toBe('alpha-vantage|AAPL|1M');
  });

  it('devuelve el payload si la entrada está fresca', async () => {
    configurarEnv();
    const payload = { symbol: 'AAPL', points: [{ fecha: '2026-12-01', precio: 100 }] };
    const fetchMock = vi.fn(async (_input: string) => ({
      ok: true,
      json: async () => [{ payload, actualizado: new Date().toISOString() }],
    }));
    vi.stubGlobal('fetch', fetchMock);

    const resultado = await leerHistoricoCompartido('alpha-vantage', 'AAPL|1M');
    expect(resultado).toEqual(payload);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      `cache_key=eq.${encodeURIComponent('alpha-vantage|AAPL|1M')}`,
    );
  });

  it('ignora entradas caducadas o sin credenciales', async () => {
    configurarEnv();
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => [{
        payload: { viejo: true },
        actualizado: new Date(Date.now() - HISTORY_SHARED_TTL_MS - 1000).toISOString(),
      }],
    }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await leerHistoricoCompartido('twelve', 'AAPL|1day|30')).toBeNull();

    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.VITE_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(await leerHistoricoCompartido('twelve', 'AAPL|1day|30')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('escribe con service role y no escribe si falta esa clave', async () => {
    configurarEnv();
    const fetchMock = vi.fn(async () => ({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);
    const payload = { symbol: 'USO', points: [] };

    expect(await guardarHistoricoCompartido('alpha-vantage', 'USO|1M', payload)).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://demo.supabase.co/rest/v1/market_history_cache');
    expect((init.headers as Record<string, string>).apikey).toBe('service-role-key');
    expect((init.headers as Record<string, string>).Prefer).toContain('merge-duplicates');

    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(await guardarHistoricoCompartido('alpha-vantage', 'USO|1M', payload)).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
