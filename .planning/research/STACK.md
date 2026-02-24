# Stack Research

**Domain:** AI Document Intelligence & Chat Platform
**Researched:** 2026-02-25
**Confidence:** HIGH (core stack verified via official sources; supporting libraries MEDIUM)

---

## Recommended Stack

### Frontend — Core Technologies

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| Next.js | 16.1 | React meta-framework (App Router) | Stable Turbopack by default for dev and build. PPR and `use cache` for instant navigation. Official Vercel deployment support. React 19 support baked in. The project already specifies Next.js. | HIGH |
| React | 19.x | UI library | Ships with Next.js 16. Server Components, Actions, and `use()` hook are production-ready. No reason to pin to 18. | HIGH |
| TypeScript | 5.7+ | Type safety | Next.js 16 ships with TS 5.7 support. Strict mode is mandated by the project CLAUDE.md. | HIGH |
| Tailwind CSS | 4.1 | Utility-first CSS | v4 is a full rewrite: 5x faster full builds, 100x faster incremental builds. Zero-config by default (`@import "tailwindcss"` and go). CSS-native configuration replaces `tailwind.config.js`. Project CLAUDE.md mandates Tailwind-only styling. | HIGH |

### Frontend — UI Components & Design

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| MUI (Material UI) | 7.x | Pre-built Material Design components | v7 ships with full React 19 support and performance improvements. Use MUI for complex components (dialogs, menus, data tables, form controls) and Tailwind for layout and custom styling. MUI v7 supports CSS layers integration with Tailwind v4 so utility classes override MUI styles cleanly without `!important`. Project mandates Material Design. | HIGH |
| @mui/icons-material | 7.x | Material Design icons | Consistent icon set that matches MUI component design language. Tree-shakeable. | HIGH |

### Frontend — State Management & Data

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| Zustand | 5.0 | Global client state management | Lightweight (1.1KB), hook-based, SSR-friendly. Use for chat state, UI state, user preferences. Avoids React Context re-render problems when stacking 5+ providers. 2.6x faster updates than Context in benchmarks. Use React Context ONLY for auth/theme (low-frequency updates). | HIGH |
| @supabase/supabase-js | 2.97+ | Supabase client SDK (auth, DB, storage) | Official SDK. Handles auth session management, token refresh, and database queries from the client. Active maintenance with frequent releases. | HIGH |
| @supabase/ssr | latest | Supabase server-side auth for Next.js | Required for Next.js App Router SSR auth patterns. Creates Supabase client for server components and middleware. | MEDIUM |

### Frontend — SSE & Streaming

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| Native Fetch API + ReadableStream | built-in | POST-based SSE consumption | The backend uses POST for SSE (to send message body). Native `fetch()` with `getReader()` on the response body handles this cleanly. No external dependency needed. The `TextDecoderStream` API parses the SSE text stream. Avoid `EventSource` (GET-only, no custom headers). | HIGH |

**Why not @microsoft/fetch-event-source:** The library is unmaintained (last meaningful update 2022). The native Fetch + ReadableStream approach is well-documented for Next.js 16 and requires zero dependencies. If a wrapper is needed later, `@sentool/fetch-event-source` (actively maintained fork) is the backup option.

### Frontend — Markdown & Chat Rendering

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| react-markdown | 10.1 | Render LLM markdown responses | Safe by default (no `dangerouslySetInnerHTML`). Plugin ecosystem for GFM tables, syntax highlighting. 4800+ dependents. | HIGH |
| rehype-highlight | latest | Code syntax highlighting in chat | Plugs into react-markdown. Lightweight compared to Prism-based alternatives. | MEDIUM |
| remark-gfm | latest | GitHub Flavored Markdown support | Tables, strikethrough, task lists in LLM responses. | MEDIUM |

### Frontend — Testing & Dev Tools

