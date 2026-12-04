#!/usr/bin/env node

import { Command } from 'commander';
import { spawnSync } from 'node:child_process';
import { select, input, confirm, Separator } from '@inquirer/prompts';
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
} from './catalogo.js';
import { construirStack, obtenerStacks } from './stacks.js';

const proyectos = cargarProyectos();

function imprimirFicha(p) {
  console.log(`\n${'─'.repeat(64)}`);
  console.log(`🐝 ${p.nombre}`);
  console.log(`${'─'.repeat(64)}`);
  console.log(`  ${p.descripcion}`);
  console.log();
  console.log(`  🆔 ID:          ${p.id}`);
  console.log(`  📂 Categoría:   ${CATEGORIAS[p.categoria] || p.categoria} (${p.categoria})`);
  console.log(`  🏅 Score:       ${p.score}/100`);
  console.log(`  ⭐ Estrellas:   ${p.estrellas.toLocaleString('es-ES')} (${formatStars(p.estrellas)})`);
  if (p.lenguaje) console.log(`  💻 Lenguaje:    ${p.lenguaje}`);
  console.log(`  📜 Licencia:    ${p.licencia}`);
  if (p.url) console.log(`  🔗 GitHub:      ${p.url}`);
  if (p.web) console.log(`  🌐 Web / Demo:  ${p.web}`);
  console.log(`${'─'.repeat(64)}\n`);
}

function clonarRepositorio(p, dirBase) {
  if (!p.url) {
    console.error(`🐝 "${p.nombre}" no tiene URL de repositorio en el catálogo.`);
    console.error(
      `   Búscalo en: https://github.com/search?q=${encodeURIComponent(p.nombre)}&type=repositories`
    );
    return false;
  }

  const { destino, existe } = resolverDestinoClone(dirBase, p.nombre);
  if (existe) {
    console.error(`❌ El directorio destino ya existe: ${destino}`);
    return false;
  }

  console.log(`\n🐝 Clonando ${p.nombre} en ${destino}...\n`);
  const r = spawnSync('git', ['clone', '--', p.url, destino], { stdio: 'inherit' });
  if (r.error) {
    console.error(`❌ No se pudo ejecutar git: ${r.error.message}`);
    return false;
  }
  if (r.status === 0) {
    console.log(`\n✅ Listo en ${destino}\n`);
    return true;
  }
  console.error('\n❌ Error al clonar el repositorio.\n');
  return false;
}

// ============ Modo interactivo ============

async function menuPrincipal() {
  while (true) {
    const opcion = await select({
      message: '🐝 La Colmena — ¿Qué quieres hacer?',
      choices: [
        { name: '📚 Explorar por categoría', value: 'categorias' },
        { name: '🧭 Recomendador de Stack', value: 'stacks' },
        { name: '🔍 Buscar por texto', value: 'buscar' },
        { name: '🏆 Top 10 por score', value: 'top' },
        { name: '🎲 Proyecto aleatorio', value: 'aleatorio' },
        { name: '📊 Ver estadísticas del catálogo', value: 'stats' },
        { name: '❌ Salir', value: 'salir' },
      ],
    });

    if (opcion === 'salir') {
      console.log('\n🐝 ¡Hasta pronto!\n');
      return;
    }

    if (opcion === 'categorias') await explorarCategorias();
    else if (opcion === 'stacks') await explorarStacksInteractivo();
    else if (opcion === 'buscar') await buscarProyectoInteractivo();
    else if (opcion === 'top') await mostrarTop(10);
    else if (opcion === 'aleatorio') await proyectoAleatorio();
    else if (opcion === 'stats') await mostrarEstadisticasInteractivo();
  }
}

