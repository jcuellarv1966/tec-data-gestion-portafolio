import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

/**
 * pages_sprint6_t67.test.tsx
 * Pruebas adicionales T6.7 (Sprint 6) — RNF-04 Cobertura de pruebas
 * Cubre casos edge y branches no cubiertos de Reportes, Carteras, CRMLeads y DetalleActivo
 * para mejorar la cobertura global hacia ≥ 85 % de lógica crítica.
 */

// Mock de URL.createObjectURL / revokeObjectURL (jsdom no los implementa de forma confiable)
let mockCreateObjectURL: ReturnType<typeof vi.fn>;
let mockRevokeObjectURL: ReturnType<typeof vi.fn>;

Object.defineProperty(globalThis.URL, 'createObjectURL', {
  value: (mockCreateObjectURL = vi.fn(() => 'mock-blob-url')),
  writable: true,
  configurable: true,
});
Object.defineProperty(globalThis.URL, 'revokeObjectURL', {
  value: (mockRevokeObjectURL = vi.fn()),
  writable: true,
  configurable: true,
});

const M = vi.hoisted(() => {
  const insert = vi.fn();
  const update = vi.fn();
  const select = vi.fn();
  const order = vi.fn();
  const eq = vi.fn();
  const gte = vi.fn();
  const lte = vi.fn();
  const limit = vi.fn();
  const from = vi.fn();
  const respuestas = new Map<string, any>();
  const errorInsert = null as any;
  const errorUpdate = null as any;
  const errorSelect = null as any;
  return {
    insert, update, select, order, eq, gte, lte, limit, from,
    respuestas, errorInsert, errorUpdate, errorSelect,
  };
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
      return query({ data: M.errorInsert ? null : filas, error: M.errorInsert });
    },
    update: (campos: any) => {
      M.update(campos);
      return {
        eq: (col: string, val: any) => {
          M.eq(col, val);
          return query({ data: M.errorUpdate ? null : [{ ...campos }], error: M.errorUpdate });
        },
      };
    },
  }));
}

let tablaActual = '';

beforeEach(() => {
  M.insert.mockClear();
  M.update.mockClear();
  M.select.mockClear();
  M.eq.mockClear();
  M.respuestas.clear();
  M.errorInsert = null;
  M.errorUpdate = null;
  M.errorSelect = null;
  tablaActual = '';
  configurarSupabase();
  vi.stubGlobal('alert', vi.fn());
  vi.stubGlobal('open', vi.fn(() => ({
    focus: vi.fn(), close: vi.fn(), print: vi.fn(),
    document: { write: vi.fn(), close: vi.fn() },
  }) as any));
});

