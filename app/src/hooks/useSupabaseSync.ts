import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useSupabaseSync(table: string) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchTableData() {
      try {
        setLoading(true);
        const { data: result, error: err } = await supabase.from(table).select('*');
        if (err) throw err;
        if (isMounted) setData(result || []);
      } catch (e: any) {
        if (isMounted) setError(e.message || 'Error de sincronización con Supabase');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchTableData();

    // Configurar suscripción Realtime de Supabase
    const channel = supabase
      .channel(`public:${table}`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, (payload) => {
        if (!isMounted) return;
        if (payload.eventType === 'INSERT') {
          setData((prev) => [payload.new, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setData((prev) => prev.map((item) => (item.id === payload.new.id ? payload.new : item)));
        } else if (payload.eventType === 'DELETE') {
          setData((prev) => prev.filter((item) => item.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [table]);

  const insertRecord = async (record: any) => {
    try {
      const { data: inserted, error } = await supabase.from(table).insert([record]).select();
      if (error) throw error;
      return { data: inserted, error: null };
    } catch (err: any) {
      return { data: null, error: err.message };
    }
  };

  return { data, loading, error, insertRecord };
}
