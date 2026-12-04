export type Proyecto = {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  score: number;
  estrellas: number;
  licencia: string;
  url?: string;
  lenguaje?: string;
  web?: string;
};

export type OrdenCampo = 'score' | 'estrellas' | 'nombre';

export type ScoreTier = {
  id: 'elite' | 'destacado' | 'solido' | 'emergente';
  label: string;
};

export type CategoriaInfo = {
  id: string;
  emoji: string;
  nombre: string;
  etiqueta: string;
};

const CATEGORIAS_MAP: Record<string, Omit<CategoriaInfo, 'id' | 'etiqueta'>> = {
  skills: { emoji: '🧩', nombre: 'Habilidades' },
  'coding-agents': { emoji: '🤖', nombre: 'Agentes codificantes' },
  mcp: { emoji: '🔌', nombre: 'Servidores MCP' },
  'mcp-chat': { emoji: '💬', nombre: 'MCP chat apps' },
  chat: { emoji: '💬', nombre: 'Apps de chat' },
  rag: { emoji: '📚', nombre: 'RAG y búsqueda' },
  agents: { emoji: '🧠', nombre: 'Agentes' },
  'agent-ui': { emoji: '🖥️', nombre: 'Agent UI' },
  voice: { emoji: '🎙️', nombre: 'Voz y tiempo real' },
  saas: { emoji: '💳', nombre: 'SaaS' },
  'app-builder': { emoji: '🏗️', nombre: 'App builders' },
  editors: { emoji: '✏️', nombre: 'Editores' },
  cloud: { emoji: '☁️', nombre: 'Cloud' },
  'ai-api': { emoji: '⚙️', nombre: 'AI API' },
  mobile: { emoji: '📱', nombre: 'Móvil y extensiones' },
  'code-review': { emoji: '🧪', nombre: 'Code review' },
  'design-to-code': { emoji: '🎨', nombre: 'Design to code' },
  backends: { emoji: '🗄️', nombre: 'Backends' },
  deploy: { emoji: '🚀', nombre: 'Deploy' },
};

export function getCategoriaInfo(categoriaId: string): CategoriaInfo {
  const found = CATEGORIAS_MAP[categoriaId];
  if (found) {
    return {
      id: categoriaId,
      emoji: found.emoji,
      nombre: found.nombre,
      etiqueta: `${found.emoji} ${found.nombre}`,
    };
  }
  return {
    id: categoriaId,
    emoji: '📦',
    nombre: categoriaId,
    etiqueta: `📦 ${categoriaId}`,
  };
}

export function formatStars(n: number): string {
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (n >= 10_000) {
    return `${Math.round(n / 1000)}k`;
  }
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(n);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('es-ES').format(n);
}

export function getScoreTier(score: number): ScoreTier {
  if (score >= 80) return { id: 'elite', label: 'Imprescindible' };
  if (score >= 60) return { id: 'destacado', label: 'Destacado' };
  if (score >= 40) return { id: 'solido', label: 'Sólido' };
  return { id: 'emergente', label: 'Emergente' };
}

export function getGithubSearchUrl(nombre: string): string {
  return `https://github.com/search?q=${encodeURIComponent(nombre)}&type=repositories`;
}

export function getCliCommand(proyecto: Proyecto): string {
  return proyecto.url ? `colmena clone ${proyecto.id}` : `colmena info ${proyecto.id}`;
}

export type FiltrosCatalogo = {
  busqueda: string;
  categoria: string | null;
  licencia: string | null;
  lenguaje: string | null;
  soloConWeb: boolean;
  soloFavoritos?: boolean;
  favoritosSet?: ReadonlySet<string>;
  orden: OrdenCampo;
  direccion: 'asc' | 'desc';
};

export function matchesBaseFilters(
  proyecto: Proyecto,
  filtros: Pick<
    FiltrosCatalogo,
    | 'busqueda'
    | 'licencia'
    | 'lenguaje'
    | 'soloConWeb'
    | 'soloFavoritos'
    | 'favoritosSet'
  >
): boolean {
  if (filtros.soloFavoritos && !filtros.favoritosSet?.has(proyecto.id)) {
    return false;
  }
  if (filtros.soloConWeb && !proyecto.web) return false;
  if (filtros.licencia && proyecto.licencia !== filtros.licencia) return false;
  if (filtros.lenguaje && proyecto.lenguaje !== filtros.lenguaje) return false;

  const q = filtros.busqueda.trim().toLowerCase();
  if (!q) return true;

  const catInfo = getCategoriaInfo(proyecto.categoria);
  return (
    proyecto.nombre.toLowerCase().includes(q) ||
    proyecto.descripcion.toLowerCase().includes(q) ||
    proyecto.categoria.toLowerCase().includes(q) ||
    catInfo.nombre.toLowerCase().includes(q) ||
    proyecto.licencia.toLowerCase().includes(q) ||
    Boolean(proyecto.lenguaje && proyecto.lenguaje.toLowerCase().includes(q))
  );
}

export function filterAndSortProyectos(
  proyectos: Proyecto[],
  filtros: FiltrosCatalogo
): Proyecto[] {
  const filtrados = proyectos.filter((p) => {
    if (filtros.categoria && p.categoria !== filtros.categoria) return false;
    return matchesBaseFilters(p, filtros);
  });

  const factor = filtros.direccion === 'asc' ? 1 : -1;

  return filtrados.sort((a, b) => {
    if (filtros.orden === 'score') {
      if (a.score !== b.score) return (a.score - b.score) * factor;
      return (a.estrellas - b.estrellas) * factor;
    }
    if (filtros.orden === 'estrellas') {
      if (a.estrellas !== b.estrellas) return (a.estrellas - b.estrellas) * factor;
      return (a.score - b.score) * factor;
    }
    return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }) * factor;
  });
}

export function computeCatalogStats(proyectos: Proyecto[]) {
  const categorias = new Set<string>();
  let totalEstrellas = 0;
  let sumaScores = 0;
  let conUrl = 0;
  let conWeb = 0;

  for (const p of proyectos) {
    categorias.add(p.categoria);
    totalEstrellas += p.estrellas;
    sumaScores += p.score;
    if (p.url) conUrl += 1;
    if (p.web) conWeb += 1;
  }

  return {
    total: proyectos.length,
    categorias: categorias.size,
    totalEstrellas,
    mediaScore: proyectos.length ? Math.round(sumaScores / proyectos.length) : 0,
    conUrl,
    conWeb,
  };
}

export function getLicensesWithCounts(proyectos: Proyecto[]): Array<[string, number]> {
  const counts: Record<string, number> = {};
  for (const p of proyectos) {
    counts[p.licencia] = (counts[p.licencia] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

export function getLanguagesWithCounts(proyectos: Proyecto[]): Array<[string, number]> {
  const counts: Record<string, number> = {};
  for (const p of proyectos) {
    if (p.lenguaje) {
      counts[p.lenguaje] = (counts[p.lenguaje] || 0) + 1;
    }
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}
