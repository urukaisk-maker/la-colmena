'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type OrdenCampo,
  type Proyecto,
  computeCatalogStats,
  filterAndSortProyectos,
  formatStars,
  getCategoriaInfo,
  getLanguagesWithCounts,
  getLicensesWithCounts,
  matchesBaseFilters,
} from '@/lib/catalogo';
import { ProjectCard } from '@/components/ProjectCard';
import { ProjectModal } from '@/components/ProjectModal';

type ColmenaHubProps = {
  proyectos: Proyecto[];
};

const ORDEN_LABELS: Record<OrdenCampo, string> = {
  score: 'Puntuación',
  estrellas: 'Estrellas',
  nombre: 'Nombre',
};

export function ColmenaHub({ proyectos }: ColmenaHubProps) {
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState<string | null>(null);
  const [licencia, setLicencia] = useState<string | null>(null);
  const [lenguaje, setLenguaje] = useState<string | null>(null);
  const [soloConWeb, setSoloConWeb] = useState(false);
  const [orden, setOrden] = useState<OrdenCampo>('score');
  const [direccion, setDireccion] = useState<'asc' | 'desc'>('desc');
  const [proyectoActivo, setProyectoActivo] = useState<Proyecto | null>(null);
  const [mostrarSubir, setMostrarSubir] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => computeCatalogStats(proyectos), [proyectos]);
  const licencias = useMemo(() => getLicensesWithCounts(proyectos), [proyectos]);
  const lenguajes = useMemo(() => getLanguagesWithCounts(proyectos), [proyectos]);

  const categoriasBase = useMemo(() => {
    const totales: Record<string, number> = {};
    for (const p of proyectos) {
      totales[p.categoria] = (totales[p.categoria] || 0) + 1;
    }
    return Object.entries(totales).sort((a, b) => b[1] - a[1]);
  }, [proyectos]);

  const conteosCategoria = useMemo(() => {
    const counts: Record<string, number> = {};
    let totalFiltrado = 0;
    for (const p of proyectos) {
      if (matchesBaseFilters(p, { busqueda, licencia, lenguaje, soloConWeb })) {
        counts[p.categoria] = (counts[p.categoria] || 0) + 1;
        totalFiltrado += 1;
      }
    }
    return { counts, totalFiltrado };
  }, [proyectos, busqueda, licencia, lenguaje, soloConWeb]);

  const lista = useMemo(
    () =>
      filterAndSortProyectos(proyectos, {
        busqueda,
        categoria,
        licencia,
        lenguaje,
        soloConWeb,
        orden,
        direccion,
      }),
    [proyectos, busqueda, categoria, licencia, lenguaje, soloConWeb, orden, direccion]
  );

  const relacionados = useMemo(() => {
    if (!proyectoActivo) return [];
    return proyectos
      .filter(
        (p) =>
          p.categoria === proyectoActivo.categoria && p.id !== proyectoActivo.id
      )
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [proyectos, proyectoActivo]);

  const hayFiltrosActivos = Boolean(
    busqueda.trim() || categoria || licencia || lenguaje || soloConWeb
  );

  const limpiarFiltros = useCallback(() => {
    setBusqueda('');
    setCategoria(null);
    setLicencia(null);
    setLenguaje(null);
    setSoloConWeb(false);
  }, []);

  const handleSortClick = (campo: OrdenCampo) => {
    if (orden === campo) {
      setDireccion((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setOrden(campo);
      setDireccion(campo === 'nombre' ? 'asc' : 'desc');
    }
  };

  const abrirAleatorio = () => {
    const pool = lista.length > 0 ? lista : proyectos;
    if (pool.length === 0) return;
    const candidatos =
      proyectoActivo && pool.length > 1
        ? pool.filter((p) => p.id !== proyectoActivo.id)
        : pool;
    const elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
    setProyectoActivo(elegido);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (proyectoActivo) return;
      const target = event.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        event.key === 'Escape' &&
        document.activeElement === searchInputRef.current
      ) {
        if (busqueda) {
          setBusqueda('');
        } else {
          searchInputRef.current?.blur();
        }
      }
    };

    const handleScroll = () => {
      setMostrarSubir(window.scrollY > 480);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [busqueda, proyectoActivo]);

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <h1>🐝 La Colmena</h1>
            <p>
              {stats.total} herramientas open-source para vibe coding ·{' '}
              {stats.conUrl} repos verificados
            </p>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="header-btn"
              onClick={abrirAleatorio}
              title="Descubrir una herramienta aleatoria"
            >
              🎲 Aleatorio
            </button>
            <a
              href="https://github.com/urukaisk-maker/la-colmena"
              target="_blank"
              rel="noopener noreferrer"
              className="header-btn header-btn-ghost"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      </header>

      <main className="main">
        <section className="stats-bar" aria-label="Resumen del catálogo">
          <div className="stat-item">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Herramientas</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{stats.categorias}</span>
            <span className="stat-label">Categorías</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">
              ⭐ {formatStars(stats.totalEstrellas)}
            </span>
            <span className="stat-label">Estrellas totales</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">
              {stats.conUrl}/{stats.total}
            </span>
            <span className="stat-label">Repos GitHub ({stats.conWeb} con demo)</span>
          </div>
        </section>

        <section className="controls" aria-label="Búsqueda y filtros">
          <div className="search-wrap">
            <span className="search-icon" aria-hidden="true">
              🔍
            </span>
            <label htmlFor="buscador-catalogo" className="sr-only">
              Buscar herramientas por nombre, descripción, categoría, lenguaje o licencia
            </label>
            <input
              ref={searchInputRef}
              id="buscador-catalogo"
              type="search"
              className="buscador"
              placeholder="Buscar por nombre, descripción, categoría, lenguaje o licencia..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {busqueda ? (
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  setBusqueda('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Limpiar búsqueda"
              >
                ✕
              </button>
            ) : (
              <kbd className="search-kbd" aria-hidden="true">
                /
              </kbd>
            )}
          </div>

          <div className="chips" role="group" aria-label="Filtrar por categoría">
            <button
              type="button"
              className={`chip ${categoria === null ? 'activo' : ''}`}
              aria-pressed={categoria === null}
              onClick={() => setCategoria(null)}
            >
              Todas ({conteosCategoria.totalFiltrado})
            </button>
            {categoriasBase.map(([cat]) => {
              const info = getCategoriaInfo(cat);
              const count = conteosCategoria.counts[cat] || 0;
              const isActive = categoria === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${isActive ? 'activo' : ''} ${
                    count === 0 && !isActive ? 'chip-empty' : ''
                  }`}
                  aria-pressed={isActive}
                  onClick={() => setCategoria(isActive ? null : cat)}
                >
                  {info.etiqueta} ({count})
                </button>
              );
            })}
          </div>

          <div className="toolbar">
            <div className="orden" role="group" aria-label="Ordenar resultados">
              <span className="orden-label">Ordenar:</span>
              {(['score', 'estrellas', 'nombre'] as const).map((campo) => {
                const activo = orden === campo;
                return (
                  <button
                    key={campo}
                    type="button"
                    className={`orden-btn ${activo ? 'activo' : ''}`}
                    aria-pressed={activo}
                    onClick={() => handleSortClick(campo)}
                  >
                    {ORDEN_LABELS[campo]}
                    {activo && (
                      <span className="sort-dir" aria-hidden="true">
                        {direccion === 'desc' ? ' ↓' : ' ↑'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="extra-filters">
              <label htmlFor="filtro-lenguaje" className="sr-only">
                Filtrar por lenguaje
              </label>
              <select
                id="filtro-lenguaje"
                className="filter-select"
                value={lenguaje ?? ''}
                onChange={(e) => setLenguaje(e.target.value || null)}
              >
                <option value="">Todos los lenguajes</option>
                {lenguajes.map(([lang, n]) => (
                  <option key={lang} value={lang}>
                    {lang} ({n})
                  </option>
                ))}
              </select>

              <label htmlFor="filtro-licencia" className="sr-only">
                Filtrar por licencia
              </label>
              <select
                id="filtro-licencia"
                className="filter-select"
                value={licencia ?? ''}
                onChange={(e) => setLicencia(e.target.value || null)}
              >
                <option value="">Todas las licencias</option>
                {licencias.map(([lic, n]) => (
                  <option key={lic} value={lic}>
                    {lic} ({n})
                  </option>
                ))}
              </select>

              <button
                type="button"
                className={`filter-toggle ${soloConWeb ? 'activo' : ''}`}
                aria-pressed={soloConWeb}
                onClick={() => setSoloConWeb((v) => !v)}
              >
                🌐 Con demo/web ({stats.conWeb})
              </button>
            </div>
          </div>
        </section>

        <div className="results-bar">
          <p className="contador" aria-live="polite">
            {lista.length === stats.total
              ? `${lista.length} herramientas`
              : `Mostrando ${lista.length} de ${stats.total} herramientas`}
            {categoria && (
              <span className="active-cat-hint">
                {' '}
                en <strong>{getCategoriaInfo(categoria).nombre}</strong>
              </span>
            )}
            {lenguaje && (
              <span className="active-cat-hint">
                {' '}
                · <strong>{lenguaje}</strong>
              </span>
            )}
          </p>

          {hayFiltrosActivos && (
            <button
              type="button"
              className="clear-filters-btn"
              onClick={limpiarFiltros}
            >
              ✕ Limpiar filtros
            </button>
          )}
        </div>

        <section aria-labelledby="catalogo-heading">
          <h2 id="catalogo-heading" className="sr-only">
            Catálogo de herramientas
          </h2>

          {lista.length === 0 ? (
            <div className="vacio">
              <p className="vacio-emoji" aria-hidden="true">
                🐝
              </p>
              <p className="vacio-title">Sin resultados con los filtros actuales</p>
              {busqueda.trim() && (
                <p className="vacio-sub">
                  No se encontraron coincidencias para &laquo;{busqueda.trim()}&raquo;.
                </p>
              )}
              <button
                type="button"
                className="btn-primary vacio-btn"
                onClick={limpiarFiltros}
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="grid">
              {lista.map((p) => (
                <ProjectCard
                  key={p.id}
                  proyecto={p}
                  onSelect={setProyectoActivo}
                  onSelectCategoria={(cat) => setCategoria(cat)}
                  onSelectLenguaje={(lang) => setLenguaje(lang)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <p>
          Hecho con ☕ y 🐝 por{' '}
          <a
            href="https://silly-boba-dc057e.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Manuel Casimiro Carrasco
          </a>
        </p>
        <p className="footer-sub">
          Proyecto{' '}
          <a
            href="https://rad-dolphin-182dfb.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Urukais Klick
          </a>
          {' · '}
          Datos de{' '}
          <a
            href="https://archestack.github.io/best-of-vibe-coding/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Best of Vibe Coding
          </a>{' '}
          (Archestack, CC BY 4.0)
          {' · '}
          CLI: <code>colmena i</code>
        </p>
      </footer>

      {mostrarSubir && (
        <button
          type="button"
          className="back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Volver arriba"
          title="Volver arriba"
        >
          ↑
        </button>
      )}

      {proyectoActivo && (
        <ProjectModal
          proyecto={proyectoActivo}
          relacionados={relacionados}
          onClose={() => setProyectoActivo(null)}
          onSelectProyecto={setProyectoActivo}
          onSelectCategoria={(cat) => setCategoria(cat)}
          onSelectLenguaje={(lang) => setLenguaje(lang)}
        />
      )}
    </>
  );
}