async function explorarCategorias() {
  const lista = obtenerCategorias(proyectos);

  while (true) {
    const cat = await select({
      message: '📚 Elige una categoría',
      choices: [
        ...lista.map((c) => ({
          name: `${c.etiqueta} (${c.total})`,
          value: c.slug,
        })),
        new Separator(),
        { name: '⬅️  Volver al menú', value: '__back__' },
      ],
      pageSize: 15,
    });

    if (cat === '__back__') return;

    const filtrados = filtrarProyectos(proyectos, { categoria: cat });

    while (true) {
      const elegido = await select({
        message: `📦 ${CATEGORIAS[cat] || cat} (${filtrados.length})`,
        choices: [
          ...filtrados.map((p) => ({
            name: `[${String(p.score).padStart(2)}] ${p.nombre.padEnd(32)} ⭐ ${formatStars(p.estrellas).padEnd(5)} ${p.lenguaje || ''}`,
            value: p.id,
          })),
          new Separator(),
          { name: '⬅️  Volver a categorías', value: '__back__' },
        ],
        pageSize: 15,
      });

      if (elegido === '__back__') break;

      const p = proyectos.find((x) => x.id === elegido);
      if (p) await verProyecto(p);
    }
  }
}

async function buscarProyectoInteractivo() {
  const texto = await input({
    message: '🔍 Buscar (nombre, descripción, categoría, lenguaje o licencia)',
  });

  if (!texto.trim()) return;

  const resultados = filtrarProyectos(proyectos, { texto });

  if (!resultados.length) {
    console.log(`\n🐝 Nada encontrado para "${texto}".\n`);
    return;
  }

  const maxVisible = 30;
  const suffix =
    resultados.length > maxVisible
      ? ` (mostrando los ${maxVisible} mejores)`
      : '';

  while (true) {
    const elegido = await select({
      message: `🔍 ${resultados.length} resultados${suffix}`,
      choices: [
        ...resultados.slice(0, maxVisible).map((p) => ({
          name: `[${String(p.score).padStart(2)}] ${p.nombre.padEnd(32)} ${p.descripcion.slice(0, 42)}`,
          value: p.id,
        })),
        new Separator(),
        { name: '⬅️  Volver al menú', value: '__back__' },
      ],
      pageSize: 15,
    });

    if (elegido === '__back__') return;
    const p = proyectos.find((x) => x.id === elegido);
    if (p) await verProyecto(p);
  }
}

async function mostrarTop(n = 10) {
  const top = filtrarProyectos(proyectos, { top: n });

  while (true) {
    const elegido = await select({
      message: `🏆 Top ${n} por score`,
      choices: [
        ...top.map((p) => ({
          name: `[${String(p.score).padStart(2)}] ${p.nombre.padEnd(32)} ⭐ ${formatStars(p.estrellas).padEnd(5)} ${p.lenguaje || ''}`,
          value: p.id,
        })),
        new Separator(),
        { name: '⬅️  Volver al menú', value: '__back__' },
      ],
      pageSize: 15,
    });

    if (elegido === '__back__') return;
    const p = proyectos.find((x) => x.id === elegido);
    if (p) await verProyecto(p);
  }
}

async function proyectoAleatorio() {
  const p = proyectos[Math.floor(Math.random() * proyectos.length)];
  console.log('\n🎲 ¡Proyecto aleatorio!');
  await verProyecto(p);
}

async function mostrarEstadisticasInteractivo() {
  imprimirEstadisticas();
  await select({
    message: 'Pulsa Enter para volver',
    choices: [{ name: '⬅️  Volver al menú', value: 'volver' }],
  });
}

function imprimirStack(stack) {
  console.log(`\n${'═'.repeat(66)}`);
  console.log(`${stack.emoji} ${stack.nombre}  (${stack.nivel})`);
  console.log(`${'═'.repeat(66)}`);
  console.log(`  ${stack.resumen}`);
  console.log(
    `  🏅 Score medio: ${stack.mediaScore}/100  ·  ⭐ Estrellas combinadas: ${formatStars(stack.totalEstrellas)}\n`
  );

  stack.slots.forEach((slot, idx) => {
    const p = slot.recomendado;
    if (!p) return;
    console.log(`  ${idx + 1}. ${slot.rol}`);
    console.log(`     ${slot.razon}`);
    console.log(
      `     → [${String(p.score).padStart(2)}] ${p.nombre}  ⭐ ${formatStars(p.estrellas)}  · ${p.lenguaje || '-'} · ${p.licencia}`
    );
    if (p.url) console.log(`       🔗 ${p.url}`);
    if (slot.alternativas.length) {
      console.log(
        `       Alternativas: ${slot.alternativas.map((a) => a.id).join(', ')}`
      );
    }
    console.log();
  });

  console.log('  📥 Clonar todo el stack:');
  for (const cmd of stack.comandosClone) {
    console.log(`     ${cmd}`);
  }
  console.log(`${'═'.repeat(66)}\n`);
}

