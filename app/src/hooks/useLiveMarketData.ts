import { useState, useEffect, useCallback, useRef } from 'react';
import { ACTIVOS as MOCK_ACTIVOS } from '../data/mockData.js';
import { fetchSerieReal, limpiarCacheHistoricos } from './useHistoricalData.js';

// Versión de la caché local: al incrementarla se descarta automáticamente
// cualquier entrada vieja en navegadores que conservaron datos stale o de
// despliegues anteriores.
export const LIVE_CACHE_VERSION = '2026-12-27-v2';
const LIVE_CACHE_KEY = 'tec_data_live_market';
const LIVE_CACHE_LAST_FETCH_KEY = 'tec_data_live_last_fetch';
const LIVE_CACHE_VERSION_KEY = 'tec_data_live_cache_version';

// Caché a nivel de módulo: persiste entre montajes (React StrictMode) y entre
// rutas (Mercado/DetalleActivo) sin bloquear refetch legítimos tras el TTL.
// La frescura se decide con el timestamp persistido solo tras datos en vivo
// reales (ver ultimoFetchExitoso), para no servir el mock como "fresco".
let cachedLiveActivos: ActivoReal[] | null = null;
let inFlightLivePrices: Promise<ActivoReal[]> | null = null;
const liveSubscribers = new Set<(activos: ActivoReal[], syncLabel: string) => void>();
const LIVE_CACHE_TTL_MS = 30000;
const LIVE_MANUAL_THROTTLE_MS = 10000;

/** Deduplicación de peticiones en vuelo por símbolo individual.
 * Evita que múltiples componentes montados simultáneamente (p. ej. React
 * StrictMode) disparien fetchs duplicados al mismo proveedor para un mismo
 * símbolo. La promesa se reutiliza hasta que se resuelve y se elimina del mapa. */
const inFlightBySymbol = new Map<string, Promise<ActivoReal | null>>();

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

// Los precios semilla del catálogo NO son cotizaciones verificadas: se marcan
// como 'stale' hasta que un proveedor real confirme el dato.
const INITIAL_ACTIVOS: ActivoReal[] = MOCK_ACTIVOS.map(a => ({
  ...a,
  proveedor: `${a.proveedor || 'Sin proveedor'} (referencia)`,
  estado: 'stale',
  rangoDia: a.rangoDia || { min: a.precio, max: a.precio }
}));

// Las claves de Finnhub/Twelve Data viven SOLO en servidor (variables sin
// prefijo VITE_): el navegador pide cotizaciones al proxy /api/quote y nunca
// recibe las credenciales. Gold API, Binance y TradingView son públicos.

