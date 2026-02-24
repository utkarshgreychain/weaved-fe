# Project Research Summary

**Project:** Weaved
**Domain:** AI Document Intelligence & BYOK RAG Chat Platform
**Researched:** 2026-02-25
**Confidence:** HIGH

## Executive Summary

Weaved is a full-stack AI chat platform whose core differentiator is "bring your own key" (BYOK) multi-provider LLM access combined with deep document intelligence (RAG). Experts build this type of product in two distinct phases: first, a solid chat foundation with provider abstraction, streaming, and authentication; second, a document intelligence layer with upload, chunking, embedding, vector search, and source-grounded citations. The stack is well-established -- Next.js 16 / React 19 / MUI 7 / Tailwind v4 on the frontend, FastAPI / LangGraph / LiteLLM on the backend, all unified by Supabase for auth, Postgres, pgvector, and storage. No exotic choices are needed; every major technology recommendation has HIGH confidence from official sources.

The recommended approach is a phased build: ship a v1 that proves the core loop (auth, BYOK provider config, streaming chat, Web Search skill, prompt gallery) and validates product-market fit before investing in the heavy document pipeline. The architecture follows a strict three-layer backend (Router -> Service -> DB), an LLM Factory with mandatory metrics wrapping, and POST-based SSE streaming. The frontend uses a hook-based state model with Zustand for global client state, Supabase SDK for auth, and native Fetch + ReadableStream for SSE consumption. These are well-documented patterns with no novel risks.

The primary risks are: (1) SSE streaming breaking silently in Vercel's production infrastructure due to proxy buffering and serverless timeouts -- mitigated by heartbeat events, reconnection logic, and terminal "done" events from day one; (2) user API key security, since a key leak compromises every user's paid provider account -- mitigated by encryption at rest, RLS, and never logging keys; (3) multi-provider abstraction leaking differences in token counting, error semantics, and streaming formats -- mitigated by using LiteLLM as the normalization layer rather than hand-rolling provider adapters; and (4) in v2, chunking strategies that destroy document meaning and embedding model lock-in -- mitigated by semantic chunking, model versioning columns, and a re-embedding pipeline design from the start.

## Key Findings

### Recommended Stack

The stack is split cleanly between frontend and backend with Supabase as the shared platform layer. All core technology choices have HIGH confidence and verified version compatibility.

**Frontend core:**
- **Next.js 16.1 + React 19** -- App Router with Turbopack, PPR, server components. The foundation for SSR auth and client-side interactivity.
- **MUI 7 + Tailwind CSS v4** -- MUI provides Material Design components (project mandate), Tailwind handles layout and custom styling. CSS layers integration eliminates style conflicts.
- **Zustand 5** -- Lightweight global state (chat, UI, preferences). Use React Context only for auth/theme.
- **Native Fetch + ReadableStream** -- POST-based SSE consumption without external dependencies. No EventSource (GET-only), no unmaintained libraries.

**Backend core:**
- **FastAPI 0.128+ / Pydantic 2.12 / sse-starlette 3.2** -- Async HTTP framework with built-in validation, OpenAPI docs, and SSE support.
- **LiteLLM** -- Multi-provider abstraction for 100+ LLM providers. Unified interface, built-in cost tracking, OpenAI-compatible exceptions. This is the provider normalization layer.
- **LangGraph 1.0** -- Agentic workflow orchestration for the chat pipeline (skill resolution, context assembly, LLM call, post-processing). Complements LiteLLM; LiteLLM handles "which model," LangGraph handles "what steps."
- **supabase-py 2.28 / PyJWT 2.11** -- Auth verification and database operations. PyJWT replaces the abandoned python-jose.

**Infrastructure:**
- **Supabase** -- Auth (Google OAuth), Postgres (data), pgvector (vectors), Storage (files). Single platform, no additional services needed at launch scale.
- **Vercel** -- Deployment for both frontend and backend. Response streaming configured for SSE. Pro plan gives 5-minute timeout.

**v2 additions (document processing):**
- **unstructured** -- Multi-format document parsing (PDF, DOCX, PPTX, XLSX, HTML, etc.). Single library covers all formats.
- **OpenAI text-embedding-3-small at 1024 dimensions** -- Cost-effective embeddings with 97% accuracy retention vs. full 1536 dimensions. Configurable per user via LiteLLM.

### Expected Features