| Tool | Version | Purpose | Why Recommended | Confidence |
|------|---------|---------|-----------------|------------|
| Vitest | 3.x | Unit & integration testing | 10-20x faster than Jest. Native ESM and TypeScript support. Minimal config with Next.js. State of JS 2024 showed Vitest overtaking Jest in developer satisfaction. | HIGH |
| React Testing Library | 16.x | Component testing | De facto standard for testing React components. Works with Vitest. | HIGH |
| Playwright | latest | E2E testing | Cross-browser, reliable. Better than Cypress for modern Next.js apps. | MEDIUM |
| ESLint | 9.x | Linting | Flat config format in v9. Next.js 16 ships with ESLint integration. | HIGH |
| Prettier | 3.x | Code formatting | Consistent formatting. Integrates with Tailwind CSS class sorting plugin. | HIGH |

---

### Backend — Core Technologies

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| Python | 3.12+ | Runtime | 3.12 has significant performance improvements (up to 25% faster than 3.11). Stable, well-supported. 3.13 available but 3.12 has broader library compatibility. | HIGH |
| FastAPI | 0.128+ | HTTP framework | Async-native, automatic OpenAPI docs, Pydantic integration, dependency injection. Project is already built on FastAPI. `fastapi[standard]` is the recommended install (includes uvicorn). | HIGH |
| Pydantic | 2.12 | Data validation & settings | v2 is 5-17x faster than v1 (Rust core). `BaseSettings` for env config. Type-safe request/response models. Initial Python 3.14 support. | HIGH |
| uvicorn | 0.41 | ASGI server | Standard production server for FastAPI. Used in local dev; Vercel handles production runtime. | HIGH |
| sse-starlette | 3.2 | SSE streaming | W3C SSE spec compliant. Python 3.13 support. Production-ready. The only well-maintained SSE library for Starlette/FastAPI. | HIGH |

### Backend — LLM Orchestration

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| LiteLLM | latest (actively released) | Multi-provider LLM abstraction | Unified OpenAI-compatible interface for 100+ LLM providers (Anthropic, OpenAI, Azure, Bedrock). Built-in cost tracking, retry/fallback logic, error handling with OpenAI-compatible exceptions. Stateless, MIT license. This is the multi-provider bridge — call `litellm.completion()` with any model string. | HIGH |
| LangGraph | 1.0.9 | Agentic workflow orchestration | v1.0 GA (Nov 2025). Stable API with no breaking changes until 2.0. Use for the chat pipeline: retrieval step, context assembly, LLM call, post-processing. Graph-based state machines for complex multi-step flows (skills, web search). | HIGH |
| LangChain Core | 1.0.x | Base abstractions (prompts, output parsers) | v1.0 GA. Use sparingly — only for prompt templates, output parsers, and document loaders. Do NOT use LangChain's high-level chains or agents (use LangGraph instead). | MEDIUM |
| langchain-litellm | latest | LangChain + LiteLLM bridge | Official integration. Allows LangGraph nodes to use LiteLLM for model calls, combining LangGraph's workflow orchestration with LiteLLM's multi-provider routing. | MEDIUM |

**Architecture decision:** LiteLLM handles the multi-provider abstraction (the "which LLM to call" problem). LangGraph handles the workflow orchestration (the "what steps to execute" problem). They are complementary, not competing. The custom LLM factory pattern described in the CLAUDE.md wraps LiteLLM — the factory resolves user config to a model string, then delegates to LiteLLM.

### Backend — Document Processing (v2)

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| unstructured | 0.18+ | Multi-format document parsing | Handles PDF, DOCX, PPTX, XLSX, HTML, RTF, Markdown, images. Returns semantic elements (Title, NarrativeText, ListItem, Table) ideal for chunking. 64+ file types. Single library covers all v2 document requirements. | HIGH |
| langchain-text-splitters | 1.0.x | Text chunking for RAG | `RecursiveCharacterTextSplitter` is the standard default. Semantic chunking available for higher quality. 256-512 tokens with 10-20% overlap is the 2025 best practice. | HIGH |

**Why not pymupdf4llm or docling:** Both are strong for PDF-only extraction, but Weaved supports 9+ document formats. Unstructured handles all of them with a single `partition()` call. Avoids maintaining separate extraction pipelines per format.

