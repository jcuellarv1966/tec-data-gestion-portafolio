import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter, MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

import Dashboard from './Dashboard';
import Landing from './Landing';
import Login from './Login';
import RecuperarContrasena from './RecuperarContrasena';
import Preferencias from './Preferencias';
import NuevaCartera from './NuevaCartera';
import PaginaNoEncontrada from './PaginaNoEncontrada';

const signInWithPassword = vi.fn().mockResolvedValue({ data: { session: { access_token: 'test' } }, error: null });
const signOut = vi.fn().mockResolvedValue({ error: null });
const updateUser = vi.fn().mockResolvedValue({ data: { user: {} }, error: null });
const resetPasswordForEmail = vi.fn().mockResolvedValue({ data: {}, error: null });
const insertCartera = vi.fn().mockResolvedValue({ data: [], error: null });

// Mockear Supabase para que no falle por falta de variables de entorno en jsdom
vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: (...args: any[]) => signInWithPassword(...args),
      signOut: (...args: any[]) => signOut(...args),
      updateUser: (...args: any[]) => updateUser(...args),
      resetPasswordForEmail: (...args: any[]) => resetPasswordForEmail(...args),
      signInWithOAuth: vi.fn().mockResolvedValue({ error: null }),
    },
    from: vi.fn((table: string) => ({
      select: vi.fn(() => ({
        limit: vi.fn().mockResolvedValue({ data: [], error: null }),
        mockResolvedValue: undefined,
        then: (resolve: any) => resolve({ data: table === 'accounts' ? [{ id: 'acc-1', nombre: 'Cuenta Principal' }] : [], error: null }),
      })),
      insert: vi.fn(() => ({
        select: vi.fn().mockResolvedValue({ data: [], error: null }),
        then: (resolve: any) => resolve({ data: [], error: null }),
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

beforeEach(() => {
  signInWithPassword.mockClear();
  signOut.mockClear();
  updateUser.mockClear();
  resetPasswordForEmail.mockClear();
  insertCartera.mockClear();
});

describe('Renderizado de páginas (DOM real)', () => {
  it('Dashboard renderiza título, carteras y tabla de activos', () => {
    renderWithRouter(React.createElement(Dashboard));

    expect(screen.getByText(/Panel de mercado/i)).toBeInTheDocument();
    expect(screen.getByText(/Cartera Principal/i)).toBeInTheDocument();
    expect(screen.getByText(/Cartera Conservadora/i)).toBeInTheDocument();
    expect(screen.getByText(/Cartera Agresiva/i)).toBeInTheDocument();
    expect(screen.getByText(/AAPL/i)).toBeInTheDocument();
    expect(screen.getByText(/BTC\/USD/i)).toBeInTheDocument();
    expect(screen.getByText(/Cotizaciones en vivo vía API/i)).toBeInTheDocument();
  });

  it('clic en fila de la tabla navega al detalle del activo', async () => {
    render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, { path: '/', element: React.createElement(Dashboard) }),
          React.createElement(Route, {
            path: '/mercado/:symbol',
            element: React.createElement('div', null, 'DETALLE_ACTIVO'),
          }),
        ),
      ),
    );

    const filaBTC = await screen.findByRole('row', { name: /Ver detalle de BTC\/USD/i });
    fireEvent.click(filaBTC);
    await waitFor(() => expect(screen.getByText('DETALLE_ACTIVO')).toBeInTheDocument());
  });

  it('Landing renderiza secciones públicas con enlaces ancla', () => {
    renderWithRouter(React.createElement(Landing));
    expect(
      screen.getByRole('heading', { name: /Gestión integral de activos financieros/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Servicios' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nosotros' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Contacto' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Iniciar sesión/i })).toBeInTheDocument();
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

describe('Sprint 5 · Autenticación y alta de datos (RF-04, RF-06, RF-07, RF-23)', () => {
  it('Login llama a signInWithPassword con las credenciales ingresadas', async () => {
    renderWithRouter(React.createElement(Login));
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'gestor@tecdata.com' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/i), { target: { value: 'ClaveSegura123' } });
    fireEvent.click(screen.getByRole('button', { name: /Entrar/i }));

    await waitFor(() => expect(signInWithPassword).toHaveBeenCalledWith({
      email: 'gestor@tecdata.com',
      password: 'ClaveSegura123',
    }));
  });

  it('Recuperar contraseña llama a resetPasswordForEmail', async () => {
    renderWithRouter(React.createElement(RecuperarContrasena));
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'cliente@tecdata.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Enviar enlace de recuperación/i }));

    await waitFor(() => expect(resetPasswordForEmail).toHaveBeenCalledWith(
      'cliente@tecdata.com',
      expect.objectContaining({ redirectTo: expect.stringContaining('/login') })
    ));
    expect(await screen.findByText(/Se envió un enlace de recuperación/i)).toBeInTheDocument();
  });

  it('Preferencias permite cambiar contraseña con updateUser', async () => {
    renderWithRouter(React.createElement(Preferencias));
    fireEvent.change(screen.getByLabelText(/Nueva contraseña/i), { target: { value: 'NuevaClave123' } });
    fireEvent.change(screen.getByLabelText(/Confirmar contraseña/i), { target: { value: 'NuevaClave123' } });
    fireEvent.click(screen.getByRole('button', { name: /Actualizar contraseña/i }));

    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ password: 'NuevaClave123' }));
    expect(await screen.findByText(/Contraseña actualizada correctamente/i)).toBeInTheDocument();
  });

  it('NuevaCartera renderiza campos de objetivo, benchmark y horizonte', () => {
    renderWithRouter(React.createElement(NuevaCartera));
    expect(screen.getByLabelText(/Nombre de la cartera/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Objetivo \(USD\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Benchmark/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Horizonte/i)).toBeInTheDocument();
  });
});
