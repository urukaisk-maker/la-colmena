import type { Proyecto } from '@/lib/catalogo';

export type StackSlotRecipe = {
  rol: string;
  razon: string;
  candidatos: string[];
};

export type StackRecipe = {
  id: string;
  emoji: string;
  nombre: string;
  resumen: string;
  nivel: string;
  slots: StackSlotRecipe[];
};

export type ResolvedStackSlot = {
  rol: string;
  razon: string;
  recomendado: Proyecto;
  alternativas: Proyecto[];
};

export type ResolvedStack = {
  id: string;
  emoji: string;
  nombre: string;
  resumen: string;
  nivel: string;
  slots: ResolvedStackSlot[];
};

export const STACK_RECIPES: StackRecipe[] = [
  {
    id: 'vibe-coding',
    emoji: '🤖',
    nombre: 'Entorno Vibe Coding 10x',
    resumen:
      'Flujo completo en terminal con agente de código, skills de TDD/planificación, servidor MCP y revisión automática de diffs.',
    nivel: 'Productividad diaria',
    slots: [
      {
        rol: 'Agente de código',
        razon: 'Edita archivos, ejecuta comandos y planifica cambios desde tu terminal.',
        candidatos: ['opencode', 'orca', 'codex', 'gemini-cli', 'deepseek-reasoner'],
      },
      {
        rol: 'Skills y flujo TDD',
        razon: 'Añade reglas, planificación previa y ahorro de tokens al agente.',
        candidatos: ['skills', 'ecc', 'superpowers', 'caveman', 'impeccable'],
      },
      {
        rol: 'Contexto vía MCP',
        razon: 'Inyecta grafo de código, docs actualizadas o control de navegador.',
        candidatos: ['codegraph', 'context7', 'chrome-devtools-mcp', 'github-mcp-server'],
      },
      {
        rol: 'Revisión de código',
        razon: 'Audita tus diffs de Git con comentarios línea a línea antes del PR.',
        candidatos: ['open-code-review', 'archon'],
      },
    ],
  },
  {
    id: 'saas-ia',
    emoji: '💳',
    nombre: 'SaaS con IA listo para lanzar',
    resumen:
      'Base con autenticación y facturación, backend Postgres en tiempo real, chat IA y PaaS propio para desplegar.',
    nivel: 'Producto / Startup',
    slots: [
      {
        rol: 'Base SaaS',
        razon: 'Arranca con auth, créditos/pagos, panel y estructura de producción.',
        candidatos: [
          'velobase-harness',
          'open-saas',
          'hackathon-starter',
          'ai-fullstack-saas-boilerplate',
          'lastsaas',
        ],
      },
      {
        rol: 'Backend y Base de Datos',
        razon: 'Postgres gestionado, auth, storage y APIs listas sin fricción.',
        candidatos: ['supabase', 'graphql-engine'],
      },
      {
        rol: 'Interfaz de chat IA',
        razon: 'Streaming multi-modelo, historial y patrones probados de chat.',
        candidatos: ['langchain-nextjs-template', 'chatbot', 'zola', 'claude-quickstarts'],
      },
      {
        rol: 'Despliegue self-hosted',
        razon: 'Publica tu app y base de datos en tu propio servidor con git push.',
        candidatos: ['dokploy', 'dokku'],
      },
    ],
  },
  {
    id: 'rag-docs',
    emoji: '📚',
    nombre: 'App RAG sobre tus documentos',
    resumen:
      'Búsqueda híbrida con citas sobre tus propios datos, almacenamiento vectorial pgvector y API lista para escalar.',
    nivel: 'Conocimiento / Datos',
    slots: [
      {
        rol: 'Motor RAG',
        razon: 'Indexación, búsqueda híbrida y respuestas con citas verificables.',
        candidatos: [
          'rag-postgres-openai-python',
          'azure-search-openai-demo',
          'llm-app',
          'nextjs-openai-doc-search',
          'llm-answer-engine',
        ],
      },
      {
        rol: 'Vector DB y Auth',
        razon: 'Almacena embeddings con pgvector junto a usuarios y permisos.',
        candidatos: ['supabase', 'graphql-engine'],
      },
      {
        rol: 'API Backend IA',
        razon: 'Sirve pipelines de agentes y RAG con trazabilidad y memoria.',
        candidatos: [
          'agent-service-toolkit',
          'fastapi-langgraph-agent-template',
          'full-stack-ai-agent-template',
          'genai-api',
        ],
      },
      {
        rol: 'Despliegue self-hosted',
        razon: 'Contenedores y bases de datos en producción bajo tu control.',
        candidatos: ['dokploy', 'dokku'],
      },
    ],
  },
  {
    id: 'voice-agent',
    emoji: '🎙️',
    nombre: 'Agente de Voz en tiempo real',
    resumen:
      'Asistente conversacional de baja latencia con detección de turnos, cliente web o móvil y kit de interfaz de voz.',
    nivel: 'Voz / Realtime',
    slots: [
      {
        rol: 'Agente de voz (Backend)',
        razon: 'Orquesta audio en tiempo real, detección de turnos y simulaciones.',
        candidatos: ['agent-starter-python', 'agent-starter-node', 'pipecat-examples'],
      },
      {
        rol: 'Cliente Web / Móvil',
        razon: 'Conecta micrófono y audio bidireccional en navegador o apps nativas.',
        candidatos: [
          'agent-starter-react',
          'agent-starter-react-native',
          'agent-starter-swift',
          'agent-starter-flutter',
        ],
      },
      {
        rol: 'UI de voz y chat',
        razon: 'Componentes visuales listos para ondas de audio, estados y transcripción.',
        candidatos: ['voice-ui-kit', 'agent-chat-ui'],
      },
      {
        rol: 'Despliegue self-hosted',
        razon: 'Despliega tus workers de voz y frontends desde un panel único.',
        candidatos: ['dokploy', 'dokku'],
      },
    ],
  },
  {
    id: 'mcp-agents',
    emoji: '🔌',
    nombre: 'Plataforma de Agentes + MCP',
    resumen:
      'Crea servidores MCP propios, orquesta agentes autónomos y ofrece una interfaz generativa con artefactos y aprobaciones.',
    nivel: 'Agentes / Integraciones',
    slots: [
      {
        rol: 'Plantilla de servidor MCP',
        razon: 'Expone tus APIs y herramientas internas con OAuth y tipado seguro.',
        candidatos: [
          'mcp-typescript-template',
          'template-mcp-server',
          'mcp-for-next.js',
          'mcp-forge',
        ],
      },
      {
        rol: 'Orquestador de agentes',
        razon: 'Flujos multi-agente con memoria por usuario y puertas de aprobación.',
        candidatos: [
          'eve-software-factory-template',
          'adk-recipes',
          'personal-agent-template',
          'react-agent',
        ],
      },
      {
        rol: 'Interfaz de agente',
        razon: 'Frontend con soporte de tool calls, interrupciones y UI generativa.',
        candidatos: ['agent-chat-ui', 'open-generative-ui', 'agent-ui'],
      },
      {
        rol: 'API de producción',
        razon: 'Expón tus agentes como servicio con autenticación y métricas.',
        candidatos: [
          'agent-service-toolkit',
          'fastapi-langgraph-agent-template',
          'nodejs-api-boilerplate',
        ],
      },
    ],
  },
  {
    id: 'app-builder',
    emoji: '🏗️',
    nombre: 'Tu propio App Builder OSS',
    resumen:
      'Construye una alternativa open-source a Lovable/v0 con generación prompt-to-app en sandboxes, diseño visual y deploy.',
    nivel: 'Creador de Apps',
    slots: [
      {
        rol: 'Motor Prompt-to-App',
        razon: 'Genera y ejecuta apps generadas por IA en sandboxes seguros.',
        candidatos: [
          'llamacoder',
          'vibesdk',
          'fragments',
          'ai-website-cloner-template',
        ],
      },
      {
        rol: 'Diseño a código',
        razon: 'Convierte capturas o edita visualmente componentes Tailwind/React.',
        candidatos: ['screenshot-to-code', 'onlook'],
      },
      {
        rol: 'Editor / Canvas visual',
        razon: 'Añade edición rica asistida por IA o flujos visuales por nodos.',
        candidatos: [
          'plate-playground-template',
          'workflow-builder-template',
          'tersa',
        ],
      },
      {
        rol: 'Despliegue self-hosted',
        razon: 'Publica tu plataforma y los proyectos generados en tu infraestructura.',
        candidatos: ['dokploy', 'dokku'],
      },
    ],
  },
];

