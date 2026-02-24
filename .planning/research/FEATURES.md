# Feature Research

**Domain:** AI Document Intelligence / RAG Chat Platform
**Researched:** 2026-02-25
**Confidence:** MEDIUM-HIGH

Confidence rationale: Feature landscape is well-established across major competitors (NotebookLM, Claude.ai, ChatGPT, Perplexity, TypingMind, LibreChat). Weaved's BYOK multi-provider niche is narrower and less documented, but validated by platforms like TypingMind and LibreChat proving demand. LOW confidence on some emerging features (audio overviews, agentic RAG) where the space is moving fast.

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete or broken.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Document upload (PDF, DOCX, TXT, MD)** | Every competitor supports this. ChatGPT handles 512MB files. NotebookLM, Claude Projects, Perplexity all accept uploads. Users will not use a "document chat" that cannot accept documents. | MEDIUM | Core formats first (PDF, DOCX, TXT, MD, CSV). Image-heavy PDFs need OCR or vision model fallback. Weaved v2 already plans this. |
| **Chat with documents (RAG retrieval)** | The entire product category. NotebookLM, Claude Projects, ChatGPT all do this. Without it, you have a generic chat wrapper. | HIGH | Requires chunking pipeline, embedding generation, vector search (pgvector), and prompt augmentation. This is the core technical investment. |
| **Streaming responses (SSE)** | ChatGPT, Claude, Perplexity all stream. Users expect progressive token rendering. A blocking wait for a full response feels broken in 2026. | MEDIUM | Already planned in Weaved v1. Must handle connection drops, partial responses, and error states mid-stream. |
| **Conversation history persistence** | ChatGPT, Claude, NotebookLM, Perplexity all persist conversations across sessions. Session-only history (Weaved v1 plan) is a known gap users will notice. | MEDIUM | Weaved v1 defers this (session-only). Acceptable for launch but must ship in v1.x quickly. Users from ChatGPT/Claude expect to return to past conversations. |
| **Model selection** | ChatGPT offers GPT-4o/o1/o3, Claude offers Opus/Sonnet/Haiku, Perplexity offers model switching. Users expect to pick the model for their task. | LOW | Weaved already plans this. Dropdown selection per conversation. Straightforward UI. |
| **Authentication and user accounts** | Every platform requires sign-in. Unauthenticated document upload is a non-starter for trust and data isolation. | LOW | Already planned via Supabase Auth + Google OAuth. Table stakes, not a feature to highlight. |
| **Error handling with meaningful messages** | Claude and ChatGPT show specific error states (rate limits, context length exceeded, provider down). Blank screens or "Something went wrong" erode trust immediately. | LOW | Must handle: provider API errors, upload failures, context window exceeded, rate limits, network drops. Be specific. |
| **Responsive design (mobile-friendly)** | ChatGPT, Claude, Perplexity all have mobile-optimized web UIs or native apps. A desktop-only experience in 2026 feels outdated. | MEDIUM | Weaved is web-first, mobile-responsive. Not a native app (that is correctly out of scope). |
| **Markdown rendering in responses** | All competitors render markdown (headers, lists, code blocks, tables). Plain text responses look unprofessional. | LOW | Standard. Use a markdown renderer (react-markdown or similar). Support code syntax highlighting. |
| **File management (view, delete uploaded docs)** | Claude Projects, ChatGPT, NotebookLM all let you see and manage your sources. Users need to know what the AI "knows about." | LOW | List uploaded documents, show metadata (name, size, date), allow deletion. Weaved v2 plans this. |
| **Web search integration** | Perplexity built its brand on this. ChatGPT has Deep Research. Claude has web search. Users expect AI to go beyond uploaded docs when needed. | MEDIUM | Weaved v1 plans Web Search as a skill. Critical differentiator when combined with document context. |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required but create meaningful value. Aligned with Weaved's core value proposition: "I want to use Claude/ChatGPT/Azure on my documents, my choice."

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Multi-provider LLM selection (BYOK)** | No major competitor lets you bring your own API key for Anthropic, OpenAI, Azure, AND Bedrock in a single unified interface with RAG. ChatGPT locks you to OpenAI. Claude locks you to Anthropic. NotebookLM locks you to Gemini. TypingMind does BYOK chat but lacks deep RAG. This is Weaved's core differentiator. | MEDIUM | Provider abstraction layer needed. Must handle different API shapes, token limits, streaming protocols. LangChain/LangGraph already abstracts much of this. |
| **Source-grounded citations with inline references** | NotebookLM's best feature: every response has clickable [1][2] citations linking to exact source passages. Claude Projects and ChatGPT do NOT do this well for uploaded documents. Adding this to a BYOK platform is rare. | HIGH | Requires: chunk ID tracking through RAG pipeline, citation extraction from LLM output, UI that maps citations to source locations. Worth the investment -- builds trust. |
| **Per-document and per-page source preview** | NotebookLM lets you click a citation and see the exact source passage. ChatGPT does not. Showing the specific PDF page or document section that informed an answer is powerful for research and verification. | MEDIUM | Requires storing chunk-to-page mappings during ingestion. PDF.js or similar for page-level preview. High value for trust. |
| **Provider cost transparency / usage metrics** | No competitor shows you what an LLM call cost. Since Weaved users provide their own API keys, showing token counts, estimated cost per query, and cumulative spend is uniquely valuable. This is invisible in walled-garden products. | LOW | Token counts come from API responses. Cost = tokens x rate. Display in UI footer or conversation metadata. Low effort, high perceived value. |
| **Configurable skills system** | Weaved's skill architecture (Web Search as first skill, extensible to others) is more modular than competitors. NotebookLM has no extensibility. ChatGPT's plugins/GPTs are proprietary. A clean skill system lets power users extend capabilities. | MEDIUM | Already in Weaved's architecture. Skills are user-configurable. Keep the interface clean and don't overload v1. |
| **Cross-provider conversation continuity** | Switch models mid-conversation (start with Claude Sonnet for speed, switch to GPT-4o for a specific follow-up). No major platform supports this because they're single-provider. | LOW | Conversation state is provider-agnostic (just message history). The backend just routes to a different provider. Technically simple, experientially unique. |
| **Taxonomy-based document organization** | Weaved v2 plans LLM-based taxonomy tagging from taxonomy.json. Auto-categorizing documents by topic/type is more useful than manual folders. NotebookLM has notebooks, Claude has projects, but neither does intelligent auto-tagging. | MEDIUM | Requires LLM classification pass at upload time. Store tags in metadata. Enables filtered retrieval ("only search my legal documents"). |
| **Prompt gallery / templates** | Weaved v1 plans a Prompt Gallery. Pre-built prompts for common tasks (summarize, compare, extract data) lower the barrier for new users. NotebookLM has predefined actions; ChatGPT has GPTs. A curated gallery specific to document intelligence is underserved. | LOW | Template storage + UI. No complex backend. High value for onboarding and discoverability. |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems. Deliberately NOT building these.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| **Audio Overviews / Podcast generation** | NotebookLM's podcast feature is viral and impressive. Users love it. | Massive complexity (TTS pipeline, voice synthesis, multi-speaker dialogue generation). Requires specialized infrastructure completely outside Weaved's stack. Solo developer building this is a 3-month detour that doesn't serve the core use case. NotebookLM does it free. | Link to NotebookLM for audio needs. Focus on what NotebookLM cannot do: BYOK multi-provider RAG. |
| **Code execution / sandbox** | ChatGPT's Advanced Data Analysis (Code Interpreter) lets you run Python on uploaded data. Powerful for CSV/Excel analysis. | Requires a sandboxed execution environment (containers, security isolation). Significant infrastructure burden. Massive attack surface. Solo dev maintaining a code sandbox is a liability. | Defer to v3+. Let users export data and use their own tools. Or integrate with existing sandbox APIs if demand proves real. |
| **Real-time collaboration / multi-user** | Google Docs-style collaboration. Multiple users in the same chat or document workspace. | Enormous complexity (conflict resolution, presence, permissions, real-time sync). PROJECT.md explicitly scopes this out. The target is 10-50 individual users, not teams. | Single-user first. If sharing is needed later, start with read-only shared links, not live collaboration. |
| **Native mobile app** | Users want mobile access. | PWA or responsive web covers 90% of mobile needs. Native iOS/Android development doubles the surface area for a solo developer. | Build responsive web-first. Add PWA manifest for "install to home screen" experience. Revisit native only if web UX proves insufficient. |
| **Custom fine-tuned models** | Power users want to fine-tune models on their documents. | Fine-tuning is expensive, slow, requires ML ops expertise, and RAG already solves the "make the model know my stuff" problem more flexibly. Fine-tuning is the wrong tool for document Q&A. | RAG is the answer. If users need domain-specific model behavior, prompt templates and system instructions cover 95% of cases. |
| **Multi-modal generation (image/video creation)** | ChatGPT generates images. Users might expect it. | Completely orthogonal to document intelligence. Adding DALL-E/Flux integration dilutes the product's focus. BYOK already means managing 4+ provider APIs. | Stay focused on text intelligence. If image understanding (analyzing uploaded images) proves valuable, add that. But image generation is a different product. |
| **Unlimited context / "chat with your entire knowledge base"** | Some platforms promise "chat with 1000+ documents." | Context windows have hard limits. Quality degrades as retrieval scope grows. NotebookLM crashes with 100+ docs per community reports. Promising unlimited document chat leads to garbage retrieval and confused answers. | Be honest about scope. Good retrieval over a focused collection beats bad retrieval over everything. Show users what's in context. Set clear limits. |
| **Complex permission / sharing system** | Enterprise features: RBAC, team folders, shared workspaces. | PROJECT.md explicitly scopes this out. Building permissions infrastructure for 10-50 users is over-engineering. | Single-user isolation via Supabase Auth. Revisit if user count grows past 100+ and teams are requesting. |

