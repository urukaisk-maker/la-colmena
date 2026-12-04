'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type OrdenCampo,
  type Proyecto,
  computeCatalogStats,
  filterAndSortProyectos,
  formatStars,
  getCategoriaInfo,
  getCliCommand,
  getLanguagesWithCounts,
  getLicensesWithCounts,
  matchesBaseFilters,
} from '@/lib/catalogo';
import {
  addFavorites,
  clearFavorites,
  toggleFavorite,
  useFavorites,
} from '@/lib/favoritesStore';
import {
  DEFAULT_URL_STATE,
  type HubUrlState,
  buildShareUrl,
  parseUrlState,
  replaceUrlState,
  useUrlSearch,
} from '@/lib/urlState';
import { ProjectCard } from '@/components/ProjectCard';
import { ProjectModal } from '@/components/ProjectModal';
import { CompareTray } from '@/components/CompareTray';
import { CompareModal } from '@/components/CompareModal';
import { InsightsPanel } from '@/components/InsightsPanel';
import { StackBuilder } from '@/components/StackBuilder';

type ColmenaHubProps = {
  proyectos: Proyecto[];
};

const ORDEN_LABELS: Record<OrdenCampo, string> = {
  score: 'Puntuación',
  estrellas: 'Estrellas',
  nombre: 'Nombre',
};