**Must have (v1 -- table stakes):**
- Google OAuth authentication
- BYOK LLM provider configuration (the core value prop)
- Model selection per conversation
- Chat interface with SSE streaming and markdown rendering
- Web Search skill (immediate utility beyond basic chat)
- Prompt Gallery (onboarding, discoverability)
- Error handling with loading, error, and empty states everywhere
- Responsive Material Design UI
- Session-scoped chat history (acceptable for v1, not ideal)

**Should have (v1.x -- competitive advantage):**
- Conversation history persistence (users will complain quickly)
- Token usage / cost display per message (unique to BYOK)
- Cross-provider model switching mid-conversation (low effort, high delight)
- Conversation organization (folders/search)

**Defer to v2 (document intelligence):**
- Multi-format document upload + processing pipeline
- Chunking + embedding generation
- RAG retrieval with source-grounded inline citations
- File management UI, taxonomy tagging, per-page PDF preview

**Deliberately not building (anti-features):**
- Audio overviews / podcast generation (NotebookLM does this free; 3-month detour)
- Code execution sandbox (massive infrastructure burden, attack surface)
- Real-time collaboration (scoped out; single-user platform for 10-50 users)
- Native mobile app (responsive web + PWA covers 90% of need)

### Architecture Approach

The architecture is a standard three-tier system: Next.js frontend communicating via REST + SSE with a FastAPI backend, backed by Supabase. The backend enforces a strict Router -> Service -> DB pattern where routers are thin HTTP handlers, services contain all business logic, and the DB layer wraps Supabase SDK calls. The LLM Factory pattern with a mandatory metrics wrapper ensures every provider call is abstracted and tracked. User data isolation is enforced at both application and database levels via user_id filtering and Supabase RLS policies.

**Major components:**
1. **Frontend App (Next.js)** -- Auth flow, progressive rendering of SSE streams, settings management, document UI. Hook-based architecture with feature-colocated components.
2. **Router Layer (FastAPI)** -- Thin HTTP routing with Pydantic validation. No business logic. Auth dependency on every protected route.
3. **Service Layer** -- ChatService (skill resolution, context building, LLM orchestration), DocumentService (upload, extract, chunk, embed), SettingsService (provider/skill config CRUD).
4. **LLM Factory + Metrics** -- Provider abstraction via LiteLLM, wrapped in metrics tracking. All LLM calls go through this layer. No direct provider SDK usage.
5. **Skills Registry** -- Maps skill names to definitions (system prompt, tools, retrieval config). Web Search is the first skill.
6. **Document Pipeline (v2)** -- Upload -> extract text -> chunk -> embed -> store vectors. Sequential pipeline, async processing for production.
7. **Supabase Platform** -- Auth, Postgres, pgvector, Storage. Single infrastructure dependency.

### Critical Pitfalls

1. **SSE streaming breaks silently in production** -- Vercel proxies, serverless timeouts, and CDN buffering can kill SSE streams without any error. Mitigation: heartbeat events every 15-20s, client-side reconnection with exponential backoff, mandatory terminal "done" event, connection status indicators in UI. Must be solved in v1.

2. **User API keys stored insecurely or leaked via logs** -- BYOK means users entrust their paid API keys to the platform. Previous key exposure already happened in the existing codebase. Mitigation: encrypt at rest (Fernet), never log request bodies, mask keys in API responses (show only last 4 chars), validate keys on save, RLS on key storage table. Must be solved in v1.

3. **Multi-provider abstraction leaks** -- Different providers have different token counting, error codes, streaming formats, and rate limiting. Mitigation: use LiteLLM as the normalization layer rather than hand-rolling; expose provider-specific capabilities (token counting, context window, cost estimation) through the interface; test each provider with real API calls. Must be solved in v1.

4. **Chunking destroys document meaning (v2)** -- Fixed-size chunking splits tables, clauses, and paragraphs arbitrarily. Mitigation: recursive character splitting with 10-20% overlap, format-specific extractors, manual review of chunk output on representative documents before going live. Design this correctly before storing any embeddings.

5. **Embedding model lock-in (v2)** -- Switching embedding models requires re-processing every document. Mitigation: store `model_version` alongside every vector, design re-embedding pipeline from day one, use cost-effective lower dimensions (1024 instead of 1536).

## Implications for Roadmap

Based on research, the architecture has clear dependency chains that dictate build order. The following phase structure aligns with feature dependencies, pitfall prevention, and the v1/v2 split already established in project planning.

### Phase 1: Foundation & Auth
**Rationale:** Everything depends on authentication and the application skeleton. The Supabase setup (schema, RLS, auth provider), backend skeleton (config, error handling, auth dependency), and frontend skeleton (auth flow, protected routes, base UI components) must exist before any feature can work.
**Delivers:** Working auth flow, application shells, database schema, deployment pipeline.
**Addresses:** Auth (table stakes), responsive Material Design UI shell.
**Avoids:** Pitfall 4 (API key security) -- key encryption and RLS policies are designed into the schema from the start.

