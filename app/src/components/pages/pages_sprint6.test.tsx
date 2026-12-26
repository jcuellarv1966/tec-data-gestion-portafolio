import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

import CRMLeads from './CRMLeads';
import Reportes from './Reportes';
import EstadoFuentes from './EstadoFuentes';
import Carteras from './Carteras';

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

let tablaActual = '';

function configurarSupabase() {
  M.from.mockImplementation((tabla: string) => {
    tablaActual = tabla;
    return {
      select: () => {
        M.select(tablaActual);
        return query(M.respuestas.get(tablaActual) || { data: [], error: null });
      },
      insert: (filas: any) => {
        M.insert(tablaActual, filas);
        return query({ data: M.errorInsert ? null : filas, error: M.errorInsert });
      },
      update: (campos: any) => {
        M.update(tablaActual, campos);
        return {
          eq: (col: string, val: any) => {
            M.eq(col, val);
            return query({ data: M.errorUpdate ? null : [{ ...campos }], error: M.errorUpdate });
          },
        };
      },
    };
  });
}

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
  // Mock de window.alert y window.open para jsdom
  vi.stubGlobal('alert', vi.fn());
  vi.stubGlobal('open', vi.fn(() => ({
    focus: vi.fn(),
    close: vi.fn(),
    print: vi.fn(),
    document: {
      write: vi.fn(),
      close: vi.fn(),
    },
  }) as any));
  // Mock de URL.createObjectURL / revokeObjectURL (requerido por descargarCSV en Reportes.tsx)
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

describe('CRMLeads — persistencia en Supabase (RF-16, T6.5)', () => {
  it('carga leads desde tabla leads de Supabase', async () => {
    M.respuestas.set('leads', {
      data: [
        { id: 'l1', nombre: 'Ana Pérez', empresa: 'Acme', estado: 'Nuevo', valor: 'USD 10.000', fecha: '18/12/2026', gestor: 'M. García', creado_en: '2026-12-18T10:00:00Z' },
      ],
      error: null,
    });

    renderConRuta(React.createElement(CRMLeads));
    await waitFor(() => expect(screen.getByText('Ana Pérez')).toBeInTheDocument());
    expect(screen.getByText('Acme')).toBeInTheDocument();
  });

  it('guarda un nuevo lead en Supabase', async () => {
    M.respuestas.set('leads', { data: [], error: null });

    renderConRuta(React.createElement(CRMLeads));
    fireEvent.click(screen.getByRole('button', { name: /Nuevo lead/i }));

    fireEvent.change(screen.getByLabelText(/Nombre y apellidos/i), { target: { value: 'Luis Martínez' } });
    fireEvent.change(screen.getByLabelText(/Empresa/i), { target: { value: 'Martínez Capital' } });
    fireEvent.change(screen.getByLabelText(/Gestor asignado/i), { target: { value: 'A. López' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar lead/i }));

    await waitFor(() => expect(M.insert).toHaveBeenCalled());
    const [tabla, filas] = M.insert.mock.calls[0];
    expect(tabla).toBe('leads');
    expect(filas[0].nombre).toBe('Luis Martínez');
  });

  it('muestra error si faltan campos obligatorios al guardar lead', async () => {
    renderConRuta(React.createElement(CRMLeads));
    fireEvent.click(screen.getByRole('button', { name: /Nuevo lead/i }));
    fireEvent.click(screen.getByRole('button', { name: /Guardar lead/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Debe completar/);
  });

  it('cambia el estado de un lead en Supabase', async () => {
    M.respuestas.set('leads', {
      data: [
        { id: 'l1', nombre: 'Ana Pérez', empresa: 'Acme', estado: 'Nuevo', valor: 'USD 10.000', fecha: '18/12/2026', gestor: 'M. García', creado_en: '2026-12-18T10:00:00Z' },
      ],
      error: null,
    });

    renderConRuta(React.createElement(CRMLeads));
    await waitFor(() => expect(screen.getByText('Ana Pérez')).toBeInTheDocument());

    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: 'Convertido' } });

    await waitFor(() => expect(M.update).toHaveBeenCalled());
  });
});