### Backend — Embeddings (v2)

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| OpenAI text-embedding-3-small | API | Default embedding model | 1536 dimensions, strong retrieval accuracy, consistent latency, most popular in production RAG systems. Users provide their own OpenAI key. Cost-effective at $0.02/1M tokens. | HIGH |

**Dimensionality note:** Use 1024 dimensions (via the `dimensions` parameter on text-embedding-3-small) instead of the full 1536. Supabase/pgvector benchmarks show reducing dimensions maintains 97% accuracy while halving memory and doubling query throughput. This is a significant production optimization.

**Alternative for non-OpenAI users:** If the user only has an Anthropic key, use LiteLLM's embedding support to route to Bedrock Titan embeddings or Cohere Embed v3 as fallbacks. The embedding model should be configurable per user.

### Backend — Auth & Security

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| supabase-py | 2.28 | Supabase Python client | Official SDK. `auth.get_user(token)` for JWT verification. Database queries, storage operations. Active maintenance. | HIGH |
| PyJWT | 2.11 | JWT token operations (backup) | Use if you need to decode JWT claims without a Supabase round-trip (e.g., extracting user_id from token locally for logging). Actively maintained, unlike python-jose (abandoned since 2021). FastAPI officially moved recommendation from python-jose to PyJWT. | HIGH |

**Why not python-jose:** Abandoned. Last release was 2021. Known security vulnerabilities. FastAPI community explicitly recommends migrating to PyJWT. PyJWT supports all the same algorithms (HMAC, RSA, ECDSA) and JWK validation.

### Backend — Testing & Dev Tools

| Tool | Version | Purpose | Why Recommended | Confidence |
|------|---------|---------|-----------------|------------|
| pytest | 9.0 | Test runner | Standard Python test framework. Async support via pytest-asyncio. | HIGH |
| pytest-asyncio | latest | Async test support | Required for testing async FastAPI handlers and services. | HIGH |
| ruff | 0.15 | Linter + formatter | 10-100x faster than Flake8+Black combined. Replaces Flake8, Black, isort, pyupgrade. 800+ built-in rules. Rust-based. Project CLAUDE.md mandates ruff. | HIGH |
| httpx | latest | Async HTTP test client | `AsyncClient` for testing FastAPI endpoints. Replaces `requests` for async tests. | HIGH |
| uv | latest | Package manager | 10-100x faster than pip. Replaces pip, pip-tools, virtualenv. Made by the same team as ruff (Astral). Drop-in pip replacement. | MEDIUM |

---

### Database & Infrastructure

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| Supabase | managed service | Auth, Postgres, Storage, pgvector | Already provisioned. Single platform for all data needs. No need for additional infrastructure at 10-50 user scale. | HIGH |
| PostgreSQL (via Supabase) | 15+ | Relational database | Supabase runs managed Postgres. RLS policies for user data isolation. | HIGH |
| pgvector | 0.7+ (via Supabase) | Vector similarity search | HNSW indexing for fast approximate nearest neighbor search. Supabase manages the extension. pgvectorscale available for scaling beyond 50M vectors (not needed at launch). | HIGH |
| Supabase Storage | managed | File storage for document uploads | User-scoped paths. Direct SDK integration. No need for separate S3/GCS. | HIGH |
| Vercel | managed | Backend deployment (serverless) | Already configured. Response streaming enabled for SSE. Pro plan gives 5-minute timeout (adequate for most LLM streams). | HIGH |

