# 🐝 La Colmena — Hub Web

Interfaz web en **Next.js** para explorar el catálogo open-source de herramientas de **vibe coding** de La Colmena.

## ✨ Funcionalidades

- **Búsqueda instantánea** por nombre, descripción, categoría, lenguaje o licencia (atajo de teclado `/`).
- **Filtros combinables** por categoría (con conteo dinámico), lenguaje, licencia, demos/webs y favoritos.
- **⭐ Favoritos persistentes** (`localStorage` sincronizado entre pestañas) con copia rápida de comandos CLI en lote.
- **⚖️ Comparador lado a lado** de hasta 3 herramientas con indicadores de mejor puntuación y estrellas.
- **📊 Panel de Insights** (`?vista=insights`) con gráficos interactivos de categorías, lenguajes, licencias (donut SVG), distribución por puntuación y Top 10 clicables.
- **🧭 Recomendador de Stack** (`?vista=stacks&stack=saas-ia`) con 6 stacks curados, preferencias de lenguaje/MIT, intercambio de alternativas en 1 clic y script listo para clonar.
- **🔗 URLs compartibles** sincronizadas en tiempo real para vistas filtradas (`?cat=mcp&lang=TypeScript`), insights (`?vista=insights`), fichas (`?proyecto=opencode`) y comparativas (`?comparar=opencode,codex,gemini-cli`).
- **Ficha detallada** en modal con comandos rápidos listos para copiar (`colmena info`, `colmena clone`, `git clone`), enlaces a GitHub/demo y proyectos relacionados.
- **Descubrimiento aleatorio** con el botón **🎲 Aleatorio**.

## 🚀 Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 🛠️ Scripts disponibles

- `npm run dev` — Servidor de desarrollo con Turbopack.
- `npm run build` — Compilación de producción.
- `npm run start` — Inicia la aplicación compilada.
- `npm run lint` — Análisis estático con ESLint.
- `npm run typecheck` — Comprobación de tipos con TypeScript.