// Rate limiting por proveedor para evitar 429
const RATE_LIMITS: Record<string, number> = {
  gold: 10000,       // 10s entre llamadas a Gold API
  binance: 5000,     // 5s entre llamadas a Binance
  twelve: 120000,    // 120s entre llamadas a Twelve Data (plan gratuito: 8 req/min)
  finnhub: 60000,    // 60s entre llamadas a Finnhub (plan gratuito: 60 req/min)
  tradingview: 10000, // 10s entre llamadas al scanner de TradingView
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
 * Se etiqueta explícitamente como 'stale' para no presentar precios de
 * referencia como si fueran cotizaciones en vivo.
 */
function fallbackMock(mockActivo: any): ActivoReal {
  return {
    ...mockActivo,
    proveedor: `Referencia · ${mockActivo.proveedor ?? 'sin conexión'}`,
    estado: 'stale',
    rangoDia: mockActivo.rangoDia ?? { min: mockActivo.precio, max: mockActivo.precio },
  };
}

/** Indica si el precio mostrado es de referencia (no verificado en vivo). */
export function esPrecioStale(activo: Pick<ActivoReal, 'estado'>): boolean {
  return activo.estado === 'stale';
}

/**
 * Consulta el scanner de TradingView (text/plain para evitar preflight CORS).
 * Fuente primaria de índices (SPX, IXIC) y crudo (WTI/USD).
 */
async function consultarTradingView(market: string, tickers: string[]): Promise<any[]> {
  const res = await fetch(`https://scanner.tradingview.com/${market}/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({
      symbols: { tickers, query: { types: [] } },
      columns: ['name', 'close', 'change', 'high', 'low'],
    }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res?.ok) return [];
  const data = await res.json().catch(() => null);
  return Array.isArray(data?.data) ? data.data : [];
}

const formatoCambioTV = (change: number) =>
  `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`.replace('.', ',');

function leerActivosPersistidos(): ActivoReal[] | null {
  try {
    const versionGuardada = localStorage.getItem(LIVE_CACHE_VERSION_KEY);
    if (versionGuardada !== LIVE_CACHE_VERSION) {
      localStorage.removeItem(LIVE_CACHE_KEY);
      localStorage.removeItem(LIVE_CACHE_LAST_FETCH_KEY);
      localStorage.setItem(LIVE_CACHE_VERSION_KEY, LIVE_CACHE_VERSION);
      return null;
    }
    const raw = localStorage.getItem(LIVE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    // Validar que la caché persistida tenga el catálogo completo; una caché
    // truncada o de otra versión se ignora y se vuelve a los datos semilla.
    const simbolosCache = new Set((parsed as ActivoReal[]).map((a) => a.simbolo));
    if (!INITIAL_ACTIVOS.every((a) => simbolosCache.has(a.simbolo))) return null;
    return parsed as ActivoReal[];
  } catch {
    return null;
  }
}

function ultimoFetchExitoso(): number {
  try {
    return parseInt(localStorage.getItem(LIVE_CACHE_LAST_FETCH_KEY) || '0', 10) || 0;
  } catch {
    return 0;
  }
}

/**
 * Borra toda la caché local y en memoria de precios en vivo e históricos
 * (incluidos los límites de rate-limit locales) para forzar una recarga limpia.
 */
export function limpiarCacheMercado(): void {
  cachedLiveActivos = null;
  Object.keys(precioCache).forEach((k) => delete precioCache[k]);
  Object.keys(lastCallByProvider).forEach((k) => delete lastCallByProvider[k]);
  limpiarCacheHistoricos();
  try {
    localStorage.removeItem(LIVE_CACHE_KEY);
    localStorage.removeItem(LIVE_CACHE_LAST_FETCH_KEY);
    localStorage.setItem(LIVE_CACHE_VERSION_KEY, LIVE_CACHE_VERSION);
  } catch {
    // Almacenamiento no disponible: ya se limpió la caché en memoria
  }
}

// Activos dados de alta manualmente (formulario /mercado/nuevo): se guardan
// en localStorage y se fusionan con el catálogo semilla en cada carga.
const CUSTOM_ACTIVOS_KEY = 'tec_data_custom_assets';

export interface ActivoCustomInput {
  simbolo: string;
  nombre: string;
  assetClass: string;
  proveedor: string;
}

export function leerCustomAssets(): ActivoCustomInput[] {
  try {
    const raw = localStorage.getItem(CUSTOM_ACTIVOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (a: any) => a && typeof a.simbolo === 'string' && typeof a.nombre === 'string',
    ) as ActivoCustomInput[];
  } catch {
    return [];
  }
}

function activoRealDesdeCustom(c: ActivoCustomInput): ActivoReal {
  return {
    simbolo: c.simbolo.toUpperCase(),
    nombre: c.nombre,
    precio: '—',
    cambio: '—',
    up: true,
    proveedor: c.proveedor || 'Manual',
    estado: 'manual',
    rangoDia: { min: '—', max: '—' },
  };
}

export function guardarCustomAsset(nuevo: ActivoCustomInput): ActivoCustomInput[] {
  const simbolo = nuevo.simbolo.trim().toUpperCase();
  const sinDuplicado = leerCustomAssets().filter((a) => a.simbolo.toUpperCase() !== simbolo);
  const actualizados = [...sinDuplicado, { ...nuevo, simbolo }];
  try {
    localStorage.setItem(CUSTOM_ACTIVOS_KEY, JSON.stringify(actualizados));
  } catch {
    // Sin almacenamiento: el alta no persiste entre recargas
  }
  return actualizados;
}

/** Fusiona el catálogo base con los activos manuales/Supabase guardados. */
function conCustoms(base: ActivoReal[]): ActivoReal[] {
  const customs = leerCustomAssets()
    .map(activoRealDesdeCustom)
    .filter((c) => !base.some((b) => b.simbolo === c.simbolo));
  return [...base, ...customs];
}

export function useLiveMarketData() {
  const [activos, setActivos] = useState<ActivoReal[]>(() =>
    conCustoms(cachedLiveActivos ?? leerActivosPersistidos() ?? INITIAL_ACTIVOS),
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [ultimaSincronizacion, setUltimaSincronizacion] = useState<string>('Hace un momento');
  const montadoRef = useRef(true);
  const activosRef = useRef(activos);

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

    // Deduplicación: si ya hay una petición en vuelo para este símbolo (y no es force),
    // reutilizar la misma promesa en lugar de disparar un fetch duplicado.
    if (!force && inFlightBySymbol.has(s)) {
      return inFlightBySymbol.get(s)!;
    }

    const ejecutar = async (): Promise<ActivoReal | null> => {
      const proveedor = proveedorParaSimbolo(s);
      const ahora = Date.now();

      // Verificar caché (solo si no es force)
      if (!force) {
        const cacheEntry = precioCache[s];
        if (cacheEntry && ahora - cacheEntry.timestamp < CACHE_TTL_MS) {
          return cacheEntry.data;
        }
      }

      // Índices y crudo: Finnhub no cotiza SPX/IXIC/WTI/USD (devuelve c=0).
      // TradingView es la fuente primaria también en consultas individuales.
      const TV_INDIVIDUAL: Record<string, { market: string; ticker: string }> = {
        'SPX': { market: 'america', ticker: 'SP:SPX' },
        'IXIC': { market: 'america', ticker: 'NASDAQ:IXIC' },
        'WTI/USD': { market: 'futures', ticker: 'NYMEX:CL1!' },
      };
      if (TV_INDIVIDUAL[s]) {
        if (!force && !puedeLlamar('tradingview')) return fallbackMock(mockActivo);
        if (!force) registrarLlamada('tradingview');
        const { market, ticker } = TV_INDIVIDUAL[s];
        const filas = await consultarTradingView(market, [ticker]);
        const d = filas.find((f) => f?.s === ticker)?.d;
        const close = d?.[1], change = d?.[2];
        if (typeof close === 'number' && close > 0) {
          const resultado: ActivoReal = {
            ...mockActivo,
            precio: formatearPrecio(close),
            cambio: typeof change === 'number' ? formatoCambioTV(change) : mockActivo.cambio,
            up: typeof change === 'number' ? change >= 0 : mockActivo.up,
            proveedor: 'TradingView (Live)',
            estado: 'live',
            rangoDia: {
              min: formatearPrecio(d[4] ?? close),
              max: formatearPrecio(d[3] ?? close),
            },
          };
          precioCache[s] = { data: resultado, timestamp: ahora };
          return resultado;
        }
        return fallbackMock(mockActivo);
      }

      // Verificar rate limit (solo si no es force)
      if (!force && !puedeLlamar(proveedor)) {
        return fallbackMock(mockActivo);
      }

      try {
        if (!force) registrarLlamada(proveedor);

        // Gold API (oro, plata, cobre)
        if (proveedor === 'gold') {
          const res = await fetch(`https://api.gold-api.com/price/${s.split('/')[0]}`, {
            signal: AbortSignal.timeout(8000),
          });
          if (res.ok) {
            const data = await res.json();
            const precioNum = Number(data?.price);
            if (Number.isFinite(precioNum) && precioNum > 0) {
              const resultado = construirActivo(mockActivo, precioNum, 'Gold API');
              precioCache[s] = { data: resultado, timestamp: ahora };
              return resultado;
            }
          }
          return fallbackMock(mockActivo);
        }

        // Binance (cripto)
        if (proveedor === 'binance') {
          const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${encodeURIComponent(`${s.split('/')[0]}USDT`)}`, {
            signal: AbortSignal.timeout(8000),
          });
          if (res.ok) {
            const data = await res.json();
            const precioNum = Number(data?.lastPrice);
            const cambioNum = Number(data?.priceChangePercent);
            if (Number.isFinite(precioNum) && precioNum > 0) {
              const cambioVal = Number.isFinite(cambioNum) ? cambioNum : 0;
              const resultado: ActivoReal = {
                ...mockActivo,
                precio: formatearPrecio(precioNum),
                cambio: `${cambioVal >= 0 ? '+' : ''}${cambioVal.toFixed(2)}%`.replace('.', ','),
                up: cambioVal >= 0,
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

        // Acciones: cotización vía proxy serverless /api/quote (Finnhub o
        // Twelve Data según configuración del servidor; sin clave en cliente).
        if (proveedor === 'finnhub') {
          const res = await fetch(`/api/quote/${encodeURIComponent(s)}`, {
            signal: AbortSignal.timeout(8000),
          }).catch(() => null);
          if (res?.ok) {
            const data: any = await res.json().catch(() => null);
            const precioNum = Number(data?.price);
            if (Number.isFinite(precioNum) && precioNum > 0) {
              const cambioNum = typeof data.changePct === 'number' ? data.changePct : null;
              const resultado: ActivoReal = {
                ...mockActivo,
                precio: formatearPrecio(precioNum),
                cambio: cambioNum !== null ? `${cambioNum >= 0 ? '+' : ''}${cambioNum.toFixed(2)}%`.replace('.', ',') : mockActivo.cambio,
                up: cambioNum !== null ? cambioNum >= 0 : mockActivo.up,
                proveedor: `${data.provider || 'Finnhub'} (Live)`,
                estado: 'live',
                rangoDia: {
                  min: typeof data.low === 'number' ? formatearPrecio(data.low) : (mockActivo.rangoDia?.min ?? formatearPrecio(precioNum)),
                  max: typeof data.high === 'number' ? formatearPrecio(data.high) : (mockActivo.rangoDia?.max ?? formatearPrecio(precioNum)),
                },
              };
              precioCache[s] = { data: resultado, timestamp: ahora };
              return resultado;
            }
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
            const res = await fetch(`https://api.gold-api.com/price/${s.split('/')[0]}`, {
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
            const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${encodeURIComponent(`${s.split('/')[0]}USDT`)}`, {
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

          // 3. Acciones (Finnhub/Twelve Data): ya resueltas arriba vía /api/quote.
        }

        return fallbackMock(mockActivo);
      } catch {
        return fallbackMock(mockActivo);
      }
    };

    // Almacenar la promesa en el mapa de deduplicación y eliminarla al resolverse
    const promesa = ejecutar().finally(() => {
      inFlightBySymbol.delete(s);
    });
    inFlightBySymbol.set(s, promesa);
    return promesa;
  }, []);

  const fetchLivePrices = useCallback(async (force = false): Promise<void> => {
    // Dedupe: si ya hay una carga en vuelo (p. ej. React StrictMode monta dos
    // veces), reutilizarla en lugar de duplicar peticiones de red. Cada
    // instancia que espera aplica el resultado con su propio setActivos.
    if (inFlightLivePrices) {
      try {
        const data = await inFlightLivePrices;
        if (montadoRef.current) setActivos(data);
      } catch {
        // El error ya se maneja en la carga compartida
      }
      return;
    }

    const ultimoExito = ultimoFetchExitoso();
    const desdeUltima = ultimoExito ? Date.now() - ultimoExito : Number.POSITIVE_INFINITY;
    const cacheFresco =
      desdeUltima < LIVE_MANUAL_THROTTLE_MS || (!force && desdeUltima < LIVE_CACHE_TTL_MS);
    if (cacheFresco) {
      const datosCache = cachedLiveActivos ?? leerActivosPersistidos();
      // Auto-curación: una caché sin ningún proveedor (Live) proviene de una
      // carga fallida/mock (p. ej. escrita por una versión anterior); no
      // servirla como fresca, ir a la red.
      if (datosCache && datosCache.some((a) => a.proveedor.includes('(Live)'))) {
        // Re-fusionar activos manuales/Supabase: el snapshot cacheado solo
        // contiene el catálogo semilla y no debe borrarlos en un cache hit.
        if (montadoRef.current) setActivos(conCustoms(datosCache));
        return;
      }
    }

    setLoading(true);
    setError(null);
    inFlightLivePrices = (async (): Promise<ActivoReal[]> => {
      const base = conCustoms(cachedLiveActivos ?? activosRef.current);
      const updatedActivos = [...base];
      let huboDatosEnVivo = false;
      const tvMetalChanges = new Map<string, number>();

      const emitirProgreso = () => {
        const snapshot = [...updatedActivos];
        cachedLiveActivos = snapshot;
        const hora = new Date().toLocaleTimeString();
        liveSubscribers.forEach((cb) => cb(snapshot, hora));
      };

      // 1) Gold API: oro (XAU), plata (XAG) y cobre (HG) en paralelo
      const goldSymbols: Array<{ simbolo: string; endpoint: string }> = [
        { simbolo: 'XAU/USD', endpoint: 'XAU' },
        { simbolo: 'XAG/USD', endpoint: 'XAG' },
        { simbolo: 'HG/USD', endpoint: 'HG' },
      ];
      const tareaGold = Promise.all(
        goldSymbols.map(async (g) => {
          const goldRes = await fetch(`https://api.gold-api.com/price/${g.endpoint}`, { signal: AbortSignal.timeout(5000) }).catch(() => null);
          if (!goldRes?.ok) return false;
          const goldData = await goldRes.json().catch(() => null);
          const precioNum = Number(goldData?.price);
          if (!Number.isFinite(precioNum) || precioNum <= 0) return false;
          const idx = updatedActivos.findIndex((a) => a.simbolo === g.simbolo);
          if (idx === -1) return false;
          const live = construirActivo(updatedActivos[idx], precioNum, 'Gold API');
          const tvChange = tvMetalChanges.get(g.simbolo);
          if (typeof tvChange === 'number') {
            live.cambio = formatoCambioTV(tvChange);
            live.up = tvChange >= 0;
          } else if (typeof goldData.change24h === 'number') {
            live.cambio = `${goldData.change24h >= 0 ? '+' : ''}${goldData.change24h.toFixed(2)}%`.replace('.', ',');
            live.up = goldData.change24h >= 0;
          }
          updatedActivos[idx] = live;
          return true;
        }),
      ).then((flags) => {
        if (flags.some(Boolean)) {
          huboDatosEnVivo = true;
          emitirProgreso();
        }
      });

      // 2) Binance (BTC/USD)
      const tareaBinance = (async () => {
        const btcRes = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT', { signal: AbortSignal.timeout(5000) }).catch(() => null);
        if (!btcRes?.ok) return;
        const btcData = await btcRes.json().catch(() => null);
        const precioNum = Number(btcData?.lastPrice);
        if (!Number.isFinite(precioNum) || precioNum <= 0) return;
        const idx = updatedActivos.findIndex((a) => a.simbolo === 'BTC/USD');
        if (idx === -1) return;
        const cambioNum = Number(btcData.priceChangePercent);
        const cambioVal = Number.isFinite(cambioNum) ? cambioNum : 0;
        updatedActivos[idx] = {
          ...updatedActivos[idx],
          precio: formatearPrecio(precioNum),
          cambio: `${cambioVal >= 0 ? '+' : ''}${cambioVal.toFixed(2)}%`.replace('.', ','),
          up: cambioVal >= 0,
          proveedor: 'Binance WS (Live)',
          estado: 'live',
          rangoDia: updatedActivos[idx].rangoDia ?? { min: updatedActivos[idx].precio, max: updatedActivos[idx].precio },
        };
        huboDatosEnVivo = true;
        emitirProgreso();
      })();

      // 3) Acciones vía proxy /api/quote en paralelo (sin esperar a Gold/Binance)
      const finnhubSymbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA'];
      const tareaAcciones = Promise.all(
        finnhubSymbols.map(async (sym) => {
          const r = await fetchPrecioSimbolo(sym, true);
          if (!r || !r.proveedor.includes('(Live)')) return false;
          const idx = updatedActivos.findIndex((a) => a.simbolo === sym);
          if (idx === -1) return false;
          updatedActivos[idx] = r;
          return true;
        }),
      ).then((flags) => {
        if (flags.some(Boolean)) {
          huboDatosEnVivo = true;
          emitirProgreso();
        }
      });

      // 4) TradingView scanner — índices (SPX, IXIC), crudo WTI y cambio 24h de metales
      const aplicarTradingView = (
        filas: any[],
        mapa: Array<{ simbolo: string; ticker: string; soloCambio: boolean }>,
      ) => {
        let cambioAlgo = false;
        for (const fila of filas) {
          const conf = mapa.find((m) => m.ticker === fila?.s);
          if (!conf) continue;
          const idx = updatedActivos.findIndex((a) => a.simbolo === conf.simbolo);
          if (idx === -1) continue;
          const close = fila.d?.[1];
          const change = fila.d?.[2];
          if (conf.soloCambio) {
            if (typeof change === 'number') {
              tvMetalChanges.set(conf.simbolo, change);
              updatedActivos[idx] = {
                ...updatedActivos[idx],
                cambio: formatoCambioTV(change),
                up: change >= 0,
              };
              cambioAlgo = true;
            }
            continue;
          }
          if (typeof close !== 'number' || close <= 0) continue;
          updatedActivos[idx] = {
            ...updatedActivos[idx],
            precio: formatearPrecio(close),
            cambio: typeof change === 'number' ? formatoCambioTV(change) : updatedActivos[idx].cambio,
            up: typeof change === 'number' ? change >= 0 : updatedActivos[idx].up,
            proveedor: 'TradingView (Live)',
            estado: 'live',
            rangoDia: {
              min: formatearPrecio(fila.d?.[4] ?? close),
              max: formatearPrecio(fila.d?.[3] ?? close),
            },
          };
          huboDatosEnVivo = true;
          cambioAlgo = true;
        }
        return cambioAlgo;
      };

      const tareaTradingView = Promise.all([
        consultarTradingView('america', ['SP:SPX', 'NASDAQ:IXIC']).then((rows) =>
          aplicarTradingView(rows, [
            { simbolo: 'SPX', ticker: 'SP:SPX', soloCambio: false },
            { simbolo: 'IXIC', ticker: 'NASDAQ:IXIC', soloCambio: false },
          ]),
        ),
        consultarTradingView('futures', ['NYMEX:CL1!', 'COMEX:GC1!', 'COMEX:SI1!', 'COMEX:HG1!']).then((rows) =>
          aplicarTradingView(rows, [
            { simbolo: 'WTI/USD', ticker: 'NYMEX:CL1!', soloCambio: false },
            { simbolo: 'XAU/USD', ticker: 'COMEX:GC1!', soloCambio: true },
            { simbolo: 'XAG/USD', ticker: 'COMEX:SI1!', soloCambio: true },
            { simbolo: 'HG/USD', ticker: 'COMEX:HG1!', soloCambio: true },
          ]),
        ),
      ]).then((flags) => {
        if (flags.some(Boolean)) emitirProgreso();
      });

      // Esperar los 4 grupos principales en paralelo (el UI ya se actualizó progresivamente!)
      await Promise.allSettled([tareaGold, tareaBinance, tareaAcciones, tareaTradingView]);

      // Activos manuales (alta desde Dashboard): resolver en segundo plano sin
      // bloquear la visualización ni la persistencia de los 14 activos principales
      const manuales = updatedActivos.filter((a) => a.estado === 'manual');
      if (manuales.length > 0) {
        Promise.allSettled(
          manuales.map(async (actual) => {
            const serie = await fetchSerieReal(actual.simbolo, '1D');
            if (!serie || serie.puntos.length === 0) return false;
            const idx = updatedActivos.findIndex((a) => a.simbolo === actual.simbolo);
            if (idx === -1) return false;
            updatedActivos[idx] = {
              ...actual,
              precio: formatearPrecio(serie.precioActual),
              cambio: `${serie.cambioPorcentual >= 0 ? '+' : ''}${serie.cambioPorcentual.toFixed(2)}%`.replace('.', ','),
              up: serie.cambioPorcentual >= 0,
              proveedor: `${serie.proveedorHistorico || 'Mercado'} (Live)`,
              estado: 'live',
              rangoDia: {
                min: formatearPrecio(Math.min(...serie.puntos.map((p) => p.low ?? p.precio))),
                max: formatearPrecio(Math.max(...serie.puntos.map((p) => p.high ?? p.precio))),
              },
            };
            return true;
          }),
        ).then((results) => {
          if (results.some((r) => r.status === 'fulfilled' && r.value)) {
            emitirProgreso();
            try {
              localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(updatedActivos));
              localStorage.setItem(LIVE_CACHE_LAST_FETCH_KEY, Date.now().toString());
              localStorage.setItem(LIVE_CACHE_VERSION_KEY, LIVE_CACHE_VERSION);
            } catch { /* sin almacenamiento */ }
          }
        });
      }

      const finalSnapshot = [...updatedActivos];
      cachedLiveActivos = finalSnapshot;
      if (huboDatosEnVivo) {
        try {
          localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(finalSnapshot));
          localStorage.setItem(LIVE_CACHE_LAST_FETCH_KEY, Date.now().toString());
          localStorage.setItem(LIVE_CACHE_VERSION_KEY, LIVE_CACHE_VERSION);
        } catch {
          // Almacenamiento no disponible: la caché en memoria sigue siendo válida
        }
      }
      return finalSnapshot;
    })().finally(() => {
      inFlightLivePrices = null;
    });

    try {
      const data = await inFlightLivePrices;
      if (montadoRef.current) {
        setActivos(data);
        setUltimaSincronizacion(new Date().toLocaleTimeString());
      }
    } catch (err: any) {
      if (montadoRef.current) {
        setError(err.message || 'Error al conectar con APIs de mercado');
      }
    } finally {
      if (montadoRef.current) setLoading(false);
    }
  }, [fetchPrecioSimbolo]);

  const refresh = useCallback(() => fetchLivePrices(true), [fetchLivePrices]);

  const limpiarYRefrescar = useCallback(async () => {
    limpiarCacheMercado();
    const customs = leerCustomAssets()
      .map(activoRealDesdeCustom)
      .filter((c) => !INITIAL_ACTIVOS.some((b) => b.simbolo === c.simbolo));
    const reset = [...INITIAL_ACTIVOS, ...customs];
    if (montadoRef.current) setActivos(reset);
    activosRef.current = reset;
    await fetchLivePrices(true);
  }, [fetchLivePrices]);

  useEffect(() => {
    montadoRef.current = true;
    const onProgress = (snapshot: ActivoReal[], hora: string) => {
      if (montadoRef.current) {
        setActivos(snapshot);
        setUltimaSincronizacion(hora);
      }
    };
    liveSubscribers.add(onProgress);
    fetchLivePrices();
    return () => {
      montadoRef.current = false;
      liveSubscribers.delete(onProgress);
    };
  }, [fetchLivePrices]);

  // Sincronizar catálogo desde Supabase (best-effort): fusiona assets
  // registrados en BD que aún no estén en la lista local/manual.
  // Importación dinámica: si Supabase no está disponible, el catálogo
  // local (semilla + manuales) sigue funcionando sin romperse.
  useEffect(() => {
    let cancelado = false;
    (async () => {
      try {
        const { supabase } = await import('../lib/supabase.js');
        const { data, error } = await supabase
          .from('assets')
          .select('simbolo, nombre, categoria, proveedor');
        if (cancelado || error || !Array.isArray(data)) return;
        const desdeDb: ActivoCustomInput[] = (data as any[])
          .filter((f: any) => f && typeof f.simbolo === 'string')
          .map((f: any) => ({
            simbolo: String(f.simbolo).toUpperCase(),
            nombre: String(f.nombre || f.simbolo),
            assetClass: String(f.categoria || ''),
            proveedor: String(f.proveedor || 'Supabase'),
          }));
        if (desdeDb.length === 0) return;
        const fusionados = [...leerCustomAssets()];
        for (const fila of desdeDb) {
          if (!fusionados.some((a) => a.simbolo.toUpperCase() === fila.simbolo)) {
            fusionados.push(fila);
          }
        }
        try {
          localStorage.setItem(CUSTOM_ACTIVOS_KEY, JSON.stringify(fusionados));
        } catch {
          // Sin almacenamiento: la fusión aplica solo en esta sesión
        }
        if (!cancelado) {
          setActivos((prev) => {
            const faltantes = fusionados
              .map(activoRealDesdeCustom)
              .filter((c) => !prev.some((b) => b.simbolo === c.simbolo));
            return faltantes.length > 0 ? [...prev, ...faltantes] : prev;
          });
        }
      } catch {
        // Sin Supabase/tabla assets: el catálogo local sigue funcionando
      }
    })();
    return () => {
      cancelado = true;
    };
  }, []);

  return { activos, loading, error, refresh, limpiarCache: limpiarYRefrescar, fetchPrecioSimbolo, ultimaSincronizacion };
}
