import { useMemo } from 'react';

interface EjeYProps {
  min: number;
  max: number;
  cantidadEtiquetas?: number;
}

/**
 * Eje Y dinámico: genera etiquetas de precio en escala US$ según el rango de la serie.
 * Formato: US$ 1.234,56 (es-ES con separadores de miles y dos decimales).
 * Los valores se ordenan de mayor a menor para que, renderizados de arriba a abajo,
 * queden ascendentes de abajo hacia arriba (máximo arriba, mínimo abajo).
 */
export function EjeY({ min, max, cantidadEtiquetas = 5 }: EjeYProps) {
  const etiquetas = useMemo(() => {
    const rango = max - min || 1;
    const valores: number[] = [];
    for (let i = 0; i < cantidadEtiquetas; i++) {
      const valor = min + (rango * i) / (cantidadEtiquetas - 1);
      valores.push(valor);
    }

    // Invertir: de mayor a menor para que se rendericen arriba->abajo
    return valores
      .reverse()
      .map((valor) => {
        const f = valor.toLocaleString('es-ES', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
        return `US$ ${f}`;
      });
  }, [min, max, cantidadEtiquetas]);

  return (
    <div
      className="flex flex-col justify-between text-[10px] text-slate-400 font-mono"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        width: '56px',
      }}
    >
      {etiquetas.map((etiqueta, i) => (
        <span
          key={i}
          style={{
            textAlign: 'right',
            display: 'block',
            whiteSpace: 'nowrap',
          }}
        >
          {etiqueta}
        </span>
      ))}
    </div>
  );
}
