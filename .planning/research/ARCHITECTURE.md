# Architecture Research

**Domain:** AI Document Intelligence & Chat Platform
**Researched:** 2026-02-25
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────────────┐
│                         Frontend (Next.js)                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │   Auth    │  │   Chat   │  │ Documents│  │ Settings │            │
│  │  Pages    │  │  Pages   │  │  Pages   │  │  Pages   │            │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘            │
│       │              │             │              │                  │
│  ┌────┴──────────────┴─────────────┴──────────────┴─────────────┐   │
│  │              Hooks & State (useAuth, useChat, useSSE)         │   │
│  └────┬─────────────────────────────────────────────────────────┘   │
│       │                                                              │
│  ┌────┴─────────────────────────────────────────────────────────┐   │
│  │              Supabase Client SDK (Auth + Token Mgmt)          │   │
│  └──────────────────────────┬────────────────────────────────────┘   │
└─────────────────────────────┼────────────────────────────────────────┘
                              │ JWT Bearer Token + REST / SSE
                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│                       Backend (FastAPI on Vercel)                     │
│  ┌──────────────────────────────────────────────────────────────┐    │
│  │                    Router Layer (thin)                        │    │
│  │  /api/auth  /api/chat/stream  /api/documents  /api/settings  │    │
│  └────┬─────────────┬────────────────┬──────────────┬───────────┘    │
│       │             │                │              │                │
│  ┌────┴─────────────┴────────────────┴──────────────┴───────────┐    │
│  │                    Service Layer (business logic)              │    │
│  │  AuthService  ChatService  DocumentService  SettingsService   │    │
│  └────┬─────────────┬────────────────┬──────────────┬───────────┘    │
│       │             │                │              │                │
│  ┌────┴──┐  ┌───────┴──────┐  ┌─────┴─────┐  ┌─────┴──────────┐    │
│  │ Auth  │  │ LLM Factory  │  │ Document  │  │  Skills        │    │
│  │ Dep.  │  │ + Metrics    │  │ Pipeline  │  │  Registry      │    │
│  └───┬───┘  └───────┬──────┘  └─────┬─────┘  └────────────────┘    │
│      │              │                │                               │
│  ┌───┴──────────────┴────────────────┴──────────────────────────┐    │
│  │                    DB/Client Layer (Supabase SDK)              │    │
│  └──────────────────────────┬────────────────────────────────────┘    │
└─────────────────────────────┼────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         Supabase Platform                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │   Auth   │  │ Postgres │  │ pgvector │  │ Storage  │            │
│  │  (OAuth) │  │  (Data)  │  │(Vectors) │  │ (Files)  │            │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘            │
└──────────────────────────────────────────────────────────────────────┘
                              │
                              ▼ (User-provided API keys)
┌──────────────────────────────────────────────────────────────────────┐
│                       External LLM Providers                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │ Anthropic│  │  OpenAI  │  │  Azure   │  │ Bedrock  │            │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘            │
└──────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **Frontend App** | User interaction, auth flow, progressive rendering of streamed responses, document upload UI, settings management | Next.js with TypeScript, Tailwind CSS, Material Design components |
| **Supabase Client SDK** | Client-side auth (Google OAuth), JWT session management, automatic token refresh | `@supabase/supabase-js` in the frontend |
| **Router Layer** | HTTP request/response shaping, input validation via Pydantic, SSE endpoint definitions | FastAPI routers, thin layer with no business logic |
| **Service Layer** | All business logic: chat orchestration, document processing, skill resolution, user management | Python async services injected via `Depends()` |
| **Auth Dependency** | JWT extraction and validation on every protected route | FastAPI `Depends()` callable wrapping Supabase `auth.get_user()` |
| **LLM Factory** | Multi-provider abstraction, provider instantiation from user config | Abstract base with `generate()` and `stream()`, concrete per-provider implementations |
| **Metrics Wrapper** | Mandatory tracking of every LLM call (tokens, latency, cost, provider, model, user, skill) | Decorator/wrapper around factory calls, persists to database |
| **Document Pipeline** | Text extraction, chunking, embedding generation, vector storage | Processes uploaded files into searchable chunks |
| **Skills Registry** | Maps skill names to definitions (system prompt, tools, retrieval config, LLM params) | Simple registry, user preferences resolved at request time from DB |
| **DB/Client Layer** | Raw Supabase SDK operations (queries, RPC, storage) | `supabase-py`, never called directly from routers |
| **Supabase Auth** | Identity provider, OAuth flow, JWT issuance, token refresh | Managed service, Google OAuth provider configured |
| **Supabase Postgres** | Relational data: users, documents, skills, metrics, conversations | Standard Postgres with RLS policies for user isolation |
| **Supabase pgvector** | Vector embeddings storage and similarity search | pgvector extension, searched via RPC functions filtered by user_id |
| **Supabase Storage** | File storage for uploaded documents | User-scoped bucket paths, references stored in documents table |
| **LLM Providers** | Actual model inference (chat completions, embeddings) | Called via user-provided API keys, routed through factory |

