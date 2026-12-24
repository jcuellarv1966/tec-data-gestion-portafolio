import { useState, useEffect, useCallback, useRef } from 'react';
import { ACTIVOS as MOCK_ACTIVOS } from '../data/mockData.js';

export interface ActivoReal {
  simbolo: string;
  nombre: string;
  precio: string;
  cambio: string;
  up: boolean;
  proveedor: string;
  estado: string;
  rangoDia: { min: string; max: string };
}

const INITIAL_ACTIVOS: ActivoReal[] = MOCK_ACTIVOS.map(a => ({
  ...a,
  proveedor: a.proveedor || 'Twelve Data',
  estado: a.estado || 'live',
  rangoDia: a.rangoDia || { min: a.precio, max: a.precio }
}));

// Claves de API — Solo Twelve Data y Finnhub requieren clave. Las demás son públicas.
// IMPORTANTE: Nunca hardcodear claves reales. Configurar en .env (local) o en Vercel (producción).
const TWELVE_DATA_KEY = import.meta.env.VITE_TWELVE_DATA_API_KEY;
const TWELVE_DATA_CONFIGURADO = Boolean(TWELVE_DATA_KEY && TWELVE_DATA_KEY.trim().length > 0);

const FINNHUB_KEY = import.meta.env.VITE_FINNHUB_API_KEY;
const FINNHUB_CONFIGURADO = Boolean(FINNHUB_KEY && FINNHUB_KEY.trim().length > 0);

// Rate limiting por proveedor para evitar 429
const RATE_LIMITS: Record<string, number> = {
  gold: 10000,      // 10s entre llamadas a Gold API
  binance: 5000,    // 5s entre llamadas a Binance
  twelve: 120000,   // 120s entre llamadas a Twelve Data (plan gratuito: 8 req/min)
  finnhub: 60000,   // 60s entre llamadas a Finnhub (plan gratuito: 60 req/min)
};

const lastCallByProvider: Record<string, number> = {};

// Cache de precios por símbolo para evitar llamadas repetidas
const precioCache: Record<string, { data: ActivoReal; timestamp: number }> = {};
const CACHE_TTL_MS = 300000; // 5 minutos de caché

function puedeLlamar(proveedor: string): boolean {
  const ahora = Date.now();
  const ultima = lastCallByProvider[proveedor] || 0;
  return ahora - ultima >= RATE_LIMITS[proveedor];
}

function registrarLlamada(proveedor: string) {
  lastCallByProvider[proveedor] = Date.now();
}

/**
 * Mapea un símbolo a su proveedor de datos basado en mockData.
 */
