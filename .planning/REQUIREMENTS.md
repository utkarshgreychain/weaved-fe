# Requirements: Weaved -- AI Document Intelligence Platform

**Defined:** 2026-02-25
**Core Value:** Users can reliably chat with their choice of LLM provider, powered by real-time streaming and flexible model configuration.

## v1 Requirements

### Authentication

- [x] **AUTH-01**: User can sign up via Google OAuth
- [x] **AUTH-02**: User receives JWT token after successful authentication
- [x] **AUTH-03**: User session persists across browser refresh (token stored in secure cookie)
- [x] **AUTH-04**: User can log out from Settings -> clear session and redirect to login
- [x] **AUTH-05**: Protected routes redirect unauthenticated users to login
- [x] **AUTH-06**: JWT validation on all backend API endpoints

### Settings & Configuration

- [ ] **SETT-01**: Settings page accessible via top-right profile dropdown
- [ ] **SETT-02**: User can configure LLM provider (Anthropic, OpenAI, Azure, Bedrock)
- [ ] **SETT-03**: User can input and save API key for selected provider (encrypted at rest)
- [ ] **SETT-04**: API keys displayed masked (show last 4 chars only) for security
- [ ] **SETT-05**: User can select active LLM model from available models for chosen provider
- [ ] **SETT-06**: User can enable/disable Web Search skill with toggle
- [ ] **SETT-07**: Tavily API key input for Web Search (if skill enabled)
- [ ] **SETT-08**: Settings changes apply immediately to chat (no page reload needed)
- [ ] **SETT-09**: Profile section shows user display name and avatar from Google OAuth

### Chat Core

- [ ] **CHAT-01**: User can send text message in chat input box
- [ ] **CHAT-02**: Chat interface displays user messages on the right, assistant responses on left
- [ ] **CHAT-03**: LLM responses stream in real-time via SSE (progressive token-by-token display)
- [ ] **CHAT-04**: User can see loading state while LLM is generating response
- [ ] **CHAT-05**: User can click "Stop" to interrupt ongoing response generation
- [ ] **CHAT-06**: Chat displays error message if LLM call fails (with retry option)
- [ ] **CHAT-07**: User can clear conversation history with "Clear Chat" button
- [ ] **CHAT-08**: Conversation resets on clear (new chat starts fresh)
- [ ] **CHAT-09**: Chat state persists within browser session (F5 refresh keeps history)
- [ ] **CHAT-10**: Chat state does NOT persist across browser close (stateless, no DB storage in v1)

### Skills

- [ ] **SKILL-01**: Skills dropdown shows available skills (e.g., "Web Search (1)" showing count)
- [ ] **SKILL-02**: Web Search skill can be toggled on/off before sending message
- [ ] **SKILL-03**: When Web Search is enabled, LLM can use it to answer questions with current web info
- [ ] **SKILL-04**: LLM response includes source URLs when using Web Search (citation-like)
- [ ] **SKILL-05**: Other skills deferred (only Web Search in v1)

### Prompt Gallery & Templates

- [ ] **PROM-01**: "Prompt Gallery" button visible in top-right (next to theme toggle)
- [ ] **PROM-02**: Clicking Prompt Gallery shows a modal/drawer with example prompts
- [ ] **PROM-03**: User can click a prompt template to populate chat input
- [ ] **PROM-04**: Example prompts include: strategic planning, data analysis, research, debugging, writing, etc.
- [ ] **PROM-05**: Prompt Gallery is read-only in v1 (no user-saved prompts yet)

### UI & UX

- [x] **UI-01**: Layout matches mockups: Weaved logo top-left, Home/Sources tabs top-center, profile top-right
- [ ] **UI-02**: Home tab shows chat interface with greeting ("Hey! Utkarsh")
- [x] **UI-03**: Sources tab visible but placeholder ("Coming soon" or similar)
- [x] **UI-04**: Sidebar shows History on left (empty in v1, populated in v2 when persistence ships)
- [x] **UI-05**: Dark theme default with light theme toggle (theme icon top-right)
- [x] **UI-06**: Material Design principles: clean spacing, accessible colors, smooth interactions
- [x] **UI-07**: Responsive layout -- desktop-first, mobile breakpoints (tablet, phone)
- [x] **UI-08**: Loading spinners, empty states, error boundaries prevent blank screens
- [x] **UI-09**: All interactive elements have hover states and visual feedback
- [x] **UI-10**: Keyboard shortcuts available (Cmd/Ctrl+K for search, etc.)

### Metrics & Observability

- [ ] **METR-01**: Every LLM call tracked with timestamp, model, provider, tokens_in, tokens_out
- [ ] **METR-02**: Token counts and estimated cost displayed in chat (optional UI element below response)
- [ ] **METR-03**: Metrics stored in backend (for observability, not user-facing in v1 UI)
- [ ] **METR-04**: Error metrics logged (failed requests, timeouts, provider errors)

### Performance & Reliability

- [ ] **PERF-01**: Chat response latency P50 < 5 seconds (acceptable for v1)
- [x] **PERF-02**: Frontend loads in < 3 seconds (Lighthouse performance score > 80)
- [ ] **PERF-03**: SSE streaming connection has heartbeat (keeps alive during slow responses)
- [ ] **PERF-04**: SSE reconnection logic on connection drop (client-side retry)
- [ ] **PERF-05**: Terminal "done" event marks end of response (client knows when to stop listening)
- [x] **PERF-06**: No blank screens -- loading states visible while data loads

