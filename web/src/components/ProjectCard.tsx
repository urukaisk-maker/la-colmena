'use client';

import { useState } from 'react';
import {
  type Proyecto,
  formatNumber,
  formatStars,
  getCategoriaInfo,
  getCliCommand,
  getScoreTier,
} from '@/lib/catalogo';

type ProjectCardProps = {
  proyecto: Proyecto;
  isFavorite: boolean;
  isCompared: boolean;
  compareFull: boolean;
  onSelect: (proyecto: Proyecto) => void;
  onSelectCategoria: (categoria: string) => void;
  onSelectLenguaje: (lenguaje: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (id: string) => void;
};

export function ProjectCard({
  proyecto,
  isFavorite,
  isCompared,
  compareFull,
  onSelect,
  onSelectCategoria,
  onSelectLenguaje,
  onToggleFavorite,
  onToggleCompare,
}: ProjectCardProps) {
  const [copiado, setCopiado] = useState(false);
  const categoria = getCategoriaInfo(proyecto.categoria);
  const tier = getScoreTier(proyecto.score);
  const cliCmd = getCliCommand(proyecto);

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(cliCmd);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1800);
    } catch {
      onSelect(proyecto);
    }
  };

  return (
    <article
      className={`card ${proyecto.url ? 'has-url' : ''} ${
        isCompared ? 'card-compared' : ''
      }`}
    >
      <div className="card-top-bar">
        <button
          type="button"
          className="card-body-btn"
          onClick={() => onSelect(proyecto)}
          aria-label={`Ver detalles de ${proyecto.nombre}`}
        >
          <div className="card-header">
            <h3 className="card-titulo">{proyecto.nombre}</h3>
            <span
              className={`card-score score-${tier.id}`}
              title={`Puntuación ${proyecto.score}/100 · ${tier.label}`}
              aria-label={`Puntuación ${proyecto.score} sobre 100`}
            >
              {proyecto.score}
            </span>
          </div>

          <p className="card-desc">{proyecto.descripcion}</p>
        </button>
      </div>

      <div className="card-footer">
        <div className="card-meta">
          <span
            className="meta-stars"
            title={`${formatNumber(proyecto.estrellas)} estrellas en GitHub`}
          >
            ⭐ {formatStars(proyecto.estrellas)}
          </span>
          {proyecto.lenguaje && (
            <>
              <span className="sep" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                className="card-lang-btn"
                onClick={() => onSelectLenguaje(proyecto.lenguaje!)}
                title={`Filtrar por ${proyecto.lenguaje}`}
              >
                {proyecto.lenguaje}
              </button>
            </>
          )}
          <span className="sep" aria-hidden="true">
            ·
          </span>
          <span className="meta-license">{proyecto.licencia}</span>
          <span className="sep" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            className="card-cat-btn"
            onClick={() => onSelectCategoria(proyecto.categoria)}
            title={`Filtrar por ${categoria.nombre}`}
          >
            {categoria.etiqueta}
          </button>
        </div>

        <div className="card-actions">
          <button
            type="button"
            className={`card-icon-btn ${isFavorite ? 'fav-active' : ''}`}
            onClick={() => onToggleFavorite(proyecto.id)}
            aria-pressed={isFavorite}
            aria-label={
              isFavorite
                ? `Quitar ${proyecto.nombre} de favoritos`
                : `Guardar ${proyecto.nombre} en favoritos`
            }
            title={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          >
            {isFavorite ? '★' : '☆'}
          </button>

          <button
            type="button"
            className={`card-icon-btn ${isCompared ? 'compare-active' : ''}`}
            disabled={!isCompared && compareFull}
            onClick={() => onToggleCompare(proyecto.id)}
            aria-pressed={isCompared}
            aria-label={
              isCompared
                ? `Quitar ${proyecto.nombre} del comparador`
                : `Añadir ${proyecto.nombre} al comparador`
            }
            title={
              isCompared
                ? 'Quitar del comparador'
                : compareFull
                  ? 'Máximo 3 herramientas en el comparador'
                  : 'Comparar lado a lado'
            }
          >
            {isCompared ? '✓ ⚖️' : '⚖️'}
          </button>

          <button
            type="button"
            className={`card-action-btn ${copiado ? 'copied' : ''}`}
            onClick={handleCopyCli}
            title={`Copiar comando: ${cliCmd}`}
            aria-label={`Copiar comando ${cliCmd}`}
          >
            {copiado ? '✓' : '$ CLI'}
          </button>

          {proyecto.web && (
            <a
              href={proyecto.web}
              target="_blank"
              rel="noopener noreferrer"
              className="card-action-btn"
              title={`Abrir web/demo de ${proyecto.nombre}`}
            >
              Web ↗
            </a>
          )}

          {proyecto.url ? (
            <a
              href={proyecto.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card-action-link"
              title={`Abrir ${proyecto.nombre} en GitHub`}
            >
              Repo ↗
            </a>
          ) : (
            <button
              type="button"
              className="card-action-btn"
              onClick={() => onSelect(proyecto)}
            >
              Detalle
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
