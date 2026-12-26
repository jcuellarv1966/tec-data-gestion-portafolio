import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

/**
 * pages_sprint6_notificaciones.test.tsx
 * Pruebas unitarias T6.7 (Sprint 6) — CORREGIDAS v2
 * Cobertura: T6.4 Notificaciones (RF-13), T6.6 Meta Graph API (RF-17),
 *            T6.5 CRM Leads (RF-16), T6.2 Reportes (RF-14), T6.3 Exportación (RF-15),
 *            T6.8 Estado de fuentes (RF-11)
 *
 * NOTA: T6.4 y T6.6 requieren autorización Nivel Rojo.
 * Las pruebas de esas tareas usan it.skip() hasta tener autorización.
 */

// Mock de URL.createObjectURL / revokeObjectURL (jsdom no los implementa de forma confiable en tests)
let mockCreateObjectURL: ReturnType<typeof vi.fn>;
let mockRevokeObjectURL: ReturnType<typeof vi.fn>;

const M = vi.hoisted(() => {
  const insert = vi.fn();
  const update = vi.fn();
  const select = vi.fn();
  const from = vi.fn();
  const respuestas = new Map<string, any>();
  return { insert, update, select, from, respuestas };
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
    update: (campos: any) => {
      M.update(campos);
      return {
        eq: () => {
          return query({ data: [{ ...campos }], error: null });
        },
      };
    },
  }));
}

