# Roadmap: Weaved

## Overview

Weaved ships in six phases that follow its natural dependency chain: build the application shell, add authentication, wire up LLM provider configuration, deliver the core streaming chat experience, layer on Web Search skill intelligence, and finish with prompt templates plus cost transparency polish. Each phase delivers a verifiable capability -- the app gets more useful at every boundary. Phases 1-4 form the critical path; Phases 5 and 6 are independent of each other and can execute in either order after Phase 4.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation & App Shell** - Backend/frontend skeletons, Material Design layout, theme system, responsive framework, deployment pipeline
- [ ] **Phase 2: Authentication** - Google OAuth sign-up/login, JWT validation, session persistence, protected routes
- [ ] **Phase 3: Settings & Provider Configuration** - Settings page, BYOK LLM provider setup, API key management, model selection, skill toggles
- [ ] **Phase 4: Chat Core & Streaming** - Chat interface, SSE streaming, LLM Factory with metrics tracking, conversation management, error handling
- [ ] **Phase 5: Web Search Skill** - Skills UI, Web Search toggle, Tavily-powered search in chat, source citations
- [ ] **Phase 6: Prompt Gallery & Polish** - Prompt template modal, token usage display in chat UI

## Phase Details

### Phase 1: Foundation & App Shell
**Goal**: A deployed, navigable application shell with Material Design layout, theme switching, responsive breakpoints, and proper loading/error states -- ready to receive features
**Depends on**: Nothing (first phase)
**Requirements**: UI-01, UI-03, UI-04, UI-05, UI-06, UI-07, UI-08, UI-09, UI-10, PERF-02, PERF-06
**Success Criteria** (what must be TRUE):
  1. User sees the Weaved layout matching mockups: logo top-left, Home/Sources tabs top-center, profile area top-right
  2. User can toggle between dark and light themes and the preference persists
  3. User sees responsive layout that adapts cleanly from desktop to tablet to phone
  4. User sees loading spinners and empty-state placeholders instead of blank screens while navigating
  5. Sources tab shows a placeholder indicating it is coming soon
**Plans**: 3 plans

Plans:
- [x] 01-01-PLAN.md — Backend skeleton: FastAPI with health check, CORS, error handling, Vercel config
- [x] 01-02-PLAN.md — Frontend scaffold: Next.js 16 + MUI 7 + Tailwind v4 CSS layers + dark theme system
- [x] 01-03-PLAN.md — App shell UI: Header, sidebar, pages, loading/error states, keyboard shortcuts, responsive layout

### Phase 2: Authentication
**Goal**: Users can securely create accounts via Google OAuth, stay logged in across refreshes, log out, and be redirected to login when unauthenticated
**Depends on**: Phase 1
**Requirements**: AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05, AUTH-06
**Success Criteria** (what must be TRUE):
  1. User can sign up and log in via Google OAuth with one click
  2. User remains logged in after refreshing the browser (session persists via secure cookie)
  3. User can log out from Settings and is redirected to the login page
  4. Unauthenticated user attempting to access any protected page is redirected to login
  5. Backend rejects API requests that lack a valid JWT token
**Plans**: 2 plans

Plans:
- [x] 02-01-PLAN.md — Backend JWT auth: PyJWT verification dependency, AuthenticationError, /api/auth/me endpoint
- [ ] 02-02-PLAN.md — Frontend auth: Supabase SSR clients, middleware route protection, Google OAuth login page, logout, auth-aware UI

### Phase 3: Settings & Provider Configuration
**Goal**: Users can configure their preferred LLM provider, securely store API keys, select models, and toggle skills -- all persisted and applied without page reload
**Depends on**: Phase 2
**Requirements**: SETT-01, SETT-02, SETT-03, SETT-04, SETT-05, SETT-06, SETT-07, SETT-08, SETT-09
**Success Criteria** (what must be TRUE):
  1. User can access Settings via the top-right profile dropdown and see their Google profile info (name, avatar)
  2. User can select an LLM provider (Anthropic, OpenAI, Azure, Bedrock), enter an API key, and see it saved with only the last 4 characters visible
  3. User can select an active model from the models available for their chosen provider
  4. User can enable/disable Web Search skill and provide a Tavily API key when enabled
  5. Settings changes take effect in chat immediately without requiring a page reload
**Plans**: TBD

Plans:
- [ ] 03-01: TBD
- [ ] 03-02: TBD

### Phase 4: Chat Core & Streaming
**Goal**: Users can have real-time streaming conversations with their configured LLM, with full conversation controls, proper error handling, and backend metrics on every call
**Depends on**: Phase 3
**Requirements**: CHAT-01, CHAT-02, CHAT-03, CHAT-04, CHAT-05, CHAT-06, CHAT-07, CHAT-08, CHAT-09, CHAT-10, UI-02, PERF-01, PERF-03, PERF-04, PERF-05, METR-01, METR-03, METR-04
**Success Criteria** (what must be TRUE):
  1. User can type a message and see the LLM response stream in token-by-token in real time (user messages right-aligned, assistant left-aligned)
  2. User sees a personalized greeting on the Home tab (e.g., "Hey! Utkarsh") and can interact with the chat input
  3. User can stop an in-progress response, clear the conversation, and start fresh
  4. User sees a specific error message with retry option if the LLM call fails (no blank screen, no silent failure)
  5. Chat conversation survives a browser refresh (F5) but does not persist after closing the browser tab
**Plans**: TBD

Plans:
- [ ] 04-01: TBD
- [ ] 04-02: TBD
- [ ] 04-03: TBD

### Phase 5: Web Search Skill
**Goal**: Users can activate Web Search in chat to get answers grounded in current web information, with visible source URLs
**Depends on**: Phase 4
**Requirements**: SKILL-01, SKILL-02, SKILL-03, SKILL-04, SKILL-05
**Success Criteria** (what must be TRUE):
  1. User sees a Skills dropdown showing available skills with a count indicator (e.g., "Web Search (1)")
  2. User can toggle Web Search on/off before sending a message
  3. When Web Search is enabled, the LLM uses it to answer questions with current web information and includes source URLs in the response
**Plans**: TBD

Plans:
- [ ] 05-01: TBD

### Phase 6: Prompt Gallery & Polish
**Goal**: Users can browse and use prompt templates to jumpstart conversations, and see token usage transparency on LLM responses
**Depends on**: Phase 4
**Requirements**: PROM-01, PROM-02, PROM-03, PROM-04, PROM-05, METR-02
**Success Criteria** (what must be TRUE):
  1. User can click a "Prompt Gallery" button (top-right) to open a modal/drawer showing categorized example prompts (strategic planning, data analysis, research, debugging, writing, etc.)
  2. User can click any prompt template to populate the chat input with that prompt text
  3. Prompt Gallery is read-only (no user-saved prompts in v1)
  4. User can see token count and estimated cost below each LLM response in chat
**Plans**: TBD

Plans:
- [ ] 06-01: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6
(Phases 5 and 6 are independent -- either can execute first after Phase 4)

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & App Shell | 3/3 | Complete | 2026-02-25 |
| 2. Authentication | 0/2 | Planned | - |
| 3. Settings & Provider Configuration | 0/2 | Not started | - |
| 4. Chat Core & Streaming | 0/3 | Not started | - |
| 5. Web Search Skill | 0/1 | Not started | - |
| 6. Prompt Gallery & Polish | 0/1 | Not started | - |
