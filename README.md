# 🐝 La Colmena

[![CI](https://github.com/urukaisk-maker/la-colmena/actions/workflows/ci.yml/badge.svg)](https://github.com/urukaisk-maker/la-colmena/actions/workflows/ci.yml)
[![Hub Web](https://img.shields.io/badge/Hub%20Web-Vercel-f59e0b?logo=vercel&logoColor=0a0a0a)](https://la-colmena-beige.vercel.app)
[![Catálogo](https://img.shields.io/badge/Catálogo-117%20proyectos%20·%2019%20categorías-34d399)](./data/proyectos.json)
[![Node](https://img.shields.io/badge/Node-%3E%3D22-5fa04e?logo=node.js&logoColor=white)](./package.json)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-fbbf24)](./LICENSE)

CLI y hub web para explorar, comparar y clonar las mejores herramientas open-source de **vibe coding**.  
Datos basados en [Best of Vibe Coding](https://archestack.github.io/best-of-vibe-coding/) (Archestack, CC BY 4.0).

- 🌐 **Hub Web en producción:** https://la-colmena-beige.vercel.app
- 📦 **Repositorio:** https://github.com/urukaisk-maker/la-colmena

---

## 🚀 ¿Qué es La Colmena?

La Colmena es un ecosistema de dos herramientas sincronizadas que trabajan sobre un catálogo común de **117 proyectos** en **19 categorías** (**117/117 repositorios de GitHub verificados**, **116 con lenguaje de programación** y **55 enlaces directos a demos/webs**):

1. **Hub Web (`web/`)** — Interfaz visual en **Next.js 16** (estética oscura + ámbar) para explorar el catálogo, guardar favoritos, comparar herramientas lado a lado, armar stacks y analizar estadísticas.
2. **CLI `colmena`** — Comando de terminal con menú interactivo, recomendador de stacks, estadísticas y salida `--json` para buscar, inspeccionar y clonar repositorios sin salir de la consola.

Ambas consumen el mismo catálogo generado y sincronizado desde `scripts/seed.mjs` (`data/proyectos.json` y `web/src/data/proyectos.json`).

---

## ✨ Funcionalidades del Hub Web

- **🔍 Búsqueda instantánea y filtros combinables:** busca por nombre, descripción, categoría, lenguaje o licencia (atajo de teclado `/`), filtra por chips de categoría con conteo dinámico, lenguaje, licencia, demos/webs y ordena por puntuación, estrellas o nombre (`↓`/`↑`).
- **⭐ Favoritos persistentes:** guarda tus herramientas con `☆`/`★` (`localStorage` sincronizado entre pestañas), filtra por **★ Favoritos** y copia en bloque todos sus comandos `colmena clone`.
- **⚖️ Comparador lado a lado:** selecciona hasta **3 herramientas** desde las tarjetas o fichas y compáralas con destacado de ganador (`🏆`) en puntuación y estrellas, comandos CLI y enlaces directos.
- **🧭 Recomendador de Stack (`?vista=stacks`):** elige entre **6 stacks curados** (`vibe-coding`, `saas-ia`, `rag-docs`, `voice-agent`, `mcp-agents`, `app-builder`), prioriza tu lenguaje o licencia MIT, intercambia capas por alternativas en 1 clic y copia el script listo para clonar (`colmena CLI` o `git clone`).
- **📊 Panel de Insights (`?vista=insights`):** gráficos interactivos sin librerías pesadas — distribución por puntuación, barras de categorías (por proyectos, estrellas o score medio), lenguajes, **donut SVG** de licencias y rankings **Top 10** con botón **⚖️ Comparar Top 3**. Cada barra filtra directamente el catálogo al pulsarla.
- **🔗 URLs compartibles:** cualquier vista filtrada, ficha (`?proyecto=opencode`), comparativa (`?comparar=opencode,codex,gemini-cli`), stack (`?vista=stacks&stack=saas-ia`) o panel de insights (`?vista=insights`) se refleja en la URL para compartirla con un clic.

---

## 📦 Instalación

### 1. CLI (global o local)

```bash
git clone https://github.com/urukaisk-maker/la-colmena.git
cd la-colmena
npm install
npm link
```

> 💡 **Si `npm link` devuelve `EACCES` en Linux:** ejecuta `npm link` siempre desde la **raíz** `la-colmena/` (no dentro de `web/`). Puedes configurar un prefijo global en tu usuario sin usar `sudo`:
>
> ```bash
> mkdir -p ~/.npm-global
> npm config set prefix ~/.npm-global
> export PATH="$HOME/.npm-global/bin:$PATH"   # en fish: fish_add_path ~/.npm-global/bin
> npm link
> ```
>
> También puedes usar el CLI sin instalarlo globalmente con `node src/index.js <comando>` o `npm start -- <comando>`.

### 2. Hub Web en local

```bash
cd web
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.  
Desde la raíz también puedes arrancarlo directamente con:

```bash
npm run web:dev
```

---

## 💻 Uso del CLI

```bash
colmena i                               # ✨ Menú interactivo con flechas (alias: interactive, menu)
colmena list                            # 📋 Lista todos los proyectos ordenados por score
colmena list -c coding-agents -n 10     # 🤖 Top 10 en una categoría
colmena list -l TypeScript --licencia MIT --sort estrellas
colmena search mcp                      # 🔍 Busca por nombre, descripción, categoría, lenguaje o licencia
colmena info opencode                   # 🪪 Ficha completa (insensible a mayúsculas, con sugerencias)
colmena categorias                      # 📂 Lista categorías con su slug y conteo
colmena clone opencode -d ./tools       # 📥 Clona el repositorio desde GitHub de forma segura
colmena random                          # 🎲 Descubre un proyecto aleatorio (-c <cat> opcional)
colmena stats                           # 📊 Estadísticas globales del catálogo
colmena stack                           # 🧭 Lista los 6 stacks recomendados por objetivo
colmena stack vibe-coding               # 🤖 Muestra el stack por capas con alternativas y comandos
colmena stack saas-ia -l TypeScript --mit
```

> 💡 Todos los comandos de consulta (`list`, `search`, `info`, `categorias`, `random`, `stats`, `stack`) aceptan `--json` para integrarlos en scripts o automatizaciones.

---

## 🛠️ Scripts y desarrollo

Desde la raíz del proyecto:

```bash
npm test              # Ejecuta la suite de tests (catálogo, stacks, lógica y CLI end-to-end)
npm run seed          # Regenera y sincroniza data/proyectos.json y web/src/data/proyectos.json
npm run web:dev       # Arranca el Hub Web en http://localhost:3000
npm run web:lint      # Ejecuta ESLint en web/
npm run web:typecheck # Comprueba tipos TypeScript en web/
npm run web:build     # Compila la build de producción de Next.js
```

### Estructura del repositorio

```text
la-colmena/
├── .github/workflows/ci.yml   # CI: tests CLI (Node 22/24) + lint, typecheck y build de web/
├── data/proyectos.json        # Catálogo maestro (117 proyectos sincronizados)
├── scripts/seed.mjs           # Fuente única que genera y sincroniza ambos JSON
├── src/
│   ├── catalogo.js            # Lógica pura de filtrado, búsqueda, clonado seguro y estadísticas
│   ├── stacks.js              # Recetas y motor del recomendador de stacks
│   └── index.js               # Punto de entrada CLI (Commander + Inquirer)
├── tests/cli.test.js          # 20 tests de integridad, sincronización, stacks y CLI
├── LICENSE                    # Licencia MIT
└── web/                       # Hub Web en Next.js 16 + React 19 + TypeScript
    └── src/
        ├── app/               # Layout, página estática principal y estilos dark + ámbar
        ├── components/        # ColmenaHub, ProjectCard, ProjectModal, CompareTray,
        │                      # CompareModal, StackBuilder e InsightsPanel
        ├── data/proyectos.json
        └── lib/               # catalogo.ts, favoritesStore.ts, urlState.ts, insights.ts, stacks.ts
```

---

## 🙏 Créditos y licencia

- Creado por [Manuel Casimiro Carrasco](https://silly-boba-dc057e.netlify.app/) · Proyecto [Urukais Klick](https://rad-dolphin-182dfb.netlify.app/)
- Datos del catálogo basados en [Best of Vibe Coding](https://archestack.github.io/best-of-vibe-coding/) ([Archestack](https://github.com/archestack/best-of-vibe-coding), licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- Código fuente bajo licencia **MIT** (ver [`LICENSE`](./LICENSE)).
