import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import React from 'react';

import Dashboard from './Dashboard';
import Login from './Login';
import PaginaNoEncontrada from './PaginaNoEncontrada';

// Mockear Supabase para que no falle por falta de variables de entorno en jsdom
vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        limit: vi.fn().mockResolvedValue({ data: [], error: null }),
      })),
      insert: vi.fn(() => ({
        select: vi.fn().mockResolvedValue({ data: [], error: null }),
      })),
    })),
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnThis(),
    })),
    removeChannel: vi.fn(),
  },
}));

function renderWithRouter(component: React.ReactElement) {
  return render(React.createElement(BrowserRouter, null, component));
}

describe('Renderizado de páginas (DOM real)', () => {
  it('Dashboard renderiza título, carteras y tabla de activos', () => {
    renderWithRouter(React.createElement(Dashboard));

    expect(screen.getByText(/Panel de mercado/i)).toBeInTheDocument();
    expect(screen.getByText(/Cartera Principal/i)).toBeInTheDocument();
    expect(screen.getByText(/Cartera Conservadora/i)).toBeInTheDocument();
    expect(screen.getByText(/Cartera Agresiva/i)).toBeInTheDocument();
    expect(screen.getByText(/AAPL/i)).toBeInTheDocument();
    expect(screen.getByText(/BTC\/USD/i)).toBeInTheDocument();
    expect(screen.getByText(/Modo simulación activado/i)).toBeInTheDocument();
  });

  it('Login renderiza formulario con campos de correo y contraseña', () => {
    renderWithRouter(React.createElement(Login));

    expect(screen.getByLabelText(/Correo electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Contraseña/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Entrar/i })).toBeInTheDocument();
    expect(screen.getByText(/TEC DATA/i)).toBeInTheDocument();
  });

  it('Página 404 renderiza mensaje de no encontrado y enlace al Dashboard', () => {
    renderWithRouter(React.createElement(PaginaNoEncontrada));

    expect(screen.getByText(/Página no encontrada/i)).toBeInTheDocument();
    expect(screen.getByText(/La página que buscas no existe o se movió/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Volver al Dashboard/i })).toBeInTheDocument();
  });

  it('Login tiene enlace para recuperar contraseña', () => {
    renderWithRouter(React.createElement(Login));

    const link = screen.getByRole('link', { name: /¿Olvidaste tu contraseña\?/i });
    expect(link).toBeInTheDocument();
    fireEvent.click(link);
    expect(link).toBeInTheDocument();
  });
});