---

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| LLM abstraction | LiteLLM | Raw provider SDKs (openai, anthropic) | LiteLLM gives unified interface for 100+ providers with 3 lines of code. Raw SDKs mean maintaining separate code paths per provider. |
| LLM abstraction | LiteLLM | LangChain ChatModel | LangChain's model abstractions add unnecessary complexity. LiteLLM is purpose-built for multi-provider routing. Use LangChain only for prompts/parsers. |
| Workflow orchestration | LangGraph | LangChain Chains/Agents | LangGraph replaced LangChain's legacy agent system. Graph-based state machines are more predictable and debuggable than chain-based approaches. |
| State management | Zustand | Redux Toolkit | Redux is overkill for this app. Zustand provides same capabilities with 1/10th the boilerplate. No actions, reducers, or middleware config needed. |
| State management | Zustand | React Context (for everything) | Context causes unnecessary re-renders when stacking 5+ providers. Use Context only for auth and theme. Zustand for everything else. |
| CSS framework | Tailwind CSS v4 | CSS Modules / styled-components | Project mandates Tailwind-only. Tailwind v4 is faster and zero-config. CSS-in-JS has runtime cost. |
| UI components | MUI 7 | shadcn/ui | shadcn/ui is excellent but not Material Design. Project explicitly requires Material Design principles. MUI is the canonical Material Design React library. |
| UI components | MUI 7 | Material Tailwind | Material Tailwind is less mature, smaller component set, inconsistent API. MUI has 15+ years of Material Design implementation. |
| Document parsing | unstructured | Per-format libraries (pymupdf + python-docx + etc.) | Maintaining 9+ separate extraction libraries is a maintenance burden. Unstructured handles all formats with one API. |
| JWT library | PyJWT | python-jose | python-jose is abandoned (last release 2021), has unpatched CVEs. PyJWT is actively maintained, FastAPI-recommended. |
| Testing (FE) | Vitest | Jest | Vitest is 10-20x faster, native ESM/TS support, minimal config. Jest requires transform config for TypeScript. |
| Package manager (BE) | uv | pip | uv is 10-100x faster, handles virtualenvs, made by Astral (ruff team). pip works but is slow. |
| SSE client (FE) | Native Fetch + ReadableStream | @microsoft/fetch-event-source | The Microsoft library is unmaintained. Native Fetch API handles POST-based SSE cleanly in modern browsers. |
| Embedding model | text-embedding-3-small (1024 dim) | text-embedding-3-large | Small model at 1024 dims offers 97% of large model accuracy at 1/6th the cost and 2x query speed. Start small, upgrade only if retrieval quality demands it. |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| python-jose | Abandoned since 2021. Unpatched security vulnerabilities. FastAPI community explicitly moved away. | PyJWT 2.11 |
| LangChain Agents (legacy) | Replaced by LangGraph. Legacy agents are unpredictable, hard to debug, and officially deprecated in favor of LangGraph. | LangGraph 1.0 |
| LangChain high-level Chains | Over-abstracted, hide control flow, make debugging difficult. LangGraph provides explicit state machines. | LangGraph nodes + edges |
| EventSource API (browser) | GET-only. Cannot send request body. Cannot set custom headers (Authorization). Incompatible with POST-based SSE backend. | Native Fetch + ReadableStream |
| @microsoft/fetch-event-source | Unmaintained since 2022. Owner not accepting PRs. | Native Fetch API or @sentool/fetch-event-source if wrapper needed |
| Redux / Redux Toolkit | Massive boilerplate for a small-to-medium app. Actions, reducers, middleware, slices. Zustand does the same in 10 lines. | Zustand 5 |
| styled-components / Emotion | CSS-in-JS has runtime cost. Project mandates Tailwind-only. Mixing styling approaches creates inconsistency. | Tailwind CSS v4 |
| Tailwind CSS v3 | v4 is a full rewrite with 5-100x performance improvements. v3 requires manual config file, content paths, @tailwind directives. v4 is zero-config. | Tailwind CSS v4 |
| text-embedding-ada-002 | Older OpenAI embedding model. text-embedding-3-small is cheaper, supports dimension reduction, and has better retrieval accuracy. | text-embedding-3-small |
| Pinecone / Weaviate / Qdrant | External vector DB adds another service dependency. Supabase pgvector is already provisioned, runs in the same database, and benchmarks show 28x lower p95 latency than Pinecone s1. | Supabase pgvector |
| Firebase / Auth0 | Supabase is already provisioned and handles auth, DB, storage, and vectors in one platform. Adding another auth provider fragments infrastructure. | Supabase Auth |
| Express.js / Node.js backend | Python is required for the LLM ecosystem (LangGraph, LangChain, LiteLLM, unstructured). Node alternatives are less mature for AI/ML. | FastAPI |
| Flask | No async support, no built-in validation, no dependency injection. FastAPI is the modern Python web framework standard for AI backends. | FastAPI |
| shadcn/ui | Not Material Design. Beautiful library but wrong design system for this project. | MUI 7 |