### Phase 2: Settings & Provider Configuration
**Rationale:** Users must configure their LLM provider keys before chat works. Settings persistence is a prerequisite for the LLM Factory. This phase should run in parallel with or immediately after Phase 1.
**Delivers:** Settings page, provider configuration UI, API key management (encrypted), model selection.
**Addresses:** BYOK provider configuration (core differentiator), model selection dropdown.
**Avoids:** Pitfall 4 (API key security) -- encryption at rest, validation on save, masked display.

### Phase 3: Chat Core & Streaming
**Rationale:** The core product loop. Depends on auth (Phase 1) and provider config (Phase 2). The LLM Factory, metrics wrapper, SSE streaming, and chat UI form the product's primary interaction.
**Delivers:** Working chat with streaming responses, LLM metrics tracking, Web Search skill, prompt gallery.
**Addresses:** Chat with SSE streaming, Web Search skill, markdown rendering, prompt gallery, error handling states.
**Avoids:** Pitfall 2 (SSE breaks silently) -- heartbeat, reconnection, terminal event from day one. Pitfall 3 (provider abstraction leaks) -- LiteLLM as normalization layer, tested per provider. Pitfall 5 (multi-provider abstraction) -- proper interface design with provider-specific token counting and cost estimation.

### Phase 4: Conversation Persistence & Polish
**Rationale:** Users will lose session-scoped chats on refresh immediately. This is the most requested follow-up. Depends on the chat system (Phase 3) and database schema (Phase 1). Also includes cost transparency and cross-provider switching.
**Delivers:** Persistent conversation history, token usage display, cross-provider model switching, conversation organization.
**Addresses:** Conversation persistence (high user value), cost transparency (differentiator), cross-provider continuity (unique feature).
**Avoids:** Conversation history token explosion -- design sliding window or summarization strategy during this phase.

### Phase 5: Document Upload & Processing Pipeline
**Rationale:** The first half of document intelligence. Upload, extraction, chunking, and embedding must all work before RAG can function. This is the heaviest engineering investment and should only begin after the chat foundation is validated.
**Delivers:** Multi-format document upload, text extraction pipeline, chunking with overlap, embedding generation, vector storage in pgvector.
**Addresses:** Document upload (table stakes for v2), file management UI.
**Avoids:** Pitfall 1 (chunking destroys meaning) -- semantic chunking, format-specific extractors, manual review. Pitfall 6 (document parsing fails) -- validation, timeouts, async processing. Pitfall 7 (embedding lock-in) -- model_version column, re-embedding pipeline design.

### Phase 6: RAG Retrieval & Citations
**Rationale:** Depends on the complete document pipeline (Phase 5) and the chat system (Phase 3). This is the payoff: chat with document context and source-grounded citations.
**Delivers:** RAG-augmented chat, inline source citations, per-page document preview, taxonomy tagging.
**Addresses:** RAG retrieval (core v2 feature), source citations (NotebookLM-quality trust building), taxonomy tagging.
**Avoids:** Pitfall 3 (no evaluation framework) -- ship with a 30+ Q&A eval dataset and retrieval metrics from day one. Pitfall regarding pgvector performance -- HNSW index creation, filtered search testing.

### Phase Ordering Rationale

- **Phases 1-3 form the v1 launch.** Auth -> Settings -> Chat is the minimum dependency chain for a working product. These phases can partially overlap (settings UI built alongside chat UI).
- **Phase 4 is v1.x.** Conversation persistence is technically simple but high-value. Ship it quickly after v1 based on user feedback.
- **Phases 5-6 form v2.** Document intelligence is a separate product mode with its own infrastructure. It should not delay the v1 chat launch. The document pipeline (Phase 5) must be fully working before RAG integration (Phase 6) begins.
- **Dependencies are strict within the v2 pipeline.** Upload -> extract -> chunk -> embed -> store -> search -> augment -> cite. No step can be skipped or reordered.
- **Citation support must be designed into the RAG pipeline from the start (Phase 6), not bolted on later.** The FEATURES.md research explicitly warns that retrofitting citations is painful.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3 (Chat Core):** SSE streaming on Vercel needs production-specific configuration research. LangGraph workflow patterns for skill-based chat need detailed design. LiteLLM integration with LangGraph via langchain-litellm bridge needs validation.
- **Phase 5 (Document Pipeline):** Chunking strategy selection per document type. Unstructured library configuration for each supported format. Async processing architecture on Vercel serverless (may need architectural workaround for long-running document processing).
- **Phase 6 (RAG & Citations):** Citation extraction from LLM output requires prompt engineering research. pgvector RPC function design for filtered similarity search. RAG evaluation framework setup.