---

## Feature Dependencies

```
[Auth + User Accounts]
    └──requires──> [Supabase Auth setup]

[Chat Interface]
    └──requires──> [Auth + User Accounts]
    └──requires──> [SSE Streaming]
    └──requires──> [Model Selection]

[Model Selection]
    └──requires──> [Provider API Key Configuration]

[Provider API Key Configuration]
    └──requires──> [Settings Page]
    └──requires──> [Auth + User Accounts]

[Document Upload]
    └──requires──> [Auth + User Accounts]
    └──requires──> [File Storage (Supabase Storage)]

[RAG Retrieval (Chat with Docs)]
    └──requires──> [Document Upload]
    └──requires──> [Chunking Pipeline]
    └──requires──> [Embedding Generation]
    └──requires──> [Vector Store (pgvector)]
    └──requires──> [Chat Interface]

[Source Citations]
    └──requires──> [RAG Retrieval]
    └──requires──> [Chunk-to-Source Mapping]

[Per-Page Source Preview]
    └──requires──> [Source Citations]
    └──requires──> [PDF Page Rendering]

[Web Search Skill]
    └──requires──> [Chat Interface]
    └──requires──> [Skills System]

[Conversation History Persistence]
    └──requires──> [Auth + User Accounts]
    └──requires──> [Chat Interface]
    └──requires──> [Database Schema for Conversations]

[Taxonomy Tagging]
    └──requires──> [Document Upload]
    └──requires──> [LLM Classification Call]

[Provider Cost Transparency]
    └──requires──> [Chat Interface]
    └──requires──> [Token Usage Tracking (per LLM call)]

[Cross-Provider Conversation Continuity]
    └──requires──> [Model Selection]
    └──requires──> [Provider-Agnostic Message Storage]

[Prompt Gallery]
    └──requires──> [Chat Interface]
```

