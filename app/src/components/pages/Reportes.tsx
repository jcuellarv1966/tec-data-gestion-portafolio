import { useState, useCallback } from 'react';
import { supabase } from '../../lib/supabase.js';
import { Download, FileText, Shield, Clock } from 'lucide-react';

interface ReporteGenerado {
  nombre: string;
  formato: 'PDF' | 'CSV';
  fecha: string;
  tamaño: string;
  estado: 'Listo' | 'Error';
  url: string | null;
}


/**
 * Genera un archivo CSV a partir de datos de Supabase y lo descarga.
 * Soporta tres tipos: portfolios, holdings y transactions.
 */
function descargarCSV(nombreArchivo: string, filas: Record<string, any>[]): void {
  if (filas.length === 0) {
    alert('No hay datos para exportar.');
    return;
  }

  const encabezados = Object.keys(filas[0]);
  const lineasCSV = [
    encabezados.join(','),
    ...filas.map((fila) =>
      encabezados
        .map((h) => {
          const valor = fila[h];
          const texto = valor === null || valor === undefined ? '' : String(valor);
          // Escapar comillas y comas
          return texto.includes(',') || texto.includes('"') || texto.includes('\n')
            ? `"${texto.replace(/"/g, '""')}"`
            : texto;
        })
        .join(',')
    ),
  ];

  const contenido = lineasCSV.join('\n');
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement('a');
  enlace.setAttribute('href', url);
  enlace.setAttribute('download', nombreArchivo);
  enlace.style.visibility = 'hidden';
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

/**
 * Genera un documento HTML simple para impresión/PDF y lo abre en una ventana
 * de impresión para que el usuario lo guarde como PDF.
 */
function generarPDFImprimible(
  titulo: string,
  subtitulo: string,
  columnas: string[],
  filas: Record<string, any>[]
): void {
  const fecha = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const filasHTML = filas
    .map(
      (fila) => `
      <tr>
        ${columnas
          .map((col) => `<td class="border border-slate-200 px-3 py-2 text-sm">${fila[col] ?? ''}</td>`)
          .join('')
      }
      </tr>
    `
    )
    .join('');

  const encabezadosHTML = columnas
    .map((col) => `<th class="border border-slate-200 px-3 py-2 text-xs font-semibold text-tec-muted uppercase">${col}</th>`)
    .join('');

  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>${titulo}</title>
      <style>
        body { font-family: system-ui, -apple-system, sans-serif; font-size: 12px; color: #1f2937; }
        h1 { font-size: 18px; font-weight: 700; margin: 0 0 4px 0; color: #0f172a; }
        h2 { font-size: 12px; font-weight: 600; margin: 0 0 16px 0; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th { background: #f8fafc; text-align: left; }
        td { font-size: 11px; }
        .footer { margin-top: 24px; font-size: 9px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 8px; }
      </style>
    </head>
    <body>
      <h1>${titulo}</h1>
      <h2>${subtitulo} · ${fecha}</h2>
      <table>
        <thead><tr>${encabezadosHTML}</tr></thead>
        <tbody>${filasHTML}</tbody>
      </table>
      <div class="footer">Tec Data · Gestión Integral de Activos Financieros · Reporte generado desde Supabase · UTC</div>
    </body>
    </html>
  `;

  const ventana = window.open('', '_blank', 'width=900,height=700');
  if (!ventana) {
    alert('No se pudo abrir la ventana de impresión. Bloqueador de pop-ups detectado.');
    return;
  }
  ventana.document.write(html);
  ventana.document.close();
  ventana.focus();
  setTimeout(() => {
    ventana.print();
    ventana.close();
  }, 500);
}

export default function Reportes() {
  const [tipoReporte, setTipoReporte] = useState<'cartera' | 'movimientos' | 'auditoria'>('cartera');
  const [formato, setFormato] = useState<'PDF' | 'CSV'>('PDF');
  const [fechaDesde, setFechaDesde] = useState<string>('');
  const [fechaHasta, setFechaHasta] = useState<string>('');
  const [reporteListo, setReporteListo] = useState<ReporteGenerado | null>(null);
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const etiquetas = {
    cartera: { nombre: 'Estado de cartera', archivo: 'estado-cartera' },
    movimientos: { nombre: 'Movimientos', archivo: 'movimientos' },
    auditoria: { nombre: 'Auditoría de accesos', archivo: 'auditoria-accesos' },
  };

  const generarReporte = useCallback(async () => {
    setGenerando(true);
    setError(null);

    try {
      const hoy = new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      const nombreArchivo = `${etiquetas[tipoReporte].archivo}-${hoy}`;

      if (formato === 'CSV') {
        let filas: Record<string, any>[] = [];

        if (tipoReporte === 'cartera') {
          const { data, error: err } = await supabase
            .from('portfolios')
            .select('id, nombre, valor_actual, rentabilidad, objetivo, benchmark, horizonte, creado_en');
          if (err) throw err;
          filas = data || [];
        } else if (tipoReporte === 'movimientos') {
          let consulta = supabase
            .from('transactions')
            .select('id, portfolio_id, asset_id, tipo, cantidad, precio, valor, estado, fecha')
            .order('fecha', { ascending: false });

          if (fechaDesde) {
            consulta = consulta.gte('fecha', `${fechaDesde}T00:00:00.000Z`);
          }
          if (fechaHasta) {
            consulta = consulta.lte('fecha', `${fechaHasta}T23:59:59.999Z`);
          }

          const { data, error: err } = await consulta;
          if (err) throw err;
          filas = data || [];
        } else {
          // auditoría
          const { data, error: err } = await supabase
            .from('audit_log')
            .select('*')
            .order('creado_en', { ascending: false })
            .limit(500);
          if (err) throw err;
          filas = data || [];
        }

        descargarCSV(`${nombreArchivo}.csv`, filas);
        setReporteListo({
          nombre: `${etiquetas[tipoReporte].nombre} — ${hoy}`,
          formato: 'CSV',
          fecha: hoy,
          tamaño: `${filas.length} filas`,
          estado: 'Listo',
          url: null,
        });
      } else {
        // PDF: abrir ventana de impresión con datos de Supabase
        let filas: Record<string, any>[] = [];
        let columnas: string[];

        if (tipoReporte === 'cartera') {
          const { data, error: err } = await supabase
            .from('portfolios')
            .select('id, nombre, valor_actual, rentabilidad, objetivo, benchmark, horizonte');
          if (err) throw err;
          filas = data || [];
          columnas = ['id', 'nombre', 'valor_actual', 'rentabilidad', 'objetivo', 'benchmark', 'horizonte'];
        } else if (tipoReporte === 'movimientos') {
          let consulta = supabase
            .from('transactions')
            .select('tipo, cantidad, precio, valor, estado, fecha')
            .order('fecha', { ascending: false });

          if (fechaDesde) {
            consulta = consulta.gte('fecha', `${fechaDesde}T00:00:00.000Z`);
          }
          if (fechaHasta) {
            consulta = consulta.lte('fecha', `${fechaHasta}T23:59:59.999Z`);
          }

          const { data, error: err } = await consulta;
          if (err) throw err;
          filas = data || [];
          columnas = ['tipo', 'cantidad', 'precio', 'valor', 'estado', 'fecha'];
        } else {
          const { data, error: err } = await supabase
            .from('audit_log')
            .select('*')
            .order('creado_en', { ascending: false })
            .limit(200);
          if (err) throw err;
          filas = data || [];
          columnas = Object.keys(filas[0] ?? {});
        }

        generarPDFImprimible(
          etiquetas[tipoReporte].nombre,
          `Reporte ${formato === 'PDF' ? 'PDF' : 'PDF'} · ${filas.length} registros`,
          columnas,
          filas
        );

        setReporteListo({
          nombre: `${etiquetas[tipoReporte].nombre} — ${hoy}`,
          formato: 'PDF',
          fecha: hoy,
          tamaño: `${filas.length} registros`,
          estado: 'Listo',
          url: null,
        });
      }
    } catch (err: any) {
      setError(err.message || 'Error generando el reporte');
    } finally {
      setGenerando(false);
    }
  }, [tipoReporte, formato, fechaDesde, fechaHasta]);

  const columnasPorTipo: Record<string, string[]> = {
    cartera: ['ID', 'Nombre', 'Valor actual', 'Rentabilidad', 'Objetivo', 'Benchmark', 'Horizonte', 'Creado en'],
    movimientos: ['ID', 'Cartera', 'Activo', 'Tipo', 'Cantidad', 'Precio', 'Valor', 'Estado', 'Fecha'],
    auditoria: ['Actor', 'Acción', 'Tabla', 'Fecha'],
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-tec-text">Reportes</h1>
          <p className="text-tec-muted text-sm">Generación de reportes PDF y CSV desde Supabase</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={generarReporte}
            disabled={generando}
            className={`bg-tec-primary text-white font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Download size={16} />
            {generando ? 'Generando…' : 'Generar reporte'}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <Clock size={18} className="text-rose-700" aria-hidden="true" /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-4">Configurar reporte</h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Tipo de reporte</label>
                  <div className="flex gap-2">
                    {(['cartera', 'movimientos', 'auditoria'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setTipoReporte(t)}
                        className={`px-3 py-2 text-xs font-medium rounded-xl border transition-all ${
                          tipoReporte === t
                            ? 'bg-tec-primary text-white border-tec-primary'
                            : 'bg-white border-slate-200 text-tec-text hover:bg-slate-50'
                        }`}
                      >
                        {etiquetas[t].nombre}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Formato</label>
                  <div className="flex gap-2">
                    {(['PDF', 'CSV'] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setFormato(f)}
                        className={`px-3 py-2 text-xs font-medium rounded-xl border transition-all ${
                          formato === f
                            ? 'bg-tec-primary text-white border-tec-primary'
                            : 'bg-white border-slate-200 text-tec-text hover:bg-slate-50'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                {tipoReporte === 'movimientos' && (
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Filtro de fecha</label>
                    <div className="flex gap-2">
                      <input
                        type="date"
                        value={fechaDesde}
                        onChange={(e) => setFechaDesde(e.target.value)}
                        aria-label="Fecha desde"
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                      />
                      <input
                        type="date"
                        value={fechaHasta}
                        onChange={(e) => setFechaHasta(e.target.value)}
                        aria-label="Fecha hasta"
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-tec-primary focus:border-transparent outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex justify-between mb-2">
                  <span className="text-xs font-semibold text-tec-muted uppercase tracking-wider">Columnas incluidas</span>
                  <span className="text-xs text-tec-muted">Columnas desde Supabase</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {columnasPorTipo[tipoReporte].map((col) => (
                    <span key={col} className="px-2 py-1 text-xs bg-white border border-slate-200 rounded-lg text-tec-muted">
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-tec-muted uppercase tracking-wider mb-4">Último reporte generado</h3>
              {reporteListo ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-tec-success-l border border-tec-success/20 rounded-xl">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-tec-text">{reporteListo.nombre}</p>
                      <p className="text-xs text-tec-muted">{reporteListo.formato} · {reporteListo.fecha}</p>
                    </div>
                    <span className="text-xs font-bold text-tec-success">{reporteListo.estado}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-tec-muted">
                    <Shield size={14} className="text-tec-primary" />
                    <span>Datos obtenidos desde Supabase</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 text-tec-muted text-sm">
                  <FileText size={24} className="mx-auto mb-2 opacity-50" />
                  <p>No se ha generado ningún reporte aún.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
