import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';
import ProtectedRoute from './ProtectedRoute';

const M = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  maybeSingle: vi.fn(),
}));

vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: (...a: any[]) => M.getSession(...a),
      onAuthStateChange: (...a: any[]) => M.onAuthStateChange(...a),
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          order: () => ({
            limit: () => ({
              maybeSingle: (...a: any[]) => M.maybeSingle(...a),
            }),
          }),
        }),
      }),
    }),
  },
}));

function renderGuard(rutaInicial: string) {
  return render(
    React.createElement(
      MemoryRouter,
      { initialEntries: [rutaInicial] },
      React.createElement(
        Routes,
        null,
        React.createElement(Route, {
          path: '/login',
          element: React.createElement('div', null, 'LOGIN'),
        }),
        React.createElement(
          Route,
          { element: React.createElement(ProtectedRoute) },
          React.createElement(Route, {
            path: '/privado',
            element: React.createElement('div', null, 'CONTENIDO'),
          }),
        ),
      ),
    ),
  );
}

beforeEach(() => {
  M.getSession.mockReset();
  M.onAuthStateChange.mockReset();
  M.maybeSingle.mockReset();
  M.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
  M.maybeSingle.mockResolvedValue({ data: { roles: { nombre: 'client', es_por_defecto: false } }, error: null });
});

describe('ProtectedRoute — rutas protegidas por sesión', () => {
  it('muestra verificando mientras se resuelve la sesión', () => {
    M.getSession.mockReturnValue(new Promise(() => {}));
    renderGuard('/privado');
    expect(screen.getByText(/Verificando sesión/i)).toBeInTheDocument();
  });

  it('sin sesión redirige a /login', async () => {
    M.getSession.mockResolvedValue({ data: { session: null } });
    renderGuard('/privado');
    await waitFor(() => expect(screen.getByText('LOGIN')).toBeInTheDocument());
  });

  it('con sesión muestra el contenido protegido', async () => {
    M.getSession.mockResolvedValue({ data: { session: { user: { id: 'u1' } } } });
    renderGuard('/privado');
    await waitFor(() => expect(screen.getByText('CONTENIDO')).toBeInTheDocument());
  });
});