### Dependency Notes

- **RAG Retrieval requires the entire document pipeline:** Upload, chunking, embedding, vector store must all exist before document Q&A works. This is the heaviest dependency chain.
- **Source Citations require RAG Retrieval:** Cannot cite sources if there is no retrieval. Citations must be designed into the RAG pipeline from the start, not bolted on later. Retrofitting citation support is painful.
- **Provider Cost Transparency requires Token Usage Tracking:** Already planned as a core requirement in CLAUDE.md ("Every LLM call gets tracked with metrics. No exceptions."). Cost display is a UI layer on top of existing metrics.
- **Cross-Provider Continuity requires provider-agnostic message storage:** Conversation history must store messages without coupling to a specific provider. This is a data model decision that should be made early.
- **Web Search is independent of RAG:** Web Search skill can ship in v1 without document upload. Good for early value delivery.

---

## MVP Definition

### Launch With (v1)

Minimum viable product -- validate that the core loop (auth, configure provider, chat with streaming) works and feels right.

- [ ] **Google OAuth authentication** -- gate for everything else
- [ ] **LLM provider configuration (BYOK keys)** -- the core value prop; without this, it is just another chat wrapper
- [ ] **Model selection dropdown** -- let users pick their model per conversation
- [ ] **Chat interface with SSE streaming** -- real-time progressive rendering
- [ ] **Web Search skill** -- immediate utility beyond basic chat
- [ ] **Markdown rendering** -- professional output quality
- [ ] **Error handling (loading, error, empty states)** -- no blank screens, no silent failures
- [ ] **Prompt Gallery (templates, no uploads)** -- discoverability and onboarding
- [ ] **Material Design responsive UI** -- matches mockups, works on mobile
- [ ] **Session-scoped chat history** -- acceptable for v1, not ideal

