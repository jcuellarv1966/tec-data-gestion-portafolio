import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

// Definir import.meta.env para evitar errores en módulos que leen variables de entorno
vi.stubGlobal('import', { meta: { env: {} } });

/**
 * pages_sprint6_coverage.test.tsx
 * Pruebas adicionales para mejorar cobertura RNF-04 (objetivo ≥ 85%)
 * Cubre archivos con 0% cobertura: Mercado, Publicaciones, DetalleActivo, Carteras
 */

// Mock de URL.createObjectURL / revokeObjectURL
Object.defineProperty(globalThis.URL, 'createObjectURL', {
  value: vi.fn(() => 'mock-blob-url'),
  writable: true,
  configurable: true,
});
Object.defineProperty(globalThis.URL, 'revokeObjectURL', {
  value: vi.fn(),
  writable: true,
  configurable: true,
});

const M = vi.hoisted(() => {
  const insert = vi.fn();
  const select = vi.fn();
  const from = vi.fn();
  const respuestas = new Map<string, any>();
  return { insert, select, from, respuestas };
});

vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: (...a: any[]) => M.from(...a),
    auth: {
      getUser: vi.fn(),
    },
  },
}));

function query(resultado: any) {
  const q: any = {
    then: (resolve: any, reject?: any) => Promise.resolve(resultado).then(resolve, reject),
    order: () => q,
    eq: () => q,
    gte: () => q,
    lte: () => q,
    limit: () => q,
    maybeSingle: async () => resultado,
    single: async () => resultado,
  };
  return q;
}

function configurarSupabase() {
  M.from.mockImplementation((tabla: string) => ({
    select: () => {
      M.select(tabla);
      return query(M.respuestas.get(tabla) || { data: [], error: null });
    },
    insert: (filas: any) => {
      M.insert(tabla, filas);
      return query({ data: filas, error: null });
    },
  }));
}

beforeEach(() => {
  M.insert.mockClear();
  M.select.mockClear();
  M.respuestas.clear();
  vi.resetAllMocks();
  configurarSupabase();
  vi.stubGlobal('alert', vi.fn());
  vi.stubGlobal('open', vi.fn(() => ({
    focus: vi.fn(), close: vi.fn(), print: vi.fn(),
    document: { write: vi.fn(), close: vi.fn() },
  }) as any));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderConRuta(component: React.ReactElement, rutaInicial = '/') {
  return render(
    React.createElement(MemoryRouter, { initialEntries: [rutaInicial] },
      React.createElement(Routes, null,
        React.createElement(Route, { path: '*', element: component })
      )
    )
  );
}

// ===========================================================================
// Mercado.tsx — RF-01 (tarjetas con sparkline), RF-02 (rangos), RF-03 (filtros)
// ===========================================================================
describe('Mercado — tarjetas con sparkline y filtros (RF-01, RF-02, RF-03)', () => {
  it('renderiza título del panel de mercado', async () => {
    const Mercado = (await import('./Mercado')).default;
    renderConRuta(React.createElement(Mercado));

    await waitFor(() => {
      const mercados = screen.getAllByText(/Mercado/i);
      expect(mercados.length).toBeGreaterThan(0);
    });
  });

  it('renderiza selector de rango temporal', async () => {
    const Mercado = (await import('./Mercado')).default;
    renderConRuta(React.createElement(Mercado));

    await waitFor(() => expect(screen.getByText(/Rango de serie histórica/i)).toBeInTheDocument());
    // Verificar que hay botones de rango (el hook puede no estar disponible en tests)
    const rangoButtons = screen.getAllByRole('button');
    expect(rangoButtons.length).toBeGreaterThan(0);
  });

  it('clic en tarjeta navega al detalle del activo', async () => {
    const Mercado = (await import('./Mercado')).default;
    render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/mercado'] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, { path: '/mercado', element: React.createElement(Mercado) }),
          React.createElement(Route, {
            path: '/mercado/:symbol',
            element: React.createElement('div', null, 'DETALLE_ACTIVO'),
          }),
        ),
      ),
    );

    const tarjetaAAPL = await screen.findByRole('button', { name: /Cotización de AAPL/i });
    fireEvent.click(tarjetaAAPL);
    await waitFor(() => expect(screen.getByText('DETALLE_ACTIVO')).toBeInTheDocument());
  });

  it('incluye acciones añadidas desde Supabase (ANT) en la categoría Acciones', async () => {
    localStorage.setItem('tec_data_custom_assets', JSON.stringify([
      { simbolo: 'ANT', nombre: 'Anthropic', assetClass: 'accion', proveedor: 'Yahoo Finance' },
    ]));
    try {
      const Mercado = (await import('./Mercado')).default;
      renderConRuta(React.createElement(Mercado));

      fireEvent.click(await screen.findByRole('button', { name: 'Categoría: Acciones' }));
      expect(await screen.findByRole('button', { name: /Cotización de ANT/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Cotización de SPX/i })).not.toBeInTheDocument();
    } finally {
      localStorage.removeItem('tec_data_custom_assets');
    }
  });
});

