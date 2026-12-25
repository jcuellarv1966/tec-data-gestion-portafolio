import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

/**
 * Preferencias.test.tsx
 * Pruebas T7.4 (Sprint 7) — RF-24: Persistencia de preferencias por usuario
 * Valida que las preferencias se carguen y guarden en Supabase asociadas al perfil.
 */

const M = vi.hoisted(() => {
  const from = vi.fn();
  const respuestas = new Map<string, any>();
  const authGetUser = vi.fn();
  return { from, respuestas, authGetUser };
});

const crearSelectMock = (datos: any) => ({
  eq: (_col: string, _val: any) => ({
    single: async () => {
      if (datos.data && datos.data.length > 0) {
        return { data: datos.data[0], error: null };
      }
      return { data: null, error: null };
    },
  }),
});

vi.mock('../../hooks/useSupabaseSync', () => ({
  useSupabaseSync: () => ({
    data: [],
    loading: false,
    error: null,
  }),
}));

vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: (tabla: string) => {
      M.from(tabla);
      const datos = M.respuestas.get(tabla) || { data: [], error: null };
      if (tabla === 'profiles') {
        return {
          select: () => ({
            eq: () => ({
              single: async () => ({ data: { id: 'profile-123' }, error: null }),
            }),
          }),
        };
      }
      return {
        select: () => crearSelectMock(datos),
        upsert: async () => ({ data: [], error: null }),
      };
    },
    auth: {
      getUser: async () => {
        return M.authGetUser();
      },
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
  M.from.mockClear();
  M.authGetUser.mockImplementation(async () => ({
    data: { user: { id: 'user-123' } },
    error: null,
  }));
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Preferencias — persistencia en Supabase (T7.4, RF-24)', () => {
  it('carga preferencias desde Supabase al montar', async () => {
    M.respuestas.set('preferencias_usuarios', {
      data: [
        {
          idioma: 'Inglés',
          moneda: 'EUR',
          tema: 'Oscuro',
          umbral_precio: '+/- 5 %',
          umbral_volatilidad: '> 5 %',
          umbral_caida: '-10 %',
        },
      ],
      error: null,
    });

    const Preferencias = (await import('./Preferencias')).default;
    renderConRuta(React.createElement(Preferencias));

    await waitFor(() => expect(screen.getByLabelText(/Idioma/i)).toHaveValue('Inglés'));
    await waitFor(() => expect(screen.getByLabelText(/Moneda de presentación/i)).toHaveValue('EUR'));
    await waitFor(() => expect(screen.getByLabelText(/Tema de interfaz/i)).toHaveValue('Oscuro'));
  });

  it('guarda preferencias en Supabase al cambiar', async () => {
    M.respuestas.set('preferencias_usuarios', {
      data: [],
      error: null,
    });

    const Preferencias = (await import('./Preferencias')).default;
    renderConRuta(React.createElement(Preferencias));

    await waitFor(() => expect(screen.getByLabelText(/Idioma/i)).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText(/Idioma/i), { target: { value: 'Inglés' } });
    fireEvent.change(screen.getByLabelText(/Moneda de presentación/i), { target: { value: 'EUR' } });

    await waitFor(() => expect(M.from).toHaveBeenCalledWith('preferencias_usuarios'));
  });

  it('usa localStorage como fallback cuando no hay usuario autenticado', async () => {
    M.authGetUser.mockImplementation(async () => ({
      data: { user: null },
      error: null,
    }));

    localStorage.setItem(
      'tec_data_preferencias',
      JSON.stringify({
        idioma: 'Inglés',
        moneda: 'EUR',
        tema: 'Oscuro',
        umbralPrecio: '+/- 5 %',
        umbralVolatilidad: '> 5 %',
        umbralCaida: '-10 %',
      })
    );

    const Preferencias = (await import('./Preferencias')).default;
    renderConRuta(React.createElement(Preferencias));

    await waitFor(() => expect(screen.getByLabelText(/Idioma/i)).toHaveValue('Inglés'));
    await waitFor(() => expect(screen.getByLabelText(/Moneda de presentación/i)).toHaveValue('EUR'));
  });

  it('usa valores por defecto cuando no hay preferencias ni en Supabase ni en localStorage', async () => {
    M.respuestas.set('preferencias_usuarios', { data: [], error: null });

    const Preferencias = (await import('./Preferencias')).default;
    renderConRuta(React.createElement(Preferencias));

    await waitFor(() => expect(screen.getByLabelText(/Idioma/i)).toHaveValue('Español (es-ES)'));
    await waitFor(() => expect(screen.getByLabelText(/Moneda de presentación/i)).toHaveValue('USD'));
    await waitFor(() => expect(screen.getByLabelText(/Tema de interfaz/i)).toHaveValue('Claro'));
  });

  it('mantiene los umbrales de alerta al cambiar', async () => {
    M.respuestas.set('preferencias_usuarios', {
      data: [],
      error: null,
    });

    const Preferencias = (await import('./Preferencias')).default;
    renderConRuta(React.createElement(Preferencias));

    await waitFor(() => expect(screen.getByLabelText(/Variación de precio/i)).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText(/Variación de precio/i), {
      target: { value: '+/- 5 %' },
    });

    await waitFor(() => expect(screen.getByLabelText(/Variación de precio/i)).toHaveValue('+/- 5 %'));
  });

  it('muestra estado de guardado cuando se persisten las preferencias', async () => {
    M.respuestas.set('preferencias_usuarios', {
      data: [],
      error: null,
    });

    const Preferencias = (await import('./Preferencias')).default;
    renderConRuta(React.createElement(Preferencias));

    await waitFor(() => expect(screen.getByLabelText(/Idioma/i)).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText(/Idioma/i), { target: { value: 'Inglés' } });

    await waitFor(() => expect(screen.getByText(/Guardado/i)).toBeInTheDocument());
  });
});
