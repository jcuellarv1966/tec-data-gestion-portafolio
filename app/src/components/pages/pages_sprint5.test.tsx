import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

import NuevoCliente from './NuevoCliente';
import NuevoMovimiento from './NuevoMovimiento';
import NuevaAlerta from './NuevaAlerta';
import EstadoFuentes from './EstadoFuentes';
import Carteras from './Carteras';
import NuevaCartera from './NuevaCartera';

const M = vi.hoisted(() => {
  const insert = vi.fn();
  const getUser = vi.fn();
  const signInWithPassword = vi.fn();
  const signOut = vi.fn();
  const updateUser = vi.fn();
  const resetPasswordForEmail = vi.fn();
  const signInWithOAuth = vi.fn();
  const from = vi.fn();
  const channel = vi.fn(() => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn().mockReturnThis() }));
  const removeChannel = vi.fn();
  return {
    insert, getUser, signInWithPassword, signOut, updateUser, resetPasswordForEmail, signInWithOAuth,
    from, channel, removeChannel,
    respuestas: new Map<string, any>(),
    errorInsert: null as any,
  };
});

vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: (...a: any[]) => M.getUser(...a),
      signInWithPassword: (...a: any[]) => M.signInWithPassword(...a),
      signOut: (...a: any[]) => M.signOut(...a),
      updateUser: (...a: any[]) => M.updateUser(...a),
      resetPasswordForEmail: (...a: any[]) => M.resetPasswordForEmail(...a),
      signInWithOAuth: (...a: any[]) => M.signInWithOAuth(...a),
    },
    from: (...a: any[]) => M.from(...a),
    channel: (...a: any[]) => M.channel(...a),
    removeChannel: (...a: any[]) => M.removeChannel(...a),
  },
}));

function query(resultado: any) {
  const q: any = {
    then: (resolve: any, reject?: any) => Promise.resolve(resultado).then(resolve, reject),
    limit: () => q,
    eq: () => q,
    order: () => q,
    maybeSingle: async () => resultado,
    single: async () => resultado,
  };
  return q;
}

function configurarSupabase() {
  M.from.mockImplementation((tabla: string) => ({
    select: () => query(M.respuestas.get(tabla) || { data: [], error: null }),
    insert: (filas: any) => {
      M.insert(tabla, filas);
      return query({ data: M.errorInsert ? null : filas, error: M.errorInsert });
    },
    update: (filas: any) => query({ data: filas, error: null }),
    delete: () => query({ data: null, error: null }),
    upsert: (filas: any) => query({ data: filas, error: null }),
  }));
}

function renderConRuta(component: React.ReactElement, rutaInicial = '/') {
  return render(
    React.createElement(MemoryRouter, { initialEntries: [rutaInicial] },
      React.createElement(Routes, null,
        React.createElement(Route, { path: '/carteras/:id/nuevo-movimiento', element: component }),
        React.createElement(Route, { path: '/carteras/:id', element: component }),
        React.createElement(Route, { path: '*', element: component })
      )
    )
  );
}

beforeEach(() => {
  M.insert.mockClear();
  M.getUser.mockReset();
  M.respuestas.clear();
  M.errorInsert = null;
  configurarSupabase();
});