## Recommended Project Structure

### Backend (weaved-be)

```
weaved-be/
├── api/
│   ├── __init__.py
│   ├── main.py              # FastAPI app, middleware, error handlers
│   ├── dependencies.py      # Shared Depends() (auth, db client)
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── auth.py          # /api/auth endpoints
│   │   ├── chat.py          # /api/chat/stream SSE endpoint
│   │   ├── documents.py     # /api/documents CRUD + upload
│   │   ├── settings.py      # /api/settings (providers, skills)
│   │   └── health.py        # /api/health
│   ├── services/
│   │   ├── __init__.py
│   │   ├── auth.py          # Auth verification logic
│   │   ├── chat.py          # Chat orchestration (skill resolve, context build, LLM call)
│   │   ├── documents.py     # Upload, extract, chunk, embed, store
│   │   ├── settings.py      # User settings CRUD
│   │   └── search.py        # Vector similarity + hybrid search
│   ├── llm/
│   │   ├── __init__.py
│   │   ├── factory.py       # Provider factory (maps name → implementation)
│   │   ├── base.py          # Abstract provider interface
│   │   ├── metrics.py       # Metrics wrapper (wraps all provider calls)
│   │   └── providers/
│   │       ├── __init__.py
│   │       ├── openai.py
│   │       ├── anthropic.py
│   │       ├── azure.py
│   │       └── bedrock.py
│   ├── skills/
│   │   ├── __init__.py
│   │   ├── registry.py      # Skill name → definition mapping
│   │   └── definitions/     # Individual skill configs
│   │       ├── __init__.py
│   │       └── web_search.py
│   ├── documents/
│   │   ├── __init__.py
│   │   ├── extractors.py    # Text extraction (PDF, DOCX, etc.)
│   │   ├── chunker.py       # Text chunking strategies
│   │   └── embeddings.py    # Embedding generation via LLM provider
│   ├── db/
│   │   ├── __init__.py
│   │   ├── client.py        # Supabase client initialization
│   │   └── queries/         # Organized query functions
│   │       ├── __init__.py
│   │       ├── users.py
│   │       ├── documents.py
│   │       ├── metrics.py
│   │       └── settings.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── requests.py      # Pydantic request models
│   │   ├── responses.py     # Pydantic response models
│   │   └── domain.py        # Internal domain types
│   ├── exceptions.py        # Centralized exception hierarchy
│   ├── config.py            # Pydantic BaseSettings config
│   └── streaming.py         # SSE utilities (event formatting, terminal event)
├── tests/
│   ├── conftest.py
│   ├── unit/
│   └── integration/
├── requirements.txt
├── vercel.json
└── .env.example
```

### Frontend (weaved-fe)