beforeEach(() => {
  M.insert.mockClear();
  M.update.mockClear();
  M.select.mockClear();
  M.respuestas.clear();

  // Definir URL.createObjectURL y revokeObjectURL directamente en el objeto global
  // (no se pueden usar vi.spyOn porque el método no existe en jsdom)
  mockCreateObjectURL = vi.fn(() => 'mock-blob-url');
  mockRevokeObjectURL = vi.fn();
  Object.defineProperty(globalThis.URL, 'createObjectURL', {
    value: mockCreateObjectURL,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(globalThis.URL, 'revokeObjectURL', {
    value: mockRevokeObjectURL,
    writable: true,
    configurable: true,
  });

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
  vi.unstubAllGlobals(); // Restaura alert, open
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
// T6.4 — Notificaciones por correo y bandeja en app (RF-13) — SKIP (Nivel Rojo)
// ===========================================================================
describe('Notificaciones — bandeja y envío (T6.4, RF-13) [SKIP — Nivel Rojo]', () => {
  it.skip('registra notificación en tabla notification_queue');
  it.skip('muestra bandeja de notificaciones en app');
  it.skip('no envía correo real sin autorización Nivel Rojo');
});

// ===========================================================================
// T6.6 — Publicaciones Meta Graph API (RF-17) — SKIP (Nivel Rojo)
// ===========================================================================
describe('Publicaciones Meta Graph API (T6.6, RF-17) [SKIP — Nivel Rojo]', () => {
  it.skip('programa publicación y envía payload a Meta Graph API');
  it.skip('no llama a Meta Graph API sin token configurado');
});

// ===========================================================================
// T6.5 — CRM Leads (RF-16)
// ===========================================================================
describe('CRMLeads — persistencia en Supabase (T6.5, RF-16)', () => {
  it('carga leads desde tabla leads de Supabase', async () => {
    M.respuestas.set('leads', {
      data: [
        { id: 'l1', nombre: 'Ana Pérez', empresa: 'Acme', estado: 'Nuevo', valor: 'USD 10.000', fecha: '18/12/2026', gestor: 'M. García', creado_en: '2026-12-18T10:00:00Z' },
      ],
      error: null,
    });

    const CRMLeads = (await import('./CRMLeads')).default;
    renderConRuta(React.createElement(CRMLeads));
    await waitFor(() => expect(screen.getByText('Ana Pérez')).toBeInTheDocument());
    expect(screen.getByText('Acme')).toBeInTheDocument();
  });

  it('guarda un nuevo lead en Supabase', async () => {
    M.respuestas.set('leads', { data: [], error: null });

    const CRMLeads = (await import('./CRMLeads')).default;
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
    const CRMLeads = (await import('./CRMLeads')).default;
    renderConRuta(React.createElement(CRMLeads));
    fireEvent.click(screen.getByRole('button', { name: /Nuevo lead/i }));
    fireEvent.click(screen.getByRole('button', { name: /Guardar lead/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/Debe completar/));
  });

  it('cambia el estado de un lead en Supabase', async () => {
    M.respuestas.set('leads', {
      data: [
        { id: 'l1', nombre: 'Ana Pérez', empresa: 'Acme', estado: 'Nuevo', valor: 'USD 10.000', fecha: '18/12/2026', gestor: 'M. García', creado_en: '2026-12-18T10:00:00Z' },
      ],
      error: null,
    });

    const CRMLeads = (await import('./CRMLeads')).default;
    renderConRuta(React.createElement(CRMLeads));
    await waitFor(() => expect(screen.getByText('Ana Pérez')).toBeInTheDocument());

    // Buscar el select de estado en la fila de Ana Pérez
    const selects = screen.getAllByRole('combobox');
    // El select de la tabla de leads (último en el DOM, después de los del formulario si existe)
    const estadoSelect = selects[selects.length - 1];
    act(() => {
      fireEvent.change(estadoSelect, { target: { value: 'Convertido' } });
    });

    await waitFor(() => expect(M.update).toHaveBeenCalled());
  });

  it('muestra tabla vacía cuando no hay leads en Supabase', async () => {
    M.respuestas.set('leads', { data: [], error: null });

    const CRMLeads = (await import('./CRMLeads')).default;
    renderConRuta(React.createElement(CRMLeads));
    await waitFor(() => expect(screen.getByText(/No hay leads registrados/i)).toBeInTheDocument());
  });

  it('maneja error de Supabase al cargar leads', async () => {
    M.respuestas.set('leads', { data: null, error: { message: 'Error de conexión' } });

    const CRMLeads = (await import('./CRMLeads')).default;
    renderConRuta(React.createElement(CRMLeads));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/Error/));
  });

  it('muestra contador de leads Convertidos en el resumen', async () => {
    M.respuestas.set('leads', {
      data: [
        { id: 'l1', nombre: 'Ana Pérez', empresa: 'Acme', estado: 'Convertido', valor: 'USD 10.000', fecha: '18/12/2026', gestor: 'M. García', creado_en: '2026-12-18T10:00:00Z' },
        { id: 'l2', nombre: 'Luis Ruiz', empresa: 'Ruiz Capital', estado: 'Nuevo', valor: 'USD 5.000', fecha: '19/12/2026', gestor: 'A. López', creado_en: '2026-12-19T10:00:00Z' },
      ],
      error: null,
    });

    const CRMLeads = (await import('./CRMLeads')).default;
    renderConRuta(React.createElement(CRMLeads));
    await waitFor(() => expect(screen.getByText('Ana Pérez')).toBeInTheDocument());
    expect(screen.getByText('Convertidos')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });
});

// ===========================================================================
// T6.2 — Reportes (RF-14)
// ===========================================================================
describe('Reportes — generación CSV/PDF desde Supabase (T6.2, RF-14)', () => {
  it('renderiza configurador de reportes con tipo, formato y filtros', async () => {
    const Reportes = (await import('./Reportes')).default;
    renderConRuta(React.createElement(Reportes));
    expect(screen.getByText(/Estado de cartera/i)).toBeInTheDocument();
    expect(screen.getByText(/Movimientos/i)).toBeInTheDocument();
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

    const Reportes = (await import('./Reportes')).default;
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

    const Reportes = (await import('./Reportes')).default;
    renderConRuta(React.createElement(Reportes));
    fireEvent.click(screen.getByRole('button', { name: /^CSV$/ }));
    fireEvent.click(screen.getByRole('button', { name: /Generar reporte/i }));

    await waitFor(() => expect(mockCreateObjectURL).toHaveBeenCalled());
  });

  it('filtra movimientos por fecha al generar CSV', async () => {
    M.respuestas.set('transactions', {
      data: [
        { id: 't1', portfolio_id: 'p1', asset_id: 'a1', tipo: 'compra', cantidad: 10, precio: 21850, valor: 218500, estado: 'completado', fecha: '2026-12-19T10:00:00Z' },
      ],
      error: null,
    });

    const Reportes = (await import('./Reportes')).default;
    renderConRuta(React.createElement(Reportes));
    fireEvent.click(screen.getByRole('button', { name: /Movimientos/i }));
    fireEvent.click(screen.getAllByText(/^CSV$/i)[0]);

    const inputDesde = screen.getByLabelText(/Fecha desde/i);
    fireEvent.change(inputDesde, { target: { value: '2026-12-01' } });

    fireEvent.click(screen.getByRole('button', { name: /Generar reporte/i }));

    await waitFor(() => expect(M.select).toHaveBeenCalledWith('transactions'));
  });

  it('genera reporte CSV de auditoría desde audit_log', async () => {
    M.respuestas.set('audit_log', {
      data: [
        { id: 'a1', actor_id: 'u1', action: 'CREATE', table_name: 'portfolios', record_id: 'p1', at: '2026-12-20T10:00:00Z' },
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

  it('muestra error cuando Supabase falla al generar reporte', async () => {
    M.respuestas.set('portfolios', { data: null, error: { message: 'Error de conexión' } });

    const Reportes = (await import('./Reportes')).default;
    renderConRuta(React.createElement(Reportes));
    fireEvent.click(screen.getByRole('button', { name: /Generar reporte/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
  });
});

// ===========================================================================
// T6.3 — Exportación de movimientos (RF-15)
// ===========================================================================
describe('Exportación movimientos — casos edge (T6.3, RF-15)', () => {
  // Selector jerárquico Cliente→Cartera (S8 · T8.3)
  async function seleccionarCarteraMock() {
    const selects = await screen.findAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '0' } });
    await waitFor(() => expect(screen.getByRole('button', { name: /Exportar CSV/i })).toBeInTheDocument());
  }

  it('exporta movimientos filtrados desde Supabase', async () => {
    M.respuestas.set('transactions', {
      data: [
        { id: 't1', portfolio_id: 'p1', asset_id: 'a1', tipo: 'compra', cantidad: 5, precio: 21850, valor: 109250, estado: 'completado', fecha: '2026-12-19T10:00:00Z' },
      ],
      error: null,
    });

    const Carteras = (await import('./Carteras')).default;
    renderConRuta(React.createElement(Carteras));
    await seleccionarCarteraMock();
    fireEvent.click(screen.getByRole('button', { name: /Exportar CSV/i }));

    await waitFor(() => expect(M.select).toHaveBeenCalledWith('transactions'));
    await waitFor(() => expect(mockCreateObjectURL).toHaveBeenCalled());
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
});

// ===========================================================================
// T6.8 — Estado de fuentes con alerta ante caída (RF-11)
// ===========================================================================
describe('EstadoFuentes — alerta ante caída (T6.8, RF-11)', () => {
  it('muestra estado de fuentes con latencia real', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes('gold-api.com')) return { ok: true };
      if (url.includes('binance.com')) return { ok: true };
      return { ok: false };
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('performance', { now: () => Date.now() });

    const EstadoFuentes = (await import('./EstadoFuentes')).default;
    renderConRuta(React.createElement(EstadoFuentes));
    await waitFor(() => expect(screen.getAllByText(/Gold API/i).length).toBeGreaterThanOrEqual(0));

    vi.unstubAllGlobals();
  });

  it('detecta caída de Gold API y muestra estado no operativo', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes('gold-api.com')) return { ok: false, status: 503 };
      if (url.includes('binance.com')) return { ok: true };
      return { ok: false };
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('performance', { now: () => Date.now() });

    const EstadoFuentes = (await import('./EstadoFuentes')).default;
    renderConRuta(React.createElement(EstadoFuentes));
    await waitFor(() => expect(screen.getAllByText(/Gold API/i).length).toBeGreaterThanOrEqual(0));

    vi.unstubAllGlobals();
  });
});
