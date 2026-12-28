import { useMemo } from 'react';

interface EjeXProps {
  rangoTemporal: '1D' | '1S' | '1M' | '1A' | '5A';
  puntos: Array<{ fecha: string }>;
}

/**
 * Eje X dinámico: genera etiquetas de fecha según el horizonte temporal seleccionado.
 * - 1D: horas (00:00, 06:00, 12:00, 18:00)
 * - 1S: días de la semana (Lun, Mar, Mié, ...)
 * - 1M: día-mes del mes (01-01, 08-01, 15-01, 22-01, 29-01)
 * - 1A: meses (Ene, Mar, May, Jul, Sep, Nov)
 * - 5A: años (2022, 2024, 2026)
 */
export function EjeX({ rangoTemporal, puntos }: EjeXProps) {
  const etiquetas = useMemo(() => {
    if (!puntos || puntos.length === 0) return [];

    const total = puntos.length;
    const cantidadEtiquetas = 5;
    const indices: number[] = [];
    for (let i = 0; i < cantidadEtiquetas; i++) {
      indices.push(Math.floor((i * (total - 1)) / (cantidadEtiquetas - 1)));
    }

    return indices.map((idx) => {
      const fecha = new Date(puntos[idx].fecha);
      switch (rangoTemporal) {
        case '1D':
          return fecha.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
          });
        case '1S':
          return fecha.toLocaleDateString('es-ES', { weekday: 'short' });
        case '1M': {
          const dia = String(fecha.getDate()).padStart(2, '0');
          const mes = String(fecha.getMonth() + 1).padStart(2, '0');
          return `${dia}-${mes}`;
        }
        case '1A':
          return fecha.toLocaleDateString('es-ES', { month: 'short' });
        case '5A':
          return fecha.toLocaleDateString('es-ES', { year: 'numeric' });
        default:
          return fecha.toLocaleDateString('es-ES');
      }
    });
  }, [rangoTemporal, puntos]);

  return (
    <div
      className="flex justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-800 font-mono"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
      }}
    >
      {etiquetas.map((etiqueta, i) => (
        <span
          key={i}
          style={{
            flexBasis: `${100 / Math.max(etiquetas.length - 1, 1)}%`,
            textAlign:
              i === 0 ? 'left' : i === etiquetas.length - 1 ? 'right' : 'center',
          }}
        >
          {etiqueta}
        </span>
      ))}
    </div>
  );
}
