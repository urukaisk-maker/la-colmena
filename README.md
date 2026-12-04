# 🐝 La Colmena

[![CI](https://github.com/urukaisk-maker/la-colmena/actions/workflows/ci.yml/badge.svg)](https://github.com/urukaisk-maker/la-colmena/actions/workflows/ci.yml)
[![Hub Web](https://img.shields.io/badge/Hub%20Web-Vercel-f59e0b?logo=vercel&logoColor=0a0a0a)](https://la-colmena-beige.vercel.app)

CLI y hub web para explorar las mejores herramientas open-source de **vibe coding**.  
Datos basados en [Best of Vibe Coding](https://archestack.github.io/best-of-vibe-coding/) (Archestack, CC BY 4.0).

## 🚀 ¿Qué es La Colmena?

La Colmena es un ecosistema de dos herramientas sincronizadas que trabajan juntas:

1. **CLI `colmena`** — Comando de terminal con modo interactivo y salida JSON para explorar, filtrar, buscar y clonar repositorios open-source.
2. **Hub Web (`web/`)** — Interfaz visual en Next.js (estética oscura + ámbar) con búsqueda instantánea, filtros combinables por categoría, lenguaje y licencia, vista detallada en modal y comandos CLI listos para copiar.

Ambas comparten el mismo catálogo generado desde `scripts/seed.mjs` (`data/proyectos.json` y `web/src/data/proyectos.json`), con **117 proyectos** organizados en **19 categorías** (**117 repositorios de GitHub verificados** y **55 enlaces directos a demos/webs**).

- 🌐 **Hub Web en producción:** https://la-colmena-beige.vercel.app
- 📦 **Repositorio:** https://github.com/urukaisk-maker/la-colmena

---

## 📦 Instalación

### 1. CLI (global)

```bash
git clone https://github.com/urukaisk-maker/la-colmena.git
cd la-colmena
npm install
npm link
```

Una vez enlazado, puedes ejecutar `colmena` desde cualquier carpeta (o sin instalarlo globalmente con `npm start -- <comando>`).

### 2. Hub Web en local

```bash
cd web
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.  
También puedes arrancarlo desde la raíz del repositorio con:

```bash
npm run web:dev
```

---

## 💻 Uso del CLI

```bash
colmena i                             # ✨ Menú interactivo con flechas (alias: interactive, menu)
colmena list                          # 📋 Lista todos los proyectos ordenados por score
colmena list -c coding-agents -n 10   # 🤖 Top 10 en una categoría
colmena list -l TypeScript --licencia MIT --sort estrellas
colmena search mcp                    # 🔍 Busca por nombre, descripción, categoría, lenguaje o licencia
colmena info opencode                 # 🪪 Ficha completa (insensible a mayúsculas, con sugerencias)
colmena categorias                    # 📂 Categorías con slug y conteo
colmena clone opencode -d ./tools     # 📥 Clona el repositorio desde GitHub de forma segura
colmena random                        # 🎲 Descubre un proyecto aleatorio (-c <cat> opcional)
colmena stats                         # 📊 Estadísticas globales del catálogo
colmena stack                         # 🧭 Lista stacks recomendados por objetivo
colmena stack saas-ia -l TypeScript   # 🏗️ Arma un stack personalizado listo para clonar
```

> 💡 Todos los comandos de consulta (`list`, `search`, `info`, `categorias`, `random`, `stats`) aceptan `--json` para integrarlos en scripts o pipelines.

---

## 🛠️ Scripts y desarrollo

Desde la raíz del proyecto:

```bash
npm test              # Ejecuta la suite de tests (catálogo, lógica y CLI end-to-end)
npm run seed          # Regenera y sincroniza data/proyectos.json y web/src/data/proyectos.json
npm run web:dev       # Arranca el Hub Web en http://localhost:3000
npm run web:lint      # Ejecuta ESLint en web/
npm run web:typecheck # Comprueba tipos TypeScript en web/
npm run web:build     # Compila la build de producción de Next.js
```

### Estructura del repositorio

```text
la-colmena/
├── data/proyectos.json        # Catálogo maestro de herramientas
├── scripts/seed.mjs           # Fuente única que genera y sincroniza ambos JSON
├── src/
│   ├── catalogo.js            # Lógica pura de filtrado, búsqueda y estadísticas
│   └── index.js               # Punto de entrada CLI (Commander + Inquirer)
├── tests/cli.test.js          # Tests de integridad, lógica y CLI
└── web/                       # Hub Web en Next.js + TypeScript
    └── src/
        ├── app/               # Layout, página principal y estilos dark + ámbar
        ├── components/        # ColmenaHub, ProjectCard y ProjectModal
        ├── data/proyectos.json
        └── lib/catalogo.ts    # Helpers tipados de catálogo
```

---

## 🙏 Créditos y licencia

- Creado por [Manuel Casimiro Carrasco](https://silly-boba-dc057e.netlify.app/) · Proyecto [Urukais Klick](https://rad-dolphin-182dfb.netlify.app/)
- Datos del catálogo basados en [Best of Vibe Coding](https://archestack.github.io/best-of-vibe-coding/) ([Archestack](https://github.com/archestack/best-of-vibe-coding), licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- Código fuente bajo licencia **MIT**.
