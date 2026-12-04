import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  CATEGORIAS,
  buscarPorIdONombre,
  calcularEstadisticas,
  cargarProyectos,
  cargarVersion,
  filtrarProyectos,
  formatStars,
  obtenerCategorias,
  parseTopOption,
  resolverDestinoClone,
} from '../src/catalogo.js';
import { construirStack, obtenerStacks } from '../src/stacks.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const proyectos = cargarProyectos();

function runCli(args) {
  return spawnSync(process.execPath, [join(rootDir, 'src', 'index.js'), ...args], {
    cwd: rootDir,
    encoding: 'utf-8',
  });
}

describe('Catálogo de proyectos', () => {
  it('debe tener al menos 100 proyectos', () => {
    expect(proyectos.length).toBeGreaterThanOrEqual(100);
  });

  it('cada proyecto debe tener los campos obligatorios con tipos válidos', () => {
    for (const p of proyectos) {
      expect(typeof p.id).toBe('string');
      expect(p.id.length).toBeGreaterThan(0);
      expect(typeof p.nombre).toBe('string');
      expect(typeof p.descripcion).toBe('string');
      expect(typeof p.categoria).toBe('string');
      expect(typeof p.score).toBe('number');
      expect(typeof p.estrellas).toBe('number');
      expect(p.estrellas).toBeGreaterThanOrEqual(0);
      expect(typeof p.licencia).toBe('string');
    }
  });

  it('los ids deben ser únicos', () => {
    const ids = proyectos.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('los scores deben estar entre 0 y 100', () => {
    for (const p of proyectos) {
      expect(p.score).toBeGreaterThanOrEqual(0);
      expect(p.score).toBeLessThanOrEqual(100);
    }
  });

  it('debe haber al menos 15 categorías y todas registradas en CATEGORIAS', () => {
    const categorias = new Set(proyectos.map((p) => p.categoria));
    expect(categorias.size).toBeGreaterThanOrEqual(15);
    for (const cat of categorias) {
      expect(CATEGORIAS).toHaveProperty(cat);
    }
  });

  it('todos los proyectos deben tener URL de repositorio https válida', () => {
    for (const p of proyectos) {
      expect(typeof p.url).toBe('string');
      expect(() => new URL(p.url)).not.toThrow();
      expect(p.url.startsWith('https://')).toBe(true);
      if (p.web) {
        expect(() => new URL(p.web)).not.toThrow();
        expect(p.web.startsWith('https://') || p.web.startsWith('http://')).toBe(true);
      }
    }
  });

  it('data/proyectos.json y web/src/data/proyectos.json deben estar sincronizados', () => {
    const rootJson = readFileSync(join(rootDir, 'data', 'proyectos.json'), 'utf-8');
    const webJson = readFileSync(
      join(rootDir, 'web', 'src', 'data', 'proyectos.json'),
      'utf-8'
    );
    expect(webJson).toBe(rootJson);
  });
});

describe('Lógica del catálogo (src/catalogo.js)', () => {
  it('formatStars formatea correctamente valores pequeños, miles y millones', () => {
    expect(formatStars(949)).toBe('949');
    expect(formatStars(1500)).toBe('1.5k');
    expect(formatStars(2000)).toBe('2k');
    expect(formatStars(285000)).toBe('285k');
    expect(formatStars(1_500_000)).toBe('1.5M');
  });

  it('parseTopOption valida enteros positivos y rechaza valores inválidos', () => {
    expect(parseTopOption(undefined)).toBeNull();
    expect(parseTopOption('10')).toBe(10);
    expect(() => parseTopOption('0')).toThrow();
    expect(() => parseTopOption('-5')).toThrow();
    expect(() => parseTopOption('abc')).toThrow();
    expect(() => parseTopOption('2.5')).toThrow();
  });

  it('filtrarProyectos soporta categoría, lenguaje, licencia, búsqueda, orden y top', () => {
    const mcp = filtrarProyectos(proyectos, { categoria: 'mcp' });
    expect(mcp.length).toBeGreaterThan(0);
    expect(mcp.every((p) => p.categoria === 'mcp')).toBe(true);

    const py = filtrarProyectos(proyectos, { lenguaje: 'python', top: 5 });
    expect(py.length).toBe(5);
    expect(py.every((p) => p.lenguaje?.toLowerCase() === 'python')).toBe(true);

    const porEstrellas = filtrarProyectos(proyectos, { orden: 'estrellas', top: 10 });
    for (let i = 1; i < porEstrellas.length; i += 1) {
      expect(porEstrellas[i - 1].estrellas).toBeGreaterThanOrEqual(
        porEstrellas[i].estrellas
      );
    }

    expect(() => filtrarProyectos(proyectos, { orden: 'invalido' })).toThrow();
  });

  it('buscarPorIdONombre es insensible a mayúsculas y ofrece sugerencias', () => {
    const { proyecto } = buscarPorIdONombre(proyectos, 'OPENCODE');
    expect(proyecto?.id).toBe('opencode');

    const { proyecto: porNombre } = buscarPorIdONombre(proyectos, 'supabaseauthwithssr');
    expect(porNombre?.id).toBe('supabase-auth-ssr');

    const noExiste = buscarPorIdONombre(proyectos, 'open');
    expect(noExiste.proyecto).toBeNull();
    expect(noExiste.sugerencias.length).toBeGreaterThan(0);
  });

  it('obtenerCategorias y calcularEstadisticas devuelven datos consistentes', () => {
    const cats = obtenerCategorias(proyectos);
    const suma = cats.reduce((acc, c) => acc + c.total, 0);
    expect(suma).toBe(proyectos.length);

    const stats = calcularEstadisticas(proyectos);
    expect(stats.totalProyectos).toBe(proyectos.length);
    expect(stats.totalCategorias).toBe(cats.length);
    expect(stats.mediaScore).toBeGreaterThan(0);
    expect(stats.topLenguajes.length).toBeGreaterThan(0);
  });

  it('resolverDestinoClone sanitiza el nombre y detecta colisiones existentes', () => {
    const res = resolverDestinoClone(rootDir, 'src');
    expect(res.existe).toBe(true);

    const seguro = resolverDestinoClone(rootDir, '../carpeta-inexistente-colmena');
    expect(seguro.destino).toBe(join(rootDir, 'carpeta-inexistente-colmena'));
    expect(seguro.existe).toBe(false);
  });
});

describe('CLI end-to-end (src/index.js)', () => {
  it('muestra la versión de package.json con --version', () => {
    const r = runCli(['--version']);
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe(cargarVersion());
  });

  it('list --top 5 --json devuelve exactamente 5 proyectos ordenados por score', () => {
    const r = runCli(['list', '--top', '5', '--json']);
    expect(r.status).toBe(0);
    const data = JSON.parse(r.stdout);
    expect(data).toHaveLength(5);
    expect(data[0].score).toBeGreaterThanOrEqual(data[4].score);
  });

  it('list rechaza --top inválido con código de salida 1', () => {
    const r = runCli(['list', '--top', '-3']);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('--top');
  });

  it('search encuentra herramientas por texto', () => {
    const r = runCli(['search', 'mcp', '--json']);
    expect(r.status).toBe(0);
    const data = JSON.parse(r.stdout);
    expect(data.length).toBeGreaterThan(5);
  });

  it('info devuelve ficha (insensible a mayúsculas) y error útil si no existe', () => {
    const ok = runCli(['info', 'OPENCODE', '--json']);
    expect(ok.status).toBe(0);
    expect(JSON.parse(ok.stdout).id).toBe('opencode');

    const fail = runCli(['info', 'proyecto-que-no-existe-123']);
    expect(fail.status).toBe(1);
    expect(fail.stderr).toContain('no encontrado');
  });

  it('categorias, stats y random funcionan en formato JSON', () => {
    const cats = runCli(['categorias', '--json']);
    expect(cats.status).toBe(0);
    expect(JSON.parse(cats.stdout).length).toBeGreaterThanOrEqual(15);

    const stats = runCli(['stats', '--json']);
    expect(stats.status).toBe(0);
    expect(JSON.parse(stats.stdout).totalProyectos).toBe(proyectos.length);

    const rand = runCli(['random', '--categoria', 'mcp', '--json']);
    expect(rand.status).toBe(0);
    expect(JSON.parse(rand.stdout).categoria).toBe('mcp');
  });

  it('stack lista recetas, resuelve candidatos válidos y prioriza preferencias', () => {
    const stacks = obtenerStacks();
    const idsSet = new Set(proyectos.map((p) => p.id));
    expect(stacks.length).toBeGreaterThanOrEqual(5);

    for (const s of stacks) {
      for (const slot of s.slots) {
        for (const candId of slot.candidatos) {
          expect(idsSet.has(candId)).toBe(true);
        }
      }
    }

    const built = construirStack(proyectos, 'rag-docs', { lenguaje: 'Python', soloMit: true });
    expect(built).not.toBeNull();
    expect(built.slots.length).toBeGreaterThanOrEqual(3);
    expect(built.comandosClone.length).toBe(built.slots.length);

    const listRes = runCli(['stack', '--json']);
    expect(listRes.status).toBe(0);
    expect(JSON.parse(listRes.stdout).length).toBe(stacks.length);

    const detailRes = runCli(['stack', 'vibe-coding', '--json']);
    expect(detailRes.status).toBe(0);
    expect(JSON.parse(detailRes.stdout).id).toBe('vibe-coding');

    const failRes = runCli(['stack', 'no-existe-xyz']);
    expect(failRes.status).toBe(1);
  });
});
