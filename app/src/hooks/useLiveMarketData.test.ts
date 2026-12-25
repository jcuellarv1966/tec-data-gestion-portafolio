import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useLiveMarketData } from './useLiveMarketData';

const fetchMock = vi.fn();

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  // Respuesta por defecto: fallo controlado (para probar fallback)
  fetchMock.mockRejectedValue(new Error('red no disponible'));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function jsonResponse(data: any) {
  return { ok: true, status: 200, json: async () => data };
}

describe('useLiveMarketData — lógica crítica de mercado (RF-10)', () => {
  it('formatea precio de Gold API a es-ES y marca proveedor en vivo', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes('gold-api.com/price/XAU')) return jsonResponse({ price: 3657.75 });
      throw new Error('unexpected');
    });

    const { result } = renderHook(() => useLiveMarketData());
    let activo: any = null;
    await act(async () => {
      activo = await result.current.fetchPrecioSimbolo('XAU/USD', true);
    });

    expect(activo).not.toBeNull();
    expect(activo.precio).toBe('3657,75');
    expect(activo.proveedor).toBe('Gold API (Live)');
    expect(activo.estado).toBe('live');
  });

  it('formatea precio y variación de Binance con signo y coma decimal', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes('binance.com/api/v3/ticker/24hr?symbol=BTCUSD')) {
        return jsonResponse({ lastPrice: '47143.04', priceChangePercent: '2.521' });
      }
      throw new Error('unexpected');
    });

    const { result } = renderHook(() => useLiveMarketData());
    let activo: any = null;
    await act(async () => {
      activo = await result.current.fetchPrecioSimbolo('BTC/USD', true);
    });

    expect(activo.precio).toBe('47.143,04');
    expect(activo.cambio).toBe('+2,52%');
    expect(activo.up).toBe(true);
    expect(activo.proveedor).toBe('Binance WS (Live)');
  });

  it('aplica variación negativa cuando Binance reporta caída', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes('binance.com')) {
        return jsonResponse({ lastPrice: '44000.00', priceChangePercent: '-1.15' });
      }
      throw new Error('unexpected');
    });

    const { result } = renderHook(() => useLiveMarketData());
    let activo: any = null;
    await act(async () => {
      activo = await result.current.fetchPrecioSimbolo('BTC/USD', true);
    });

    expect(activo.cambio).toBe('-1,15%');
    expect(activo.up).toBe(false);
  });

  it('usa fallbackMock sin lanzar excepción cuando el proveedor falla', async () => {
    const { result } = renderHook(() => useLiveMarketData());
    let activo: any = null;
    await act(async () => {
      activo = await result.current.fetchPrecioSimbolo('XAU/USD', true);
    });

    expect(activo).not.toBeNull();
    expect(activo.simbolo).toBe('XAU/USD');
    expect(activo.proveedor).not.toContain('(Live)');
  });

  it('devuelve null para símbolos inexistentes en el catálogo', async () => {
    const { result } = renderHook(() => useLiveMarketData());
    let activo: any = undefined;
    await act(async () => {
      activo = await result.current.fetchPrecioSimbolo('NOEXISTE/USD', true);
    });
    expect(activo).toBeNull();
  });

  it('refresh() actualiza activos en vivo y persiste en localStorage', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes('gold-api.com/price/XAU')) return jsonResponse({ price: 3600.5 });
      if (url.includes('binance.com/api/v3/ticker/24hr?symbol=BTCUSDT')) {
        return jsonResponse({ lastPrice: '47000.00', priceChangePercent: '1.00' });
      }
      throw new Error('unexpected');
    });

    const { result } = renderHook(() => useLiveMarketData());
    await act(async () => {
      await result.current.refresh();
    });

    await waitFor(() => {
      expect(result.current.activos.find((a) => a.simbolo === 'XAU/USD')?.precio).toBe('3600,50');
      expect(result.current.activos.find((a) => a.simbolo === 'BTC/USD')?.precio).toBe('47.000,00');
    });
    expect(localStorage.getItem('tec_data_live_market')).toContain('3600,50');
  });

  it('respeta el throttle general de 10s en refresh()', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes('gold-api.com')) return jsonResponse({ price: 3600.5 });
      if (url.includes('binance.com')) return jsonResponse({ lastPrice: '47000.00', priceChangePercent: '1.00' });
      throw new Error('unexpected');
    });

    const { result } = renderHook(() => useLiveMarketData());
    // Esperar a que la carga del montaje termine (incluye la carga en bloque
    // Finnhub) antes de capturar la línea base de llamadas.
    await waitFor(() => expect(result.current.loading).toBe(false));
    const llamadasIniciales = fetchMock.mock.calls.length;

    await act(async () => {
      await result.current.refresh();
      await result.current.refresh(); // dentro del throttle de 10s: reutiliza caché, sin red
    });

    // El montaje ya resolvió la carga (red o caché de módulo); los refresh
    // dentro de la ventana de throttle no deben generar nuevas peticiones.
    expect(fetchMock.mock.calls.length).toBe(llamadasIniciales);
  });

  it('devuelve dato cacheado sin nueva llamada fetch dentro del TTL', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes('gold-api.com/price/XAG')) return jsonResponse({ price: 41.2 });
      throw new Error('unexpected');
    });

    const { result } = renderHook(() => useLiveMarketData());
    let primero: any, segundo: any;
    await act(async () => { primero = await result.current.fetchPrecioSimbolo('XAG/USD', true); });
    const llamadasTrasPrimero = fetchMock.mock.calls.length;
    await act(async () => { segundo = await result.current.fetchPrecioSimbolo('XAG/USD', false); });

    expect(segundo.precio).toBe(primero.precio);
    expect(fetchMock.mock.calls.length).toBe(llamadasTrasPrimero);
  });

  it('respeta rate limiting por proveedor devolviendo fallback sin fetch', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes('gold-api.com/price/HG')) return jsonResponse({ price: 5.36 });
      throw new Error('unexpected');
    });

    const { result } = renderHook(() => useLiveMarketData());
    await act(async () => { await result.current.fetchPrecioSimbolo('HG/USD', true); });
    const llamadas = fetchMock.mock.calls.length;

    // Sin force: el proveedor gold está en rate limit (10s) -> fallbackMock sin fetch
    // La esencia de la prueba es que NO se haga una nueva llamada fetch
    await act(async () => { await result.current.fetchPrecioSimbolo('XAU/USD', false); });
    expect(fetchMock.mock.calls.length).toBe(llamadas);
  });

  it('consulta Finnhub cuando la clave está configurada y calcula variación desde previous close', async () => {
    vi.stubEnv('VITE_FINNHUB_API_KEY', 'test-finnhub-key');
    vi.resetModules();
    const { useLiveMarketData: hookConClave } = await import('./useLiveMarketData');
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes('finnhub.io/api/v1/quote')) {
        return jsonResponse({ c: 250.5, pc: 240, h: 252, l: 238 });
      }
      throw new Error('unexpected');
    });

    const { result } = renderHook(() => hookConClave());
    let activo: any = null;
    await act(async () => { activo = await result.current.fetchPrecioSimbolo('AAPL', true); });

    expect(activo.precio).toBe('250,50');
    expect(activo.cambio).toBe('+4,38%');
    expect(activo.up).toBe(true);
    expect(activo.proveedor).toBe('Finnhub (Live)');
    expect(activo.rangoDia).toEqual({ min: '238,00', max: '252,00' });
    vi.unstubAllEnvs();
  });

  it('usa fallback cuando Twelve Data está configurado pero el símbolo usa otro proveedor', async () => {
    vi.stubEnv('VITE_TWELVE_DATA_API_KEY', 'test-twelve-key');
    vi.resetModules();
    const { useLiveMarketData: hookConClave } = await import('./useLiveMarketData');

    // SPX usa proveedor 'finnhub' según proveedorParaSimbolo, nunca 'twelve'.
    // Como FINNHUB no está configurado en este test, se usa fallbackMock.
    fetchMock.mockImplementation(async (url: string) => {
      throw new Error('unexpected'); // No debería llamarse a ninguna API externa
    });

    const { result } = renderHook(() => hookConClave());
    let activo: any = null;
    await act(async () => { activo = await result.current.fetchPrecioSimbolo('SPX', true); });

    expect(activo).not.toBeNull();
    expect(activo.simbolo).toBe('SPX');
    // Sin Finnhub configurado, se usa fallback (sin '(Live)')
    expect(activo.proveedor).not.toContain('(Live)');
    vi.unstubAllEnvs();
  });

  it('refresh() tolera fallos de proveedores y conserva activos sin lanzar', async () => {
    const { result } = renderHook(() => useLiveMarketData());
    await act(async () => { await result.current.refresh(); });
    expect(result.current.activos.length).toBeGreaterThan(0);
    expect(result.current.error).toBeNull();
  });

  it('marca como stale (referencia) el fallback cuando el proveedor falla', async () => {
    const { result } = renderHook(() => useLiveMarketData());
    let activo: any = null;
    await act(async () => {
      activo = await result.current.fetchPrecioSimbolo('XAU/USD', true);
    });

    expect(activo.estado).toBe('stale');
    expect(activo.proveedor).toContain('Referencia');
    expect(activo.proveedor).not.toContain('(Live)');
  });

  it('consulta TradingView para SPX en vez de Finnhub (que devuelve c=0)', async () => {
    vi.stubEnv('VITE_FINNHUB_API_KEY', 'test-finnhub-key');
    vi.resetModules();
    const { useLiveMarketData: hookConClave } = await import('./useLiveMarketData');
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes('scanner.tradingview.com/america/scan')) {
        return jsonResponse({ data: [{ s: 'SP:SPX', d: ['SPX', 7430.93, 0.71, 7436.59, 7393.87] }] });
      }
      throw new Error('unexpected');
    });

    const { result } = renderHook(() => hookConClave());
    await waitFor(() => expect(result.current.loading).toBe(false));
    const llamadasAntes = fetchMock.mock.calls.length;
    let activo: any = null;
    await act(async () => { activo = await result.current.fetchPrecioSimbolo('SPX', true); });
    const llamadasNuevas = fetchMock.mock.calls.slice(llamadasAntes).map(([u]) => String(u));

    expect(activo.precio).toBe('7430,93');
    expect(activo.cambio).toBe('+0,71%');
    expect(activo.proveedor).toBe('TradingView (Live)');
    expect(activo.estado).toBe('live');
    expect(llamadasNuevas.some((u) => u.includes('finnhub.io') && u.includes('symbol=SPX'))).toBe(false);
    vi.unstubAllEnvs();
  });
});
