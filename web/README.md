# 🐝 La Colmena — Hub Web

Interfaz web en **Next.js** para explorar el catálogo open-source de herramientas de **vibe coding** de La Colmena.

## ✨ Funcionalidades

- **Búsqueda instantánea** por nombre, descripción, categoría o licencia (atajo de teclado `/`).
- **Filtros combinables** por categoría (con conteo dinámico), licencia y proyectos con enlace directo al repositorio.
- **Ordenación** por puntuación, estrellas o nombre en sentido ascendente o descendente.
- **Ficha detallada** en modal con comandos rápidos listos para copiar (`colmena info`, `colmena clone`, `git clone`), enlaces a GitHub y proyectos relacionados.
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