// ===========================================================================
// Publicaciones.tsx — RF-17 (Meta Graph API)
// ===========================================================================
describe('Publicaciones — Meta Graph API (RF-17)', () => {
  it('renderiza panel de publicaciones y Meta Graph API', async () => {
    const Publicaciones = (await import('./Publicaciones')).default;
    renderConRuta(React.createElement(Publicaciones));

    await waitFor(() => expect(screen.getByText(/Publicaciones y contenidos/i)).toBeInTheDocument());
    const metaTexts = screen.getAllByText(/Meta Graph API/i);
    expect(metaTexts.length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Nueva publicación/i })).toBeInTheDocument();
  });

  it('muestra formulario de programación de publicación', async () => {
    const Publicaciones = (await import('./Publicaciones')).default;
    renderConRuta(React.createElement(Publicaciones));

    const btnNueva = screen.getByRole('button', { name: /Nueva publicación/i });
    expect(btnNueva).toBeInTheDocument();

    // Verificar elementos del formulario
    const textoInputs = screen.getAllByPlaceholderText(/Descubre las oportunidades/i);
    expect(textoInputs.length).toBeGreaterThan(0);

    const canalSelects = screen.getAllByRole('combobox');
    expect(canalSelects.length).toBeGreaterThan(0);

    expect(screen.getByRole('button', { name: /Programar publicación/i })).toBeInTheDocument();
  });

  it('muestra publicaciones programadas y publicadas', async () => {
    const Publicaciones = (await import('./Publicaciones')).default;
    renderConRuta(React.createElement(Publicaciones));

    await waitFor(() => expect(screen.getByText(/Oportunidades de inversión Q4 2026/i)).toBeInTheDocument());
    expect(screen.getByText(/Análisis del precio del oro/i)).toBeInTheDocument();
    expect(screen.getByText(/Cartera modelo: rentabilidad noviembre/i)).toBeInTheDocument();
  });
});

// ===========================================================================
// DetalleActivo.tsx — RF-02 (gráficos con rangos Día–5 años)
// ===========================================================================
describe('DetalleActivo — gráfico con rangos temporales (RF-02)', () => {
  it('renderiza controles de gráfico de activo', async () => {
    const DetalleActivo = (await import('./DetalleActivo')).default;
    renderConRuta(React.createElement(DetalleActivo), '/mercado/AAPL');

    // Verificar que se renderizan los controles de tipo de gráfico (botones con aria-label)
    expect(screen.getByRole('button', { name: 'Tipo de gráfico: líneas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tipo de gráfico: velas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tipo de gráfico: puntos' })).toBeInTheDocument();
    // Verificar que hay botones de rango temporal
    const rangoButtons = screen.getAllByRole('button');
    expect(rangoButtons.length).toBeGreaterThan(0);
  });
});

// ===========================================================================
// Carteras.tsx — RF-09 (valoración diaria y rentabilidad)
// ===========================================================================
describe('Carteras — valoración y rentabilidad (RF-09)', () => {
  beforeEach(() => {
    M.respuestas.set('portfolios', {
      data: [
        { id: 'p1', account_id: 'acc-1', nombre: 'Cartera Principal', valor_actual: 84250, rentabilidad: 6.2, objetivo: 100000, benchmark: 'S&P 500', horizonte: 'Largo plazo', creado_en: '2026-12-01T00:00:00Z' },
        { id: 'p2', account_id: 'acc-1', nombre: 'Cartera Conservadora', valor_actual: 45000, rentabilidad: 3.1, objetivo: 50000, benchmark: 'Bonos', horizonte: 'Corto plazo', creado_en: '2026-12-01T00:00:00Z' },
      ],
      error: null,
    });
    M.respuestas.set('accounts', {
      data: [{ id: 'acc-1', client_id: 'cli-1', nombre: 'Cuenta Real' }],
      error: null,
    });
    M.respuestas.set('clients', {
      data: [{ id: 'cli-1', nombre: 'Cliente Real' }],
      error: null,
    });
    M.respuestas.set('assets', { data: [], error: null });
    M.respuestas.set('holdings', { data: [], error: null });
    M.respuestas.set('quotes', { data: [], error: null });
    M.respuestas.set('transactions', { data: [], error: null });
  });

  // UI jerárquica actual: seleccionar cliente y luego cartera
  async function seleccionarClienteYCartera() {
    const selects = await screen.findAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: 'cli-1' } });
    await waitFor(() => expect(screen.getAllByText(/Cartera Principal/i).length).toBeGreaterThan(0));
    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'Cartera Principal' } });
  }

  it('renderiza tarjetas de carteras con progreso de objetivo', async () => {
    const Carteras = (await import('./Carteras')).default;
    renderConRuta(React.createElement(Carteras));

    await waitFor(() => expect(screen.getByText(/Carteras de Inversión/i)).toBeInTheDocument());
    await seleccionarClienteYCartera();
    expect(screen.getAllByText(/Cartera Principal/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Cartera Conservadora/i).length).toBeGreaterThan(0);
    await waitFor(() => expect(screen.getByText(/Progreso al objetivo/i)).toBeInTheDocument());
  });

  it('muestra botón Exportar CSV con filtros', async () => {
    const Carteras = (await import('./Carteras')).default;
    renderConRuta(React.createElement(Carteras));

    await seleccionarClienteYCartera();
    await waitFor(() => expect(screen.getByRole('button', { name: /Exportar CSV/i })).toBeInTheDocument());
    expect(screen.getByLabelText(/Filtrar movimientos por tipo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Fecha desde/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Fecha hasta/i)).toBeInTheDocument();
  });
});