export const VALID_STACK_IDS = new Set(STACK_RECIPES.map((s) => s.id));

export function buildStack(
  proyectos: Proyecto[],
  stackId: string,
  prefs: { lenguaje?: string | null; soloMit?: boolean } = {}
): ResolvedStack {
  const recipe =
    STACK_RECIPES.find((s) => s.id === stackId) ?? STACK_RECIPES[0];
  const byId = new Map(proyectos.map((p) => [p.id, p]));
  const langPref = prefs.lenguaje?.toLowerCase() ?? null;
  const soloMit = Boolean(prefs.soloMit);

  const slots: ResolvedStackSlot[] = [];

  for (const slot of recipe.slots) {
    const opciones = slot.candidatos
      .map((id) => byId.get(id))
      .filter((p): p is Proyecto => Boolean(p));
    if (opciones.length === 0) continue;

    const ordenadas = [...opciones].sort((a, b) => {
      const rank = (p: Proyecto) => {
        let bonus = 0;
        if (langPref && p.lenguaje?.toLowerCase() === langPref) bonus += 1000;
        if (soloMit && p.licencia === 'MIT') bonus += 500;
        return bonus + p.score;
      };
      return rank(b) - rank(a);
    });

    const [recomendado, ...alternativas] = ordenadas;
    slots.push({
      rol: slot.rol,
      razon: slot.razon,
      recomendado,
      alternativas,
    });
  }

  return {
    id: recipe.id,
    emoji: recipe.emoji,
    nombre: recipe.nombre,
    resumen: recipe.resumen,
    nivel: recipe.nivel,
    slots,
  };
}
