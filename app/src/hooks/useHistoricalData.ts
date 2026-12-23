import { ACTIVOS as MOCK_ACTIVOS } from '../data/mockData.js';

export interface PuntoHistorico {
  fecha: string; // ISO string
  precio: number;
  volumen?: number;
}

export interface SerieHistorica {
  simbolo: string;
  nombre: string;
  rango: '1D' | '1S' | '1M' | '1A' | '5A';
  puntos: PuntoHistorico[];
  precioActual: number;
  cambioRango: number;
  cambioPorcentual: number;
}

/**
 * Genera una serie histórica determinística para un activo dado un rango temporal.
 * Los datos son determinísticos: misma entrada + mismo estado = misma salida.
 * Se basan en el precio actual del activo en mockData y generan variación
 * coherente con el rango solicitado (1 día, 1 semana, 1 mes, 1 año, 5 años).
 *
 * NOTA: En producción estos datos deberían venir de una API de mercado real
 * (Twelve Data, Alpha Vantage, etc.) con endpoint de series históricas.
 * Esta implementación es determinística y no requiere credenciales externas.
 */
export function generarSerieHistorica(
  simbolo: string,
  rango: '1D' | '1S' | '1M' | '1A' | '5A'
): SerieHistorica {
  const mockActivo = MOCK_ACTIVOS.find((a) => a.simbolo === simbolo);
  if (!mockActivo) {
    throw new Error(`Símbolo no encontrado en catálogo: ${simbolo}`);
  }

  const precioBase = parseFloat(mockActivo.precio.replace(/[^0-9.,-]/g, '').replace(',', '.')) || 100;
  const ahora = new Date();

  // Número de puntos según rango
  let numPuntos: number;
  let intervaloMs: number;
  let fechaInicio: Date;

  switch (rango) {
    case '1D':
      numPuntos = 24; // una punto por hora
      intervaloMs = 60 * 60 * 1000;
      fechaInicio = new Date(ahora.getTime() - 24 * intervaloMs);
      break;
    case '1S':
      numPuntos = 7; // un punto por día
      intervaloMs = 24 * 60 * 60 * 1000;
      fechaInicio = new Date(ahora.getTime() - 7 * intervaloMs);
      break;
    case '1M':
      numPuntos = 30; // un punto por día
      intervaloMs = 24 * 60 * 60 * 1000;
      fechaInicio = new Date(ahora.getTime() - 30 * intervaloMs);
      break;
    case '1A':
      numPuntos = 52; // un punto por semana
      intervaloMs = 7 * 24 * 60 * 60 * 1000;
      fechaInicio = new Date(ahora.getTime() - 52 * intervaloMs);
      break;
    case '5A':
      numPuntos = 60; // un punto por mes (5 años)
      intervaloMs = 30 * 24 * 60 * 60 * 1000;
      fechaInicio = new Date(ahora.getTime() - 60 * intervaloMs);
      break;
  }

  const puntos: PuntoHistorico[] = [];
  let precioPrev = precioBase;

  // Semilla determinística basada en el símbolo para variación reproducible
  const seed = simbolo.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);

  for (let i = 0; i <= numPuntos; i++) {
    const fecha = new Date(fechaInicio.getTime() + i * intervaloMs);

    // Generar caminata aleatoria determinística (seeded pseudo-random)
    const x = (i * 0.137 + seed * 0.017) % 1;
    const variacion = Math.sin(x * Math.PI * 2) * 0.03; // ±3% máximo por paso
    const tendencia = (i / numPuntos) * 0.02; // ligera tendencia alcista del 2% sobre el rango

    const precio = Math.max(precioPrev * (1 + variacion + tendencia / numPuntos), 0.01);
    precioPrev = precio;

    puntos.push({
      fecha: fecha.toISOString(),
      precio: Number(precio.toFixed(2)),
    });
  }

  const precioInicial = puntos[0].precio;
  const precioFinal = puntos[puntos.length - 1].precio;
  const cambioRango = precioFinal - precioInicial;
  const cambioPorcentual = precioInicial > 0 ? (cambioRango / precioInicial) * 100 : 0;

  return {
    simbolo,
    nombre: mockActivo.nombre,
    rango,
    puntos,
    precioActual: precioBase,
    cambioRango: Number(cambioRango.toFixed(2)),
    cambioPorcentual: Number(cambioPorcentual.toFixed(2)),
  };
}

/**
 * Devuelve los puntos simplificados para un sparkline (máximo 50 puntos).
 */
export function obtenerPuntosSparkline(serie: SerieHistorica, maxPuntos: number = 50): PuntoHistorico[] {
  if (serie.puntos.length <= maxPuntos) return serie.puntos;
  const paso = Math.ceil(serie.puntos.length / maxPuntos);
  const resultado: PuntoHistorico[] = [];
  for (let i = 0; i < serie.puntos.length; i += paso) {
    resultado.push(serie.puntos[i]);
  }
  // Siempre incluir el último punto
  if (resultado[resultado.length - 1].fecha !== serie.puntos[serie.puntos.length - 1].fecha) {
    resultado.push(serie.puntos[serie.puntos.length - 1]);
  }
  return resultado;
}

/**
 * Calcula el precio mínimo y máximo de una serie para escalar el gráfico.
 */
export function obtenerExtremos(serie: SerieHistorica): { min: number; max: number } {
  const precios = serie.puntos.map((p) => p.precio);
  return {
    min: Math.min(...precios),
    max: Math.max(...precios),
  };
}
