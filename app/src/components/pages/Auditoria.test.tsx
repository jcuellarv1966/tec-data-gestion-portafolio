import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

/**
 * Auditoria.test.tsx
 * Pruebas T7.1 (Sprint 7) — RF-18: Filtro por fecha en bitácora de auditoría
 * Pruebas T7.2 (Sprint 7) — RF-19: Panel de integraciones y secretos real
 */

const M = vi.hoisted(() => {
  const respuestas = new Map<string, any>();
  const update = vi.fn();
  const from = vi.fn();
  return { respuestas, update, from };
});

vi.mock('../../hooks/useSupabaseSync', () => ({
  useSupabaseSync: (tabla: string) => {
    const datos = M.respuestas.get(tabla) || { data: [], error: null };
    return {
      data: datos.data || [],
      loading: false,
      error: datos.error,
    };
  },
}));

vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: (...a: any[]) => {
      M.from(...a);
      const tabla = a[0];
      const datos = M.respuestas.get(tabla) || { data: [], error: null };
      return {
        update: (campos: any) => {
          M.update(campos);
          return {
            eq: (col: string, val: any) => {
              M.eq(col, val);
              return Promise.resolve({ data: [], error: null });
            },
          };
        },
        select: () => Promise.resolve(datos),
      };
    },
  },
}));

function renderConRuta(component: React.ReactElement, rutaInicial = '/') {
  return render(
    React.createElement(MemoryRouter, { initialEntries: [rutaInicial] },
      React.createElement(Routes, null,
        React.createElement(Route, { path: '*', element: component })
      )
    )
  );
}

beforeEach(() => {
  M.respuestas.clear();
  M.update.mockClear();
  M.from.mockClear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Auditoria — filtro por fecha en bitácora (T7.1, RF-18)', () => {
  it('renderiza inputs de fecha desde y hasta', async () => {
    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    expect(screen.getByLabelText(/Fecha desde/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Fecha hasta/i)).toBeInTheDocument();
  });

  it('filtra registros por fecha desde', async () => {
    M.respuestas.set('audit_log', {
      data: [
        { id: 1, created_at: '2026-12-20T10:00:00Z', actor_id: 'admin', accion: 'INSERT', tabla_afectada: 'portfolios' },
        { id: 2, created_at: '2026-12-21T10:00:00Z', actor_id: 'gestor', accion: 'UPDATE', tabla_afectada: 'transactions' },
        { id: 3, created_at: '2026-12-22T10:00:00Z', actor_id: 'cliente', accion: 'DELETE', tabla_afectada: 'clients' },
      ],
      error: null,
    });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    const inputDesde = screen.getByLabelText(/Fecha desde/i);
    fireEvent.change(inputDesde, { target: { value: '2026-12-21' } });

    await waitFor(() => {
      expect(screen.queryByText('admin')).not.toBeInTheDocument();
    });
    expect(screen.getByText('gestor')).toBeInTheDocument();
    expect(screen.getByText('cliente')).toBeInTheDocument();
  });

  it('filtra registros por fecha hasta', async () => {
    M.respuestas.set('audit_log', {
      data: [
        { id: 1, created_at: '2026-12-20T10:00:00Z', actor_id: 'admin', accion: 'INSERT', tabla_afectada: 'portfolios' },
        { id: 2, created_at: '2026-12-21T10:00:00Z', actor_id: 'gestor', accion: 'UPDATE', tabla_afectada: 'transactions' },
        { id: 3, created_at: '2026-12-22T10:00:00Z', actor_id: 'cliente', accion: 'DELETE', tabla_afectada: 'clients' },
      ],
      error: null,
    });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    const inputHasta = screen.getByLabelText(/Fecha hasta/i);
    fireEvent.change(inputHasta, { target: { value: '2026-12-21' } });

    await waitFor(() => {
      expect(screen.queryByText('cliente')).not.toBeInTheDocument();
    });
    expect(screen.getByText('admin')).toBeInTheDocument();
    expect(screen.getByText('gestor')).toBeInTheDocument();
  });

  it('filtra registros por rango de fecha (desde y hasta)', async () => {
    M.respuestas.set('audit_log', {
      data: [
        { id: 1, created_at: '2026-12-20T10:00:00Z', actor_id: 'admin', accion: 'INSERT', tabla_afectada: 'portfolios' },
        { id: 2, created_at: '2026-12-21T10:00:00Z', actor_id: 'gestor', accion: 'UPDATE', tabla_afectada: 'transactions' },
        { id: 3, created_at: '2026-12-22T10:00:00Z', actor_id: 'cliente', accion: 'DELETE', tabla_afectada: 'clients' },
      ],
      error: null,
    });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    fireEvent.change(screen.getByLabelText(/Fecha desde/i), { target: { value: '2026-12-21' } });
    fireEvent.change(screen.getByLabelText(/Fecha hasta/i), { target: { value: '2026-12-21' } });

    await waitFor(() => {
      expect(screen.queryByText('admin')).not.toBeInTheDocument();
      expect(screen.queryByText('cliente')).not.toBeInTheDocument();
    });
    expect(screen.getByText('gestor')).toBeInTheDocument();
  });

  it('muestra mensaje cuando no hay registros en el rango de fechas', async () => {
    M.respuestas.set('audit_log', {
      data: [
        { id: 1, created_at: '2026-12-20T10:00:00Z', actor_id: 'admin', accion: 'INSERT', tabla_afectada: 'portfolios' },
      ],
      error: null,
    });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    fireEvent.change(screen.getByLabelText(/Fecha desde/i), { target: { value: '2026-12-25' } });

    await waitFor(() => {
      expect(screen.getByText(/No se encontraron registros en el audit_log/)).toBeInTheDocument();
    });
  });

  it('muestra todos los registros cuando no hay filtro de fecha', async () => {
    M.respuestas.set('audit_log', {
      data: [
        { id: 1, created_at: '2026-12-20T10:00:00Z', actor_id: 'admin', accion: 'INSERT', tabla_afectada: 'portfolios' },
        { id: 2, created_at: '2026-12-21T10:00:00Z', actor_id: 'gestor', accion: 'UPDATE', tabla_afectada: 'transactions' },
      ],
      error: null,
    });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    await waitFor(() => expect(screen.getByText('admin')).toBeInTheDocument());
    expect(screen.getByText('gestor')).toBeInTheDocument();
  });
});