async function explorarStacksInteractivo() {
  const stacks = obtenerStacks();
  while (true) {
    const elegido = await select({
      message: '🧭 ¿Qué quieres construir?',
      choices: [
        ...stacks.map((s) => ({
          name: `${s.emoji} ${s.nombre.padEnd(32)} (${s.nivel})`,
          value: s.id,
        })),
        new Separator(),
        { name: '⬅️  Volver al menú', value: '__back__' },
      ],
    });

    if (elegido === '__back__') return;

    const stack = construirStack(proyectos, elegido);
    if (!stack) continue;
    imprimirStack(stack);

    const accion = await select({
      message: '¿Quieres inspeccionar alguna herramienta de este stack?',
      choices: [
        { name: '⬅️  Elegir otro stack', value: '__back__' },
        ...stack.slots
          .filter((s) => s.recomendado)
          .map((s) => ({
            name: `🔎 ${s.rol}: ${s.recomendado.nombre}`,
            value: s.recomendado.id,
          })),
      ],
    });

    if (accion !== '__back__') {
      const p = proyectos.find((x) => x.id === accion);
      if (p) await verProyecto(p);
    }
  }
}

async function verProyecto(p) {
  imprimirFicha(p);

  const choices = [{ name: '⬅️  Volver', value: 'volver' }];
  if (p.url) {
    choices.push({ name: '📥 Clonar este proyecto', value: 'clonar' });
  }

  const accion = await select({
    message: '¿Qué quieres hacer?',
    choices,
  });

  if (accion === 'clonar') {
    const dir = await input({
      message: '📁 Directorio destino',
      default: '.',
    });

    const { destino, existe } = resolverDestinoClone(dir, p.nombre);
    if (existe) {
      console.log(`\n❌ El directorio destino ya existe: ${destino}\n`);
      return;
    }

    const ok = await confirm({
      message: `¿Clonar ${p.nombre} en ${destino}?`,
      default: true,
    });

    if (ok) {
      clonarRepositorio(p, dir);
    }
  }
}

function imprimirEstadisticas() {
  const stats = calcularEstadisticas(proyectos);
  console.log('\n🐝 Estadísticas de La Colmena\n');
  console.log(`  📦 Proyectos:          ${stats.totalProyectos}`);
  console.log(`  📂 Categorías:         ${stats.totalCategorias}`);
  console.log(
    `  ⭐ Estrellas totales:  ${stats.totalEstrellas.toLocaleString('es-ES')} (${formatStars(stats.totalEstrellas)})`
  );
  console.log(`  🏅 Puntuación media:   ${stats.mediaScore}/100`);
  console.log(`  🔗 Con repo GitHub:    ${stats.conUrl}/${stats.totalProyectos}`);
  console.log(`  🌐 Con demo/web:       ${stats.conWeb}/${stats.totalProyectos}`);
  console.log('\n  💻 Top lenguajes:');
  for (const [lang, n] of stats.topLenguajes) {
    console.log(`     ${lang.padEnd(20)} ${n}`);
  }
  console.log('\n  📜 Licencias:');
  for (const [lic, n] of stats.licencias) {
    console.log(`     ${lic.padEnd(20)} ${n}`);
  }
  console.log();
}

// ============ Comandos CLI ============

const program = new Command();
program
  .name('colmena')
  .description('🐝 Explora las mejores herramientas open-source de vibe coding')
  .version(cargarVersion());