function proveedorParaSimbolo(simbolo: string): 'gold' | 'binance' | 'twelve' | 'finnhub' | 'mock' {
  const s = simbolo.toUpperCase();
  if (['XAU/USD', 'XAG/USD', 'HG/USD'].includes(s)) return 'gold';
  if (s === 'BTC/USD') return 'binance';
  if (['SPX', 'IXIC', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA', 'WTI/USD'].includes(s)) return 'finnhub';
  return 'mock';
}

/**
 * Normaliza un precio numérico al formato de mockData (es-ES con separadores de miles y coma decimal).
 */
function formatearPrecio(precioNum: number): string {
  return precioNum.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Construye un ActivoReal a partir de un precio obtenido de API.
 */
function construirActivo(mockActivo: any, precioNum: number, proveedor: string): ActivoReal {
  return {
    ...mockActivo,
    precio: formatearPrecio(precioNum),
    proveedor: `${proveedor} (Live)`,
    estado: 'live',
    rangoDia: mockActivo.rangoDia ?? { min: mockActivo.precio, max: mockActivo.precio },
  };
}

/**
 * Devuelve el activo con datos del mock (fallback cuando la API falla).
 */
function fallbackMock(mockActivo: any): ActivoReal {
  return {
    ...mockActivo,
    proveedor: mockActivo.proveedor ?? 'Twelve Data',
    estado: mockActivo.estado ?? 'live',
    rangoDia: mockActivo.rangoDia ?? { min: mockActivo.precio, max: mockActivo.precio },
  };
}

export function useLiveMarketData() {
  // Variable global para evitar sobrepetición 429 durante la sesión
  let lastFetchTime = 0;

  const [activos, setActivos] = useState<ActivoReal[]>(() => {
    const cached = localStorage.getItem('tec_data_live_market');
    if (cached) {
      try { return JSON.parse(cached); } catch { return INITIAL_ACTIVOS; }
    }
    return INITIAL_ACTIVOS;
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [ultimaSincronizacion, setUltimaSincronizacion] = useState<string>('Hace un momento');
  const montadoRef = useRef(true);
  const activosRef = useRef(activos);
  const inicializadoRef = useRef(false);

  // Mantener el ref de activos actualizado sin causar re-renders
  activosRef.current = activos;

  /**
   * Obtiene el precio en vivo para un símbolo específico.
   * Incluye rate limiting por proveedor y caché de 5 min para evitar 429.
   * Si force=true, salta rate limit y caché (usado por botón "Actualizar precio").
   */
  const fetchPrecioSimbolo = useCallback(async (simbolo: string, force = false): Promise<ActivoReal | null> => {
    const s = simbolo.toUpperCase();
    const mockActivo = MOCK_ACTIVOS.find(a => a.simbolo === s);
    if (!mockActivo) return null;

    const proveedor = proveedorParaSimbolo(s);
    const ahora = Date.now();

    // Verificar caché (solo si no es force)
    if (!force) {
      const cacheEntry = precioCache[s];
      if (cacheEntry && ahora - cacheEntry.timestamp < CACHE_TTL_MS) {
        return cacheEntry.data;
      }
    }

    // Verificar rate limit (solo si no es force)
    if (!force && !puedeLlamar(proveedor)) {
      return fallbackMock(mockActivo);
    }

    try {
      if (!force) registrarLlamada(proveedor);

      // Gold API (oro, plata, cobre)
      if (proveedor === 'gold') {
        const res = await fetch(`https://api.gold-api.com/price/${s}`, {
          signal: AbortSignal.timeout(8000),
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.price) {
            const precioNum = parseFloat(data.price);
            const resultado = construirActivo(mockActivo, precioNum, 'Gold API');
            precioCache[s] = { data: resultado, timestamp: ahora };
            return resultado;
          }
        }
        return fallbackMock(mockActivo);
      }

      // Binance (cripto)
      if (proveedor === 'binance') {
        const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${s.replace('/', '')}`, {
          signal: AbortSignal.timeout(8000),
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.lastPrice) {
            const precioNum = parseFloat(data.lastPrice);
            const cambioNum = parseFloat(data.priceChangePercent || '0');
            const resultado: ActivoReal = {
              ...mockActivo,
              precio: formatearPrecio(precioNum),
              cambio: `${cambioNum >= 0 ? '+' : ''}${cambioNum.toFixed(2)}%`.replace('.', ','),
              up: cambioNum >= 0,
              proveedor: 'Binance WS (Live)',
              estado: 'live',
              rangoDia: mockActivo.rangoDia ?? { min: mockActivo.precio, max: mockActivo.precio },
            };
            precioCache[s] = { data: resultado, timestamp: ahora };
            return resultado;
          }
        }
        return fallbackMock(mockActivo);
      }

      // Twelve Data (acciones, índices, commodities, etc.)
      if (proveedor === 'twelve' && TWELVE_DATA_CONFIGURADO) {
        const res = await fetch(`https://api.twelvedata.com/price?symbol=${s}&apikey=${TWELVE_DATA_KEY}`, {
          signal: AbortSignal.timeout(8000),
        });

        if (res.status === 429) {
          return fallbackMock(mockActivo);
        }

        if (!res.ok) {
          return fallbackMock(mockActivo);
        }

        const data = await res.json();
        if (data && data.price && !data.msg) {
          const precioNum = parseFloat(data.price);
          const resultado = construirActivo(mockActivo, precioNum, 'Twelve Data');
          precioCache[s] = { data: resultado, timestamp: ahora };
          return resultado;
        }

        return fallbackMock(mockActivo);
      }

      // Para símbolos sin proveedor específico (acciones, índices, etc.),
      // intentar APIs públicas gratuitas como fallback
      // Nota: Yahoo Finance bloquea CORS desde navegador, por lo que se omite a propósito.
      if (proveedor === 'mock' || proveedor === 'twelve' || proveedor === 'finnhub') {
        // 1. Intentar Gold API para metales preciosos
        const metales = ['XAU/USD', 'XAG/USD', 'HG/USD'];
        if (metales.includes(s)) {
          const res = await fetch(`https://api.gold-api.com/price/${s.replace('/', '')}`, {
            signal: AbortSignal.timeout(8000),
          });
          if (res.ok) {
            const data = await res.json();
            if (data && data.price) {
              const precioNum = parseFloat(data.price);
              const resultado = construirActivo(mockActivo, precioNum, 'Gold API');
              precioCache[s] = { data: resultado, timestamp: ahora };
              return resultado;
            }
          }
        }

        // 2. Intentar Binance para cripto
        const cripto = ['BTC/USD'];
        if (cripto.includes(s)) {
          const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${s.replace('/', '')}`, {
            signal: AbortSignal.timeout(8000),
          });
          if (res.ok) {
            const data = await res.json();
            if (data && data.lastPrice) {
              const precioNum = parseFloat(data.lastPrice);
              const cambioNum = parseFloat(data.priceChangePercent || '0');
              const resultado: ActivoReal = {
                ...mockActivo,
                precio: formatearPrecio(precioNum),
                cambio: `${cambioNum >= 0 ? '+' : ''}${cambioNum.toFixed(2)}%`.replace('.', ','),
                up: cambioNum >= 0,
                proveedor: 'Binance WS (Live)',
                estado: 'live',
                rangoDia: mockActivo.rangoDia ?? { min: mockActivo.precio, max: mockActivo.precio },
              };
              precioCache[s] = { data: resultado, timestamp: ahora };
              return resultado;
            }
          }
        }

        // 3. Intentar Finnhub para acciones e índices (solo si está configurado)
        if (proveedor === 'finnhub' && FINNHUB_CONFIGURADO) {
          const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${s}&token=${FINNHUB_KEY}`, {
            signal: AbortSignal.timeout(8000),
            headers: { 'User-Agent': 'tec-data-app/1.0' },
          });
          if (res.ok) {
            const data = await res.json();
            // Finnhub quote devuelve: c (precio actual), h (high), l (low), o (open), pc (previous close)
            if (data && data.c && typeof data.c === 'number') {
              const precioNum = data.c;
              const precioAnterior = data.pc || precioNum;
              const cambioNum = ((precioNum - precioAnterior) / precioAnterior) * 100;
              const resultado: ActivoReal = {
                ...mockActivo,
                precio: formatearPrecio(precioNum),
                cambio: `${cambioNum >= 0 ? '+' : ''}${cambioNum.toFixed(2)}%`.replace('.', ','),
                up: cambioNum >= 0,
                proveedor: 'Finnhub (Live)',
                estado: 'live',
                rangoDia: {
                  min: formatearPrecio(data.l || precioNum),
                  max: formatearPrecio(data.h || precioNum),
                },
              };
              precioCache[s] = { data: resultado, timestamp: ahora };
              return resultado;
            }
          }
        }
      }

      return fallbackMock(mockActivo);
    } catch {
      return fallbackMock(mockActivo);
    }
  }, [TWELVE_DATA_KEY, FINNHUB_KEY]);

  const fetchLivePrices = useCallback(async () => {
    const ahora = Date.now();
    if (ahora - lastFetchTime < 10000) {
      return; // Throttle general de 10s para actualización masiva
    }
    lastFetchTime = ahora;

    // Evitar ejecuciones duplicadas en React StrictMode
    if (inicializadoRef.current) {
      return;
    }
    inicializadoRef.current = true;

    setLoading(true);
    setError(null);
    try {
      // Usar el ref para tener los activos más recientes sin crear dependencias
      const activosActuales = activosRef.current;
      const promises = [
        fetch('https://api.gold-api.com/price/XAU').catch(() => null),
        fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT').catch(() => null)
      ];

      const responses = await Promise.all(promises);
      let updatedActivos = [...activosActuales];

      if (responses[0] && responses[0].ok) {
        const goldData = await responses[0].json();
        if (goldData && goldData.price) {
          const idx = updatedActivos.findIndex(a => a.simbolo === 'XAU/USD');
          if (idx !== -1) {
            const precioNum = parseFloat(goldData.price);
            updatedActivos[idx] = construirActivo(updatedActivos[idx], precioNum, 'Gold API');
          }
        }
      }

      if (responses[1] && responses[1].ok) {
        const btcData = await responses[1].json();
        if (btcData && btcData.lastPrice) {
          const idx = updatedActivos.findIndex(a => a.simbolo === 'BTC/USD');
          if (idx !== -1) {
            const precioNum = parseFloat(btcData.lastPrice);
            const cambioNum = parseFloat(btcData.priceChangePercent || '0');
            updatedActivos[idx] = {
              ...updatedActivos[idx],
              precio: formatearPrecio(precioNum),
              cambio: `${cambioNum >= 0 ? '+' : ''}${cambioNum.toFixed(2)}%`.replace('.', ','),
              up: cambioNum >= 0,
              proveedor: 'Binance WS (Live)',
              estado: 'live',
              rangoDia: updatedActivos[idx].rangoDia ?? { min: updatedActivos[idx].precio, max: updatedActivos[idx].precio },
            };
          }
        }
      }

      // Twelve Data — solo un símbolo para no agotar el rate limit del plan gratuito
      if (puedeLlamar('twelve') && TWELVE_DATA_CONFIGURADO) {
        registrarLlamada('twelve');
        try {
          const twRes = await fetch(`https://api.twelvedata.com/price?symbol=AAPL&apikey=${TWELVE_DATA_KEY}`, {
            signal: AbortSignal.timeout(8000),
          });
          if (twRes.ok && twRes.status !== 429) {
            const twData = await twRes.json();
            if (twData && twData.price && !twData.msg) {
              const idx = updatedActivos.findIndex(a => a.simbolo === 'AAPL');
              if (idx !== -1) {
                const precioNum = parseFloat(twData.price);
                updatedActivos[idx] = construirActivo(updatedActivos[idx], precioNum, 'Twelve Data');
              }
            }
          }
        } catch {
          // Ignorar errores de Twelve Data en actualización masiva
        }
      }

      if (montadoRef.current) {
        setActivos(updatedActivos);
        localStorage.setItem('tec_data_live_market', JSON.stringify(updatedActivos));
        setUltimaSincronizacion(new Date().toLocaleTimeString());
      }
    } catch (err: any) {
      if (montadoRef.current) {
        setError(err.message || 'Error al conectar con APIs de mercado');
      }
    } finally {
      if (montadoRef.current) setLoading(false);
    }
  }, [TWELVE_DATA_CONFIGURADO, TWELVE_DATA_KEY, FINNHUB_CONFIGURADO, FINNHUB_KEY]);

  useEffect(() => {
    montadoRef.current = true;
    fetchLivePrices();
    return () => { montadoRef.current = false; };
  }, [fetchLivePrices]);

  return { activos, loading, error, refresh: fetchLivePrices, fetchPrecioSimbolo, ultimaSincronizacion };
}