## v2 Requirements

### Conversation Persistence

- **CONV-01**: Chat history persists across browser sessions (stored in Supabase)
- **CONV-02**: User can view History list with past conversations (by date/time)
- **CONV-03**: User can resume a previous conversation
- **CONV-04**: User can rename conversations for easy reference
- **CONV-05**: User can delete conversations (soft delete, retention policy)

### Document Upload & RAG

- **DOC-01**: User can upload documents (PDF, DOCX, PPTX, XLSX, TXT, HTML, ODT, RTF, Markdown)
- **DOC-02**: User can upload images (PNG, JPG, SVG, WEBP)
- **DOC-03**: Upload UI shows progress bar and processing status
- **DOC-04**: Backend chunks documents and generates embeddings (async job)
- **DOC-05**: Embeddings stored in Supabase pgvector
- **DOC-06**: Sources tab shows uploaded documents as searchable cards
- **DOC-07**: User can delete/remove sources
- **DOC-08**: User can star/favorite sources for quick access
- **DOC-09**: Document preview available (PDF page thumbnails, etc.)
- **DOC-10**: LLM-based taxonomy tagging per document (auto-generated)

### RAG Retrieval & Citations

- **RAG-01**: Chat context automatically includes relevant document chunks
- **RAG-02**: LLM responses include inline citations [1][2] linking to source passages
- **RAG-03**: User can click citation to view source passage
- **RAG-04**: Citation accuracy > 90% (measured against ground truth)

### Cost Transparency

- **COST-01**: Per-message token usage displayed (input + output tokens)
- **COST-01**: Estimated cost per query shown (based on provider's pricing)
- **COST-02**: Monthly usage summary in Settings

## Out of Scope

| Feature | Reason |
|---------|--------|
| Sharing documents or conversations | Personal use only; multi-user collaboration deferred to v3+ |
| Real-time collaboration | Single user per session, no concurrent editing |
| Mobile app | Web-first; native iOS/Android deferred |
| Audio generation (NotebookLM style) | Massive infrastructure; out of scope for solo developer |
| Code execution sandbox | Security concerns; Web Search sufficient for v1 |
| Video content support | Not a priority; text + images cover 95% of use cases |
| Email notifications | Async job notifications; defer to v2+ |
| OAuth beyond Google | Google sufficient for v1; others can be added later |
| Payment/billing system | Users bring their own API keys; no payment infrastructure needed |
| Self-hosted option | Vercel/Supabase hosted only for v1 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 2 | Complete |
| AUTH-02 | Phase 2 | Complete |
| AUTH-03 | Phase 2 | Complete |
| AUTH-04 | Phase 2 | Complete |
| AUTH-05 | Phase 2 | Complete |
| AUTH-06 | Phase 2 | Complete |
| SETT-01 | Phase 3 | Pending |
| SETT-02 | Phase 3 | Pending |
| SETT-03 | Phase 3 | Pending |
| SETT-04 | Phase 3 | Pending |
| SETT-05 | Phase 3 | Pending |
| SETT-06 | Phase 3 | Pending |
| SETT-07 | Phase 3 | Pending |
| SETT-08 | Phase 3 | Pending |
| SETT-09 | Phase 3 | Pending |
| CHAT-01 | Phase 4 | Pending |
| CHAT-02 | Phase 4 | Pending |
| CHAT-03 | Phase 4 | Pending |
| CHAT-04 | Phase 4 | Pending |
| CHAT-05 | Phase 4 | Pending |
| CHAT-06 | Phase 4 | Pending |
| CHAT-07 | Phase 4 | Pending |
| CHAT-08 | Phase 4 | Pending |
| CHAT-09 | Phase 4 | Pending |
| CHAT-10 | Phase 4 | Pending |
| SKILL-01 | Phase 5 | Pending |
| SKILL-02 | Phase 5 | Pending |
| SKILL-03 | Phase 5 | Pending |
| SKILL-04 | Phase 5 | Pending |
| SKILL-05 | Phase 5 | Pending |
| PROM-01 | Phase 6 | Pending |
| PROM-02 | Phase 6 | Pending |
| PROM-03 | Phase 6 | Pending |
| PROM-04 | Phase 6 | Pending |
| PROM-05 | Phase 6 | Pending |
| UI-01 | Phase 1 | Complete |
| UI-02 | Phase 4 | Pending |
| UI-03 | Phase 1 | Complete |
| UI-04 | Phase 1 | Complete |
| UI-05 | Phase 1 | Complete |
| UI-06 | Phase 1 | Complete |
| UI-07 | Phase 1 | Complete |
| UI-08 | Phase 1 | Complete |
| UI-09 | Phase 1 | Complete |
| UI-10 | Phase 1 | Complete |
| METR-01 | Phase 4 | Pending |
| METR-02 | Phase 6 | Pending |
| METR-03 | Phase 4 | Pending |
| METR-04 | Phase 4 | Pending |
| PERF-01 | Phase 4 | Pending |
| PERF-02 | Phase 1 | Complete |
| PERF-03 | Phase 4 | Pending |
| PERF-04 | Phase 4 | Pending |
| PERF-05 | Phase 4 | Pending |
| PERF-06 | Phase 1 | Complete |

**Coverage:**
- v1 requirements: 55 total
- Mapped to phases: 55
- Unmapped: 0

---

*Requirements defined: 2026-02-25*
*Last updated: 2026-02-25 after roadmap creation*