```
weaved-fe/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # Root layout (auth provider, theme)
│   │   ├── page.tsx            # Landing / redirect
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── signup/page.tsx
│   │   └── (protected)/        # Route group requiring auth
│   │       ├── layout.tsx      # Sidebar + header shell
│   │       ├── chat/page.tsx
│   │       ├── documents/page.tsx
│   │       ├── prompts/page.tsx
│   │       └── settings/page.tsx
│   ├── components/
│   │   ├── ui/                 # Shared base components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Loader.tsx
│   │   │   └── ErrorState.tsx
│   │   ├── chat/              # Chat feature components
│   │   │   ├── ChatWindow.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── StreamingMessage.tsx
│   │   │   └── ChatInput.tsx
│   │   ├── documents/         # Document feature components
│   │   │   ├── DocumentList.tsx
│   │   │   ├── DocumentUpload.tsx
│   │   │   └── DocumentViewer.tsx
│   │   ├── settings/          # Settings feature components
│   │   │   ├── ProviderConfig.tsx
│   │   │   ├── SkillConfig.tsx
│   │   │   └── ProfileSection.tsx
│   │   └── layout/            # Shell components
│   │       ├── Sidebar.tsx
│   │       ├── Header.tsx
│   │       └── ProtectedRoute.tsx
│   ├── hooks/
│   │   ├── useAuth.ts         # Supabase auth state + token
│   │   ├── useApi.ts          # Fetch wrapper with auth header
│   │   ├── useSSE.ts          # POST-based SSE connection
│   │   ├── useChat.ts         # Chat state + message management
│   │   └── useDocuments.ts    # Document list + upload state
│   ├── lib/
│   │   ├── supabase.ts        # Supabase client init
│   │   ├── api.ts             # API base URL, request builder
│   │   └── constants.ts       # App-wide constants
│   └── types/
│       ├── api.ts             # Request/response type definitions
│       ├── chat.ts            # Chat domain types
│       └── documents.ts       # Document domain types
├── public/
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
├── package.json
└── .env.example
```

### Structure Rationale

- **Backend `api/` root:** Single package for the FastAPI app keeps imports clean and Vercel deployment straightforward. Everything the serverless function needs is under one directory.
- **Backend `routers/` + `services/`:** Enforces the Router-is-thin rule. Routers import services via `Depends()`. Business logic never leaks into route handlers.
- **Backend `llm/`:** Isolates the multi-provider abstraction. Factory, base interface, metrics wrapper, and providers live together. Adding a provider means one new file in `providers/` and one registration in `factory.py`.
- **Backend `documents/`:** Keeps the document processing pipeline (extract, chunk, embed) separate from general services. The pipeline is complex enough to warrant its own module.
- **Backend `db/queries/`:** Organizes Supabase SDK calls by domain. Prevents a single giant `db.py` file.
- **Frontend `app/(protected)/`:** Next.js route group for authenticated pages. The shared layout provides the sidebar/header shell. Auth guard at the layout level.
- **Frontend `components/ui/`:** Shared design system components. Built once, used everywhere. Enforces Material Design consistency.
- **Frontend `components/{feature}/`:** Feature-specific components stay colocated. Chat components live together, document components live together.
- **Frontend `hooks/`:** All data fetching and state logic lives in hooks. Components stay focused on rendering.

## Architectural Patterns

### Pattern 1: Router -> Service -> DB (Three-Layer Backend)

**What:** Strict separation where routers handle HTTP concerns, services contain business logic, and the DB layer wraps Supabase SDK calls. No layer-skipping allowed.
**When to use:** Every backend endpoint. This is the foundational pattern.
**Trade-offs:** Adds a bit of indirection for simple CRUD, but pays off immediately when logic grows. Prevents the "fat router" anti-pattern that plagues FastAPI projects.

**Example:**
```python
# routers/settings.py — thin, HTTP only
@router.get("/api/settings/providers")
async def get_providers(user: User = Depends(get_current_user)):
    return await settings_service.get_user_providers(user.id)

# services/settings.py — business logic
async def get_user_providers(user_id: str) -> list[ProviderConfig]:
    raw = await db_queries.get_providers_for_user(user_id)
    return [ProviderConfig.from_db(r) for r in raw]

# db/queries/settings.py — raw Supabase
async def get_providers_for_user(user_id: str):
    return supabase.table("user_providers").select("*").eq("user_id", user_id).execute()
```

### Pattern 2: LLM Factory + Mandatory Metrics Wrapper

**What:** A factory pattern that instantiates the correct LLM provider based on user configuration, wrapped in a metrics layer that tracks every call. No code in the application calls a provider directly.
**When to use:** Every LLM interaction, both streaming and non-streaming.
**Trade-offs:** Adds a layer of indirection, but the metrics tracking is a non-negotiable product requirement. The factory also makes provider switching trivial.