program
  .command('list')
  .description('Lista proyectos con filtros y ordenación opcionales')
  .option('-c, --categoria <cat>', 'Filtrar por categoría (slug)')
  .option('-l, --lenguaje <lang>', 'Filtrar por lenguaje de programación')
  .option('--licencia <lic>', 'Filtrar por licencia (MIT, Apache-2.0, ...)')
  .option('-s, --sort <campo>', 'Ordenar por: score | estrellas | nombre', 'score')
  .option('-n, --top <n>', 'Mostrar solo los N primeros')
  .option('--json', 'Salida en formato JSON')
  .action((opts) => {
    try {
      const top = parseTopOption(opts.top);
      const lista = filtrarProyectos(proyectos, {
        categoria: opts.categoria,
        lenguaje: opts.lenguaje,
        licencia: opts.licencia,
        orden: opts.sort,
        top,
      });

      if (opts.json) {
        console.log(JSON.stringify(lista, null, 2));
        return;
      }

      if (!lista.length) {
        console.log('🐝 Sin resultados.');
        if (opts.categoria && !CATEGORIAS[opts.categoria.toLowerCase()]) {
          console.log(
            `   Categorías válidas: ${Object.keys(CATEGORIAS).join(', ')}`
          );
        }
        return;
      }

      console.log(`\n🐝 ${lista.length} proyecto${lista.length === 1 ? '' : 's'}\n`);
      for (const p of lista) {
        const lang = (p.lenguaje || '-').padEnd(13);
        console.log(
          `  [${String(p.score).padStart(2)}] ${p.nombre.padEnd(34)} ⭐ ${formatStars(p.estrellas).padEnd(6)} ${lang} ${p.categoria}`
        );
      }
      console.log();
    } catch (err) {
      console.error(`❌ ${err.message}`);
      process.exit(1);
    }
  });

program
  .command('search <texto>')
  .description('Busca por nombre, descripción, categoría, lenguaje o licencia')
  .option('-n, --top <n>', 'Limitar resultados a los N mejores')
  .option('--json', 'Salida en formato JSON')
  .action((texto, opts) => {
    try {
      const top = parseTopOption(opts.top);
      const r = filtrarProyectos(proyectos, { texto, top });

      if (opts.json) {
        console.log(JSON.stringify(r, null, 2));
        return;
      }

      if (!r.length) {
        console.log(`🐝 Nada para "${texto}".`);
        return;
      }
      console.log(`\n🐝 ${r.length} resultado${r.length === 1 ? '' : 's'}:\n`);
      for (const p of r) {
        console.log(
          `  [${String(p.score).padStart(2)}] ${p.nombre.padEnd(34)} ${p.descripcion.slice(0, 56)}`
        );
      }
      console.log();
    } catch (err) {
      console.error(`❌ ${err.message}`);
      process.exit(1);
    }
  });

program
  .command('info <id>')
  .description('Ficha completa de un proyecto (insensible a mayúsculas)')
  .option('--json', 'Salida en formato JSON')
  .action((id, opts) => {
    const { proyecto, sugerencias } = buscarPorIdONombre(proyectos, id);
    if (!proyecto) {
      console.error(`🐝 "${id}" no encontrado.`);
      if (sugerencias.length) {
        console.error(
          `   ¿Quizás quisiste decir?: ${sugerencias.map((s) => s.id).join(', ')}`
        );
      }
      process.exit(1);
    }
    if (opts.json) {
      console.log(JSON.stringify(proyecto, null, 2));
      return;
    }
    imprimirFicha(proyecto);
  });

program
  .command('categorias')
  .description('Lista todas las categorías con su slug y conteo')
  .option('--json', 'Salida en formato JSON')
  .action((opts) => {
    const lista = obtenerCategorias(proyectos);
    if (opts.json) {
      console.log(JSON.stringify(lista, null, 2));
      return;
    }
    console.log('\n🐝 Categorías:\n');
    for (const c of lista) {
      console.log(`  ${c.slug.padEnd(18)} ${c.etiqueta.padEnd(26)} ${c.total}`);
    }
    console.log();
  });