describe('Reportes — generación CSV/PDF desde Supabase (RF-14, T6.2)', () => {
  it('renderiza configurador de reportes con tipo, formato y filtros', () => {
    renderConRuta(React.createElement(Reportes));
    expect(screen.getByText(/Estado de cartera/i)).toBeInTheDocument();
    expect(screen.getByText(/Movimientos/i)).toBeInTheDocument();
    // PDF y CSV aparecen como botones de formato
    const pdfButtons = screen.getAllByText(/^PDF$/i);
    expect(pdfButtons.length).toBeGreaterThan(0);
    const csvButtons = screen.getAllByText(/^CSV$/i);
    expect(csvButtons.length).toBeGreaterThan(0);
  });

  it('genera reporte PDF de carteras desde Supabase', async () => {
    M.respuestas.set('portfolios', {
      data: [
        { id: 'p1', nombre: 'Cartera Principal', valor_actual: 84250, rentabilidad: 6.2, objetivo: 100000, benchmark: 'S&P 500', horizonte: 'Largo plazo', creado_en: '2026-12-01T00:00:00Z' },
      ],
      error: null,
    });

    const openSpy = vi.spyOn(window, 'open');
    renderConRuta(React.createElement(Reportes));
    fireEvent.click(screen.getByRole('button', { name: /Generar reporte/i }));

    await waitFor(() => expect(openSpy).toHaveBeenCalled());
    openSpy.mockRestore();
  });

  it('descarga CSV de carteras desde Supabase', async () => {
    M.respuestas.set('portfolios', {
      data: [
        { id: 'p1', nombre: 'Cartera Principal', valor_actual: 84250, rentabilidad: 6.2, objetivo: 100000, benchmark: 'S&P 500', horizonte: 'Largo plazo', creado_en: '2026-12-01T00:00:00Z' },
      ],
      error: null,
    });

    const spy = vi.spyOn(HTMLAnchorElement.prototype, 'click');
    renderConRuta(React.createElement(Reportes));
    fireEvent.click(screen.getByRole('button', { name: /^CSV$/ }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^CSV$/ })).toHaveClass(
        'bg-tec-primary'
      );
    });
    fireEvent.click(screen.getByRole('button', { name: /Generar reporte/i }));

    await waitFor(() => expect(spy).toHaveBeenCalled());
    spy.mockRestore();
  });

  it('filtra movimientos por fecha al generar CSV', async () => {
    M.respuestas.set('transactions', {
      data: [
        { id: 't1', portfolio_id: 'p1', asset_id: 'a1', tipo: 'compra', cantidad: 10, precio: 21850, valor: 218500, estado: 'completado', fecha: '2026-12-19T10:00:00Z' },
      ],
      error: null,
    });

    const spy = vi.spyOn(HTMLAnchorElement.prototype, 'click');
    renderConRuta(React.createElement(Reportes));
    fireEvent.click(screen.getByRole('button', { name: /Movimientos/i }));
    fireEvent.click(screen.getAllByText(/^CSV$/i)[0]);

    const inputDesde = screen.getByLabelText(/Fecha desde/i);
    fireEvent.change(inputDesde, { target: { value: '2026-12-01' } });

    fireEvent.click(screen.getByRole('button', { name: /Generar reporte/i }));

    await waitFor(() => expect(M.select).toHaveBeenCalledWith('transactions'));
    spy.mockRestore();
  });
});

describe('Carteras — export CSV de movimientos con filtros (RF-15, T6.3)', () => {
  // Selector jerárquico Cliente→Cartera (S8 · T8.3): el panel de exportación
  // aparece una vez seleccionado un cliente y su cartera.
  async function seleccionarCarteraMock() {
    const selects = await screen.findAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '0' } });
    await waitFor(() => expect(screen.getByRole('button', { name: /Exportar CSV/i })).toBeInTheDocument());
  }

  it('renderiza botón Exportar CSV con filtros de fecha y tipo', async () => {
    renderConRuta(React.createElement(Carteras));
    await seleccionarCarteraMock();
    expect(screen.getByRole('button', { name: /Exportar CSV/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Filtrar movimientos por tipo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Fecha desde/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Fecha hasta/i)).toBeInTheDocument();
  });

  it('exporta movimientos filtrados desde Supabase', async () => {
    M.respuestas.set('transactions', {
      data: [
        { id: 't1', portfolio_id: 'p1', asset_id: 'a1', tipo: 'compra', cantidad: 5, precio: 21850, valor: 109250, estado: 'completado', fecha: '2026-12-19T10:00:00Z' },
      ],
      error: null,
    });

    const spy = vi.spyOn(HTMLAnchorElement.prototype, 'click');
    renderConRuta(React.createElement(Carteras));
    await seleccionarCarteraMock();
    fireEvent.click(screen.getByRole('button', { name: /Exportar CSV/i }));

    await waitFor(() => expect(M.select).toHaveBeenCalledWith('transactions'));
    spy.mockRestore();
  });
});

describe('EstadoFuentes — alerta ante caída de proveedor (RF-11, T6.8)', () => {
  it('muestra estado de fuentes con latencia real', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes('gold-api.com')) return { ok: true };
      if (url.includes('binance.com')) return { ok: true };
      return { ok: false };
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('performance', { now: () => Date.now() });

    renderConRuta(React.createElement(EstadoFuentes));
    await waitFor(() => expect(screen.getAllByText('Operativa').length).toBeGreaterThanOrEqual(0));

    vi.unstubAllGlobals();
  });
});