**Example:**
```python
# llm/factory.py
class LLMFactory:
    _providers = {"openai": OpenAIProvider, "anthropic": AnthropicProvider, ...}

    def get_provider(self, provider_name: str, api_key: str) -> BaseLLMProvider:
        cls = self._providers.get(provider_name)
        if not cls:
            raise UnsupportedProviderError(provider_name)
        return cls(api_key=api_key)

# llm/metrics.py
async def tracked_generate(provider, messages, user_id, skill_id=None):
    start = time.monotonic()
    result = await provider.generate(messages)
    latency = time.monotonic() - start
    await persist_metrics(user_id, provider.name, result.model,
                          result.input_tokens, result.output_tokens,
                          latency, skill_id)
    return result
```

### Pattern 3: POST-Based SSE Streaming

**What:** The backend uses POST endpoints (not GET) for SSE streaming. This allows the frontend to send context, messages, and configuration in the request body. The backend yields events via a generator, and always emits a terminal "done" event.
**When to use:** Chat responses, any long-running operation that benefits from progressive output.
**Trade-offs:** Standard browser `EventSource` only supports GET. The frontend needs a fetch-based SSE approach (like `@microsoft/fetch-event-source` or a custom utility). This is the standard pattern for LLM chat applications because you need to POST conversation history.

**Example:**
```python
# Backend: routers/chat.py
@router.post("/api/chat/stream")
async def chat_stream(req: ChatRequest, user: User = Depends(get_current_user)):
    async def event_generator():
        async for chunk in chat_service.stream_response(user, req):
            yield {"event": "message", "data": json.dumps(chunk)}
        yield {"event": "done", "data": ""}
    return EventSourceResponse(event_generator())
```

```typescript
// Frontend: hooks/useSSE.ts
const response = await fetch("/api/chat/stream", {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ messages, skill }),
});
const reader = response.body.getReader();
// Read chunks progressively, parse SSE events, update UI
```

### Pattern 4: User-Scoped Data Isolation

**What:** Every database query involving user data filters by `user_id`. Supabase RLS policies enforce this at the database level as a second line of defense. Vector search queries are always scoped to the requesting user.
**When to use:** Every data access operation.
**Trade-offs:** Adds a mandatory filter to every query, but this is a security requirement. RLS provides defense-in-depth even if application code has a bug.

### Pattern 5: Document Ingestion Pipeline (v2)

**What:** A multi-step pipeline: upload file to Supabase Storage -> extract text -> chunk text -> generate embeddings -> store chunks + vectors in pgvector -> store metadata in documents table. Each step is a distinct function.
**When to use:** Document upload in v2.
**Trade-offs:** The pipeline is sequential and can be slow for large documents. For v1 scale (10-50 users), synchronous processing is fine. At larger scale, this would need a background job queue.

**Pipeline flow:**
```
File Upload
    ↓
Supabase Storage (user-scoped path: /{user_id}/{document_id}/{filename})
    ↓
Text Extraction (PDF, DOCX, PPTX, etc. → plain text)
    ↓
Chunking (split into segments with overlap)
    ↓
Embedding Generation (via user's configured LLM provider or dedicated embedding model)
    ↓
pgvector Storage (chunks + vectors + metadata, user_id indexed)
    ↓
Documents Table (metadata reference: title, type, chunk count, file path)
```

## Data Flow

### Chat Request Flow (v1 — No RAG)

```
[User types message in chat UI]
    ↓
[Frontend] → POST /api/chat/stream (JWT + messages + skill selection)
    ↓
[Router] → validates input (Pydantic), extracts user via auth dependency
    ↓
[ChatService] → resolves skill from registry
              → builds system prompt + tool config from skill definition
              → calls LLM Factory (via metrics wrapper) with user's provider/key
    ↓
[LLM Factory] → instantiates correct provider
              → provider.stream(messages) returns async generator
    ↓
[Metrics Wrapper] → captures tokens, latency, cost
                  → persists metrics to DB (async, non-blocking)
    ↓
[Router] → yields SSE events from generator
         → emits terminal "done" event
    ↓
[Frontend] → renders tokens progressively in chat UI
           → stops listening on "done" event
```

### Chat Request Flow (v2 — With RAG)

