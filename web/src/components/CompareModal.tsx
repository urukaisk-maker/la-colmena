'use client';

import { useEffect, useRef, useState } from 'react';
import {
  type Proyecto,
  formatNumber,
  formatStars,
  getCategoriaInfo,
  getCliCommand,
  getScoreTier,
} from '@/lib/catalogo';

type CompareModalProps = {
  proyectos: Proyecto[];
  favoritosSet: ReadonlySet<string>;
  shareUrl: string;
  onToggleFavorite: (id: string) => void;
  onRemove: (id: string) => void;
  onSelectProyecto: (proyecto: Proyecto) => void;
  onClose: () => void;
};

export function CompareModal({
  proyectos,
  favoritosSet,
  shareUrl,
  onToggleFavorite,
  onRemove,
  onSelectProyecto,
  onClose,
}: CompareModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [enlaceCopiado, setEnlaceCopiado] = useState(false);

  const maxScore = Math.max(...proyectos.map((p) => p.score));
  const maxStars = Math.max(...proyectos.map((p) => p.estrellas));

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const copiar = async (key: string, texto: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === key ? null : curr));
      }, 1800);
    } catch {
      // Clipboard API no disponible
    }
  };

  const copiarEnlace = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setEnlaceCopiado(true);
      window.setTimeout(() => setEnlaceCopiado(false), 1800);
    } catch {
      // Clipboard API no disponible
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal modal-compare"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-compare-titulo"
      >
        <div className="modal-header">
          <div>
            <span className="modal-cat-pill">⚖️ Comparativa lado a lado</span>
            <h2 id="modal-compare-titulo" className="modal-title">
              Comparando {proyectos.length} herramientas
            </h2>
          </div>

          <div className="modal-header-actions">
            <button
              type="button"
              className={`header-btn ${enlaceCopiado ? 'btn-copied' : ''}`}
              onClick={copiarEnlace}
            >
              {enlaceCopiado ? '✓ Enlace copiado' : '🔗 Compartir comparativa'}
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Cerrar comparador"
            >
              ✕
            </button>
          </div>
        </div>

        <div
          className={`compare-grid compare-cols-${proyectos.length}`}
          role="region"
          aria-label="Tabla comparativa de herramientas"
        >
          {proyectos.map((p) => {
            const cat = getCategoriaInfo(p.categoria);
            const tier = getScoreTier(p.score);
            const isFav = favoritosSet.has(p.id);
            const isTopScore = p.score === maxScore;
            const isTopStars = p.estrellas === maxStars;
            const cliCmd = getCliCommand(p);

            return (
              <section key={p.id} className="compare-col">
                <div className="compare-col-head">
                  <button
                    type="button"
                    className="compare-col-title"
                    onClick={() => onSelectProyecto(p)}
                    title={`Abrir ficha de ${p.nombre}`}
                  >
                    {p.nombre}
                  </button>
                  <div className="compare-col-head-btns">
                    <button
                      type="button"
                      className={`icon-btn ${isFav ? 'fav-active' : ''}`}
                      onClick={() => onToggleFavorite(p.id)}
                      aria-pressed={isFav}
                      aria-label={
                        isFav
                          ? `Quitar ${p.nombre} de favoritos`
                          : `Añadir ${p.nombre} a favoritos`
                      }
                      title={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                    >
                      {isFav ? '★' : '☆'}
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onRemove(p.id)}
                      aria-label={`Quitar ${p.nombre} de la comparativa`}
                      title="Quitar de la comparativa"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <span className="compare-cat">{cat.etiqueta}</span>

                <p className="compare-desc">{p.descripcion}</p>

                <dl className="compare-metrics">
                  <div className={`compare-metric ${isTopScore ? 'winner' : ''}`}>
                    <dt>
                      Puntuación {isTopScore && <span title="Mejor puntuación">🏆</span>}
                    </dt>
                    <dd>
                      <div className="compare-score-row">
                        <strong className={`score-text-${tier.id}`}>
                          {p.score}/100
                        </strong>
                        <span className={`tier-badge score-${tier.id}`}>
                          {tier.label}
                        </span>
                      </div>
                      <div className="score-bar" aria-hidden="true">
                        <div
                          className={`score-bar-fill score-fill-${tier.id}`}
                          style={{ width: `${Math.min(100, Math.max(0, p.score))}%` }}
                        />
                      </div>
                    </dd>
                  </div>

                  <div className={`compare-metric ${isTopStars ? 'winner' : ''}`}>
                    <dt>
                      Estrellas {isTopStars && <span title="Más estrellas">🏆</span>}
                    </dt>
                    <dd>
                      <strong>⭐ {formatNumber(p.estrellas)}</strong>
                      <span className="compare-sub">
                        {' '}
                        ({formatStars(p.estrellas)})
                      </span>
                    </dd>
                  </div>

                  <div className="compare-metric">
                    <dt>Lenguaje</dt>
                    <dd>{p.lenguaje || '—'}</dd>
                  </div>

                  <div className="compare-metric">
                    <dt>Licencia</dt>
                    <dd>{p.licencia}</dd>
                  </div>

                  <div className="compare-metric">
                    <dt>Demo / Web</dt>
                    <dd>
                      {p.web ? (
                        <a
                          href={p.web}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="compare-inline-link"
                        >
                          Disponible ↗
                        </a>
                      ) : (
                        <span className="compare-sub">Sin enlace</span>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="compare-cli">
                  <code className="compare-cli-code">{cliCmd}</code>
                  <button
                    type="button"
                    className={`cmd-copy-btn ${copiedId === p.id ? 'copied' : ''}`}
                    onClick={() => copiar(p.id, cliCmd)}
                  >
                    {copiedId === p.id ? '✓' : 'Copiar'}
                  </button>
                </div>

                <div className="compare-col-links">
                  {p.url && (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary compare-link-btn"
                    >
                      GitHub ↗
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn-secondary compare-link-btn"
                    onClick={() => onSelectProyecto(p)}
                  >
                    Ver ficha
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
