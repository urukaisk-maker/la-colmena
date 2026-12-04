import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

const p = (id, nombre, descripcion, categoria, score, estrellas, licencia, extras = {}) => ({
  id,
  nombre,
  descripcion,
  categoria,
  score,
  estrellas,
  licencia,
  ...(extras.url && { url: extras.url }),
  ...(extras.lenguaje && { lenguaje: extras.lenguaje }),
  ...(extras.web && { web: extras.web }),
});

const proyectos = [
  // === SKILLS, PLUGINS AND RULES (10) ===
  p("skills", "skills", "Agent skills for planning, TDD, debugging and code review", "skills", 94, 285000, "MIT", {"url":"https://github.com/mattpocock/skills","lenguaje":"Shell","web":"https://skills.sh/mattpocock/skills"}),
  p("ecc", "ecc", "Skills, agents, hooks and rules that add a workflow to coding agents", "skills", 93, 277000, "MIT", {"url":"https://github.com/affaan-m/ecc","lenguaje":"JavaScript","web":"https://ecc.tools"}),
  p("superpowers", "superpowers", "Skill library that enforces a plan-then-TDD workflow in coding agents", "skills", 89, 297000, "MIT", {"url":"https://github.com/obra/superpowers","lenguaje":"Shell","web":"https://primeradiant.com/superpowers/"}),
  p("ponytail", "ponytail", "Prompt skill that makes coding agents write less, safer code", "skills", 89, 161000, "MIT", {"url":"https://github.com/dietrichgebert/ponytail","lenguaje":"JavaScript","web":"https://ponytail.dev/stories"}),
  p("caveman", "caveman", "Proxy and skill that cut token use in coding agents", "skills", 89, 111000, "Apache-2.0", {"url":"https://github.com/juliusbrussee/caveman","lenguaje":"Go","web":"https://caveman.so/demo"}),
  p("ui-ux-pro-max-skill", "ui-ux-pro-max-skill", "Design-system skill for AI coding assistants with searchable UI styles", "skills", 88, 135000, "MIT", {"url":"https://github.com/nextlevelbuilder/ui-ux-pro-max-skill","lenguaje":"Python","web":"https://uupm.cc"}),
  p("spec-kit", "spec-kit", "CLI and agent skills for spec-driven development, bug fixing and idea assessment", "skills", 87, 141000, "MIT", {"url":"https://github.com/github/spec-kit","lenguaje":"Python"}),
  p("agent-skills", "agent-skills", "Markdown engineering skills and slash commands for AI coding agents", "skills", 86, 105000, "MIT", {"url":"https://github.com/addyosmani/agent-skills","lenguaje":"JavaScript"}),
  p("impeccable", "impeccable", "Design skill and linter for AI coding agents' frontend output", "skills", 85, 80000, "Apache-2.0", {"url":"https://github.com/pbakaus/impeccable","lenguaje":"Rust","web":"https://impeccable.style/cases/neo-mirai"}),
  p("claude-mem", "claude-mem", "Persistent session memory plugin for Claude Code and other coding agents", "skills", 84, 100000, "Apache-2.0", {"url":"https://github.com/thedotmack/claude-mem","lenguaje":"TypeScript","web":"https://cmem.ai"}),

  // === CODING AGENTS AND ASSISTANTS (10) ===
  p("opencode", "opencode", "Terminal coding agent with build and plan modes", "coding-agents", 77, 213000, "MIT", {"url":"https://github.com/anomalyco/opencode","lenguaje":"TypeScript","web":"https://opencode.ai"}),
  p("orca", "orca", "Desktop app that runs CLI coding agents in parallel git worktrees", "coding-agents", 75, 89000, "MIT", {"url":"https://github.com/stablyai/orca","lenguaje":"TypeScript","web":"https://onorca.dev"}),
  p("archon", "archon", "YAML workflow engine that runs coding agents in isolated worktrees", "coding-agents", 73, 24000, "MIT", {"url":"https://github.com/coleam00/archon","lenguaje":"TypeScript","web":"https://archon.diy"}),
  p("codex", "codex", "OpenAI's terminal coding agent that runs locally", "coding-agents", 71, 129000, "Apache-2.0", {"url":"https://github.com/openai/codex","lenguaje":"Rust","web":"https://chatgpt.com/codex"}),
  p("oh-my-openagent", "oh-my-openagent", "Terminal coding agent that runs parallel sub-agents with git-based memory", "coding-agents", 70, 70000, "custom", {"url":"https://github.com/code-yeongyu/oh-my-openagent","lenguaje":"TypeScript","web":"https://omo.dev"}),
  p("deepseek-reasoner", "deepseek-reasoner", "Coding agent for terminal, desktop, browser and VS Code, written in Go", "coding-agents", 70, 36000, "MIT", {"url":"https://github.com/esengine/DeepSeek-Reasonix","lenguaje":"Go"}),
  p("gemini-cli", "gemini-cli", "Terminal coding agent running Gemini with file, shell and MCP tools", "coding-agents", 68, 107000, "Apache-2.0", {"url":"https://github.com/google-gemini/gemini-cli","lenguaje":"TypeScript","web":"https://geminicli.com/docs/"}),
  p("openhands", "openhands", "Web control center for running coding agents and scheduled automations", "coding-agents", 68, 91000, "MIT", {"url":"https://github.com/openhands/openhands","lenguaje":"TypeScript"}),
  p("openchamber", "openchamber", "Workspace for running and reviewing OpenCode coding agents across devices", "coding-agents", 68, 11000, "MIT", {"url":"https://github.com/openchamber/openchamber","lenguaje":"TypeScript"}),
  p("open-swe", "open-swe", "LangChain coding agent that plans, implements and reviews pull requests", "coding-agents", 68, 11000, "MIT", {"url":"https://github.com/langchain-ai/open-swe","lenguaje":"Python"}),

  // === MCP SERVERS FOR DEVELOPERS (6) ===
  p("codegraph", "codegraph", "Local code knowledge graph served to coding agents over MCP", "mcp", 80, 74000, "MIT", {"url":"https://github.com/colbymchenry/codegraph","lenguaje":"TypeScript","web":"https://colbymchenry.github.io/codegraph/"}),
  p("chrome-devtools-mcp", "chrome-devtools-mcp", "MCP server that lets coding agents drive and debug a live Chrome", "mcp", 64, 53000, "Apache-2.0", {"url":"https://github.com/chromedevtools/chrome-devtools-mcp","lenguaje":"TypeScript"}),
  p("codebase-memory-mcp", "codebase-memory-mcp", "MCP server that indexes codebases into a queryable knowledge graph", "mcp", 62, 46000, "MIT", {"url":"https://github.com/deusdata/codebase-memory-mcp","lenguaje":"C"}),
  p("context7", "context7", "Fresh, version-specific library docs injected into coding agent prompts", "mcp", 57, 63000, "MIT", {"url":"https://github.com/upstash/context7","lenguaje":"TypeScript","web":"https://context7.com"}),
  p("github-mcp-server", "github-mcp-server", "MCP server exposing GitHub repos, issues, PRs and Actions to AI tools", "mcp", 54, 34000, "MIT", {"url":"https://github.com/github/github-mcp-server","lenguaje":"Go"}),
  p("cli-anything", "cli-anything", "Generates command-line wrappers so AI agents can drive desktop software", "mcp", 43, 52000, "Apache-2.0", {"url":"https://github.com/hkuds/cli-anything","lenguaje":"Python","web":"https://hkuds.github.io/CLI-Anything/"}),

  // === MCP SERVERS AND CHAT-HOST APPS (5) ===
  p("mcp-typescript-template", "mcp-typescript-template", "Express and Effect template for a stateless remote MCP server", "mcp-chat", 60, 58, "MIT", {"url":"https://github.com/nickytonline/mcp-typescript-template","lenguaje":"TypeScript"}),
  p("template-mcp-server", "template-mcp-server", "Python FastMCP server template with OAuth, OpenShift manifests and CI", "mcp-chat", 47, 66, "Apache-2.0", {"url":"https://github.com/redhat-data-and-ai/template-mcp-server","lenguaje":"Python"}),
  p("mcp-for-next.js", "mcp-for-next.js", "Stateless MCP server route for a Next.js App Router app", "mcp-chat", 41, 373, "MIT", {"url":"https://github.com/vercel-labs/mcp-for-next.js","lenguaje":"JavaScript","web":"https://vercel.com/templates/next.js/model-context-protocol-mcp-with-next-js"}),
  p("openai-apps-sdk-examples", "openai-apps-sdk-examples", "Example MCP servers and widgets for ChatGPT apps on the Apps SDK", "mcp-chat", 32, 2400, "MIT", {"url":"https://github.com/openai/openai-apps-sdk-examples","lenguaje":"TypeScript"}),
  p("mcp-forge", "mcp-forge", "Go MCP server template with OAuth discovery and JWT validation", "mcp-chat", 24, 98, "Apache-2.0", {"url":"https://github.com/achetronic/mcp-forge","lenguaje":"Go"}),

  // === CHAT APPS (10) ===
  p("langchain-nextjs-template", "langchain-nextjs-template", "Next.js routes for LangChain.js chat, agents, structured output and RAG", "chat", 63, 2500, "MIT", {"url":"https://github.com/langchain-ai/langchain-nextjs-template","lenguaje":"TypeScript","web":"https://langchain-nextjs-template.vercel.app/"}),
  p("chatbot", "chatbot", "Next.js chat template with Auth.js, Postgres history and AI Gateway models", "chat", 54, 21000, "Apache-2.0", {"url":"https://github.com/vercel/chatbot","lenguaje":"TypeScript","web":"https://chatbot.ai-sdk.dev/demo"}),
  p("chat", "chat", "Nuxt UI chat template with GitHub login, SQLite history and AI Gateway", "chat", 52, 376, "MIT", {"url":"https://github.com/nuxt-ui-templates/chat","lenguaje":"Vue","web":"https://chat-template.nuxt.dev/"}),
  p("gemini-chatbot", "gemini-chatbot", "Next.js chatbot template defaulting to Gemini with NextAuth and Postgres", "chat", 50, 1400, "Apache-2.0", {"url":"https://github.com/vercel-labs/gemini-chatbot","lenguaje":"TypeScript","web":"https://gemini.vercel.ai"}),
  p("claude-quickstarts", "claude-quickstarts", "Independent Claude API starter projects, one folder per pattern", "chat", 48, 18000, "MIT", {"url":"https://github.com/anthropics/claude-quickstarts","lenguaje":"Python"}),
  p("twitterbio", "twitterbio", "Single-form Next.js text generator streaming from Together AI", "chat", 45, 1800, "MIT", {"url":"https://github.com/nutlope/twitterbio","lenguaje":"TypeScript","web":"https://www.twitterbio.io/"}),
  p("ai-chat", "ai-chat", "Laravel 12 chat starter streaming replies through Prism to eight providers", "chat", 36, 384, "MIT", {"url":"https://github.com/pushpak1300/ai-chat","lenguaje":"PHP"}),
  p("zola", "zola", "Multi-provider chat UI on Next.js with Ollama detection and BYOK", "chat", 33, 1500, "Apache-2.0", {"url":"https://github.com/ibelick/zola","lenguaje":"TypeScript","web":"https://zola.chat"}),
  p("openai-chatkit-advanced-samples", "openai-chatkit-advanced-samples", "ChatKit feature demos with FastAPI backends and React frontends", "chat", 31, 660, "MIT", {"url":"https://github.com/openai/openai-chatkit-advanced-samples"}),
  p("openai-chatkit-starter-app", "openai-chatkit-starter-app", "Minimal self-hosted and managed OpenAI ChatKit reference apps", "chat", 23, 883, "MIT", {"url":"https://github.com/openai/openai-chatkit-starter-app","lenguaje":"Python"}),

  // === RAG AND SEARCH (10) ===
  p("azure-search-openai-demo", "azure-search-openai-demo", "Azure RAG chat reference on AI Search and Azure OpenAI", "rag", 56, 7800, "MIT", {"url":"https://github.com/azure-samples/azure-search-openai-demo","lenguaje":"Python"}),
  p("rag-postgres-openai-python", "rag-postgres-openai-python", "RAG over Postgres rows with hybrid search and SQL filters", "rag", 51, 505, "MIT", {"url":"https://github.com/azure-samples/rag-postgres-openai-python","lenguaje":"Python"}),
  p("llm-app", "llm-app", "Pathway RAG pipeline templates that re-index live data sources", "rag", 48, 59000, "MIT", {"url":"https://github.com/pathwaycom/serviette","lenguaje":"Python","web":"https://pathway.com"}),
  p("chat-langchain", "chat-langchain", "LangChain docs assistant as a Managed Deep Agent with Next.js UI", "rag", 45, 6500, "MIT", {"url":"https://github.com/langchain-ai/chat-langchain","lenguaje":"Python"}),
  p("chat-with-your-data-solution-accelerator", "chat-with-your-data-solution-accelerator", "Azure RAG chat app that answers from your documents with citations", "rag", 44, 1200, "MIT", {"url":"https://github.com/azure-samples/chat-with-your-data-solution-accelerator","lenguaje":"Python"}),
  p("llm-answer-engine", "llm-answer-engine", "Perplexity-style Next.js answer engine over Brave search results", "rag", 41, 5000, "MIT", {"url":"https://github.com/developersdigest/llm-answer-engine","lenguaje":"TypeScript"}),
  p("azure-search-openai-javascript", "azure-search-openai-javascript", "TypeScript RAG on Azure AI Search with separate indexer and search", "rag", 41, 322, "MIT", {"url":"https://github.com/azure-samples/azure-search-openai-javascript","lenguaje":"TypeScript"}),
  p("nextjs-openai-doc-search", "nextjs-openai-doc-search", "Build-time embeddings of your MDX docs into Supabase pgvector", "rag", 40, 1700, "Apache-2.0", {"url":"https://github.com/supabase-community/nextjs-openai-doc-search","lenguaje":"TypeScript"}),
  p("supabase-auth-ssr", "SupabaseAuthWithSSR", "Claude chat on Next.js 16 with Supabase auth, pgvector RAG and cost dashboards", "rag", 39, 397, "MIT", {"url":"https://github.com/electriccodeguy/supabaseauthwithssr","lenguaje":"TypeScript","web":"https://www.supa-chat.dev"}),
  p("natural-language-postgres", "natural-language-postgres", "Next.js text-to-SQL over Postgres with auto-selected charts", "rag", 32, 326, "Apache-2.0", {"url":"https://github.com/vercel-labs/natural-language-postgres","lenguaje":"TypeScript","web":"https://natural-language-postgres.vercel.app"}),

  // === AGENT BACKENDS (10) ===
  p("eve-software-factory-template", "eve-software-factory-template", "Pipeline that turns GitHub or Linear issues into reviewed draft PRs", "agents", 65, 1200, "MIT", {"url":"https://github.com/vercel-labs/eve-software-factory-template","lenguaje":"TypeScript","web":"https://ask-foreman.dev"}),
  p("marketing-team-eve-template", "marketing-team-eve-template", "eve lead agent delegating to five marketing specialists with approval gates", "agents", 59, 450, "MIT", {"url":"https://github.com/vercel-labs/marketing-team-eve-template","lenguaje":"TypeScript","web":"https://eve.dev"}),
  p("personal-agent-template", "personal-agent-template", "eve and Nuxt personal agent with Slack, GitHub, Linear and per-user memory", "agents", 57, 476, "MIT", {"url":"https://github.com/vercel-labs/personal-agent-template","lenguaje":"TypeScript"}),
  p("adk-recipes", "adk-recipes", "Runnable Agent Development Kit recipes, from patterns to deployable agents", "agents", 53, 10000, "Apache-2.0", {"url":"https://github.com/google/adk-recipes","lenguaje":"Python"}),
  p("ai-town", "ai-town", "Generative agent city simulation on Convex with Ollama by default", "agents", 52, 11000, "MIT", {"url":"https://github.com/a16z-infra/ai-town","lenguaje":"TypeScript","web":"https://www.convex.dev/ai-town"}),
  p("knowledge-agent-template", "knowledge-agent-template", "Nuxt knowledge agent that greps a synced snapshot repo instead of embedding", "agents", 48, 1100, "MIT", {"url":"https://github.com/vercel-labs/knowledge-agent-template","lenguaje":"TypeScript"}),
  p("open-tag", "open-tag", "Slack and Teams knowledge agent on LangGraph and CopilotKit Channels", "agents", 47, 1300, "MIT", {"url":"https://github.com/CopilotKit/OpenTag","lenguaje":"Python"}),
  p("react-agent", "react-agent", "Minimal Python LangGraph ReAct agent with Tavily, ready for Studio", "agents", 47, 852, "MIT", {"url":"https://github.com/langchain-ai/react-agent","lenguaje":"Python"}),
  p("azure-ai-travel-agents", "azure-ai-travel-agents", "Travel-agency multi-agent sample using MCP servers in four languages", "agents", 45, 483, "MIT", {"url":"https://github.com/azure-samples/azure-ai-travel-agents","lenguaje":"TypeScript"}),
  p("openai-cua-sample-app", "openai-cua-sample-app", "Computer-use agent loops for Playwright browsers and PyAutoGUI desktops", "agents", 44, 1900, "MIT", {"url":"https://github.com/openai/openai-cua-sample-app","lenguaje":"TypeScript"}),

  // === AGENT UI AND GENERATIVE UI (6) ===
  p("agent-chat-ui", "agent-chat-ui", "Next.js chat frontend for any LangGraph server with interrupts and artifacts", "agent-ui", 45, 3200, "MIT", {"url":"https://github.com/langchain-ai/agent-chat-ui","lenguaje":"TypeScript","web":"https://agentchat.vercel.app"}),
  p("open-generative-ui", "OpenGenerativeUI", "Chat interface that answers with 3D models, charts, calculators and maps", "agent-ui", 45, 2500, "MIT", {"url":"https://github.com/copilotkit/openintelligentui","lenguaje":"TypeScript","web":"https://copilotkit.ai"}),
  p("agent-ui", "agent-ui", "Next.js chat frontend for Agno AgentOS with tool calls and reasoning", "agent-ui", 40, 1900, "MIT", {"url":"https://github.com/agno-agi/agent-ui","lenguaje":"TypeScript"}),
  p("stockbot-on-groq", "stockbot-on-groq", "Groq chatbot answering with TradingView widgets via AI SDK generative UI", "agent-ui", 24, 1500, "Apache-2.0", {"url":"https://github.com/bklieger-groq/stockbot-on-groq","lenguaje":"TypeScript","web":"https://groq-stockbot.vercel.app/"}),
  p("assistant-ui-stockbroker", "assistant-ui-stockbroker", "assistant-ui frontend and LangGraph.js stockbroker agent with approvals", "agent-ui", 13, 281, "MIT", {"url":"https://github.com/assistant-ui/assistant-ui-stockbroker","lenguaje":"TypeScript"}),
  p("openai-structured-outputs-samples", "openai-structured-outputs-samples", "Three Next.js samples driving UI from schema-constrained OpenAI outputs", "agent-ui", 11, 685, "MIT", {"url":"https://github.com/openai/openai-structured-outputs-samples","lenguaje":"TypeScript"}),

  // === VOICE AND REALTIME (10) ===
  p("agent-starter-react", "agent-starter-react", "Next.js voice assistant frontend for LiveKit Agents", "voice", 51, 949, "MIT", {"url":"https://github.com/livekit-examples/agent-starter-react","lenguaje":"TypeScript"}),
  p("agent-starter-python", "agent-starter-python", "Python voice agent on LiveKit Agents with turn detection and simulations", "voice", 50, 264, "MIT", {"url":"https://github.com/livekit-examples/agent-starter-python","lenguaje":"Python","web":"https://livekit.io/"}),
  p("agent-starter-node", "agent-starter-node", "Node.js voice agent on LiveKit Agents with turn detection and simulations", "voice", 50, 114, "MIT", {"url":"https://github.com/livekit-examples/agent-starter-node","lenguaje":"TypeScript","web":"https://livekit.io/"}),
  p("voice-ui-kit", "voice-ui-kit", "React components and templates for Pipecat voice agent frontends", "voice", 45, 419, "BSD-2-Clause", {"url":"https://github.com/pipecat-ai/voice-ui-kit","lenguaje":"TypeScript"}),
  p("pipecat-examples", "pipecat-examples", "Runnable Pipecat voice agent examples for phone, web and deployment", "voice", 41, 395, "BSD-2-Clause", {"url":"https://github.com/pipecat-ai/pipecat-examples","lenguaje":"Python"}),
  p("agent-starter-android", "agent-starter-android", "Kotlin and Jetpack Compose voice assistant client for LiveKit Agents", "voice", 41, 104, "MIT", {"url":"https://github.com/livekit-examples/agent-starter-android","lenguaje":"Kotlin"}),
  p("agent-starter-swift", "agent-starter-swift", "SwiftUI voice agent client for iOS, macOS and visionOS on LiveKit", "voice", 40, 97, "MIT", {"url":"https://github.com/livekit-examples/agent-starter-swift","lenguaje":"Swift"}),
  p("agent-starter-flutter", "agent-starter-flutter", "Flutter voice agent client for iOS, Android, macOS and web", "voice", 40, 93, "MIT", {"url":"https://github.com/livekit-examples/agent-starter-flutter","lenguaje":"Dart"}),
  p("agent-starter-react-native", "agent-starter-react-native", "Expo React Native voice assistant client for LiveKit Agents", "voice", 36, 84, "MIT", {"url":"https://github.com/livekit-examples/agent-starter-react-native","lenguaje":"TypeScript"}),
  p("agent-starter-embed", "agent-starter-embed", "Deprecated Next.js embed widget for a LiveKit voice agent", "voice", 35, 85, "MIT", {"url":"https://github.com/livekit-examples/agent-starter-embed","lenguaje":"TypeScript"}),

  // === SAAS BOILERPLATES (7) ===
  p("ant-design-pro", "ant-design-pro", "React admin dashboard template based on Ant Design 6 and Umi Max", "saas", 68, 39000, "MIT", {"url":"https://github.com/ant-design/ant-design-pro","lenguaje":"TypeScript","web":"https://preview.pro.ant.design"}),
  p("velobase-harness", "velobase-harness", "Next.js AI SaaS base with credits, usage billing, workers and anti-abuse", "saas", 56, 609, "MIT", {"url":"https://github.com/velobase/velobase-harness","lenguaje":"TypeScript"}),
  p("hackathon-starter", "hackathon-starter", "Node.js and Express boilerplate with auth, API examples and AI samples", "saas", 52, 35000, "MIT", {"url":"https://github.com/sahat/hackathon-starter","lenguaje":"JavaScript","web":"https://hackathon-starter-1.ydftech.com"}),
  p("open-saas", "open-saas", "Wasp SaaS template with auth, three payment providers and OpenAI demo", "saas", 47, 16000, "MIT", {"url":"https://github.com/wasp-lang/open-saas","lenguaje":"MDX","web":"https://opensaas.sh"}),
  p("ai-fullstack-saas-boilerplate", "AI-Fullstack-SaaS-Boilerplate", "Fastify, tRPC and React SaaS base with Better Auth and SSE chat", "saas", 36, 1400, "MIT", {"url":"https://github.com/alan345/ai-fullstack-saas-boilerplate","lenguaje":"TypeScript","web":"https://fsb-client.onrender.com"}),
  p("next-ai-starter", "next-ai-starter", "Next.js 14, tRPC and Prisma starter with LLM SDKs and agent checklists", "saas", 28, 511, "MIT", {"url":"https://github.com/kleneway/next-ai-starter","lenguaje":"TypeScript"}),
  p("lastsaas", "lastsaas", "Go multi-tenant SaaS kit with Stripe billing and an MCP admin server", "saas", 19, 173, "MIT", {"url":"https://github.com/metavert-io/lastsaas","lenguaje":"Go","web":"https://metavert.io/lastsaas"}),

  // === APP BUILDER STARTERS (7) ===
  p("ai-website-cloner-template", "ai-website-cloner-template", "Next.js template with an agent skill that rebuilds a website from its URL", "app-builder", 77, 36000, "MIT", {"url":"https://github.com/jcodesmore/ai-website-cloner-template","lenguaje":"TypeScript","web":"https://youtu.be/O669pVZ_qr0"}),
  p("jeecgboot", "jeecgboot", "Java low-code platform with code generator and built-in AI app builder", "app-builder", 63, 48000, "Apache-2.0", {"url":"https://github.com/jeecgboot/jeecgboot","lenguaje":"Java","web":"https://boot3.jeecg.com"}),
  p("llamacoder", "llamacoder", "Open-source Claude Artifacts clone generating React apps with Llama", "app-builder", 48, 7100, "MIT", {"url":"https://github.com/nutlope/llamacoder","lenguaje":"TypeScript","web":"https://www.llamacoder.io"}),
  p("open-agents", "open-agents", "Reference app for background coding agents on Vercel sandboxes", "app-builder", 45, 5800, "MIT", {"url":"https://github.com/vercel-labs/open-agents","lenguaje":"TypeScript","web":"https://open-agents.dev/"}),
  p("vibesdk", "vibesdk", "Self-hosted prompt-to-app platform on Cloudflare Workers and Durable Objects", "app-builder", 44, 5400, "MIT", {"url":"https://github.com/cloudflare/vibesdk","lenguaje":"TypeScript","web":"https://build.cloudflare.dev"}),
  p("fragments", "fragments", "Open-source Claude Artifacts that runs AI-generated apps in sandboxes", "app-builder", 41, 6400, "Apache-2.0", {"url":"https://github.com/e2b-dev/fragments","lenguaje":"TypeScript","web":"https://fragments.e2b.dev"}),
  p("coding-agent-template", "coding-agent-template", "Run Claude Code, Codex and other coding CLIs in Vercel Sandbox", "app-builder", 38, 1800, "Apache-2.0", {"url":"https://github.com/vercel-labs/coding-agent-template","lenguaje":"TypeScript"}),

  // === AI EDITORS AND WORKFLOW CANVASES (4) ===
  p("plate-playground-template", "plate-playground-template", "Next.js rich-text editor template on Plate with AI commands", "editors", 54, 241, "MIT", {"url":"https://github.com/udecode/plate-playground-template","lenguaje":"TypeScript"}),
  p("editor", "editor", "Notion-style Nuxt editor with AI completions and optional collaboration", "editors", 50, 171, "MIT", {"url":"https://github.com/nuxt-ui-templates/editor","lenguaje":"TypeScript","web":"https://editor-template.nuxt.dev/"}),
  p("workflow-builder-template", "workflow-builder-template", "Visual AI workflow builder on Workflow DevKit with real integrations", "editors", 36, 1200, "Apache-2.0", {"url":"https://github.com/vercel-labs/workflow-builder-template","lenguaje":"TypeScript"}),
  p("tersa", "tersa", "Node canvas for chaining text, image and video models via AI Gateway", "editors", 25, 1000, "MIT", {"url":"https://github.com/vercel-labs/tersa","lenguaje":"TypeScript"}),

  // === CLOUD REFERENCE ARCHITECTURES (7) ===
  p("agent-landing-zone", "agent-landing-zone", "Azure infrastructure templates for deploying enterprise agents on Foundry", "cloud", 64, 1200, "MIT", {"url":"https://github.com/azure/agent-landing-zone","lenguaje":"Python"}),
  p("fullstack-solution-template-for-agentcore", "fullstack-solution-template-for-agentcore", "React frontend and AgentCore backend starter deployed to AWS with CDK", "cloud", 44, 597, "Apache-2.0", {"url":"https://github.com/awslabs/fullstack-solution-template-for-agentcore","lenguaje":"Python"}),
  p("azurechat", "azurechat", "Enterprise private chat on Azure OpenAI with document chat and personas", "cloud", 42, 1400, "MIT", {"url":"https://github.com/microsoft/azurechat","lenguaje":"TypeScript"}),
  p("openai-chat-app-quickstart", "openai-chat-app-quickstart", "Minimal Azure OpenAI chat app with managed identity", "cloud", 40, 254, "MIT", {"url":"https://github.com/azure-samples/openai-chat-app-quickstart","lenguaje":"Bicep"}),
  p("get-started-with-ai-agents", "get-started-with-ai-agents", "Azure azd template for a Foundry agent chat app with file search", "cloud", 33, 374, "MIT", {"url":"https://github.com/azure-samples/get-started-with-ai-agents","lenguaje":"Bicep"}),
  p("serverless-rag-demo", "serverless-rag-demo", "AWS CDK sample for document RAG chat and multi-agent workflows on Bedrock", "cloud", 33, 223, "MIT-0", {"url":"https://github.com/aws-samples/serverless-rag-demo","lenguaje":"Python"}),
  p("openai-chat-vision-quickstart", "openai-chat-vision-quickstart", "Quart chat app that answers questions about uploaded images via Azure OpenAI", "cloud", 29, 224, "MIT", {"url":"https://github.com/azure-samples/openai-chat-vision-quickstart","lenguaje":"Jupyter Notebook"}),

  // === AI API BACKENDS (6) ===
  p("agent-service-toolkit", "agent-service-toolkit", "LangGraph agents served by FastAPI with a Streamlit chat client", "ai-api", 70, 4500, "MIT", {"url":"https://github.com/joshuac215/agent-service-toolkit","lenguaje":"Python","web":"https://agent-service-toolkit.streamlit.app/"}),
  p("fastapi-langgraph-agent-template", "fastapi-langgraph-agent-production-ready-template", "FastAPI service for a LangGraph agent with auth, memory and tracing", "ai-api", 55, 2700, "MIT", {"url":"https://github.com/wassim249/fastapi-langgraph-agent-production-ready-template","lenguaje":"Python"}),
  p("full-stack-ai-agent-template", "full-stack-ai-agent-template", "Project generator for FastAPI and Next.js apps with agents and RAG", "ai-api", 55, 1900, "MIT", {"url":"https://github.com/vstorm-co/full-stack-ai-agent-template","lenguaje":"Python"}),
  p("generative-ai-project-template", "generative-ai-project-template", "uv workspace with FastAPI, NiceGUI, LiteLLM and Promptfoo evals", "ai-api", 51, 118, "MIT", {"url":"https://github.com/aminedjeghri/generative-ai-project-template","lenguaje":"Python"}),
  p("nodejs-api-boilerplate", "nodejs-api-boilerplate", "Express TypeScript CRUD API template with an LLM module generator", "ai-api", 31, 164, "MIT", {"url":"https://github.com/vyancharuk/nodejs-api-boilerplate","lenguaje":"TypeScript"}),
  p("genai-api", "genai-api", "Hono API on Cloudflare Workers proxying Gemini with bearer auth", "ai-api", 28, 111, "Apache-2.0", {"url":"https://github.com/louisbrulenaudet/genai-api","lenguaje":"TypeScript"}),

  // === MOBILE AND BROWSER EXTENSIONS (2) ===
  p("react-native-ai", "react-native-ai", "Expo chat and image app with an Express proxy for multiple LLMs", "mobile", 51, 1300, "MIT", {"url":"https://github.com/dabit3/react-native-ai","lenguaje":"TypeScript"}),
  p("extro", "extro", "WXT and React browser extension starter with Supabase auth and AI", "mobile", 37, 413, "MIT", {"url":"https://github.com/turbostarter/extro","lenguaje":"TypeScript"}),

  // === CODE REVIEW (1) ===
  p("open-code-review", "open-code-review", "CLI that reviews Git diffs with an LLM agent and line-level comments", "code-review", 73, 46000, "Apache-2.0", {"url":"https://github.com/alibaba/open-code-review","lenguaje":"Go","web":"https://open-codereview.ai"}),

  // === DESIGN TO CODE (2) ===
  p("screenshot-to-code", "screenshot-to-code", "Turns screenshots and mockups into Tailwind, React or Vue code", "design-to-code", 65, 80000, "MIT", {"url":"https://github.com/abi/screenshot-to-code","lenguaje":"Python","web":"https://screenshottocode.com"}),
  p("onlook", "onlook", "Visual editor that edits Next.js and Tailwind apps with AI", "design-to-code", 47, 27000, "Apache-2.0", {"url":"https://github.com/onlook-dev/onlook","lenguaje":"TypeScript","web":"https://onlook.com"}),

  // === BACKENDS AND DATABASES (2) ===
  p("supabase", "supabase", "Postgres backend with auth, storage, realtime and edge functions", "backends", 73, 111000, "Apache-2.0", {"url":"https://github.com/supabase/supabase","lenguaje":"TypeScript","web":"https://supabase.com"}),
  p("graphql-engine", "graphql-engine", "GraphQL API layer over Postgres, MongoDB, ClickHouse and SQL Server", "backends", 55, 32000, "Apache-2.0", {"url":"https://github.com/hasura/graphql-engine","lenguaje":"TypeScript","web":"https://hasura.io/"}),

  // === DEPLOY AND HOSTING (2) ===
  p("dokploy", "dokploy", "Self-hosted PaaS for deploying apps and databases on your own servers", "deploy", 85, 38000, "custom", {"url":"https://github.com/dokploy/dokploy","lenguaje":"TypeScript","web":"https://app.dokploy.com"}),
  p("dokku", "dokku", "Self-hosted mini-Heroku PaaS that deploys apps with git push", "deploy", 65, 32000, "MIT", {"url":"https://github.com/dokku/dokku","lenguaje":"Go","web":"https://dokku.com"}),

];

const payload = JSON.stringify(proyectos, null, 2) + '\n';
const destinos = [
  join(rootDir, 'data', 'proyectos.json'),
  join(rootDir, 'web', 'src', 'data', 'proyectos.json'),
];

for (const destino of destinos) {
  writeFileSync(destino, payload, 'utf-8');
}

const conUrl = proyectos.filter((pr) => pr.url).length;
const conWeb = proyectos.filter((pr) => pr.web).length;
console.log(`✅ Sincronizados ${proyectos.length} proyectos (${conUrl} con repo GitHub, ${conWeb} con demo/web)`);

const cats = {};
for (const pr of proyectos) cats[pr.categoria] = (cats[pr.categoria] || 0) + 1;
console.log('\n📊 Por categoría:');
for (const [c, n] of Object.entries(cats).sort((a, b) => b[1] - a[1])) {
  console.log(`   ${c.padEnd(18)} ${n}`);
}