### Add After Validation (v1.x)

Features to add once v1 core is working and users provide feedback.

- [ ] **Conversation history persistence** -- trigger: users complain about losing chats on refresh (they will)
- [ ] **Conversation organization (folders/search)** -- trigger: users accumulate 10+ conversations
- [ ] **Token usage display per message** -- trigger: users ask "how much did that cost me?"
- [ ] **Cross-provider model switching mid-conversation** -- trigger: power users request it (low effort, high delight)

### Add in v2 (Document Intelligence)

Features that transform the product from "chat wrapper" to "document intelligence platform."

- [ ] **Document upload (PDF, DOCX, PPTX, XLSX, TXT, HTML, MD, images)** -- the big investment
- [ ] **Chunking pipeline + embedding generation** -- backend infrastructure
- [ ] **RAG retrieval in chat context** -- the payoff of the document pipeline
- [ ] **Source citations with inline references** -- trust and verification
- [ ] **File management (view, delete, metadata)** -- users need to manage their knowledge base
- [ ] **Taxonomy tagging** -- automatic organization of uploaded content
- [ ] **Per-page PDF preview** -- click citation, see source

### Future Consideration (v3+)

Features to defer until product-market fit is established.

- [ ] **Starred/favorite sources** -- nice to have, not critical path
- [ ] **Advanced chunking strategies (semantic, agentic)** -- optimize retrieval quality once basic RAG works
- [ ] **Additional skills beyond Web Search** -- expand skill system based on user demand
- [ ] **Export/sharing (read-only links to conversations)** -- first step toward multi-user, without full collaboration complexity
- [ ] **Provider cost analytics dashboard** -- aggregate spend tracking over time

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| BYOK multi-provider LLM | HIGH | MEDIUM | P1 |
| Chat with SSE streaming | HIGH | MEDIUM | P1 |
| Auth (Google OAuth) | HIGH | LOW | P1 |
| Model selection dropdown | HIGH | LOW | P1 |
| Web Search skill | HIGH | MEDIUM | P1 |
| Error handling (all states) | HIGH | LOW | P1 |
| Markdown rendering | MEDIUM | LOW | P1 |
| Responsive Material Design UI | MEDIUM | MEDIUM | P1 |
| Prompt Gallery | MEDIUM | LOW | P1 |
| Conversation persistence | HIGH | MEDIUM | P2 |
| Document upload + processing | HIGH | HIGH | P2 |
| RAG retrieval | HIGH | HIGH | P2 |
| Source citations | HIGH | HIGH | P2 |
| File management UI | MEDIUM | LOW | P2 |
| Token usage / cost display | MEDIUM | LOW | P2 |
| Cross-provider switching | MEDIUM | LOW | P2 |
| Taxonomy tagging | MEDIUM | MEDIUM | P2 |
| Per-page PDF preview | MEDIUM | MEDIUM | P2 |
| Conversation folders/search | MEDIUM | MEDIUM | P3 |
| Advanced chunking strategies | MEDIUM | HIGH | P3 |
| Cost analytics dashboard | LOW | MEDIUM | P3 |
| Export / read-only sharing | LOW | MEDIUM | P3 |

