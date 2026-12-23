import { describe, it, expect } from 'vitest';
import {
  generarSerieHistorica,
  obtenerPuntosSparkline,
  obtenerExtremos,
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
