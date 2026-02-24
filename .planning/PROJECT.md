# Weaved — AI Document Intelligence Platform

## What This Is

Weaved is a full-stack AI-powered document intelligence and chat platform. Users authenticate, configure their preferred LLM provider (Anthropic, OpenAI, Azure, Bedrock), and chat in real-time with web search and context-aware reasoning. A polished, production-grade rewrite of the original concept with clean architecture and robust infrastructure.

## Core Value

Users can reliably chat with their choice of LLM provider, powered by real-time streaming and flexible model configuration. The platform is the bridge between documents and intelligence.

## Requirements

### Validated

(None yet — ship to validate)

### Active

**v1 — Authentication & Chat Foundation:**
- [ ] User can authenticate via Google OAuth
- [ ] User can configure LLM provider (Anthropic, OpenAI, Azure, Bedrock) with API keys in Settings
- [ ] User can select between enabled LLM models in dropdown
- [ ] User can send messages in chat interface
- [ ] Chat responses stream in real-time via SSE
- [ ] Web Search skill is available and functional in chat
- [ ] Chat history persists within a session (browser tab)
- [ ] Settings page allows user profile management and skill configuration
- [ ] Prompt Gallery view available (templates only, no uploads yet)
- [ ] Material Design UI matches mockups in assets folder
- [ ] Error states handled gracefully (no blank screens)

**v2 — Document Upload & RAG:**
- [ ] User can upload documents (PDF, DOCX, PPTX, XLSX, TXT, HTML, ODT, RTF, Markdown)
- [ ] User can upload images (PNG, JPG, SVG, WEBP)
- [ ] Backend chunks documents and generates embeddings
- [ ] Embeddings stored in Supabase pgvector
- [ ] Chat context includes relevant document chunks (RAG retrieval)
- [ ] LLM-based taxonomy tagging from taxonomy.json
- [ ] Per-page PDF previews
- [ ] Conversation history persists across sessions
- [ ] User can delete uploaded documents
- [ ] User can star/favorite sources

### Out of Scope

- Sharing documents or prompts with other users — personal use only in v1+v2
- Real-time collaboration — single user per session
- Mobile app — web-first, mobile later
- Payment/subscription system — users bring their own API keys
- Excel/CSV ingestion with deep analysis — defer to v3+
- Code execution skill — Web Search only in v1

## Context

**Existing State:**
- Original weaved-be (FastAPI) and weaved-fe exist but require full rewrite
- Codebase map in `.planning/codebase/` documents existing architecture
- UI mockups in `assets/` folder show exact design target
- Supabase already provisioned (pgvector, Auth, Storage available)
- Database password and API keys configured (already rotated after exposure)

**Technical Ecosystem:**
- Frontend: Next.js, Tailwind CSS, Material Design
- Backend: FastAPI, LangGraph, LangChain, MCP servers
- Database: Supabase (PostgreSQL + pgvector for embeddings)
- Auth: Supabase Auth (Google OAuth provider)
- Real-time: Server-Sent Events (SSE) for streaming responses
- LLM Integration: Multi-provider dynamic model selection

**User Research:**
- Target: Small team of 10-50 technical users at launch
- Pain point: Current tools don't support flexible LLM choice
- Motivation: "I want to use Claude/ChatGPT/Azure on my documents, my choice"

## Constraints

- **Solo development** — No team, speed matters
- **Small launch scale** — ~10-50 users, not scaling to 1000+ day 1
- **User-paid LLM costs** — No proxying or billing infrastructure needed
- **Performance target** — P50 chat latency < 5 seconds acceptable
- **2-5s response latency** — Fast enough for interactive feel, not sub-second
- **Tech stack locked** — Supabase, FastAPI, Next.js (from existing infra)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Start with Auth + Chat only (no uploads v1) | Validate core loop first, reduce scope, ship faster | ✓ Good — lean scope increases launch velocity |
| Multi-provider LLM from day 1 | Users bring their own keys, flexibility is the value prop | — Pending — see if users actually configure different providers |
| Session-only chat history (no DB persistence v1) | Reduces backend complexity, still delivers value | — Pending — collect feedback on persistence needs |
| Web Search skill only (v1) | Popular, enables research, balances complexity | ✓ Good — aligns with core value (intelligent chat) |
| User-provided API keys (no proxying) | Eliminates billing infrastructure, cost-neutral for you | ✓ Good — solo developer, focus on product not operations |

---

*Last updated: 2026-02-25 after initialization*
