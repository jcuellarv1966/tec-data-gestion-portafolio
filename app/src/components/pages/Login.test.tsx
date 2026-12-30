import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';
import Login from './Login';

const M = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signOut: vi.fn(),
  signInWithPassword: vi.fn(),
  maybeSingle: vi.fn(),
}));

vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: (...a: any[]) => M.getSession(...a),
      onAuthStateChange: (...a: any[]) => M.onAuthStateChange(...a),
      signOut: (...a: any[]) => M.signOut(...a),
      signInWithPassword: (...a: any[]) => M.signInWithPassword(...a),
      signInWithOAuth: vi.fn(),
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

function renderLogin() {
  return render(
    React.createElement(
      MemoryRouter,
      { initialEntries: ['/login'] },
      React.createElement(
        Routes,
        null,
        React.createElement(Route, { path: '/login', element: React.createElement(Login) }),
        React.createElement(Route, { path: '/', element: React.createElement('div', null, 'DASHBOARD') }),
        React.createElement(Route, { path: '/auditoria', element: React.createElement('div', null, 'AUDITORIA') }),
      ),
    ),
  );
}

beforeEach(() => {
  M.getSession.mockReset();
  M.onAuthStateChange.mockReset();
  M.signOut.mockReset();
  M.signInWithPassword.mockReset();
  M.maybeSingle.mockReset();

  M.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
  M.signOut.mockResolvedValue({ error: null });
  M.getSession.mockResolvedValue({
    data: { session: { user: { id: 'u1', email: 'actual@tecdata.com' } } },
  });
  M.maybeSingle.mockResolvedValue({
    data: { roles: { nombre: 'client', es_por_defecto: false } },
    error: null,
  });
});

describe('Login — cambio de cuenta con sesión activa', () => {
  it('muestra el formulario y el aviso en vez de auto-redirigir', async () => {
    renderLogin();

    await waitFor(() => expect(screen.getByText(/Ya hay una sesión activa/i)).toBeInTheDocument());
    expect(screen.getByText(/actual@tecdata.com/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Correo electrónico/i)).toBeInTheDocument();
    expect(screen.queryByText('DASHBOARD')).not.toBeInTheDocument();
  });

  it('permite cerrar la sesión actual desde el aviso', async () => {
    renderLogin();
    await waitFor(() => expect(screen.getByText(/Ya hay una sesión activa/i)).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /Cerrar sesión actual/i }));

    await waitFor(() => expect(M.signOut).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByText(/Ya hay una sesión activa/i)).not.toBeInTheDocument());
  });

  it('cierra la sesión previa e inicia la nueva con las credenciales ingresadas', async () => {
    M.signInWithPassword.mockResolvedValue({
      data: { user: { id: 'u2', email: 'nuevo@tecdata.com' }, session: { user: { id: 'u2' } } },
      error: null,
    });

    renderLogin();
    await waitFor(() => expect(screen.getByText(/Ya hay una sesión activa/i)).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'nuevo@tecdata.com' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/i), { target: { value: 'ClaveSegura123' } });
    fireEvent.click(screen.getByRole('button', { name: /^Entrar$/i }));

    await waitFor(() => expect(screen.getByText('DASHBOARD')).toBeInTheDocument());
    expect(M.signOut).toHaveBeenCalledTimes(1);
    expect(M.signInWithPassword).toHaveBeenCalledWith({
      email: 'nuevo@tecdata.com',
      password: 'ClaveSegura123',
    });
  });

  it('redirige a /auditoria cuando el nuevo usuario tiene rol admin', async () => {
    M.maybeSingle.mockResolvedValue({
      data: { roles: { nombre: 'admin', es_por_defecto: false } },
      error: null,
    });
    M.signInWithPassword.mockResolvedValue({
      data: { user: { id: 'u3', email: 'admin@tecdata.com' }, session: { user: { id: 'u3' } } },
      error: null,
    });

    renderLogin();
    await waitFor(() => expect(screen.getByText(/Ya hay una sesión activa/i)).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'admin@tecdata.com' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/i), { target: { value: 'ClaveSegura123' } });
    fireEvent.click(screen.getByRole('button', { name: /^Entrar$/i }));

    await waitFor(() => expect(screen.getByText('AUDITORIA')).toBeInTheDocument());
  });
});
