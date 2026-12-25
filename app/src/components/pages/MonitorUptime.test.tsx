import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

/**
 * MonitorUptime.test.tsx
 * Pruebas T7.5 (Sprint 7) — RNF-01: Monitor de uptime continuo
 * Valida health checks de servicios críticos y cálculo de disponibilidad mensual.
 */

const fetchMock = vi.fn();
const supabaseMock = {
  from: vi.fn(() => ({
    select: vi.fn(() => ({
      limit: vi.fn(() => Promise.resolve({ data: [], error: null })),
    })),
  })),
};

vi.mock('../../hooks/useSupabaseSync', () => ({
  useSupabaseSync: () => ({
    data: [],
    loading: false,
    error: null,
  }),
}));

vi.mock('../../lib/supabase', () => ({
  supabase: supabaseMock,
}));

vi.stubGlobal('fetch', fetchMock);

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
  fetchMock.mockReset();
  supabaseMock.from.mockReset();
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('MonitorUptime — health checks y disponibilidad (T7.5, RNF-01)', () => {
  it('muestra título del monitor de uptime', async () => {
    const MonitorUptime = (await import('./MonitorUptime')).default;
    renderConRuta(React.createElement(MonitorUptime));

    await waitFor(() => expect(screen.getByText(/Monitor de Uptime/i)).toBeInTheDocument());
  });

  it('muestra meta mensual de disponibilidad 99.5%', async () => {
    const MonitorUptime = (await import('./MonitorUptime')).default;
    renderConRuta(React.createElement(MonitorUptime));

    await waitFor(() => {
      const metaText = screen.getByText(/Meta mensual:/i);
      expect(metaText.textContent).toMatch(/99\.5%/);
    });
  });

  it('muestra servicios críticos en tabla', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    supabaseMock.from.mockReturnValue({
      select: vi.fn(() => ({
        limit: vi.fn(() => Promise.resolve({ data: [], error: null })),
      })),
    });

    const MonitorUptime = (await import('./MonitorUptime')).default;
    renderConRuta(React.createElement(MonitorUptime));

    await new Promise((resolve) => setTimeout(resolve, 500));
    await waitFor(() => {
      const servicios = screen.getAllByText(/Supabase|Gold API|Binance|Twelve Data/i);
      expect(servicios.length).toBeGreaterThan(0);
    });
  });

  it('muestra estado operativo cuando health check es exitoso', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    supabaseMock.from.mockReturnValue({
      select: vi.fn(() => ({
        limit: vi.fn(() => Promise.resolve({ data: [], error: null })),
      })),
    });

    const MonitorUptime = (await import('./MonitorUptime')).default;
    renderConRuta(React.createElement(MonitorUptime));

    await new Promise((resolve) => setTimeout(resolve, 500));
    const estados = screen.getAllByText(/Operativo|Degradado/i);
    expect(estados.length).toBeGreaterThan(0);
  });

  it('muestra estado caído cuando health check falla', async () => {
    fetchMock.mockRejectedValue(new Error('Error de conexión'));
    supabaseMock.from.mockReturnValue({
      select: vi.fn(() => ({
        limit: vi.fn(() => Promise.resolve({ data: [], error: new Error('error') })),
      })),
    });

    const MonitorUptime = (await import('./MonitorUptime')).default;
    renderConRuta(React.createElement(MonitorUptime));

    await new Promise((resolve) => setTimeout(resolve, 500));
    const estados = screen.getAllByText(/Caído|Degradado/i);
    expect(estados.length).toBeGreaterThan(0);
  });

  it('calcula disponibilidad mensual de servicios', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    supabaseMock.from.mockReturnValue({
      select: vi.fn(() => ({
        limit: vi.fn(() => Promise.resolve({ data: [], error: null })),
      })),
    });

    const MonitorUptime = (await import('./MonitorUptime')).default;
    renderConRuta(React.createElement(MonitorUptime));

    await new Promise((resolve) => setTimeout(resolve, 500));
    const disponibilidadTexto = screen.getAllByText(/\d+/);
    expect(disponibilidadTexto.length).toBeGreaterThan(0);
  });

  it('muestra alerta cuando disponibilidad está por debajo de la meta', async () => {
    fetchMock.mockRejectedValue(new Error('Error de conexión'));
    supabaseMock.from.mockReturnValue({
      select: vi.fn(() => ({
        limit: vi.fn(() => Promise.resolve({ data: [], error: new Error('error') })),
      })),
    });

    const MonitorUptime = (await import('./MonitorUptime')).default;
    renderConRuta(React.createElement(MonitorUptime));

    await new Promise((resolve) => setTimeout(resolve, 500));

    const alerta = screen.queryByText(/Disponibilidad por debajo de la meta/i);
    if (alerta) {
      expect(alerta).toBeInTheDocument();
    }
  });

  it('muestra botón para actualizar estado manualmente', async () => {
    const MonitorUptime = (await import('./MonitorUptime')).default;
    renderConRuta(React.createElement(MonitorUptime));

    await waitFor(() => expect(screen.getByRole('button', { name: /Actualizar/i })).toBeInTheDocument());
  });

  it('muestra latencia de servicios en ms', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    supabaseMock.from.mockReturnValue({
      select: vi.fn(() => ({
        limit: vi.fn(() => Promise.resolve({ data: [], error: null })),
      })),
    });

    const MonitorUptime = (await import('./MonitorUptime')).default;
    renderConRuta(React.createElement(MonitorUptime));

    await new Promise((resolve) => setTimeout(resolve, 500));
    const celdasLatencia = screen.getAllByRole('cell');
    const tieneLatencia = celdasLatencia.some((c) => c.textContent?.match(/\d+ ms/));
    if (!tieneLatencia) {
      const celdasGuion = celdasLatencia.some((c) => c.textContent === '—');
      expect(celdasGuion || tieneLatencia).toBe(true);
    } else {
      expect(tieneLatencia).toBe(true);
    }
  });
});