```
[User types message in chat UI]
    ↓
[Frontend] → POST /api/chat/stream (JWT + messages + skill + active documents)
    ↓
[Router] → validates, extracts user
    ↓
[ChatService] → resolves skill
              → if skill uses retrieval:
                  → embed user query via embedding model
                  → vector search in pgvector (filtered by user_id + selected docs)
                  → retrieve top-k relevant chunks
                  → inject chunks into context/system prompt
              → calls LLM Factory with augmented context
    ↓
[LLM + Metrics] → generate/stream response with document context
    ↓
[Router → Frontend] → SSE stream with document citations
```

### Authentication Flow

```
[User clicks "Sign in with Google"]
    ↓
[Frontend] → Supabase Client SDK → Google OAuth flow
    ↓
[Supabase Auth] → validates OAuth, creates/updates user, returns JWT
    ↓
[Frontend] → stores session (Supabase manages), extracts JWT
    ↓
[Every API call] → Authorization: Bearer {jwt}
    ↓
[Backend auth dependency] → supabase.auth.get_user(token)
                          → returns User or raises 401
    ↓
[Protected route proceeds with validated user_id]
```

### Document Upload Flow (v2)

```
[User selects file in upload UI]
    ↓
[Frontend] → POST /api/documents/upload (JWT + multipart file)
    ↓
[Router] → validates file type/size, extracts user
    ↓
[DocumentService]
    → stores file in Supabase Storage (path: /{user_id}/{doc_id}/{filename})
    → extracts text (dispatches to correct extractor by file type)
    → chunks text (recursive character splitter with overlap)
    → generates embeddings for each chunk
    → stores chunks + embeddings in pgvector table
    → creates document metadata row in documents table
    → returns document summary to client
    ↓
[Frontend] → shows document in document list with metadata
```

### State Management

```
[Frontend State]
    ├── Auth State: Supabase session (JWT, user profile) — managed by Supabase SDK
    ├── Chat State: messages array, streaming status, selected skill — React hooks/context
    ├── Document State: document list, upload progress — React hooks
    └── Settings State: provider configs, skill preferences — React hooks + API calls

[Backend State]
    └── No in-memory state. Everything persisted in Supabase Postgres.
        Database is the single source of truth.
```

### Key Data Flows

1. **Auth token lifecycle:** Supabase SDK handles OAuth -> JWT issuance -> silent refresh -> token attached to every backend call -> backend validates per-request. Frontend never stores raw credentials.
2. **Chat streaming:** Frontend POSTs full conversation history -> backend builds context (skill + optional RAG) -> LLM streams tokens -> metrics captured -> SSE events yielded -> frontend renders progressively -> "done" event terminates stream.
3. **Document to searchable knowledge:** File uploaded -> stored in object storage -> text extracted -> chunked -> embedded -> vectors + metadata stored -> available for RAG retrieval on subsequent chat requests.
4. **User settings propagation:** User configures LLM provider/keys in settings UI -> saved to DB -> on next chat request, service reads user's active provider -> factory instantiates correct provider with user's key.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-50 users (launch) | Current architecture is sufficient. Synchronous document processing. In-request metrics writes. Single Supabase project. Vercel free/hobby tier. |
| 50-1k users | Batch metrics writes (buffer in-memory, flush periodically). Add connection pooling for Supabase. Monitor pgvector query latency. Consider Supabase Pro for higher limits. |
| 1k-10k users | Move document processing to background jobs (async queue). Add Redis/similar for caching frequent vector search results. Consider dedicated embedding service. Evaluate Vercel Pro for longer SSE timeouts. |
| 10k+ users | Split into microservices (document pipeline, chat, search). Dedicated vector database (Pinecone/Weaviate) instead of pgvector. Background job infrastructure (Celery/Bull). CDN for static assets. Multi-region Supabase. |

### Scaling Priorities

1. **First bottleneck (50-200 users): Supabase connection limits.** Serverless functions open new connections per invocation. Use connection pooling (Supabase has Supavisor built in). Monitor active connections.
2. **Second bottleneck (200-1k users): pgvector query latency with growing document corpus.** Add HNSW or IVFFlat indexes on the vector column. Partition by user_id if single-user corpora grow large. Monitor P95 query times.
3. **Third bottleneck (1k+ users): Document processing throughput.** Synchronous processing blocks the request. Move to background jobs with status polling or webhook notification on completion.

## Anti-Patterns

### Anti-Pattern 1: Fat Routers

