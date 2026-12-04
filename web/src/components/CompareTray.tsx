'use client';

import type { Proyecto } from '@/lib/catalogo';

type CompareTrayProps = {
  proyectos: Proyecto[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onOpenCompare: () => void;
};

export function CompareTray({
  proyectos,
  onRemove,
  onClear,
  onOpenCompare,
}: CompareTrayProps) {
  if (proyectos.length === 0) return null;

  const puedeComparar = proyectos.length >= 2;

  return (
    <aside
      className="compare-tray"
      aria-label="Herramientas seleccionadas para comparar"
    >
      <div className="compare-tray-inner">
        <div className="compare-tray-items">
          <span className="compare-tray-title">
            ⚖️ Comparador ({proyectos.length}/3)
          </span>

          <div className="compare-pills">
            {proyectos.map((p) => (
              <span key={p.id} className="compare-pill">
                <span className="compare-pill-name">{p.nombre}</span>
                <button
                  type="button"
                  className="compare-pill-remove"
                  onClick={() => onRemove(p.id)}
                  aria-label={`Quitar ${p.nombre} del comparador`}
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="compare-tray-actions">
          <button
            type="button"
            className="btn-secondary compare-clear-btn"
            onClick={onClear}
          >
            Limpiar
          </button>
          <button
            type="button"
            className="btn-primary compare-open-btn"
            disabled={!puedeComparar}
            onClick={onOpenCompare}
            title={
              puedeComparar
                ? 'Abrir comparativa lado a lado'
                : 'Selecciona al menos 2 herramientas para comparar'
            }
          >
            {puedeComparar
              ? `Comparar (${proyectos.length})`
              : 'Elige 1 más…'}
          </button>
        </div>
      </div>
    </aside>
  );
}
