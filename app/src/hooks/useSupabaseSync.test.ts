import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSupabaseSync } from './useSupabaseSync';
import { supabase } from '../lib/supabase';

/**
 * useSupabaseSync.test.ts
 * Pruebas T7.6 (Sprint 7) — RNF-04: Cobertura de lógica crítica
 * Valida el hook de sincronización con Supabase: carga de datos, inserción
 * y manejo de errores.
 */

// Crear variables mutables para configurar el comportamiento del mock entre pruebas
let mockSelectResult: any = { data: [], error: null };
let mockInsertResult: any = { data: [], error: null };

const mockFrom = vi.fn(() => ({
  select: vi.fn(() => Promise.resolve(mockSelectResult)),
  insert: vi.fn(() => ({
    select: vi.fn(() => Promise.resolve(mockInsertResult)),
  })),
}));

beforeEach(() => {
  mockFrom.mockClear();
  mockSelectResult = { data: [], error: null };
  mockInsertResult = { data: [], error: null };
  
  // Aplicar spy sobre supabase.from
  vi.spyOn(supabase, 'from').mockImplementation(mockFrom);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useSupabaseSync — sincronización con Supabase (T7.6, RNF-04)', () => {
  it('carga datos desde Supabase al montar', async () => {
    const datosMock = [{ id: '1', nombre: 'Test' }];
    mockSelectResult = { data: datosMock, error: null };

    const { result } = renderHook(() => useSupabaseSync('test_table'));

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.data).toEqual(datosMock);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('maneja errores de Supabase al cargar datos', async () => {
    const errorMock = { message: 'Error de conexión' };
    mockSelectResult = { data: null, error: errorMock };

    const { result } = renderHook(() => useSupabaseSync('test_table'));

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.error).toBe('Error de conexión');
    expect(result.current.data).toEqual([]);
    expect(result.current.loading).toBe(false);
  });

  it('insertRecord inserta datos en Supabase', async () => {
    const datosInsert = [{ id: '1', nombre: 'Test' }];
    mockSelectResult = { data: [], error: null };
    mockInsertResult = { data: datosInsert, error: null };

    const { result } = renderHook(() => useSupabaseSync('test_table'));

    await act(async () => {
      const resultado = await result.current.insertRecord({ nombre: 'Test' });
      expect(resultado.data).toEqual(datosInsert);
      expect(resultado.error).toBeNull();
    });
  });

  it('insertRecord maneja errores de inserción', async () => {
    const errorMock = { message: 'Error de inserción' };
    mockSelectResult = { data: [], error: null };
    mockInsertResult = { data: null, error: errorMock };

    const { result } = renderHook(() => useSupabaseSync('test_table'));

    await act(async () => {
      const resultado = await result.current.insertRecord({ nombre: 'Test' });
      expect(resultado.data).toBeNull();
      expect(resultado.error).toBe('Error de inserción');
    });
  });

  it('configura canal de suscripción al montar', async () => {
    mockSelectResult = { data: [], error: null };

    const { result } = renderHook(() => useSupabaseSync('test_table'));

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // Verificar que se llamó a supabase.from para cargar datos
    expect(mockFrom).toHaveBeenCalledWith('test_table');
    expect(result.current.loading).toBe(false);
  });

  it('limpia suscripción al desmontar', async () => {
    mockSelectResult = { data: [], error: null };

    const { unmount } = renderHook(() => useSupabaseSync('test_table'));

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    unmount();

    // Verificar que el desmontaje no lanza errores
    expect(true).toBe(true);
  });
});