**What people do:** Put business logic directly in FastAPI route handlers — database queries, LLM orchestration, conditional logic all in the router function.
**Why it's wrong:** Makes routes untestable without HTTP. Business logic becomes coupled to request/response shapes. Duplicating logic across routes is inevitable.
**Do this instead:** Routers call services. Services contain logic. Services are testable as plain Python functions.

### Anti-Pattern 2: Direct Provider Calls

**What people do:** Import and call OpenAI/Anthropic SDK directly in service code, bypassing the factory and metrics wrapper.
**Why it's wrong:** Metrics tracking is missed (violates core product requirement). Provider switching requires touching every call site. No consistent error handling.
**Do this instead:** All LLM calls go through the factory via the metrics wrapper. No exceptions.

### Anti-Pattern 3: Client-Side RAG Logic

**What people do:** Send documents or embeddings to the frontend and do retrieval/similarity on the client.
**Why it's wrong:** Exposes user data to the client unnecessarily. Performance is worse. Impossible to enforce data isolation.
**Do this instead:** RAG retrieval happens entirely on the backend. The frontend sends the query; the backend returns the augmented response.

### Anti-Pattern 4: Monolithic Chat Handler

**What people do:** Build one massive function that handles skill resolution, context building, RAG retrieval, LLM calling, metrics, and SSE streaming all in one place.
**Why it's wrong:** Untestable. Impossible to modify one concern without risking others. Grows into a 500-line function.
**Do this instead:** Each step is a separate function in the service layer. The chat service orchestrates them in sequence but each step is independently testable.

### Anti-Pattern 5: Storing Embeddings Without User Scoping

**What people do:** Store embeddings in a flat table without user_id or skip the user_id filter in search queries.
**Why it's wrong:** Users see other users' document content in search results. This is a data leak, not a bug.
**Do this instead:** Every vector row has user_id. Every search query filters by user_id. RLS policies enforce this at the database level.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| **Supabase Auth** | Client SDK (frontend) + `auth.get_user()` (backend) | Single auth provider. Google OAuth configured. Backend only verifies, never manages credentials. |
| **Supabase Postgres** | `supabase-py` client via DB/Client layer | RLS policies for user isolation. All queries through organized query functions. |
| **Supabase pgvector** | RPC functions for similarity search | Use `match_documents` RPC with user_id filter. HNSW index for performance at scale. |
| **Supabase Storage** | SDK file upload/download | User-scoped paths: `/{user_id}/{doc_id}/`. Never store file contents in Postgres. |
| **LLM Providers** | Factory pattern with per-user API keys | Users provide their own keys. Backend never stores keys in logs. Support: Anthropic, OpenAI, Azure, Bedrock. |
| **Web Search API** | Skill-integrated tool call | v1 skill. Backend executes search, injects results into LLM context. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Frontend <-> Backend | REST + SSE over HTTPS | JWT Bearer auth on every request. POST-based SSE for streaming. Consistent JSON error format. |
| Router <-> Service | Python function calls via `Depends()` | Typed inputs/outputs. Async throughout. |
| Service <-> DB/Client | Python function calls | Services never use Supabase SDK directly. All through query functions. |
| Service <-> LLM | Via Factory + Metrics Wrapper | Services call `tracked_generate()` or `tracked_stream()`, never provider directly. |
| Chat Service <-> Skills | Registry lookup | Chat service asks registry for skill definition, applies it to LLM context. |
| Chat Service <-> Search (v2) | Function call within service layer | Chat service calls search service for RAG retrieval when skill requires it. |

## Build Order Implications

The architecture has clear dependency chains that dictate what must be built first.

### Phase 1: Foundation (no dependencies)

Build these first because everything else depends on them:

1. **Supabase setup** — Database schema, RLS policies, Auth configuration, Storage buckets
2. **Backend skeleton** — FastAPI app, config loading, exception handling, auth dependency
3. **Frontend skeleton** — Next.js app, Supabase client, auth flow, protected routes, base UI components

**Rationale:** Auth is the gateway. Nothing works without it. The backend skeleton (config, error handling, auth dep) is infrastructure that every endpoint needs. The frontend shell (auth, layout, routing) is the container for every feature.

### Phase 2: Chat Core (depends on Phase 1)

Build the core chat loop:

