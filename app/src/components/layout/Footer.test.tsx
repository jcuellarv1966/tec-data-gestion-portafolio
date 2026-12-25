import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

import Footer from './Footer';

/**
 * Footer.test.tsx
 * Pruebas T7.3 (Sprint 7) — RF-22: Aviso de riesgo y licencia de datos en pie de página
 */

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
  // Limpiar cualquier estado previo
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Footer — aviso de riesgo y licencia (T7.3, RF-22)', () => {
  it('muestra aviso de riesgo con Shield icon', async () => {
    renderConRuta(React.createElement(Footer));

    await waitFor(() => {
      const avisos = screen.getAllByText(/Aviso de riesgo/i);
      expect(avisos.length).toBeGreaterThan(0);
    });
    expect(screen.getByText(/Los datos de mercado pueden tener retraso/)).toBeInTheDocument();
  });

  it('muestra licencia comercial de datos con proveedores listados', async () => {
    renderConRuta(React.createElement(Footer));

    await waitFor(() => expect(screen.getByText(/Licencia comercial de datos/i)).toBeInTheDocument());
    expect(screen.getByText(/Gold API/i)).toBeInTheDocument();
    expect(screen.getByText(/Twelve Data/i)).toBeInTheDocument();
    expect(screen.getByText(/Binance/i)).toBeInTheDocument();
  });

  it('muestra enlace a aviso de riesgo en navegación inferior', async () => {
    renderConRuta(React.createElement(Footer));

    await waitFor(() => expect(screen.getByRole('link', { name: /Aviso de riesgo/i })).toBeInTheDocument());
  });

  it('muestra copyright de Tec Data', async () => {
    renderConRuta(React.createElement(Footer));

    await waitFor(() => expect(screen.getByText(/© 2026 Tec Data/i)).toBeInTheDocument());
  });

  it('muestra estado de datos en el footer', async () => {
    renderConRuta(React.createElement(Footer));

    await waitFor(() => expect(screen.getByText(/Estado de datos/i)).toBeInTheDocument());
  });

  it('muestra enlaces de navegación: Preferencias y Bitácora de auditoría', async () => {
    renderConRuta(React.createElement(Footer));

    await waitFor(() => expect(screen.getByRole('link', { name: /Preferencias/i })).toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole('link', { name: /Bitácora de auditoría/i })).toBeInTheDocument());
  });
});
