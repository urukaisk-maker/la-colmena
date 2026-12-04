import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const DATA_PATH = join(__dirname, '..', 'data', 'proyectos.json');
export const PKG_PATH = join(__dirname, '..', 'package.json');

export const CATEGORIAS = {
  skills: '🧩 Habilidades',
  'coding-agents': '🤖 Agentes codificantes',
  mcp: '🔌 Servidores MCP',
  'mcp-chat': '💬 MCP chat apps',
  chat: '💬 Apps de chat',
  rag: '📚 RAG y búsqueda',
  agents: '🧠 Agentes',
  'agent-ui': '🖥️ Agent UI',
  voice: '🎙️ Voz y tiempo real',
  saas: '💳 SaaS',
  'app-builder': '🏗️ App builders',
  editors: '✏️ Editores',
  cloud: '☁️ Cloud',
  'ai-api': '⚙️ AI API',
  mobile: '📱 Móvil y extensiones',
  'code-review': '🧪 Code review',
  'design-to-code': '🎨 Design to code',
  backends: '🗄️ Backends',
  deploy: '🚀 Deploy',
};

export const ORDENES_VALIDOS = ['score', 'estrellas', 'nombre'];

export function cargarVersion() {
  const pkg = JSON.parse(readFileSync(PKG_PATH, 'utf-8'));
  return pkg.version || '0.0.0';
}

export function cargarProyectos(ruta = DATA_PATH) {
  return JSON.parse(readFileSync(ruta, 'utf-8'));
}

export function formatStars(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 10_000) return `${Math.round(n / 1000)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

export function parseTopOption(raw) {
  if (raw === undefined || raw === null) return null;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`El valor de --top debe ser un entero positivo (recibido: "${raw}").`);
  }
  return parsed;
}

export function buscarPorIdONombre(proyectos, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return { proyecto: null, sugerencias: [] };

  const exacto = proyectos.find(
    (p) => p.id.toLowerCase() === q || p.nombre.toLowerCase() === q
  );
  if (exacto) return { proyecto: exacto, sugerencias: [] };

  const sugerencias = proyectos
    .filter(
      (p) =>
        p.id.toLowerCase().includes(q) ||
        p.nombre.toLowerCase().includes(q) ||
        p.descripcion.toLowerCase().includes(q)
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return { proyecto: null, sugerencias };
}

export function filtrarProyectos(proyectos, opts = {}) {
  const {
    categoria,
    lenguaje,
    licencia,
    texto,
    orden = 'score',
    top = null,
    soloConUrl = false,
  } = opts;

  if (!ORDENES_VALIDOS.includes(orden)) {
    throw new Error(
      `Orden "${orden}" no válido. Usa uno de: ${ORDENES_VALIDOS.join(', ')}.`
    );
  }

  let lista = [...proyectos];

  if (categoria) {
    const catNorm = categoria.trim().toLowerCase();
    lista = lista.filter((p) => p.categoria.toLowerCase() === catNorm);
  }

  if (lenguaje) {
    const langNorm = lenguaje.trim().toLowerCase();
    lista = lista.filter(
      (p) => p.lenguaje && p.lenguaje.toLowerCase() === langNorm
    );
  }

  if (licencia) {
    const licNorm = licencia.trim().toLowerCase();
    lista = lista.filter((p) => p.licencia.toLowerCase() === licNorm);
  }

  if (soloConUrl) {
    lista = lista.filter((p) => Boolean(p.url));
  }

  if (texto && texto.trim()) {
    const q = texto.trim().toLowerCase();
    lista = lista.filter((p) => {
      const catLabel = (CATEGORIAS[p.categoria] || '').toLowerCase();
      return (
        p.nombre.toLowerCase().includes(q) ||
        p.descripcion.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q) ||
        catLabel.includes(q) ||
        (p.lenguaje && p.lenguaje.toLowerCase().includes(q)) ||
        p.licencia.toLowerCase().includes(q)
      );
    });
  }

  if (orden === 'estrellas') {
    lista.sort((a, b) => b.estrellas - a.estrellas || b.score - a.score);
  } else if (orden === 'nombre') {
    lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));
  } else {
    lista.sort((a, b) => b.score - a.score || b.estrellas - a.estrellas);
  }

  if (top !== null) {
    lista = lista.slice(0, top);
  }

  return lista;
}

export function obtenerCategorias(proyectos) {
  const conteos = {};
  for (const p of proyectos) {
    conteos[p.categoria] = (conteos[p.categoria] || 0) + 1;
  }
  return Object.entries(conteos)
    .sort((a, b) => b[1] - a[1])
    .map(([slug, total]) => ({
      slug,
      etiqueta: CATEGORIAS[slug] || slug,
      total,
    }));
}

export function calcularEstadisticas(proyectos) {
  const categorias = obtenerCategorias(proyectos);
  const lenguajes = {};
  const licencias = {};
  let totalEstrellas = 0;
  let sumaScore = 0;
  let conUrl = 0;
  let conWeb = 0;

  for (const p of proyectos) {
    totalEstrellas += p.estrellas;
    sumaScore += p.score;
    if (p.url) conUrl += 1;
    if (p.web) conWeb += 1;
    if (p.lenguaje) lenguajes[p.lenguaje] = (lenguajes[p.lenguaje] || 0) + 1;
    licencias[p.licencia] = (licencias[p.licencia] || 0) + 1;
  }

  return {
    totalProyectos: proyectos.length,
    totalCategorias: categorias.length,
    totalEstrellas,
    mediaScore: proyectos.length ? Math.round(sumaScore / proyectos.length) : 0,
    conUrl,
    conWeb,
    topLenguajes: Object.entries(lenguajes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6),
    licencias: Object.entries(licencias).sort((a, b) => b[1] - a[1]),
  };
}

export function resolverDestinoClone(baseDir, nombreProyecto) {
  const nombreSeguro = basename(String(nombreProyecto || '').trim());
  if (!nombreSeguro || nombreSeguro === '.' || nombreSeguro === '..') {
    throw new Error(`Nombre de proyecto no válido para clonar: "${nombreProyecto}".`);
  }
  const destino = resolve(baseDir || '.', nombreSeguro);
  return {
    destino,
    existe: existsSync(destino),
  };
}