4. **LLM Factory + Metrics Wrapper** — Provider abstraction, at least one provider (Anthropic or OpenAI), metrics tracking
5. **Skills Registry** — Web Search skill definition, registry lookup
6. **SSE Streaming** — Backend SSE endpoint, frontend SSE consumption hook, progressive rendering
7. **Chat UI** — Message list, input, streaming display, model/skill selection

**Rationale:** Chat is the core product loop. The LLM factory must exist before any chat works. Metrics wrapping must be baked in from the first LLM call, not bolted on later. SSE streaming is the transport. The chat UI ties it together.

### Phase 3: Settings & Configuration (depends on Phase 1, informs Phase 2)

8. **Provider Configuration UI** — Users configure API keys, select providers/models
9. **Settings persistence** — Backend endpoints to save/load user settings
10. **Skill Configuration UI** — Users enable/disable skills

**Rationale:** Can be built in parallel with chat core. Users need to configure their LLM provider before chat works with their own keys. Settings provide the configuration that the chat system reads.

### Phase 4: Document Intelligence (depends on Phases 1-2)

11. **Document upload + storage** — Upload endpoint, Supabase Storage integration
12. **Document processing pipeline** — Text extraction, chunking, embedding generation
13. **Vector search** — pgvector RPC, similarity queries, user-scoped retrieval
14. **RAG integration** — Chat service retrieves relevant chunks, injects into context
15. **Document management UI** — Upload, list, delete, preview

**Rationale:** Documents depend on the entire foundation (auth, database, storage) plus the LLM system (for embeddings). RAG integration depends on both the chat system and the document pipeline. This is a v2 feature per PROJECT.md.

### Dependency Graph

```
Phase 1: Foundation
    ├── Supabase Setup
    ├── Backend Skeleton (config, errors, auth dep)
    └── Frontend Skeleton (auth, layout, routing, base UI)
            │
            ├──────────────────────────┐
            ▼                          ▼
Phase 2: Chat Core               Phase 3: Settings
    ├── LLM Factory + Metrics         ├── Provider Config UI
    ├── Skills Registry               ├── Settings API
    ├── SSE Streaming                 └── Skill Config UI
    └── Chat UI                            │
            │                              │
            ├──────────────────────────────┘
            ▼
Phase 4: Document Intelligence (v2)
    ├── Document Upload + Storage
    ├── Processing Pipeline (extract, chunk, embed)
    ├── Vector Search (pgvector)
    ├── RAG Integration (chat + docs)
    └── Document Management UI
```

## Sources

- [How to Build Production-Ready RAG Applications with LangChain and FastAPI](https://www.bitcot.com/build-rag-applications-with-langchain-and-fastapi/) — MEDIUM confidence, architecture patterns
- [RAG Architecture Explained: A Comprehensive Guide](https://orq.ai/blog/rag-architecture) — MEDIUM confidence, component breakdown
- [Supabase pgvector Documentation](https://supabase.com/docs/guides/database/extensions/pgvector) — HIGH confidence, official docs
- [Supabase AI & Vectors Guide](https://supabase.com/docs/guides/ai) — HIGH confidence, official docs
- [SSE Streaming with LangGraph](https://deepwiki.com/langchain-ai/langgraph-fullstack-python/2.3-sse-streaming) — MEDIUM confidence, pattern reference
- [Multi-provider LLM orchestration in production: A 2026 Guide](https://dev.to/ash_dubai/multi-provider-llm-orchestration-in-production-a-2026-guide-1g10) — LOW confidence, single source
- [LLM Orchestration Frameworks](https://orq.ai/blog/llm-orchestration) — MEDIUM confidence, ecosystem overview
- [How to Build a RAG Pipeline from Scratch in 2026](https://www.kapa.ai/blog/how-to-build-a-rag-pipeline-from-scratch-in-2026) — MEDIUM confidence, build order patterns
- [Mastering Supabase Vector Storage: A 2025 Deep Dive](https://sparkco.ai/blog/mastering-supabase-vector-storage-a-2025-deep-dive) — MEDIUM confidence, pgvector patterns
- Existing project documentation: `.planning/codebase/ARCHITECTURE.md`, `weaved-be/CLAUDE.md`, `weaved-fe/CLAUDE.md` — HIGH confidence, project-specific decisions already made

---
*Architecture research for: AI Document Intelligence & Chat Platform*
*Researched: 2026-02-25*
