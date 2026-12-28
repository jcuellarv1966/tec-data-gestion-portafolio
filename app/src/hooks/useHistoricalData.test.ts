import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  generarSerieHistorica,
  obtenerPuntosSparkline,
  obtenerExtremos,
  serieDesdePuntos,
  reescalarSerie,
  agruparVelas,
  type SerieHistorica,
} from './useHistoricalData';

describe('useHistoricalData — generación de series históricas (RF-01, RF-02)', () => {
  it('genera serie histórica para XAU/USD con rango 1D', () => {
    const serie = generarSerieHistorica('XAU/USD', '1D');

    expect(serie.simbolo).toBe('XAU/USD');
    expect(serie.rango).toBe('1D');
    expect(serie.puntos.length).toBe(25); // 24 puntos + inicial
    expect(serie.precioActual).toBeGreaterThan(0);
    expect(typeof serie.cambioPorcentual).toBe('number');
  });

  it('genera serie histórica para BTC/USD con rango 5A', () => {
    const serie = generarSerieHistorica('BTC/USD', '5A');

    expect(serie.simbolo).toBe('BTC/USD');
    expect(serie.rango).toBe('5A');
    expect(serie.puntos.length).toBe(61); // 60 puntos + inicial
    expect(serie.puntos.every((p) => p.precio > 0)).toBe(true);
    expect(serie.puntos.every((p) => p.fecha)).toBe(true);
  });

  it('es determinista: misma entrada produce misma salida', () => {
    const s1 = generarSerieHistorica('AAPL', '1M');
    const s2 = generarSerieHistorica('AAPL', '1M');

    expect(s1.puntos).toEqual(s2.puntos);
    expect(s1.cambioPorcentual).toBe(s2.cambioPorcentual);
  });

  it('diferentes símbolos producen diferentes series', () => {
    const s1 = generarSerieHistorica('AAPL', '1M');
    const s2 = generarSerieHistorica('MSFT', '1M');

    expect(s1.puntos).not.toEqual(s2.puntos);
  });

  it('lanza error para símbolo inexistente', () => {
    expect(() => generarSerieHistorica('NOEXISTE/USD', '1D')).toThrow();
  });

  it('obtenerPuntosSparkline limita a maxPuntos', () => {
    const serie = generarSerieHistorica('SPX', '5A');
    const sparkline = obtenerPuntosSparkline(serie, 10);

    expect(sparkline.length).toBeLessThanOrEqual(10);
    expect(sparkline.length).toBeGreaterThan(0);
    // Siempre incluye el último punto
    expect(sparkline[sparkline.length - 1].fecha).toBe(
      serie.puntos[serie.puntos.length - 1].fecha
    );
  });

  it('obtenerExtremos devuelve min y max correctos', () => {
    const serie: SerieHistorica = {
      simbolo: 'TEST',
      nombre: 'Test',
      rango: '1D',
      puntos: [
        { fecha: '2026-01-01T00:00:00Z', precio: 100 },
        { fecha: '2026-01-01T01:00:00Z', precio: 150 },
        { fecha: '2026-01-01T02:00:00Z', precio: 75 },
        { fecha: '2026-01-01T03:00:00Z', precio: 125 },
      ],
      precioActual: 125,
      cambioRango: 25,
      cambioPorcentual: 25,
    };

    const extremos = obtenerExtremos(serie);
    expect(extremos.min).toBe(75);
    expect(extremos.max).toBe(150);
  });

  it('todos los rangos generan puntos válidos', () => {
    const rangos: ('1D' | '1S' | '1M' | '1A' | '5A')[] = [
      '1D', '1S', '1M', '1A', '5A',
    ];

    rangos.forEach((rango) => {
      const serie = generarSerieHistorica('NVDA', rango);
      expect(serie.puntos.length).toBeGreaterThan(0);
      expect(serie.puntos.every((p) => p.precio > 0)).toBe(true);
      expect(serie.puntos.every((p) => !isNaN(new Date(p.fecha).getTime()))).toBe(true);
    });
  });
});

