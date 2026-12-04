'use client';

import { useMemo, useState } from 'react';
import {
  type Proyecto,
  formatNumber,
  formatStars,
  getCategoriaInfo,
  getScoreTier,
} from '@/lib/catalogo';
import { computeInsights } from '@/lib/insights';

type InsightsPanelProps = {
  proyectos: Proyecto[];
  onFilterCategoria: (categoria: string) => void;
  onFilterLenguaje: (lenguaje: string) => void;
  onFilterLicencia: (licencia: string) => void;
  onSelectProyecto: (proyecto: Proyecto) => void;
  onCompareTop: (ids: string[]) => void;
  onBackToCatalog: () => void;
};

type CategoryMetric = 'count' | 'stars' | 'score';

const MEDALS = ['🥇', '🥈', '🥉'];

export function InsightsPanel({
  proyectos,
  onFilterCategoria,
  onFilterLenguaje,
  onFilterLicencia,
  onSelectProyecto,
  onCompareTop,
  onBackToCatalog,
}: InsightsPanelProps) {
  const [catMetric, setCatMetric] = useState<CategoryMetric>('count');
  const [showAllLangs, setShowAllLangs] = useState(false);

  const insights = useMemo(() => computeInsights(proyectos), [proyectos]);

  const sortedCategories = useMemo(() => {
    const copy = [...insights.categories];
    if (catMetric === 'stars') {
      copy.sort((a, b) => b.totalStars - a.totalStars);
    } else if (catMetric === 'score') {
      copy.sort((a, b) => b.avgScore - a.avgScore || b.count - a.count);
    } else {
      copy.sort((a, b) => b.count - a.count || b.totalStars - a.totalStars);
    }
    return copy;
  }, [insights.categories, catMetric]);

  const maxCatValue = useMemo(() => {
    if (sortedCategories.length === 0) return 1;
    if (catMetric === 'stars') {
      return Math.max(...sortedCategories.map((c) => c.totalStars), 1);
    }
    if (catMetric === 'score') return 100;
    return Math.max(...sortedCategories.map((c) => c.count), 1);
  }, [sortedCategories, catMetric]);

  const visibleLanguages = showAllLangs
    ? insights.languages
    : insights.languages.slice(0, 8);
  const maxLangCount = insights.languages[0]?.count ?? 1;

  // Segmentos SVG para el gráfico donut de licencias
  const donutRadius = 64;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutSegments = useMemo(() => {
    const result: Array<{
      licencia: string;
      color: string;
      length: number;
      offset: number;
    }> = [];
    let accumulated = 0;
    for (const lic of insights.licenses) {
      const ratio = insights.total > 0 ? lic.count / insights.total : 0;
      const length = ratio * donutCircumference;
      result.push({
        licencia: lic.licencia,
        color: lic.color,
        length,
        offset: -accumulated,
      });
      accumulated += length;
    }
    return result;
  }, [insights.licenses, insights.total, donutCircumference]);

  const maxTopStars = insights.topByStars[0]?.estrellas ?? 1;

  return (
    <div className="insights">
      <div className="insights-intro">
        <div>
          <h2 className="insights-heading">📊 Insights del catálogo</h2>
          <p className="insights-subtitle">
            Pulsa cualquier barra, lenguaje o licencia para filtrar directamente en el catálogo.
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

      {/* KPIs principales */}
      <section className="insights-kpis" aria-label="Indicadores clave">
        <div className="kpi-card">
          <span className="kpi-label">Catálogo total</span>
          <strong className="kpi-value">{insights.total}</strong>
          <span className="kpi-sub">
            en {insights.categoriasTotal} categorías
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Estrellas acumuladas</span>
          <strong className="kpi-value">
            ⭐ {formatStars(insights.totalStars)}
          </strong>
          <span className="kpi-sub">
            media {formatStars(insights.avgStars)} · mediana{' '}
            {formatStars(insights.medianStars)}
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Puntuación media</span>
          <strong className="kpi-value">
            {insights.avgScore}
            <span className="kpi-max">/100</span>
          </strong>
          <span className="kpi-sub">máxima {insights.maxScore}/100</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Cobertura de enlaces</span>
          <strong className="kpi-value">
            {insights.conUrl}/{insights.total}
          </strong>
          <span className="kpi-sub">
            {insights.conWeb} con demo/web ({insights.pctWeb}%)
          </span>
        </div>
      </section>

      {/* Distribución por nivel de puntuación */}
      <section className="insight-card" aria-labelledby="tiers-title">
        <div className="insight-card-head">
          <div>
            <h3 id="tiers-title" className="insight-card-title">
              Distribución por puntuación
            </h3>
            <p className="insight-card-sub">
              Cómo se reparten las {insights.total} herramientas por tramo de score
            </p>
          </div>
        </div>

        <div
          className="tier-stacked-bar"
          role="img"
          aria-label="Barra proporcional de tramos de puntuación"
        >
          {insights.tiers.map((t) => (
            <div
              key={t.id}
              className={`tier-segment score-fill-${t.id}`}
              style={{ width: `${(t.count / Math.max(insights.total, 1)) * 100}%` }}
              title={`${t.label} (${t.range}): ${t.count} herramientas (${t.pct}%)`}
            />
          ))}
        </div>

        <div className="tier-grid">
          {insights.tiers.map((t) => (
            <div key={t.id} className="tier-stat">
              <div className="tier-stat-top">
                <span className={`tier-dot score-fill-${t.id}`} aria-hidden="true" />
                <span className="tier-stat-name">{t.label}</span>
                <span className="tier-stat-range">{t.range}</span>
              </div>
              <div className="tier-stat-nums">
                <strong>{t.count}</strong>
                <span>{t.pct}%</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Grid principal: Categorías vs Lenguajes + Licencias */}
      <div className="insights-two-col">
        {/* Categorías */}
        <section className="insight-card" aria-labelledby="cats-chart-title">
          <div className="insight-card-head">
            <div>
              <h3 id="cats-chart-title" className="insight-card-title">
                Categorías ({insights.categoriasTotal})
              </h3>
              <p className="insight-card-sub">
                Haz clic en una categoría para explorar sus proyectos
              </p>
            </div>

            <div className="metric-tabs" role="group" aria-label="Métrica de categorías">
              {(
                [
                  ['count', 'Proyectos'],
                  ['stars', 'Estrellas'],
                  ['score', 'Score'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`metric-tab ${catMetric === key ? 'activo' : ''}`}
                  aria-pressed={catMetric === key}
                  onClick={() => setCatMetric(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bar-list">
            {sortedCategories.map((c) => {
              const rawVal =
                catMetric === 'stars'
                  ? c.totalStars
                  : catMetric === 'score'
                    ? c.avgScore
                    : c.count;
              const widthPct = Math.max(4, Math.round((rawVal / maxCatValue) * 100));
              const formattedVal =
                catMetric === 'stars'
                  ? `⭐ ${formatStars(c.totalStars)}`
                  : catMetric === 'score'
                    ? `${c.avgScore}/100`
                    : `${c.count}`;

              return (
                <button
                  key={c.id}
                  type="button"
                  className="bar-row"
                  onClick={() => onFilterCategoria(c.id)}
                  title={`Filtrar por ${c.nombre} · Líder: ${c.topProyecto.nombre} (${c.topProyecto.score})`}
                >
                  <div className="bar-row-meta">
                    <span className="bar-row-label">{c.etiqueta}</span>
                    <span className="bar-row-val">{formattedVal}</span>
                  </div>
                  <div className="bar-track" aria-hidden="true">
                    <div
                      className="bar-fill bar-fill-amber"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Columna derecha: Lenguajes + Licencias */}
        <div className="insights-right-stack">
          {/* Lenguajes */}
          <section className="insight-card" aria-labelledby="langs-chart-title">
            <div className="insight-card-head">
              <div>
                <h3 id="langs-chart-title" className="insight-card-title">
                  Lenguajes de programación
                </h3>
                <p className="insight-card-sub">
                  Haz clic en un lenguaje para filtrar el catálogo
                </p>
              </div>
              {insights.languages.length > 8 && (
                <button
                  type="button"
                  className="clear-filters-btn"
                  onClick={() => setShowAllLangs((v) => !v)}
                >
                  {showAllLangs
                    ? 'Ver top 8'
                    : `Ver todos (${insights.languages.length})`}
                </button>
              )}
            </div>

            <div className="bar-list">
              {visibleLanguages.map((lang) => {
                const widthPct = Math.max(
                  4,
                  Math.round((lang.count / maxLangCount) * 100)
                );
                return (
                  <button
                    key={lang.lenguaje}
                    type="button"
                    className="bar-row"
                    onClick={() => onFilterLenguaje(lang.lenguaje)}
                    title={`Filtrar por ${lang.lenguaje} · ⭐ ${formatStars(lang.totalStars)}`}
                  >
                    <div className="bar-row-meta">
                      <span className="bar-row-label">{lang.lenguaje}</span>
                      <span className="bar-row-val">
                        {lang.count}{' '}
                        <span className="bar-row-sub">
                          ({lang.pct}% · ⭐ {formatStars(lang.totalStars)})
                        </span>
                      </span>
                    </div>
                    <div className="bar-track" aria-hidden="true">
                      <div
                        className="bar-fill bar-fill-emerald"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Licencias (Donut SVG) */}
          <section className="insight-card" aria-labelledby="lic-chart-title">
            <div className="insight-card-head">
              <div>
                <h3 id="lic-chart-title" className="insight-card-title">
                  Licencias open-source
                </h3>
                <p className="insight-card-sub">
                  Distribución legal de los {insights.total} proyectos
                </p>
              </div>
            </div>

            <div className="donut-layout">
              <div className="donut-wrap">
                <svg
                  viewBox="0 0 180 180"
                  className="donut-svg"
                  role="img"
                  aria-label="Gráfico circular de licencias"
                >
                  <circle
                    cx="90"
                    cy="90"
                    r={donutRadius}
                    fill="none"
                    stroke="#262626"
                    strokeWidth="20"
                  />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.licencia}
                      cx="90"
                      cy="90"
                      r={donutRadius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="20"
                      strokeDasharray={`${seg.length} ${donutCircumference}`}
                      strokeDashoffset={seg.offset}
                      transform="rotate(-90 90 90)"
                    />
                  ))}
                </svg>
                <div className="donut-center">
                  <strong>{insights.licenses.length}</strong>
                  <span>licencias</span>
                </div>
              </div>

              <div className="donut-legend">
                {insights.licenses.map((lic) => (
                  <button
                    key={lic.licencia}
                    type="button"
                    className="legend-row"
                    onClick={() => onFilterLicencia(lic.licencia)}
                    title={`Filtrar por licencia ${lic.licencia}`}
                  >
                    <span className="legend-left">
                      <span
                        className="legend-dot"
                        style={{ backgroundColor: lic.color }}
                        aria-hidden="true"
                      />
                      <span className="legend-name">{lic.licencia}</span>
                    </span>
                    <span className="legend-val">
                      <strong>{lic.count}</strong> ({lic.pct}%)
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Leaderboards Top 10 */}
      <div className="insights-two-col">
        <section className="insight-card" aria-labelledby="top-score-title">
          <div className="insight-card-head">
            <div>
              <h3 id="top-score-title" className="insight-card-title">
                🏆 Top 10 por puntuación
              </h3>
              <p className="insight-card-sub">
                Las herramientas mejor valoradas del catálogo
              </p>
            </div>
            <button
              type="button"
              className="header-btn"
              onClick={() =>
                onCompareTop(insights.topByScore.slice(0, 3).map((p) => p.id))
              }
            >
              ⚖️ Comparar Top 3
            </button>
          </div>

          <ol className="leader-list">
            {insights.topByScore.map((p, idx) => {
              const tier = getScoreTier(p.score);
              const cat = getCategoriaInfo(p.categoria);
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    className="leader-row"
                    onClick={() => onSelectProyecto(p)}
                  >
                    <span className="leader-rank">
                      {MEDALS[idx] ?? `#${idx + 1}`}
                    </span>
                    <div className="leader-info">
                      <div className="leader-top">
                        <span className="leader-name">{p.nombre}</span>
                        <span className={`card-score score-${tier.id}`}>
                          {p.score}
                        </span>
                      </div>
                      <span className="leader-meta">
                        {cat.etiqueta}
                        {p.lenguaje ? ` · ${p.lenguaje}` : ''} · ⭐{' '}
                        {formatStars(p.estrellas)}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="insight-card" aria-labelledby="top-stars-title">
          <div className="insight-card-head">
            <div>
              <h3 id="top-stars-title" className="insight-card-title">
                ⭐ Top 10 por estrellas
              </h3>
              <p className="insight-card-sub">
                Los proyectos más populares en GitHub
              </p>
            </div>
            <button
              type="button"
              className="header-btn"
              onClick={() =>
                onCompareTop(insights.topByStars.slice(0, 3).map((p) => p.id))
              }
            >
              ⚖️ Comparar Top 3
            </button>
          </div>

          <ol className="leader-list">
            {insights.topByStars.map((p, idx) => {
              const cat = getCategoriaInfo(p.categoria);
              const barPct = Math.max(
                6,
                Math.round((p.estrellas / maxTopStars) * 100)
              );
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    className="leader-row"
                    onClick={() => onSelectProyecto(p)}
                  >
                    <span className="leader-rank">
                      {MEDALS[idx] ?? `#${idx + 1}`}
                    </span>
                    <div className="leader-info">
                      <div className="leader-top">
                        <span className="leader-name">{p.nombre}</span>
                        <span
                          className="leader-stars"
                          title={`${formatNumber(p.estrellas)} estrellas`}
                        >
                          ⭐ {formatStars(p.estrellas)}
                        </span>
                      </div>
                      <div className="leader-bar-wrap">
                        <span className="leader-meta">
                          {cat.emoji} {cat.nombre}
                          {p.lenguaje ? ` · ${p.lenguaje}` : ''}
                        </span>
                        <div className="leader-mini-track" aria-hidden="true">
                          <div
                            className="leader-mini-fill"
                            style={{ width: `${barPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