**Priority key:**
- P1: Must have for v1 launch
- P2: Should have, add in v1.x or v2
- P3: Nice to have, future consideration

---

## Competitor Feature Analysis

| Feature | NotebookLM | Claude.ai | ChatGPT | Perplexity | TypingMind | Weaved (Planned) |
|---------|------------|-----------|---------|------------|------------|-----------------|
| Document upload | Yes (50+ sources) | Yes (Projects, 30MB/file) | Yes (512MB/file) | Yes (40-50MB/file) | Yes (PDF, CSV, DOCX) | v2 (multi-format) |
| RAG with citations | Best-in-class inline citations | Weak (uses docs as context, no inline citations) | Minimal citation for uploads | Strong for web, weak for uploads | Basic | v2 (inline citations planned) |
| Streaming responses | Yes | Yes | Yes | Yes | Yes | v1 (SSE) |
| Multi-provider BYOK | No (Gemini only) | No (Claude only) | No (OpenAI only) | No (Perplexity models) | Yes (BYOK) | v1 (core differentiator) |
| Model selection | Limited | Yes (Opus/Sonnet/Haiku) | Yes (GPT-4o/o1/o3) | Yes | Yes (any provider) | v1 |
| Web search | No (source-grounded only) | Yes | Yes (Deep Research) | Yes (core feature) | Plugin-based | v1 (skill) |
| Conversation persistence | Yes | Yes | Yes | Yes | Yes (local/cloud) | v1 = session only, v1.x = persistent |
| Audio overview / podcast | Yes (flagship feature) | No | No | No | No | No (anti-feature) |
| Code execution | No | Yes (artifacts) | Yes (Advanced Data Analysis) | No | No | No (anti-feature) |
| Artifacts / Canvas | No | Yes (artifacts) | Yes (Canvas) | No | No | No (not in scope) |
| Cost/usage transparency | N/A (free/subscription) | No | No | No | Partial (shows tokens) | v1.x (differentiator) |
| Auto-tagging / taxonomy | Notebooks (manual) | Projects (manual) | Folders (manual) | Collections (manual) | Tags (manual) | v2 (auto LLM-based) |
| Collaboration | Shared notebooks (Plus) | Team plans | Team plans | Spaces (Enterprise) | Team plan | No (single-user) |
| Pricing model | Free / $19.99 subscription | $17-100/mo subscription | $20-200/mo subscription | Free / $20/mo | $39 one-time + token costs | BYOK (users pay providers directly) |

### Key Competitive Insights

1. **NotebookLM owns citations.** Its inline citation UX is the gold standard. Weaved should study and match this quality in v2. Every answer has numbered references linking to exact passages. This is the single most trust-building feature in the space.