describe('NuevoCliente — persistencia KYC (RF-06)', () => {
  it('rechaza el envío sin consentimiento', async () => {
    renderConRuta(React.createElement(NuevoCliente));
    fireEvent.change(screen.getByLabelText(/Nombres y apellidos/i), { target: { value: 'Ana Pérez' } });
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'ana@tecdata.com' } });
    fireEvent.change(screen.getByLabelText(/Documento de identidad/i), { target: { value: '12.345.678-A' } });
    fireEvent.click(screen.getByRole('button', { name: /Siguiente: Crear Cartera/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/autorizar el tratamiento/i);
    expect(M.insert).not.toHaveBeenCalled();
  });

  it('inserta cliente en clients con perfil de riesgo y estado kyc pendiente', async () => {
    renderConRuta(React.createElement(NuevoCliente));
    fireEvent.change(screen.getByLabelText(/Nombres y apellidos/i), { target: { value: 'Ana Pérez' } });
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'ana@tecdata.com' } });
    fireEvent.change(screen.getByLabelText(/Documento de identidad/i), { target: { value: '12.345.678-A' } });
    fireEvent.change(screen.getByLabelText(/Perfil de riesgo/i), { target: { value: 'agresivo' } });
    fireEvent.click(screen.getByLabelText(/Autorizo el tratamiento/i));
    fireEvent.click(screen.getByRole('button', { name: /Siguiente: Crear Cartera/i }));

    await waitFor(() => expect(M.insert).toHaveBeenCalled());
    const [tabla, filas] = M.insert.mock.calls[0];
    expect(tabla).toBe('clients');
    expect(filas[0]).toMatchObject({
      nombre: 'Ana Pérez', correo: 'ana@tecdata.com', documento: '12.345.678-A',
      perfil_riesgo: 'agresivo', estado_kyc: 'pendiente', estado_cuenta: 'activo',
    });
  });

  it('propaga error de Supabase en lugar de simular éxito', async () => {
    M.errorInsert = { message: 'duplicate key violation' };
    renderConRuta(React.createElement(NuevoCliente));
    fireEvent.change(screen.getByLabelText(/Nombres y apellidos/i), { target: { value: 'Ana Pérez' } });
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), { target: { value: 'ana@tecdata.com' } });
    fireEvent.change(screen.getByLabelText(/Documento de identidad/i), { target: { value: '12.345.678-A' } });
    fireEvent.click(screen.getByLabelText(/Autorizo el tratamiento/i));
    fireEvent.click(screen.getByRole('button', { name: /Siguiente: Crear Cartera/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/duplicate key violation/);
  });
});

describe('NuevoMovimiento — contrato transactions (RF-08)', () => {
  const UUID_CARTERA = '11111111-1111-4111-8111-111111111111';
  const UUID_ACTIVO  = '22222222-2222-4222-8222-222222222222';

  beforeEach(() => {
    M.respuestas.set('portfolios', { data: [{ id: UUID_CARTERA }], error: null });
    M.respuestas.set('assets', { data: [{ id: UUID_ACTIVO, simbolo: 'XAU/USD' }], error: null });
  });

  it('inserta con UUIDs reales, tipo en minúsculas e importes en centavos', async () => {
    renderConRuta(React.createElement(NuevoMovimiento), '/carteras/1/nuevo-movimiento');

    await waitFor(() => expect(M.from).toHaveBeenCalledWith('assets'));
    // Esperar a que termine la resolución asíncrona de la cartera y el catálogo
    await waitFor(() => expect(M.from).toHaveBeenCalledWith('transactions'));
    fireEvent.change(screen.getByLabelText(/Cantidad \/ Unidades/i), { target: { value: '2' } });
    fireEvent.click(screen.getByLabelText(/He verificado los datos/i));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Movimiento/i }));

    await waitFor(() => expect(M.insert).toHaveBeenCalled());
    const [tabla, filas] = M.insert.mock.calls[0];
    expect(tabla).toBe('transactions');
    expect(filas[0]).toMatchObject({
      portfolio_id: UUID_CARTERA,
      asset_id: UUID_ACTIVO,
      tipo: 'compra',
      cantidad: 2,
      estado: 'completado',
    });
    expect(typeof filas[0].precio).toBe('number');
    expect(typeof filas[0].valor).toBe('number');
    expect(filas[0].fecha).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('muestra error si no existe cartera válida en Supabase', async () => {
    M.respuestas.set('portfolios', { data: [], error: null });
    renderConRuta(React.createElement(NuevoMovimiento), '/carteras/1/nuevo-movimiento');
    fireEvent.change(screen.getByLabelText(/Cantidad \/ Unidades/i), { target: { value: '1' } });
    fireEvent.click(screen.getByLabelText(/He verificado los datos/i));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Movimiento/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/No se pudieron cargar las carteras desde Supabase/i);
    expect(M.insert).not.toHaveBeenCalled();
  });

  it('propaga error de Supabase al usuario', async () => {
    M.errorInsert = { message: 'violates foreign key constraint' };
    renderConRuta(React.createElement(NuevoMovimiento), '/carteras/1/nuevo-movimiento');
    await waitFor(() => expect(M.from).toHaveBeenCalledWith('assets'));
    // Esperar a que termine la resolución asíncrona de la cartera y el catálogo
    await waitFor(() => expect(M.from).toHaveBeenCalledWith('transactions'));
    fireEvent.change(screen.getByLabelText(/Cantidad \/ Unidades/i), { target: { value: '1' } });
    fireEvent.click(screen.getByLabelText(/He verificado los datos/i));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Movimiento/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/violates foreign key constraint/);
  });
});