---

## Installation

### Frontend

```bash
# Core (Next.js 16 includes React 19 and TypeScript)
npx create-next-app@latest weaved-fe --typescript --tailwind --app --src-dir

# UI Components (Material Design)
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled

# State Management
npm install zustand

# Supabase
npm install @supabase/supabase-js @supabase/ssr

# Markdown Rendering (for chat)
npm install react-markdown remark-gfm rehype-highlight

# Dev Dependencies
npm install -D vitest @testing-library/react @testing-library/jest-dom
npm install -D prettier prettier-plugin-tailwindcss
npm install -D @playwright/test
```

### Backend

```bash
# Use uv for fast package management (recommended)
pip install uv
uv venv
source .venv/bin/activate

# Core
uv pip install "fastapi[standard]" pydantic pydantic-settings sse-starlette

# Supabase
uv pip install supabase

# LLM Orchestration
uv pip install litellm langgraph langchain-core langchain-litellm

# JWT (backup for local token decode)
uv pip install PyJWT

# Document Processing (v2 — install when needed)
uv pip install "unstructured[all-docs]" langchain-text-splitters

# Dev Dependencies
uv pip install ruff pytest pytest-asyncio httpx
```

---

## Stack Patterns by Variant

**If deploying frontend on Vercel (recommended):**
- Use Next.js App Router with server components for initial page loads
- Use `@supabase/ssr` for server-side auth in middleware
- SSR for auth-gated pages, client components for interactive chat
- Vercel handles build, CDN, and edge functions automatically

**If deploying frontend elsewhere:**
- Next.js standalone output mode (`output: 'standalone'` in next.config.js)
- Docker container deployment
- Handle CDN separately

**If LLM response times exceed Vercel timeout (60s standard / 5min pro):**
- Implement chunked responses: backend breaks long LLM responses into segments
- Client reconnection with message ID to resume from last received chunk
- Consider Vercel Fluid compute for streaming endpoints (if available on plan)

**If a user only has one LLM provider configured:**
- LiteLLM still works — just routes to single provider
- No unnecessary abstraction cost
- Embedding model fallback chain: OpenAI > Cohere > Bedrock Titan

---

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| Next.js 16.1 | React 19.x | Bundled together. Do not install React separately. |
| Next.js 16.1 | Tailwind CSS v4.1 | Native support. CSS import only, no config file needed. |
| MUI 7.x | React 19.x | v7 was released specifically for React 19 compatibility. |
| MUI 7.x | Tailwind CSS v4 | Use CSS layers (`@layer mui`) for clean style precedence. |
| FastAPI 0.128+ | Pydantic 2.12 | FastAPI requires Pydantic v2. Do not use Pydantic v1. |
| FastAPI 0.128+ | sse-starlette 3.2 | Both built on Starlette. Version-compatible. |
| LangGraph 1.0.x | LangChain Core 1.0.x | Same ecosystem. 1.0 versions are API-stable. |
| LangGraph 1.0.x | LiteLLM (latest) | Via langchain-litellm bridge package. |
| supabase-py 2.28 | Python 3.9+ | Tested on 3.9-3.12. Use 3.12 for best performance. |
| Tailwind CSS v4 | Safari 16.4+, Chrome 111+, Firefox 128+ | Modern browsers only. IE not supported. |

---

## Sources

