import { useState } from 'react';

interface PuntoVolumen {
  x: number;
  volumen: number;
  fecha: string;
  alcista: boolean;
  precio: number;
}

interface BarrasVolumenProps {
  puntos: PuntoVolumen[];
  volumenMax: number;
  ancho?: number;
  alto?: number;
  colorAlcista?: string;
  colorBajista?: string;
}

/**
 * Barras de volumen (US$) dibujadas en SVG sobre el mismo ancho y coordenadas X
 * del gráfico principal, para quedar alineadas exactamente con el eje X.
 * - Alto fijo configurable; las barras se escalan proporcionalmente al volumen máximo.
 * - Color verde (alcista) / rojo (bajista) según cierre vs apertura del punto.
 * - Tooltip al pasar el mouse: fecha + volumen formateado en US$.
 */
export function BarrasVolumen({
  puntos,
  volumenMax,
  ancho = 500,
  alto = 40,
  colorAlcista = '#10b981',
  colorBajista = '#ef4444',
}: BarrasVolumenProps) {
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [tooltipTexto, setTooltipTexto] = useState('');

  if (!puntos || puntos.length === 0 || !volumenMax || volumenMax <= 0) return null;

  const pasoX = ancho / (puntos.length - 1 || 1);
  const anchoBarra = Math.min(8, Math.max(1, pasoX * 0.75));

  const formatearVolumen = (v: number) => {
    if (v >= 1e9) return `US$ ${(v / 1e9).toFixed(2)}B`;
    if (v >= 1e6) return `US$ ${(v / 1e6).toFixed(2)}M`;
    if (v >= 1e3) return `US$ ${(v / 1e3).toFixed(2)}K`;
    return `US$ ${v.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatoFecha = (fecha: string) => {
    const d = new Date(fecha);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getFullYear()).slice(-2)}`;
  };

  return (
    <div className="relative w-full h-full" onMouseLeave={() => setTooltipVisible(false)}>
      <svg
        className="w-full h-full overflow-visible"
        viewBox={`0 0 ${ancho} ${alto}`}
        preserveAspectRatio="none"
        style={{ display: 'block' }}
      >
        {/* Línea base del eje X */}
        <rect x={0} y={alto - 6} width={ancho} height={6} fill="#0f172a" />
        {puntos.map((p) => {
          const x = p.x;
          const altura = (p.volumen / volumenMax) * (alto - 10);
          const y = alto - 6 - altura;
          const color = p.alcista ? colorAlcista : colorBajista;
          return (
            <g
              key={`vol-${p.fecha}-${x}`}
              onMouseEnter={(e) => {
                setTooltipTexto(`${formatoFecha(p.fecha)} · ${formatearVolumen(p.volumen)}`);
                setTooltipPos({ x: e.clientX + 12, y: e.clientY + 12 });
                setTooltipVisible(true);
              }}
              onMouseLeave={() => setTooltipVisible(false)}
            >
              <rect
                x={x - anchoBarra / 2}
                y={y}
                width={anchoBarra}
                height={Math.max(1, altura)}
                fill={color}
                opacity={0.85}
                rx={1}
              />
            </g>
          );
        })}
      </svg>
      {tooltipVisible && (
        <div
          className="fixed z-50 px-2 py-1 bg-slate-900 border border-slate-600 text-[10px] text-white rounded shadow-lg pointer-events-none whitespace-nowrap"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y,
            transform: 'translate(-50%, -100%)',
          }}
        >
          {tooltipTexto}
        </div>
      )}
    </div>
  );
}