describe('NuevaAlerta — contrato alerts (RF-12)', () => {
  const UUID_PROFILE = '33333333-3333-4333-8333-333333333333';

  it('inserta con profile_id, condición y notificación válidos en CHECK', async () => {
    M.getUser.mockResolvedValue({ data: { user: { id: UUID_PROFILE } }, error: null });
    renderConRuta(React.createElement(NuevaAlerta));

    fireEvent.change(screen.getByLabelText(/Umbral \/ Valor objetivo/i), { target: { value: '100000' } });
    fireEvent.change(screen.getByLabelText(/Condición de Disparo/i), { target: { value: 'Precio mayor a' } });
    fireEvent.change(screen.getByLabelText(/Canal de Notificación/i), { target: { value: 'Correo + in-app' } });
    fireEvent.click(screen.getByRole('button', { name: /Crear Regla de Alerta/i }));

    await waitFor(() => expect(M.insert).toHaveBeenCalled());
    const [tabla, filas] = M.insert.mock.calls[0];
    expect(tabla).toBe('alerts');
    expect(filas[0]).toMatchObject({
      profile_id: UUID_PROFILE,
      condicion: 'precio >',
      umbral: 100000,
      notificacion: 'correo+in-app',
      estado: 'activa',
    });
  });

  it('mapea volatilidad y canal in-app correctamente', async () => {
    M.getUser.mockResolvedValue({ data: { user: { id: UUID_PROFILE } }, error: null });
    renderConRuta(React.createElement(NuevaAlerta));
    fireEvent.change(screen.getByLabelText(/Umbral \/ Valor objetivo/i), { target: { value: '2,5' } });
    fireEvent.change(screen.getByLabelText(/Condición de Disparo/i), { target: { value: 'Volatilidad > %' } });
    fireEvent.change(screen.getByLabelText(/Canal de Notificación/i), { target: { value: 'In-app' } });
    fireEvent.click(screen.getByRole('button', { name: /Crear Regla de Alerta/i }));

    await waitFor(() => expect(M.insert).toHaveBeenCalled());
    expect(M.insert.mock.calls[0][1][0]).toMatchObject({
      condicion: 'volatilidad >', umbral: 2.5, notificacion: 'in-app',
    });
  });

  it('rechaza crear alerta sin sesión activa', async () => {
    M.getUser.mockResolvedValue({ data: { user: null }, error: { message: 'no session' } });
    renderConRuta(React.createElement(NuevaAlerta));
    fireEvent.change(screen.getByLabelText(/Umbral \/ Valor objetivo/i), { target: { value: '100' } });
    fireEvent.click(screen.getByRole('button', { name: /Crear Regla de Alerta/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Debe iniciar sesión/i);
    expect(M.insert).not.toHaveBeenCalled();
  });
});

describe('EstadoFuentes — latencia y estado real (RF-11)', () => {
  it('clasifica proveedores operativos y sin credenciales', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes('gold-api.com')) return { ok: true };
      if (url.includes('binance.com')) return { ok: true };
      return { ok: false };
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('performance', { now: () => Date.now() });

    renderConRuta(React.createElement(EstadoFuentes));
    await waitFor(() => expect(screen.getAllByText('Operativa').length).toBe(3));
    // Gold API y Binance operativas con latencia numérica en ms
    expect(screen.getAllByText(/^\d+ ms$/).length).toBeGreaterThanOrEqual(2);
    vi.unstubAllGlobals();
  });
});

