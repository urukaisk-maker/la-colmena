'use client';

import { useEffect, useRef, useState } from 'react';
import {
  type Proyecto,
  formatNumber,
  formatStars,
  getCategoriaInfo,
  getGithubSearchUrl,
  getScoreTier,
} from '@/lib/catalogo';

type ProjectModalProps = {
  proyecto: Proyecto;
  relacionados: Proyecto[];
  isFavorite: boolean;
  isCompared: boolean;
  compareFull: boolean;
  shareUrl: string;
  onClose: () => void;
  onSelectProyecto: (proyecto: Proyecto) => void;
  onSelectCategoria: (categoria: string) => void;
  onSelectLenguaje: (lenguaje: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (id: string) => void;
};

export function ProjectModal({
  proyecto,
  relacionados,
  isFavorite,
  isCompared,
  compareFull,
  shareUrl,
  onClose,
  onSelectProyecto,
  onSelectCategoria,
  onSelectLenguaje,
  onToggleFavorite,
  onToggleCompare,
}: ProjectModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [enlaceCopiado, setEnlaceCopiado] = useState(false);

  const categoria = getCategoriaInfo(proyecto.categoria);
  const tier = getScoreTier(proyecto.score);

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

  const copyCommand = async (key: string, command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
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

  const comandos = [
    { key: 'info', label: 'Ver ficha en CLI', cmd: `colmena info ${proyecto.id}` },
    ...(proyecto.url
      ? [
          { key: 'clone', label: 'Clonar con CLI', cmd: `colmena clone ${proyecto.id}` },
          { key: 'git', label: 'Clonar con Git', cmd: `git clone ${proyecto.url}` },
        ]
      : []),
  ];

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-proyecto-titulo"
      >
        <div className="modal-header">
          <div>
            <div className="modal-pills">
              <button
                type="button"
                className="modal-cat-pill"
                onClick={() => {
                  onSelectCategoria(proyecto.categoria);
                  onClose();
                }}
              >
                {categoria.etiqueta}
              </button>
              {proyecto.lenguaje && (
                <button
                  type="button"
                  className="modal-lang-pill"
                  onClick={() => {
                    onSelectLenguaje(proyecto.lenguaje!);
                    onClose();
                  }}
                >
                  💻 {proyecto.lenguaje}
                </button>
              )}
            </div>
            <h2 id="modal-proyecto-titulo" className="modal-title">
              {proyecto.nombre}
            </h2>
          </div>

          <div className="modal-header-actions">
            <button
              type="button"
              className={`icon-btn ${isFavorite ? 'fav-active' : ''}`}
              onClick={() => onToggleFavorite(proyecto.id)}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'
              }
              title={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            >
              {isFavorite ? '★' : '☆'}
            </button>

            <button
              type="button"
              className={`icon-btn ${isCompared ? 'compare-active' : ''}`}
              disabled={!isCompared && compareFull}
              onClick={() => onToggleCompare(proyecto.id)}
              aria-pressed={isCompared}
              aria-label={
                isCompared
                  ? 'Quitar del comparador'
                  : 'Añadir al comparador'
              }
              title={
                isCompared
                  ? 'Quitar del comparador'
                  : compareFull
                    ? 'Máximo 3 herramientas en el comparador'
                    : 'Añadir al comparador'
              }
            >
              ⚖️
            </button>

            <button
              type="button"
              className={`icon-btn ${enlaceCopiado ? 'btn-copied' : ''}`}
              onClick={copiarEnlace}
              aria-label="Copiar enlace directo a este proyecto"
              title={enlaceCopiado ? 'Enlace copiado' : 'Copiar enlace directo'}
            >
              {enlaceCopiado ? '✓' : '🔗'}
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Cerrar detalle del proyecto"
            >
              ✕
            </button>
          </div>
        </div>

        <p className="modal-desc">{proyecto.descripcion}</p>

        <div className="modal-metrics">
          <div className="metric-box">
            <span className="metric-label">Puntuación</span>
            <div className="metric-score-row">
              <strong className={`metric-value score-text-${tier.id}`}>
                {proyecto.score}
                <span className="metric-max">/100</span>
              </strong>
              <span className={`tier-badge score-${tier.id}`}>{tier.label}</span>
            </div>
            <div className="score-bar" aria-hidden="true">
              <div
                className={`score-bar-fill score-fill-${tier.id}`}
                style={{ width: `${Math.min(100, Math.max(0, proyecto.score))}%` }}
              />
            </div>
          </div>

          <div className="metric-box">
            <span className="metric-label">Estrellas GitHub</span>
            <strong className="metric-value">
              ⭐ {formatNumber(proyecto.estrellas)}
            </strong>
            <span className="metric-sub">({formatStars(proyecto.estrellas)})</span>
          </div>

          <div className="metric-box">
            <span className="metric-label">Licencia</span>
            <strong className="metric-value">{proyecto.licencia}</strong>
            <span className="metric-sub">ID: {proyecto.id}</span>
          </div>
        </div>

        <div className="modal-section">
          <h3 className="modal-section-title">Comandos rápidos</h3>
          <div className="cmd-list">
            {comandos.map(({ key, label, cmd }) => (
              <div key={key} className="cmd-row">
                <div className="cmd-info">
                  <span className="cmd-label">{label}</span>
                  <code className="cmd-code">{cmd}</code>
                </div>
                <button
                  type="button"
                  className={`cmd-copy-btn ${copiedKey === key ? 'copied' : ''}`}
                  onClick={() => copyCommand(key, cmd)}
                >
                  {copiedKey === key ? '✓ Copiado' : 'Copiar'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-cta-row">
          {proyecto.url ? (
            <a
              href={proyecto.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Abrir repositorio en GitHub ↗
            </a>
          ) : (
            <a
              href={getGithubSearchUrl(proyecto.nombre)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Buscar «{proyecto.nombre}» en GitHub ↗
            </a>
          )}

          {proyecto.web && (
            <a
              href={proyecto.web}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              🌐 Abrir demo / web ↗
            </a>
          )}

          <button type="button" className="btn-secondary" onClick={onClose}>
            Cerrar
          </button>
        </div>

        {relacionados.length > 0 && (
          <div className="modal-section modal-related">
            <h3 className="modal-section-title">
              Más en {categoria.nombre}
            </h3>
            <div className="related-grid">
              {relacionados.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  className="related-item"
                  onClick={() => onSelectProyecto(rel)}
                >
                  <div className="related-top">
                    <span className="related-name">{rel.nombre}</span>
                    <span className="related-score">{rel.score}</span>
                  </div>
                  <span className="related-meta">
                    ⭐ {formatStars(rel.estrellas)} · {rel.lenguaje || rel.licencia}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