Phases with standard patterns (skip research-phase):
- **Phase 1 (Foundation):** Supabase setup, Next.js App Router auth, FastAPI skeleton are all thoroughly documented with official guides.
- **Phase 2 (Settings):** Standard CRUD with encryption. Well-established patterns.
- **Phase 4 (Persistence):** Database-backed conversation storage is straightforward. Sliding window for context management is a known pattern.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All core technologies verified via official release notes, PyPI, npm. Version compatibility confirmed across all major pairings. No speculative choices. |
| Features | MEDIUM-HIGH | Table stakes and differentiators well-validated against 6+ competitors. MVP scope is clear. Some uncertainty on emerging features (agentic RAG, audio overviews) but those are correctly deferred. |
| Architecture | HIGH | Three-layer backend, LLM factory, SSE streaming, user-scoped data isolation are all established patterns with multiple corroborating sources. Project structure is concrete and rationale is sound. |
| Pitfalls | HIGH | All 7 critical pitfalls are well-documented across academic papers, production post-mortems, and framework-specific guides. Prevention strategies are concrete and phase-mapped. |

**Overall confidence:** HIGH

### Gaps to Address

- **Vercel SSE timeout behavior:** Research confirms SSE works on Vercel but specific timeout limits under load and with Vercel Fluid compute need validation during Phase 3 implementation. Test with real Vercel deployment early.
- **LangGraph + LiteLLM integration depth:** The langchain-litellm bridge is documented but less battle-tested than direct LangChain model usage. Validate streaming behavior through the bridge during Phase 3 planning.
- **Async document processing on Vercel serverless:** Vercel functions have hard timeouts (5 min on Pro). Large document processing may exceed this. Phase 5 may need an alternative processing strategy (Supabase Edge Functions, external worker, or chunked processing). This is the biggest open architectural question.
- **Embedding cost for re-processing:** If the embedding model changes, re-processing all documents uses the user's API key and incurs cost. The product decision of who pays for re-embedding needs resolution before Phase 5 ships.
- **MUI 7 + Tailwind v4 CSS layers integration:** Documented by MUI but relatively new. Validate that the `@layer` approach works cleanly in practice during Phase 1 frontend setup.

## Sources

### Primary (HIGH confidence)
- Next.js 16.1 Release Blog, Upgrade Guide -- framework version, features, breaking changes
- Tailwind CSS v4.0 Blog -- v4 features, zero-config, performance
- FastAPI Release Notes, PyPI -- version, Pydantic v2 requirement
- Pydantic v2.12 Release -- version, performance, Python 3.14 support
- LangChain & LangGraph 1.0 Announcement -- GA release, API stability
- LiteLLM GitHub, Docs -- multi-provider abstraction, feature set
- Supabase pgvector Docs, AI & Vectors Guide -- vector storage, HNSW indexing
- Supabase "Fewer Dimensions Are Better" blog -- embedding dimension optimization
- MUI v7 Releases, Tailwind CSS v4 Integration docs -- component library, style integration
- sse-starlette, uvicorn, PyJWT, supabase-py PyPI -- version verification
- Existing project documentation (CLAUDE.md, ARCHITECTURE.md, CONCERNS.md) -- project-specific constraints

### Secondary (MEDIUM confidence)
- Seven Failure Points When Engineering a RAG System (arxiv) -- RAG failure modes
- RAG Best Practices from 100+ Technical Teams (kapa.ai) -- production RAG patterns
- SSE production reliability analysis (dev.to) -- SSE infrastructure issues
- Competitor feature analyses (NotebookLM, Claude.ai, ChatGPT, Perplexity, TypingMind) -- feature landscape
- Chunking strategy benchmarks (Firecrawl, langcopilot) -- chunking best practices
- RAG evaluation methodology (Pinecone, Maxim) -- evaluation metrics

### Tertiary (LOW confidence)
- Multi-provider LLM orchestration guide (dev.to) -- single-author production patterns
- pgvector vs Pinecone benchmarks (single benchmark study) -- performance comparison
- LangChain/LangGraph production readiness analyses -- framework-specific critiques, may be dated

---
*Research completed: 2026-02-25*
*Ready for roadmap: yes*