describe('Carteras — valoración real desde Supabase (RF-09)', () => {
  it('calcula valor total y rentabilidad desde holdings', async () => {
    M.respuestas.set('portfolios', {
      data: [{ id: 'p1', account_id: 'acc-1', nombre: 'Cartera Real', valor_actual: 0, rentabilidad: 0, objetivo: 20000, objetivo_pct: 0, benchmark: 'S&P 500', horizonte: 'Largo plazo' }],
      error: null,
    });
    M.respuestas.set('accounts', {
      data: [{ id: 'acc-1', client_id: 'cli-1', nombre: 'Cuenta Real' }],
      error: null,
    });
    M.respuestas.set('clients', {
      data: [{ id: 'cli-1', nombre: 'Cliente Real' }],
      error: null,
    });
    M.respuestas.set('assets', {
      data: [{ id: 'a1', simbolo: 'AAPL' }],
      error: null,
    });
    M.respuestas.set('holdings', {
      data: [{ id: 'h1', portfolio_id: 'p1', asset_id: 'a1', cantidad: 10, precio_medio: 10000, precio_ultimo: 12000, valor: 120000, pnl: 20000 }],
      error: null,
    });
    M.respuestas.set('quotes', { data: [], error: null });
    M.respuestas.set('transactions', { data: [], error: null });

    renderConRuta(React.createElement(Carteras));

    // UI jerárquica actual: primero se selecciona el cliente y luego la cartera
    const selects = await screen.findAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: 'cli-1' } });
    await waitFor(() => expect(screen.getAllByText('Cartera Real').length).toBeGreaterThanOrEqual(1));
    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'p1' } });

    // 10 uds. × 12000 centavos = 120000 centavos = USD 1.200,00 (formato en centavos)
    await waitFor(() => expect(screen.getAllByText(/USD\s1\.?200,00/).length).toBeGreaterThanOrEqual(1));
    expect(screen.getAllByText('+20,00%').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('S&P 500')).toBeInTheDocument();
  });
});

describe('NuevaCartera — alta con objetivo, benchmark y horizonte (RF-07)', () => {
  it('inserta cartera con los campos del esquema 005', async () => {
    M.respuestas.set('accounts', { data: [{ id: 'acc-1', nombre: 'Cuenta Principal' }], error: null });
    renderConRuta(React.createElement(NuevaCartera), '/carteras/nueva');

    await waitFor(() => expect(screen.getByRole('option', { name: 'Cuenta Principal' })).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/Nombre de la cartera/i), { target: { value: 'Retiro 2035' } });
    fireEvent.change(screen.getByLabelText(/Objetivo \(USD\)/i), { target: { value: '100000' } });
    fireEvent.change(screen.getByLabelText(/Benchmark/i), { target: { value: 'MSCI World' } });
    fireEvent.change(screen.getByLabelText(/Horizonte/i), { target: { value: 'Largo plazo (> 5 años)' } });
    fireEvent.click(screen.getByRole('button', { name: /Crear cartera/i }));

    await waitFor(() => expect(M.insert).toHaveBeenCalled());
    const [tabla, filas] = M.insert.mock.calls[0];
    expect(tabla).toBe('portfolios');
    expect(filas[0]).toMatchObject({
      account_id: 'acc-1', nombre: 'Retiro 2035', objetivo: 100000,
      benchmark: 'MSCI World', horizonte: 'Largo plazo (> 5 años)',
    });
  });
});
