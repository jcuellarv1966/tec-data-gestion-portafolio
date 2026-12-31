import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';

interface Cuenta {
  id: string;
  nombre: string;
}

export default function NuevaCartera() {
  const navigate = useNavigate();
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [accountId, setAccountId] = useState('');
  const [nombre, setNombre] = useState('');
  const [saldoInicial, setSaldoInicial] = useState('0');
  const [objetivo, setObjetivo] = useState('100000');
  const [benchmark, setBenchmark] = useState('S&P 500');
  const [horizonte, setHorizonte] = useState('Largo plazo');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function cargarCuentas() {
      const { data, error } = await supabase.from('accounts').select('id, nombre');
      if (!error && data) {
        setCuentas(data as Cuenta[]);
        if (data.length > 0) setAccountId((data[0] as Cuenta).id);
      }
    }
    cargarCuentas();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nombre.trim()) {
      setErrorMsg('Ingrese un nombre para la cartera.');
      return;
    }
    if (!accountId) {
      setErrorMsg('Debe existir al menos una cuenta para asociar la cartera.');
      return;
    }
    const objetivoNum = Number(objetivo.replace(/\./g, '').replace(',', '.'));
    if (objetivo && (isNaN(objetivoNum) || objetivoNum < 0)) {
      setErrorMsg('El objetivo debe ser un importe válido.');
      return;
    }
    // Saldo inicial en dólares (acepta punto o coma decimal)
    const saldoNum = Number(saldoInicial.replace(/\./g, '').replace(',', '.')) || 0;
    if (saldoNum < 0) {
      setErrorMsg('El saldo inicial no puede ser negativo.');
      return;
    }

    setLoading(true);
    try {
      // 1. Abonar el saldo inicial a la cuenta asociada
      const { data: cuentaActual, error: errCuenta } = await supabase
        .from('accounts')
        .select('saldo_actual')
        .eq('id', accountId)
        .single();
      if (errCuenta) throw errCuenta;

      const { error: errUpdateCuenta } = await supabase
        .from('accounts')
        .update({ saldo_actual: (Number(cuentaActual?.saldo_actual) || 0) + saldoNum })
        .eq('id', accountId);
      if (errUpdateCuenta) throw errUpdateCuenta;

      // 2. Crear la cartera con efectivo = capital inicial = valor actual = saldo inicial (USD)
      const { error } = await supabase.from('portfolios').insert([
        {
          account_id: accountId,
          nombre: nombre.trim(),
          valor_actual: saldoNum,
          efectivo_disponible: saldoNum,
          capital_inicial: saldoNum,
          rentabilidad: 0,
          objetivo: objetivoNum || 100000,
          objetivo_pct: objetivoNum > 0 ? Math.min(100, Math.round((saldoNum / objetivoNum) * 100)) : 0,
          benchmark,
          horizonte,
        },
      ]);

      if (error) {
        setErrorMsg(error.message || 'No se pudo crear la cartera.');
        return;
      }
      navigate('/carteras');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al conectar con Supabase.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/carteras" className="text-tec-muted hover:text-tec-primary transition-colors" aria-label="Volver a carteras">←</Link>
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Nueva cartera</h1>
          <p className="text-tec-muted text-sm">Defina objetivo, benchmark y horizonte de inversión (RF-07)</p>
        </div>
      </div>

      <div className="card p-6">
        {errorMsg && (
          <div role="alert" className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="nombre" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Nombre de la cartera</label>
            <input
              id="nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Cartera de Retiro 2035"
              required
              className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label htmlFor="saldo_inicial" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Saldo inicial (USD)</label>
            <input
              id="saldo_inicial"
              type="text"
              inputMode="decimal"
              value={saldoInicial}
              onChange={(e) => setSaldoInicial(e.target.value)}
              placeholder="0,00"
              className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
            />
            <p className="mt-1 text-xs text-tec-muted">
              Efectivo disponible para compras. Se abona a la cuenta y se registra como capital inicial de la cartera.
            </p>
          </div>

          <div>
            <label htmlFor="account_id" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Cuenta asociada</label>
            <select
              id="account_id"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              required
              className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
            >
              {cuentas.length === 0 && <option value="">No hay cuentas disponibles</option>}
              {cuentas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="objetivo" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Objetivo (USD)</label>
              <input
                id="objetivo"
                type="text"
                value={objetivo}
                onChange={(e) => setObjetivo(e.target.value)}
                placeholder="100000,00"
                className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label htmlFor="benchmark" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Benchmark</label>
              <select
                id="benchmark"
                value={benchmark}
                onChange={(e) => setBenchmark(e.target.value)}
                className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              >
                <option>S&P 500</option>
                <option>NASDAQ</option>
                <option>MSCI World</option>
                <option>Bloomberg Agg</option>
                <option>Sin benchmark</option>
              </select>
            </div>
            <div>
              <label htmlFor="horizonte" className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Horizonte</label>
              <select
                id="horizonte"
                value={horizonte}
                onChange={(e) => setHorizonte(e.target.value)}
                className="mt-1 w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
              >
                <option>Corto plazo (&lt; 2 años)</option>
                <option>Mediano plazo (2–5 años)</option>
                <option>Largo plazo (&gt; 5 años)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Link to="/carteras" className="w-1/2 bg-white text-tec-text border border-slate-200 font-bold px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors text-center">
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="w-1/2 bg-tec-primary text-white font-bold px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Creando…' : 'Crear cartera'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