describe('serieDesdePuntos y reescalarSerie (fuentes reales)', () => {
  it('construye serie con cambio porcentual correcto', () => {
    const serie = serieDesdePuntos('BTC/USD', 'Bitcoin', '1D', [
      { fecha: '2026-12-23T00:00:00.000Z', precio: 100 },
      { fecha: '2026-12-23T01:00:00.000Z', precio: 110 },
    ]);
    expect(serie.precioActual).toBe(110);
    expect(serie.cambioRango).toBe(10);
    expect(serie.cambioPorcentual).toBe(10);
  });

  it('reescalarSerie ancla el último punto al precio vigente', () => {
    const serie = serieDesdePuntos('XAU/USD', 'Oro', '1M', [
      { fecha: '2026-12-01T00:00:00.000Z', precio: 100 },
      { fecha: '2026-12-02T00:00:00.000Z', precio: 110 },
    ]);
    const escalada = reescalarSerie(serie, 55);
    expect(escalada.puntos[1].precio).toBe(55);
    expect(escalada.puntos[0].precio).toBe(50);
    expect(escalada.cambioPorcentual).toBe(10);
  });

  it('reescalarSerie también escala open/high/low', () => {
    const serie = serieDesdePuntos('BTC/USD', 'Bitcoin', '1D', [
      { fecha: '2026-12-23T00:00:00.000Z', precio: 110, open: 100, high: 115, low: 95 },
    ]);
    const escalada = reescalarSerie(serie, 55);
    expect(escalada.puntos[0]).toMatchObject({ precio: 55, open: 50, high: 57.5, low: 47.5 });
  });

  it('agruparVelas agrega OHLC por buckets', () => {
    const puntos = [
      { fecha: 'a', precio: 10, open: 9, high: 12, low: 8 },
      { fecha: 'b', precio: 14, open: 10, high: 15, low: 9 },
      { fecha: 'c', precio: 12, open: 14, high: 16, low: 11 },
    ];
    const velas = agruparVelas(puntos, 2);
    expect(velas.length).toBe(2);
    expect(velas[0]).toEqual({ fecha: 'a', open: 9, high: 15, low: 8, close: 14 });
    expect(velas[1]).toEqual({ fecha: 'c', open: 14, high: 16, low: 11, close: 12 });
  });
});

const respuestaFetch = (status: number, body: unknown = {}) =>
  Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response);

describe('fetchSerieReal — Finnhub primero y circuit breakers (mitigación 502/429)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('usa Finnhub como primera fuente para acciones sin llamar a Nasdaq', async () => {
    vi.resetModules();
    const urls: string[] = [];
    vi.stubGlobal('fetch', (input: string) => {
      urls.push(input);
      if (input.startsWith('/api/finnhub-history/')) {
        return respuestaFetch(200, {
          points: [
            { fecha: '2026-12-01T00:00:00.000Z', precio: 100, open: 99, high: 101, low: 98 },
            { fecha: '2026-12-02T00:00:00.000Z', precio: 110, open: 100, high: 111, low: 99 },
          ],
        });
      }
      return respuestaFetch(404);
    });
    const { fetchSerieReal } = await import('./useHistoricalData');
    const serie = await fetchSerieReal('AAPL', '1M');

    expect(serie?.fuente).toBe('real');
    expect(serie?.proveedorHistorico).toBe('Finnhub');
    expect(serie?.precioActual).toBe(110);
    expect(urls.some((u) => u.includes('/api/finnhub-history/AAPL?range=1M'))).toBe(true);
    expect(urls.some((u) => u.includes('/api/nasdaq-history/'))).toBe(false);
  });

  it('abre circuit breaker de Finnhub ante 503 y no lo reintenta para otros símbolos', async () => {
    vi.resetModules();
    const urls: string[] = [];
    vi.stubGlobal('fetch', (input: string) => {
      urls.push(input);
      if (input.startsWith('/api/finnhub-history/')) return respuestaFetch(503, { code: 'unavailable' });
      if (input.startsWith('/api/nasdaq-history/')) {
        return respuestaFetch(200, {
          points: [
            { fecha: '2026-12-01T00:00:00.000Z', precio: 200, open: 199, high: 201, low: 198 },
            { fecha: '2026-12-02T00:00:00.000Z', precio: 210, open: 200, high: 211, low: 199 },
          ],
        });
      }
      return respuestaFetch(404);
    });
    const { fetchSerieReal } = await import('./useHistoricalData');
    await fetchSerieReal('AAPL', '1M');
    await fetchSerieReal('MSFT', '1M');

    expect(urls.filter((u) => u.startsWith('/api/finnhub-history/')).length).toBe(1);
    expect(urls.filter((u) => u.startsWith('/api/nasdaq-history/')).length).toBe(2);
  });

  it('abre circuit breaker de Nasdaq ante 502 y no repite el fallo en cascada', async () => {
    vi.resetModules();
    const urls: string[] = [];
    vi.stubGlobal('fetch', (input: string) => {
      urls.push(input);
      if (input.startsWith('/api/finnhub-history/')) return respuestaFetch(503, { code: 'unavailable' });
      if (input.startsWith('/api/nasdaq-history/')) return respuestaFetch(502, { error: 'Bad Gateway' });
      return respuestaFetch(404);
    });
    const { fetchSerieReal } = await import('./useHistoricalData');
    await fetchSerieReal('AAPL', '1M');
    await fetchSerieReal('MSFT', '1M');

    expect(urls.filter((u) => u.startsWith('/api/nasdaq-history/')).length).toBe(1);
  });
});