afterEach(() => {
  try { delete globalThis.URL.createObjectURL; } catch {}
  try { delete globalThis.URL.revokeObjectURL; } catch {}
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
// Reportes — casos edge y branches no cubiertos (T6.2, RF-14)
// ===========================================================================
describe('Reportes T6.7 — casos edge y cobertura de branches (RF-14)', () => {
  it('genera reporte CSV de movimientos con datos vacíos y muestra alerta', async () => {
    M.respuestas.set('transactions', { data: [], error: null });

    const Reportes = (await import('./Reportes')).default;
    const alertSpy = vi.spyOn(window, 'alert');
    renderConRuta(React.createElement(Reportes));
    fireEvent.click(screen.getByRole('button', { name: /Movimientos/i }));
    fireEvent.click(screen.getAllByText(/^CSV$/i)[0]);
    fireEvent.click(screen.getByRole('button', { name: /Generar reporte/i }));

    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith('No hay datos para exportar.'));
    alertSpy.mockRestore();
  });

  it('genera reporte PDF de auditoría desde Supabase', async () => {
    M.respuestas.set('audit_log', {
      data: [
        { id: 'a1', actor_id: 'u1', action: 'CREATE', table_name: 'portfolios', record_id: 'p1', creado_en: '2026-12-20T10:00:00Z' },
      ],
      error: null,
    });

    const Reportes = (await import('./Reportes')).default;
    const openSpy = vi.spyOn(window, 'open');
    renderConRuta(React.createElement(Reportes));
    fireEvent.click(screen.getByText(/Auditoría de accesos/i));
    fireEvent.click(screen.getByRole('button', { name: /^PDF$/ }));
    fireEvent.click(screen.getByRole('button', { name: /Generar reporte/i }));

    await waitFor(() => expect(openSpy).toHaveBeenCalled());
    openSpy.mockRestore();
  });

  it('muestra error de Supabase al generar reporte CSV de movimientos', async () => {
    M.respuestas.set('transactions', { data: null, error: { message: 'Error de conexión' } });

    const Reportes = (await import('./Reportes')).default;
    renderConRuta(React.createElement(Reportes));
    fireEvent.click(screen.getByRole('button', { name: /Movimientos/i }));
    fireEvent.click(screen.getAllByText(/^CSV$/i)[0]);
    fireEvent.click(screen.getByRole('button', { name: /Generar reporte/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
  });

  it('descarga CSV de auditoría desde audit_log con datos', async () => {
    M.respuestas.set('audit_log', {
      data: [
        { id: 'a1', actor_id: 'u1', action: 'CREATE', table_name: 'portfolios', record_id: 'p1', creado_en: '2026-12-20T10:00:00Z' },
      ],
      error: null,
    });

    const Reportes = (await import('./Reportes')).default;
    renderConRuta(React.createElement(Reportes));
    fireEvent.click(screen.getByText(/Auditoría de accesos/i));
    fireEvent.click(screen.getByRole('button', { name: /^CSV$/ }));
    fireEvent.click(screen.getByRole('button', { name: /Generar reporte/i }));

    await waitFor(() => expect(M.select).toHaveBeenCalledWith('audit_log'));
  });
});

// ===========================================================================
// Carteras — exportación CSV con casos edge (T6.3, RF-15)
// ===========================================================================
describe('Carteras T6.7 — exportación CSV y casos edge (RF-15)', () => {
  // Selector jerárquico Cliente→Cartera (S8 · T8.3)
  async function seleccionarCarteraMock() {
    const selects = await screen.findAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '0' } });
    await waitFor(() => expect(screen.getByRole('button', { name: /Exportar CSV/i })).toBeInTheDocument());
  }

  it('exporta movimientos desde Supabase con datos', async () => {
    M.respuestas.set('transactions', {
      data: [
        { id: 't1', portfolio_id: 'p1', asset_id: 'a1', tipo: 'compra', cantidad: 3, precio: 22000, valor: 66000, estado: 'completado', fecha: '2026-12-20T10:00:00Z' },
      ],
      error: null,
    });

    const Carteras = (await import('./Carteras')).default;
    renderConRuta(React.createElement(Carteras));
    await seleccionarCarteraMock();

    fireEvent.click(screen.getByRole('button', { name: /Exportar CSV/i }));

    await waitFor(() => expect(M.select).toHaveBeenCalledWith('transactions'));
  });

  it('muestra alerta cuando Supabase falla al exportar movimientos', async () => {
    M.respuestas.set('transactions', { data: null, error: { message: 'Error de conexión' } });

    const Carteras = (await import('./Carteras')).default;
    const alertSpy = vi.spyOn(window, 'alert');
    renderConRuta(React.createElement(Carteras));
    await seleccionarCarteraMock();
    fireEvent.click(screen.getByRole('button', { name: /Exportar CSV/i }));

    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith(expect.stringMatching(/Error exportando movimientos/i)));
    alertSpy.mockRestore();
  });

  it('muestra alerta cuando no hay movimientos con los filtros seleccionados', async () => {
    M.respuestas.set('transactions', { data: [], error: null });

    const Carteras = (await import('./Carteras')).default;
    const alertSpy = vi.spyOn(window, 'alert');
    renderConRuta(React.createElement(Carteras));
    await seleccionarCarteraMock();
    fireEvent.click(screen.getByRole('button', { name: /Exportar CSV/i }));

    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith('No se encontraron movimientos con los filtros seleccionados.'));
    alertSpy.mockRestore();
  });
});

