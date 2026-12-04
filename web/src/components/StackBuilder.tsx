'use client';

import { useMemo, useState } from 'react';
import {
  type Proyecto,
  formatStars,
  getCategoriaInfo,
  getScoreTier,
} from '@/lib/catalogo';
import { STACK_RECIPES, buildStack } from '@/lib/stacks';

type StackBuilderProps = {
  proyectos: Proyecto[];
  activeStackId: string | null;
  favoritosSet: ReadonlySet<string>;
  shareUrl: string;
  onSelectStackId: (id: string) => void;
  onSelectProyecto: (proyecto: Proyecto) => void;
  onSaveStackFavorites: (ids: string[]) => void;
  onCompareStack: (ids: string[]) => void;
  onBackToCatalog: () => void;
};

const LANG_PREFS = [
  { id: null, label: 'Cualquier lenguaje' },
  { id: 'TypeScript', label: 'TypeScript' },
  { id: 'Python', label: 'Python' },
  { id: 'Go', label: 'Go' },
] as const;

export function StackBuilder({
  proyectos,
  activeStackId,
  favoritosSet,
  shareUrl,
  onSelectStackId,
  onSelectProyecto,
  onSaveStackFavorites,
  onCompareStack,
  onBackToCatalog,
}: StackBuilderProps) {
  const currentId = activeStackId ?? STACK_RECIPES[0].id;

  const [langPref, setLangPref] = useState<string | null>(null);
  const [soloMit, setSoloMit] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [scriptMode, setScriptMode] = useState<'cli' | 'git'>('cli');
  const [copiedScript, setCopiedScript] = useState(false);
  const [savedFavs, setSavedFavs] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const stack = useMemo(
    () => buildStack(proyectos, currentId, { lenguaje: langPref, soloMit }),
    [proyectos, currentId, langPref, soloMit]
  );

  const resolvedSlots = useMemo(() => {
    return stack.slots.map((slot, idx) => {
      const key = `${stack.id}:${idx}`;
      const overrideId = overrides[key];
      const allOptions = [slot.recomendado, ...slot.alternativas];
      const elegido =
        allOptions.find((p) => p.id === overrideId) ?? slot.recomendado;
      const alternativas = allOptions.filter((p) => p.id !== elegido.id);
      return {
        ...slot,
        elegido,
        alternativas,
        key,
      };
    });
  }, [stack, overrides]);

  const seleccionados = useMemo(
    () => resolvedSlots.map((s) => s.elegido),
    [resolvedSlots]
  );

  const mediaScore = useMemo(() => {
    if (seleccionados.length === 0) return 0;
    return Math.round(
      seleccionados.reduce((acc, p) => acc + p.score, 0) / seleccionados.length
    );
  }, [seleccionados]);

  const totalEstrellas = useMemo(
    () => seleccionados.reduce((acc, p) => acc + p.estrellas, 0),
    [seleccionados]
  );

  const cloneScript = useMemo(() => {
    if (scriptMode === 'git') {
      return seleccionados
        .filter((p) => p.url)
        .map((p) => `git clone ${p.url}`)
        .join('\n');
    }
    return seleccionados.map((p) => `colmena clone ${p.id}`).join('\n');
  }, [seleccionados, scriptMode]);

  const todosEnFavoritos =
    seleccionados.length > 0 &&
    seleccionados.every((p) => favoritosSet.has(p.id));

  const clearCurrentOverrides = () => {
    setOverrides((prev) => {
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith(`${stack.id}:`)) next[k] = v;
      }
      return next;
    });
  };

  const copiarScript = async () => {
    try {
      await navigator.clipboard.writeText(cloneScript);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 1800);
    } catch {
      // Clipboard API no disponible
    }
  };

  const guardarStackEnFavoritos = () => {
    onSaveStackFavorites(seleccionados.map((p) => p.id));
    setSavedFavs(true);
    window.setTimeout(() => setSavedFavs(false), 1800);
  };

  const copiarEnlace = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard API no disponible
    }
  };

  return (
    <div className="stacks">
      <div className="insights-intro">
        <div>
          <h2 className="insights-heading">🧭 Recomendador de Stack</h2>
          <p className="insights-subtitle">
            Elige qué vas a construir, ajusta tus preferencias y llévate un pack listo para clonar.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={onBackToCatalog}
        >
          ← Volver al catálogo
        </button>
      </div>

      {/* Selector de objetivo (6 stacks) */}
      <section aria-label="Elige tu objetivo">
        <div className="stack-picker-grid">
          {STACK_RECIPES.map((recipe) => {
            const active = recipe.id === stack.id;
            return (
              <button
                key={recipe.id}
                type="button"
                className={`stack-goal-card ${active ? 'activo' : ''}`}
                aria-pressed={active}
                onClick={() => onSelectStackId(recipe.id)}
              >
                <div className="stack-goal-top">
                  <span className="stack-goal-emoji" aria-hidden="true">
                    {recipe.emoji}
                  </span>
                  <span className="stack-goal-badge">{recipe.nivel}</span>
                </div>
                <strong className="stack-goal-title">{recipe.nombre}</strong>
                <span className="stack-goal-desc">{recipe.resumen}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Preferencias */}
      <section className="stack-prefs" aria-label="Preferencias del stack">
        <div className="stack-prefs-group">
          <span className="orden-label">Priorizar lenguaje:</span>
          {LANG_PREFS.map((opt) => {
            const active = langPref === opt.id;
            return (
              <button
                key={opt.label}
                type="button"
                className={`orden-btn ${active ? 'activo' : ''}`}
                aria-pressed={active}
                onClick={() => {
                  setLangPref(opt.id);
                  clearCurrentOverrides();
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={`filter-toggle ${soloMit ? 'activo' : ''}`}
          aria-pressed={soloMit}
          onClick={() => {
            setSoloMit((v) => !v);
            clearCurrentOverrides();
          }}
        >
          📜 Priorizar licencia MIT
        </button>
      </section>

      {/* Cabecera del stack armado */}
      <section className="stack-summary-card" aria-label="Resumen del stack seleccionado">
        <div className="stack-summary-head">
          <div>
            <span className="modal-cat-pill">
              {stack.emoji} {stack.nivel}
            </span>
            <h3 className="stack-summary-title">{stack.nombre}</h3>
            <p className="stack-summary-desc">{stack.resumen}</p>
          </div>

          <div className="stack-summary-metrics">
            <div className="stack-mini-metric">
              <span>Score medio</span>
              <strong>{mediaScore}/100</strong>
            </div>
            <div className="stack-mini-metric">
              <span>Estrellas</span>
              <strong>⭐ {formatStars(totalEstrellas)}</strong>
            </div>
            <div className="stack-mini-metric">
              <span>Capas</span>
              <strong>{resolvedSlots.length}</strong>
            </div>
          </div>
        </div>

        <div className="stack-summary-actions">
          <button
            type="button"
            className={`btn-primary ${copiedScript ? 'btn-copied' : ''}`}
            onClick={copiarScript}
          >
            {copiedScript ? '✓ Comandos copiados' : '📋 Copiar comandos de clonado'}
          </button>

          <button
            type="button"
            className={`btn-secondary ${savedFavs || todosEnFavoritos ? 'fav-active' : ''}`}
            onClick={guardarStackEnFavoritos}
          >
            {savedFavs
              ? '✓ Guardado en favoritos'
              : todosEnFavoritos
                ? '★ Stack en favoritos'
                : '☆ Guardar stack en favoritos'}
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() =>
              onCompareStack(seleccionados.slice(0, 3).map((p) => p.id))
            }
          >
            ⚖️ Comparar top 3 del stack
          </button>

          <button
            type="button"
            className={`btn-secondary ${copiedLink ? 'btn-copied' : ''}`}
            onClick={copiarEnlace}
          >
            {copiedLink ? '✓ Enlace copiado' : '🔗 Compartir stack'}
          </button>
        </div>
      </section>

      {/* Capas del stack */}
      <section className="stack-slots-grid" aria-label="Capas recomendadas del stack">
        {resolvedSlots.map((slot, idx) => {
          const p = slot.elegido;
          const tier = getScoreTier(p.score);
          const cat = getCategoriaInfo(p.categoria);

          return (
            <article key={slot.key} className="stack-slot-card">
              <div className="stack-slot-head">
                <span className="stack-step">{idx + 1}</span>
                <div>
                  <h4 className="stack-slot-rol">{slot.rol}</h4>
                  <p className="stack-slot-razon">{slot.razon}</p>
                </div>
              </div>

              <div className="stack-tool-box">
                <div className="stack-tool-top">
                  <button
                    type="button"
                    className="stack-tool-name"
                    onClick={() => onSelectProyecto(p)}
                  >
                    {p.nombre}
                  </button>
                  <span className={`card-score score-${tier.id}`}>
                    {p.score}
                  </span>
                </div>

                <p className="stack-tool-desc">{p.descripcion}</p>

                <div className="stack-tool-meta">
                  <span>⭐ {formatStars(p.estrellas)}</span>
                  {p.lenguaje && (
                    <>
                      <span className="sep">·</span>
                      <span>{p.lenguaje}</span>
                    </>
                  )}
                  <span className="sep">·</span>
                  <span>{p.licencia}</span>
                  <span className="sep">·</span>
                  <span>{cat.etiqueta}</span>
                </div>

                <div className="stack-tool-links">
                  <button
                    type="button"
                    className="card-action-btn"
                    onClick={() => onSelectProyecto(p)}
                  >
                    Ver ficha
                  </button>
                  {p.web && (
                    <a
                      href={p.web}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-action-btn"
                    >
                      Web ↗
                    </a>
                  )}
                  {p.url && (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-action-link"
                    >
                      Repo ↗
                    </a>
                  )}
                </div>
              </div>

              {slot.alternativas.length > 0 && (
                <div className="stack-swaps">
                  <span className="stack-swaps-label">Cambiar por:</span>
                  <div className="stack-swaps-list">
                    {slot.alternativas.map((alt) => (
                      <button
                        key={alt.id}
                        type="button"
                        className="stack-swap-pill"
                        onClick={() =>
                          setOverrides((prev) => ({ ...prev, [slot.key]: alt.id }))
                        }
                        title={`${alt.nombre} · Score ${alt.score} · ${alt.lenguaje || alt.licencia}`}
                      >
                        {alt.nombre}
                        <span className="stack-swap-meta">
                          {alt.score}
                          {alt.lenguaje ? ` · ${alt.lenguaje}` : ''}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Bloque de script listo para copiar */}
      <section className="insight-card" aria-labelledby="stack-script-title">
        <div className="insight-card-head">
          <div>
            <h3 id="stack-script-title" className="insight-card-title">
              📥 Script listo para tu terminal
            </h3>
            <p className="insight-card-sub">
              También disponible desde el CLI con{' '}
              <code>colmena stack {stack.id}</code>
            </p>
          </div>

          <div className="metric-tabs" role="group" aria-label="Formato del script">
            <button
              type="button"
              className={`metric-tab ${scriptMode === 'cli' ? 'activo' : ''}`}
              aria-pressed={scriptMode === 'cli'}
              onClick={() => setScriptMode('cli')}
            >
              colmena CLI
            </button>
            <button
              type="button"
              className={`metric-tab ${scriptMode === 'git' ? 'activo' : ''}`}
              aria-pressed={scriptMode === 'git'}
              onClick={() => setScriptMode('git')}
            >
              git clone
            </button>
          </div>
        </div>

        <div className="stack-script-box">
          <pre className="stack-script-pre">
            <code>{cloneScript}</code>
          </pre>
          <button
            type="button"
            className={`cmd-copy-btn ${copiedScript ? 'copied' : ''}`}
            onClick={copiarScript}
          >
            {copiedScript ? '✓ Copiado' : 'Copiar'}
          </button>
        </div>
      </section>
    </div>
  );
}