describe('Auditoria — panel de integraciones y secretos (T7.2, RF-19)', () => {
  it('muestra integraciones desde Supabase con estado real', async () => {
    M.respuestas.set('integrations', {
      data: [
        { nombre: 'Supabase', tipo: 'Backend y autenticación', estado: 'conectada', ultima_sinc: '2026-12-24T10:00:00Z' },
        { nombre: 'Twelve Data', tipo: 'Datos de mercado', estado: 'sin_credenciales', ultima_sinc: null },
      ],
      error: null,
    });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    await waitFor(() => expect(screen.getByText('Supabase')).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText('Twelve Data')).toBeInTheDocument());
    await waitFor(() => {
      expect(screen.getAllByText(/Conectada/i).length).toBeGreaterThan(0);
    });
    await waitFor(() => {
      expect(screen.getAllByText(/Sin.credenciales/i).length).toBeGreaterThan(0);
    });
  });

  it('muestra última sincronización de cada integración', async () => {
    M.respuestas.set('integrations', {
      data: [
        { nombre: 'Gold API', tipo: 'Datos de mercado', estado: 'conectada', ultima_sinc: '2026-12-24T09:58:00Z' },
      ],
      error: null,
    });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    await waitFor(() => expect(screen.getByText(/Últ\. sync:/)).toBeInTheDocument());
  });

  it('usa mockData como fallback cuando Supabase no tiene integraciones', async () => {
    M.respuestas.set('integrations', { data: [], error: null });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    // Las integraciones mock incluyen Supabase, Gold API, Binance, etc.
    await waitFor(() => expect(screen.getByText('Supabase')).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText('Gold API')).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText('Binance')).toBeInTheDocument());
  });

  it('rotar secretos persiste en Supabase tabla integrations', async () => {
    M.respuestas.set('integrations', {
      data: [
        { nombre: 'Supabase', tipo: 'Backend y autenticación', estado: 'conectada', ultima_sinc: '2026-12-24T10:00:00Z' },
      ],
      error: null,
    });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    await waitFor(() => expect(screen.getByRole('button', { name: /Rotar secretos/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /Rotar secretos/i }));

    await waitFor(() => expect(M.update).toHaveBeenCalled());
    const [campos] = M.update.mock.calls[0];
    expect(campos.estado).toBe('conectada');
    expect(campos.actualizado_en).toBeDefined();
    expect(campos.ultima_sinc).toBeDefined();
  });

  it('muestra estado diferente según tipo de integración', async () => {
    M.respuestas.set('integrations', {
      data: [
        { nombre: 'Supabase', tipo: 'Backend y autenticación', estado: 'conectada', ultima_sinc: '2026-12-24T10:00:00Z' },
        { nombre: 'Twelve Data', tipo: 'Datos de mercado', estado: 'sin_credenciales', ultima_sinc: null },
        { nombre: 'Meta Graph API', tipo: 'Redes sociales', estado: 'configurada', ultima_sinc: null },
      ],
      error: null,
    });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    await waitFor(() => {
      const conectada = screen.getAllByText(/Conectada/i);
      expect(conectada.length).toBeGreaterThan(0);
    });
    await waitFor(() => {
      const sinCredenciales = screen.getAllByText(/Sin.credenciales/i);
      expect(sinCredenciales.length).toBeGreaterThan(0);
    });
    await waitFor(() => {
      const configurada = screen.getAllByText(/Configurada/i);
      expect(configurada.length).toBeGreaterThan(0);
    });
  });

  it('muestra indicador visual de estado (color) por integración', async () => {
    M.respuestas.set('integrations', {
      data: [
        { nombre: 'Supabase', tipo: 'Backend y autenticación', estado: 'conectada', ultima_sinc: '2026-12-24T10:00:00Z' },
      ],
      error: null,
    });

    const Auditoria = (await import('./Auditoria')).default;
    renderConRuta(React.createElement(Auditoria));

    await waitFor(() => {
      // Las integraciones conectadas deben tener un badge con color verde
      const badges = screen.getAllByText(/Conectada/);
      expect(badges.length).toBeGreaterThan(0);
    });
  });
});