- [Next.js 16.1 Release Blog](https://nextjs.org/blog/next-16-1) -- Next.js version (HIGH confidence)
- [Next.js 16 Upgrade Guide](https://nextjs.org/docs/app/guides/upgrading/version-16) -- Breaking changes (HIGH confidence)
- [Tailwind CSS v4.0 Blog](https://tailwindcss.com/blog/tailwindcss-v4) -- Tailwind v4 features (HIGH confidence)
- [FastAPI Release Notes](https://fastapi.tiangolo.com/release-notes/) -- FastAPI version (HIGH confidence)
- [FastAPI PyPI](https://pypi.org/project/fastapi/) -- Version verification (HIGH confidence)
- [Pydantic v2.12 Release](https://pydantic.dev/articles/pydantic-v2-12-release) -- Pydantic version (HIGH confidence)
- [LangChain & LangGraph 1.0 Announcement](https://blog.langchain.com/langchain-langgraph-1dot0/) -- LangGraph GA (HIGH confidence)
- [LangGraph PyPI](https://pypi.org/project/langgraph/) -- Version 1.0.9 (HIGH confidence)
- [LiteLLM GitHub](https://github.com/BerriAI/litellm) -- Feature set, provider support (HIGH confidence)
- [LiteLLM Docs](https://docs.litellm.ai/docs/) -- API, installation (HIGH confidence)
- [supabase-py PyPI](https://pypi.org/project/supabase/) -- Version 2.28 (HIGH confidence)
- [supabase-js npm](https://www.npmjs.com/package/@supabase/supabase-js) -- Version 2.97+ (HIGH confidence)
- [Supabase pgvector Docs](https://supabase.com/docs/guides/database/extensions/pgvector) -- pgvector integration (HIGH confidence)
- [Supabase "Fewer Dimensions Are Better"](https://supabase.com/blog/fewer-dimensions-are-better-pgvector) -- Embedding dimension optimization (HIGH confidence)
- [MUI v7 Releases](https://github.com/mui/material-ui/releases) -- MUI version (HIGH confidence)
- [MUI Tailwind CSS v4 Integration](https://mui.com/material-ui/integrations/tailwindcss/tailwindcss-v4/) -- CSS layers approach (HIGH confidence)
- [sse-starlette PyPI](https://pypi.org/project/sse-starlette/) -- Version 3.2 (HIGH confidence)
- [uvicorn PyPI](https://pypi.org/project/uvicorn/) -- Version 0.41 (HIGH confidence)
- [PyJWT PyPI](https://pypi.org/project/PyJWT/) -- Version 2.11 (HIGH confidence)
- [FastAPI Discussion: python-jose abandoned](https://github.com/fastapi/fastapi/discussions/11345) -- PyJWT recommendation (HIGH confidence)
- [ruff v0.15 Blog](https://astral.sh/blog/ruff-v0.15.0) -- Ruff version (HIGH confidence)
- [pytest PyPI](https://pypi.org/project/pytest/) -- Version 9.0 (HIGH confidence)
- [unstructured PyPI](https://pypi.org/project/unstructured/) -- Version 0.18+ (HIGH confidence)
- [Zustand npm](https://www.npmjs.com/package/zustand) -- Version 5.0 (HIGH confidence)
- [react-markdown npm](https://www.npmjs.com/package/react-markdown) -- Version 10.1 (HIGH confidence)
- [Vitest vs Jest Benchmarks](https://www.sitepoint.com/vitest-vs-jest-2026-migration-benchmark/) -- Performance comparison (MEDIUM confidence)
- [Chunking Strategies for RAG 2025](https://www.firecrawl.dev/blog/best-chunking-strategies-rag-2025) -- RAG best practices (MEDIUM confidence)
- [Best Embedding Models for RAG 2026](https://www.openxcell.com/blog/best-embedding-models/) -- Embedding model comparison (MEDIUM confidence)
- [pgvector vs Pinecone Performance 2026](https://geetopadesha.com/vector-search-in-2026-pinecone-vs-supabase-pgvector-performance-test/) -- Vector DB benchmarks (MEDIUM confidence)

---

*Stack research for: Weaved AI Document Intelligence Platform*
*Researched: 2026-02-25*