2. **Nobody does BYOK + RAG well.** TypingMind does BYOK chat but its document handling is basic. LibreChat does BYOK + has a knowledge base but is self-hosted and technical. Weaved can own the "hosted BYOK + deep RAG" niche.

3. **ChatGPT and Claude dominate general chat.** Competing on general chat quality is futile. Weaved's angle must be document intelligence + provider freedom, not "better chat."

4. **Perplexity owns web search.** Competing purely on search is unwise. But combining web search WITH document context (find info on the web that relates to my uploaded documents) is underexplored.

5. **Context windows are growing but RAG is not dead.** Despite claims that RAG is dying as context windows expand, the 2026 evidence says otherwise: RAG provides citations, cost efficiency (don't send entire documents every query), and retrieval precision. RAG is table stakes, not deprecated.

6. **Cost transparency is an open niche.** No major platform tells you what a query cost. Since Weaved users pay their own API costs, this transparency is both ethical and differentiating.

---

## Sources

- [Google NotebookLM features overview (DigitalOcean)](https://www.digitalocean.com/resources/articles/what-is-notebooklm)
- [NotebookLM custom personas and engine upgrade (Google Blog)](https://blog.google/innovation-and-ai/models-and-research/google-labs/notebooklm-custom-personas-engine-upgrade/)
- [NotebookLM 2026 new features (Canadian Technology Magazine)](https://canadiantechnologymagazine.com/notebooklm-upgrades-2026-data-gemini-research/)
- [NotebookLM source grounding and citations (Google Support)](https://support.google.com/notebooklm/answer/16164461?hl=en&co=GENIE.Platform%3DDesktop)
- [Claude.ai artifacts documentation (Help Center)](https://support.claude.com/en/articles/9487310-what-are-artifacts-and-how-do-i-use-them)
- [Claude AI file upload capabilities (datastudios.org)](https://www.datastudios.org/post/claude-ai-file-uploading-supported-file-types-maximum-size-limits-upload-rules-and-document-read)
- [Claude Projects vs NotebookLM comparison (Elephas)](https://elephas.app/blog/notebooklm-vs-claude-projects)
- [ChatGPT file upload and document analysis (datastudios.org)](https://www.datastudios.org/post/chatgpt-s-file-upload-and-document-analysis-capabilities-in-2025)
- [ChatGPT Advanced Data Analysis (MIT Sloan)](https://mitsloanedtech.mit.edu/ai/tools/how-to-use-chatgpts-advanced-data-analysis-feature/)
- [ChatGPT Canvas review (Skywork)](https://skywork.ai/blog/chatgpt-canvas-review-2025-features-coding-pros-cons/)
- [Perplexity AI file uploading details (datastudios.org)](https://www.datastudios.org/post/perplexity-ai-file-uploading-size-limits-supported-formats-plan-differences-and-workflow-strateg)
- [BYOK AI tools list (byoklist.com)](https://byoklist.com/)
- [TypingMind BYOK chat UI](https://www.typingmind.com/)
- [LibreChat open-source multi-model chat (GitHub)](https://github.com/danny-avila/LibreChat)
- [Multi-model AI platform comparison (Medium)](https://medium.com/@vinishbhaskar/best-all-in-one-ai-platforms-to-use-multiple-models-08515dcd167d)
- [RAG citation best practices (Tensorlake)](https://www.tensorlake.ai/blog/rag-citations)
- [RAG in 2026 enterprise landscape (Techment)](https://www.techment.com/blogs/rag-models-2026-enterprise-ai/)
- [Best chunking strategies for RAG 2025 (Firecrawl)](https://www.firecrawl.dev/blog/best-chunking-strategies-rag-2025)
- [AI chat conversation organization (Magai)](https://magai.co/how-to-organize-ai-chat-history/)
- [RAG vs Traditional AI document limits (Elephas)](https://elephas.app/blog/rag-vs-traditional-ai-unlimited-document-processing)

---
*Feature research for: AI Document Intelligence / RAG Chat Platform*
*Researched: 2026-02-25*