export function ColmenaHub({ proyectos }: ColmenaHubProps) {
  const [mostrarSubir, setMostrarSubir] = useState(false);
  const [enlaceVistaCopiado, setEnlaceVistaCopiado] = useState(false);
  const [favsCliCopiados, setFavsCliCopiados] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const favoritos = useFavorites();
  const favoritosSet = useMemo(() => new Set(favoritos), [favoritos]);

  const stats = useMemo(() => computeCatalogStats(proyectos), [proyectos]);
  const licencias = useMemo(() => getLicensesWithCounts(proyectos), [proyectos]);
  const lenguajes = useMemo(() => getLanguagesWithCounts(proyectos), [proyectos]);

  const proyectosById = useMemo(
    () => new Map(proyectos.map((p) => [p.id, p])),
    [proyectos]
  );

  const validSets = useMemo(() => {
    const ids = new Set(proyectos.map((p) => p.id));
    const cats = new Set(proyectos.map((p) => p.categoria));
    const lics = new Set(proyectos.map((p) => p.licencia));
    const langs = new Set(
      proyectos.map((p) => p.lenguaje).filter((l): l is string => Boolean(l))
    );
    return { ids, cats, lics, langs };
  }, [proyectos]);

  const rawSearch = useUrlSearch();
  const urlState = useMemo(
    () =>
      parseUrlState(
        rawSearch,
        validSets.ids,
        validSets.cats,
        validSets.lics,
        validSets.langs
      ),
    [rawSearch, validSets]
  );

  const {
    vista,
    stackId,
    busqueda,
    categoria,
    licencia,
    lenguaje,
    soloConWeb,
    soloFavoritos,
    orden,
    direccion,
    proyectoId,
    compararIds,
    comparadorAbierto,
  } = urlState;

  const patchState = useCallback(
    (patch: Partial<HubUrlState>) => {
      replaceUrlState({ ...urlState, ...patch });
    },
    [urlState]
  );

  const proyectoActivo = proyectoId ? proyectosById.get(proyectoId) ?? null : null;

  const proyectosComparados = useMemo(
    () =>
      compararIds
        .map((id) => proyectosById.get(id))
        .filter((p): p is Proyecto => Boolean(p)),
    [compararIds, proyectosById]
  );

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
      if (
        matchesBaseFilters(p, {
          busqueda,
          licencia,
          lenguaje,
          soloConWeb,
          soloFavoritos,
          favoritosSet,
        })
      ) {
        counts[p.categoria] = (counts[p.categoria] || 0) + 1;
        totalFiltrado += 1;
      }
    }
    return { counts, totalFiltrado };
  }, [
    proyectos,
    busqueda,
    licencia,
    lenguaje,
    soloConWeb,
    soloFavoritos,
    favoritosSet,
  ]);

  const lista = useMemo(
    () =>
      filterAndSortProyectos(proyectos, {
        busqueda,
        categoria,
        licencia,
        lenguaje,
        soloConWeb,
        soloFavoritos,
        favoritosSet,
        orden,
        direccion,
      }),
    [
      proyectos,
      busqueda,
      categoria,
      licencia,
      lenguaje,
      soloConWeb,
      soloFavoritos,
      favoritosSet,
      orden,
      direccion,
    ]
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
    busqueda.trim() || categoria || licencia || lenguaje || soloConWeb || soloFavoritos
  );

  const limpiarFiltros = useCallback(() => {
    patchState({
      busqueda: '',
      categoria: null,
      licencia: null,
      lenguaje: null,
      soloConWeb: false,
      soloFavoritos: false,
    });
  }, [patchState]);

  const handleSortClick = (campo: OrdenCampo) => {
    if (orden === campo) {
      patchState({ direccion: direccion === 'desc' ? 'asc' : 'desc' });
    } else {
      patchState({
        orden: campo,
        direccion: campo === 'nombre' ? 'asc' : 'desc',
      });
    }
  };

  const handleToggleCompare = useCallback(
    (id: string) => {
      if (compararIds.includes(id)) {
        const nextIds = compararIds.filter((x) => x !== id);
        patchState({
          compararIds: nextIds,
          comparadorAbierto: comparadorAbierto && nextIds.length >= 2,
        });
      } else if (compararIds.length < 3) {
        patchState({
          compararIds: [...compararIds, id],
          comparadorAbierto: false,
        });
      }
    },
    [compararIds, comparadorAbierto, patchState]
  );

  const abrirAleatorio = () => {
    const pool = lista.length > 0 ? lista : proyectos;
    if (pool.length === 0) return;
    const candidatos =
      proyectoActivo && pool.length > 1
        ? pool.filter((p) => p.id !== proyectoActivo.id)
        : pool;
    const elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
    patchState({ proyectoId: elegido.id, comparadorAbierto: false });
  };

  const copiarEnlaceVista = async () => {
    try {
      await navigator.clipboard.writeText(buildShareUrl(urlState));
      setEnlaceVistaCopiado(true);
      window.setTimeout(() => setEnlaceVistaCopiado(false), 1800);
    } catch {
      // Clipboard API no disponible
    }
  };

  const copiarComandosFavoritos = async () => {
    const favProjects = proyectos.filter((p) => favoritosSet.has(p.id));
    if (favProjects.length === 0) return;
    const script = favProjects.map((p) => getCliCommand(p)).join('\n');
    try {
      await navigator.clipboard.writeText(script);
      setFavsCliCopiados(true);
      window.setTimeout(() => setFavsCliCopiados(false), 2000);
    } catch {
      // Clipboard API no disponible
    }
  };

  const modalAbierto = Boolean(proyectoActivo || comparadorAbierto);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (modalAbierto) return;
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
          patchState({ busqueda: '' });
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
  }, [busqueda, modalAbierto, patchState]);

  const compareShareUrl = buildShareUrl({
    ...DEFAULT_URL_STATE,
    compararIds,
    comparadorAbierto: true,
  });

  const projectShareUrl = proyectoActivo
    ? buildShareUrl({ ...DEFAULT_URL_STATE, proyectoId: proyectoActivo.id })
    : '';

  const stackShareUrl = buildShareUrl({
    ...DEFAULT_URL_STATE,
    vista: 'stacks',
    stackId: stackId ?? 'vibe-coding',
  });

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
            <nav className="view-switch" aria-label="Cambiar vista">
              <button
                type="button"
                className={`view-tab ${vista === 'catalogo' ? 'activo' : ''}`}
                aria-pressed={vista === 'catalogo'}
                onClick={() => patchState({ vista: 'catalogo' })}
              >
                🐝 Catálogo
              </button>
              <button
                type="button"
                className={`view-tab ${vista === 'stacks' ? 'activo' : ''}`}
                aria-pressed={vista === 'stacks'}
                onClick={() => patchState({ vista: 'stacks' })}
              >
                🧭 Stacks
              </button>
              <button
                type="button"
                className={`view-tab ${vista === 'insights' ? 'activo' : ''}`}
                aria-pressed={vista === 'insights'}
                onClick={() => patchState({ vista: 'insights' })}
              >
                📊 Insights
              </button>
            </nav>

            <button
              type="button"
              className={`header-btn header-btn-ghost ${
                soloFavoritos && vista === 'catalogo'
                  ? 'btn-fav-header-active'
                  : ''
              }`}
              aria-pressed={soloFavoritos && vista === 'catalogo'}
              onClick={() =>
                patchState({
                  vista: 'catalogo',
                  soloFavoritos:
                    vista !== 'catalogo' ? true : !soloFavoritos,
                })
              }
              title="Ver tus herramientas guardadas en favoritos"
            >
              ★ Favoritos ({favoritos.length})
            </button>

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

      <main className={`main ${proyectosComparados.length > 0 ? 'has-tray' : ''}`}>
        {vista === 'stacks' ? (
          <StackBuilder
            proyectos={proyectos}
            activeStackId={stackId}
            favoritosSet={favoritosSet}
            shareUrl={stackShareUrl}
            onSelectStackId={(id) =>
              patchState({ vista: 'stacks', stackId: id })
            }
            onSelectProyecto={(proj) =>
              patchState({ proyectoId: proj.id, comparadorAbierto: false })
            }
            onSaveStackFavorites={(ids) => addFavorites(ids)}
            onCompareStack={(ids) =>
              patchState({
                compararIds: ids.slice(0, 3),
                comparadorAbierto: true,
                proyectoId: null,
              })
            }
            onBackToCatalog={() => patchState({ vista: 'catalogo' })}
          />
        ) : vista === 'insights' ? (
          <InsightsPanel
            proyectos={proyectos}
            onFilterCategoria={(cat) =>
              patchState({
                vista: 'catalogo',
                busqueda: '',
                categoria: cat,
                lenguaje: null,
                licencia: null,
                soloConWeb: false,
                soloFavoritos: false,
              })
            }
            onFilterLenguaje={(lang) =>
              patchState({
                vista: 'catalogo',
                busqueda: '',
                categoria: null,
                lenguaje: lang,
                licencia: null,
                soloConWeb: false,
                soloFavoritos: false,
              })
            }
            onFilterLicencia={(lic) =>
              patchState({
                vista: 'catalogo',
                busqueda: '',
                categoria: null,
                lenguaje: null,
                licencia: lic,
                soloConWeb: false,
                soloFavoritos: false,
              })
            }
            onSelectProyecto={(proj) =>
              patchState({ proyectoId: proj.id, comparadorAbierto: false })
            }
            onCompareTop={(ids) =>
              patchState({
                compararIds: ids.slice(0, 3),
                comparadorAbierto: true,
                proyectoId: null,
              })
            }
            onBackToCatalog={() => patchState({ vista: 'catalogo' })}
          />
        ) : (
          <>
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
              onChange={(e) => patchState({ busqueda: e.target.value })}
            />
            {busqueda ? (
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  patchState({ busqueda: '' });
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
              onClick={() => patchState({ categoria: null })}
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
                  onClick={() => patchState({ categoria: isActive ? null : cat })}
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
                onChange={(e) => patchState({ lenguaje: e.target.value || null })}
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
                onChange={(e) => patchState({ licencia: e.target.value || null })}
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
                onClick={() => patchState({ soloConWeb: !soloConWeb })}
              >
                🌐 Con demo/web ({stats.conWeb})
              </button>

              <button
                type="button"
                className={`filter-toggle ${soloFavoritos ? 'activo' : ''}`}
                aria-pressed={soloFavoritos}
                onClick={() => patchState({ soloFavoritos: !soloFavoritos })}
              >
                ★ Solo favoritos ({favoritos.length})
              </button>
            </div>
          </div>
        </section>

        <div className="results-bar">
          <p className="contador" aria-live="polite">
            {lista.length === stats.total
              ? `${lista.length} herramientas`
              : `Mostrando ${lista.length} de ${stats.total} herramientas`}
            {soloFavoritos && (
              <span className="active-cat-hint">
                {' '}
                · <strong>★ Favoritos</strong>
              </span>
            )}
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

          <div className="results-actions">
            {soloFavoritos && favoritos.length > 0 && (
              <>
                <button
                  type="button"
                  className={`clear-filters-btn ${favsCliCopiados ? 'btn-copied' : ''}`}
                  onClick={copiarComandosFavoritos}
                  title="Copiar todos los comandos colmena clone de tus favoritos"
                >
                  {favsCliCopiados
                    ? '✓ Comandos copiados'
                    : '📋 Copiar CLI de favoritos'}
                </button>
                <button
                  type="button"
                  className="clear-filters-btn"
                  onClick={clearFavorites}
                  title="Vaciar lista de favoritos"
                >
                  Vaciar favoritos
                </button>
              </>
            )}

            <button
              type="button"
              className={`clear-filters-btn ${enlaceVistaCopiado ? 'btn-copied' : ''}`}
              onClick={copiarEnlaceVista}
              title="Copiar URL con los filtros actuales"
            >
              {enlaceVistaCopiado ? '✓ Enlace copiado' : '🔗 Compartir vista'}
            </button>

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
        </div>

        <section aria-labelledby="catalogo-heading">
          <h2 id="catalogo-heading" className="sr-only">
            Catálogo de herramientas
          </h2>

          {lista.length === 0 ? (
            <div className="vacio">
              <p className="vacio-emoji" aria-hidden="true">
                {soloFavoritos && favoritos.length === 0 ? '⭐' : '🐝'}
              </p>
              <p className="vacio-title">
                {soloFavoritos && favoritos.length === 0
                  ? 'Aún no tienes herramientas en favoritos'
                  : 'Sin resultados con los filtros actuales'}
              </p>
              <p className="vacio-sub">
                {soloFavoritos && favoritos.length === 0
                  ? 'Pulsa ☆ en cualquier tarjeta para guardarla aquí y tenerla siempre a mano.'
                  : busqueda.trim()
                    ? `No se encontraron coincidencias para «${busqueda.trim()}».`
                    : 'Prueba ajustando la categoría, el lenguaje o la licencia.'}
              </p>
              <button
                type="button"
                className="btn-primary vacio-btn"
                onClick={limpiarFiltros}
              >
                {soloFavoritos && favoritos.length === 0
                  ? 'Explorar catálogo completo'
                  : 'Restablecer filtros'}
              </button>
            </div>
          ) : (
            <div className="grid">
              {lista.map((p) => (
                <ProjectCard
                  key={p.id}
                  proyecto={p}
                  isFavorite={favoritosSet.has(p.id)}
                  isCompared={compararIds.includes(p.id)}
                  compareFull={compararIds.length >= 3}
                  onSelect={(proj) =>
                    patchState({ proyectoId: proj.id, comparadorAbierto: false })
                  }
                  onSelectCategoria={(cat) => patchState({ categoria: cat })}
                  onSelectLenguaje={(lang) => patchState({ lenguaje: lang })}
                  onToggleFavorite={toggleFavorite}
                  onToggleCompare={handleToggleCompare}
                />
              ))}
            </div>
          )}
        </section>
          </>
        )}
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

      <CompareTray
        proyectos={proyectosComparados}
        onRemove={(id) => handleToggleCompare(id)}
        onClear={() => patchState({ compararIds: [], comparadorAbierto: false })}
        onOpenCompare={() =>
          patchState({ comparadorAbierto: true, proyectoId: null })
        }
      />

      {mostrarSubir && (
        <button
          type="button"
          className={`back-to-top ${
            proyectosComparados.length > 0 ? 'back-to-top-lifted' : ''
          }`}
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
          isFavorite={favoritosSet.has(proyectoActivo.id)}
          isCompared={compararIds.includes(proyectoActivo.id)}
          compareFull={compararIds.length >= 3}
          shareUrl={projectShareUrl}
          onClose={() => patchState({ proyectoId: null })}
          onSelectProyecto={(proj) => patchState({ proyectoId: proj.id })}
          onSelectCategoria={(cat) =>
            patchState({ vista: 'catalogo', categoria: cat })
          }
          onSelectLenguaje={(lang) =>
            patchState({ vista: 'catalogo', lenguaje: lang })
          }
          onToggleFavorite={toggleFavorite}
          onToggleCompare={handleToggleCompare}
        />
      )}

      {comparadorAbierto && proyectosComparados.length >= 2 && (
        <CompareModal
          proyectos={proyectosComparados}
          favoritosSet={favoritosSet}
          shareUrl={compareShareUrl}
          onToggleFavorite={toggleFavorite}
          onRemove={(id) => handleToggleCompare(id)}
          onSelectProyecto={(proj) =>
            patchState({ proyectoId: proj.id, comparadorAbierto: false })
          }
          onClose={() => patchState({ comparadorAbierto: false })}
        />
      )}
    </>
  );
}