program
  .command('clone <id>')
  .description('Clona un proyecto del catálogo desde GitHub')
  .option('-d, --dir <ruta>', 'Directorio destino', '.')
  .action((id, opts) => {
    const { proyecto, sugerencias } = buscarPorIdONombre(proyectos, id);
    if (!proyecto) {
      console.error(`🐝 "${id}" no encontrado.`);
      if (sugerencias.length) {
        console.error(
          `   ¿Quizás quisiste decir?: ${sugerencias.map((s) => s.id).join(', ')}`
        );
      }
      process.exit(1);
    }
    const ok = clonarRepositorio(proyecto, opts.dir);
    if (!ok) process.exit(1);
  });

program
  .command('random')
  .description('Muestra un proyecto aleatorio del catálogo')
  .option('-c, --categoria <cat>', 'Limitar a una categoría')
  .option('--json', 'Salida en formato JSON')
  .action((opts) => {
    const pool = opts.categoria
      ? filtrarProyectos(proyectos, { categoria: opts.categoria })
      : proyectos;

    if (!pool.length) {
      console.error(`🐝 No hay proyectos en la categoría "${opts.categoria}".`);
      process.exit(1);
    }

    const elegido = pool[Math.floor(Math.random() * pool.length)];
    if (opts.json) {
      console.log(JSON.stringify(elegido, null, 2));
      return;
    }
    imprimirFicha(elegido);
  });

program
  .command('stats')
  .description('Muestra estadísticas globales del catálogo')
  .option('--json', 'Salida en formato JSON')
  .action((opts) => {
    if (opts.json) {
      console.log(JSON.stringify(calcularEstadisticas(proyectos), null, 2));
      return;
    }
    imprimirEstadisticas();
  });

program
  .command('stack [id]')
  .description('Recomienda un stack open-source listo para clonar según tu objetivo')
  .option('-l, --lenguaje <lang>', 'Priorizar un lenguaje (TypeScript, Python, Go...)')
  .option('--mit', 'Priorizar herramientas con licencia MIT')
  .option('--json', 'Salida en formato JSON')
  .action((id, opts) => {
    const stacks = obtenerStacks();
    if (!id) {
      if (opts.json) {
        console.log(
          JSON.stringify(
            stacks.map((s) => ({
              id: s.id,
              nombre: s.nombre,
              nivel: s.nivel,
              resumen: s.resumen,
              capas: s.slots.length,
            })),
            null,
            2
          )
        );
        return;
      }
      console.log('\n🧭 Stacks recomendados en La Colmena:\n');
      for (const s of stacks) {
        console.log(`  ${s.id.padEnd(15)} ${s.emoji} ${s.nombre}`);
        console.log(`  ${' '.repeat(15)} ${s.resumen}\n`);
      }
      console.log('  Usa: colmena stack <id>  (ej: colmena stack vibe-coding)\n');
      return;
    }

    const stack = construirStack(proyectos, id, {
      lenguaje: opts.lenguaje,
      soloMit: opts.mit,
    });

    if (!stack) {
      console.error(`🐝 Stack "${id}" no encontrado.`);
      console.error(
        `   Stacks disponibles: ${stacks.map((s) => s.id).join(', ')}`
      );
      process.exit(1);
    }

    if (opts.json) {
      console.log(JSON.stringify(stack, null, 2));
      return;
    }

    imprimirStack(stack);
  });

program
  .command('interactive')
  .alias('i')
  .alias('menu')
  .description('Menú interactivo con flechas para explorar el catálogo')
  .action(async () => {
    try {
      await menuPrincipal();
    } catch (err) {
      if (err?.name === 'ExitPromptError') {
        console.log('\n🐝 ¡Hasta pronto!\n');
      } else {
        throw err;
      }
    }
  });

if (process.argv.length === 2) program.help();
program.parse();