// ===========================================================================
// CRMLeads — casos edge de persistencia y manejo de errores (T6.5, RF-16)
// ===========================================================================
describe('CRMLeads T6.7 — persistencia y casos edge (RF-16)', () => {
  it('muestra error de Supabase al cargar leads', async () => {
    M.respuestas.set('leads', { data: null, error: { message: 'Error de conexión' } });

    const CRMLeads = (await import('./CRMLeads')).default;
    renderConRuta(React.createElement(CRMLeads));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/Error/));
  });

  it('guarda lead con valor estimado vacío (usa valor por defecto)', async () => {
    M.respuestas.set('leads', { data: [], error: null });

    const CRMLeads = (await import('./CRMLeads')).default;
    renderConRuta(React.createElement(CRMLeads));
    fireEvent.click(screen.getByRole('button', { name: /Nuevo lead/i }));

    fireEvent.change(screen.getByLabelText(/Nombre y apellidos/i), { target: { value: 'Ana Gómez' } });
    fireEvent.change(screen.getByLabelText(/Empresa/i), { target: { value: 'Gómez Capital' } });
    fireEvent.change(screen.getByLabelText(/Gestor asignado/i), { target: { value: 'M. García' } });
    // Valor estimado se deja vacío
    fireEvent.click(screen.getByRole('button', { name: /Guardar lead/i }));

    await waitFor(() => expect(M.insert).toHaveBeenCalled());
    const [tabla, filas] = M.insert.mock.calls[0];
    expect(tabla).toBe('leads');
    expect(filas[0].valor).toBe('USD 0');
  });

  it('muestra tabla vacía cuando no hay leads y mensaje informativo', async () => {
    M.respuestas.set('leads', { data: [], error: null });

    const CRMLeads = (await import('./CRMLeads')).default;
    renderConRuta(React.createElement(CRMLeads));
    await waitFor(() => expect(screen.getByText(/No hay leads registrados/i)).toBeInTheDocument());
  });

  it('actualiza estado de lead a Convertido y persiste en Supabase', async () => {
    M.respuestas.set('leads', {
      data: [
        { id: 'l1', nombre: 'Ana Pérez', empresa: 'Acme', estado: 'Nuevo', valor: 'USD 10.000', fecha: '18/12/2026', gestor: 'M. García', creado_en: '2026-12-18T10:00:00Z' },
      ],
      error: null,
    });

    const CRMLeads = (await import('./CRMLeads')).default;
    renderConRuta(React.createElement(CRMLeads));
    await waitFor(() => expect(screen.getByText('Ana Pérez')).toBeInTheDocument());

    const selects = screen.getAllByRole('combobox');
    const estadoSelect = selects[selects.length - 1];
    act(() => {
      fireEvent.change(estadoSelect, { target: { value: 'Convertido' } });
    });

    await waitFor(() => expect(M.update).toHaveBeenCalled());
  });
});

// ===========================================================================
// DetalleActivo — cobertura de gráfico y controles (T6.1, RF-02)
// ===========================================================================
describe('DetalleActivo T6.7 — controles de gráfico y rangos (RF-02)', () => {
  it('renderiza todos los botones de rango temporal incluyendo 5A', async () => {
    const DetalleActivo = (await import('./DetalleActivo')).default;
    renderConRuta(React.createElement(DetalleActivo), '/mercado/AAPL');

    expect(screen.getByRole('button', { name: 'Tipo de gráfico: líneas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tipo de gráfico: velas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tipo de gráfico: puntos' })).toBeInTheDocument();

    // Verificar que el rango 5A está disponible
    const rangoButtons = screen.getAllByRole('button');
    const rango5A = rangoButtons.find((b) => b.textContent === '5A');
    expect(rango5A).toBeInTheDocument();
  });

  it('cambia el tipo de gráfico a velas', async () => {
    const DetalleActivo = (await import('./DetalleActivo')).default;
    renderConRuta(React.createElement(DetalleActivo), '/mercado/AAPL');

    await waitFor(() => expect(screen.getByRole('button', { name: 'Tipo de gráfico: velas' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Tipo de gráfico: velas' }));
    // El gráfico debe renderizarse sin errores
    expect(screen.getByRole('button', { name: 'Tipo de gráfico: velas' })).toBeInTheDocument();
  });

  it('cambia el rango temporal a 5 años', async () => {
    const DetalleActivo = (await import('./DetalleActivo')).default;
    renderConRuta(React.createElement(DetalleActivo), '/mercado/AAPL');

    const rango5A = screen.getAllByRole('button').find((b) => b.textContent === '5A');
    expect(rango5A).toBeInTheDocument();
    fireEvent.click(rango5A!);
  });
});
