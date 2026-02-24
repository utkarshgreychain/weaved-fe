# Pitfalls Research

**Domain:** AI Document Intelligence & RAG Chat Platform
**Researched:** 2026-02-25
**Confidence:** HIGH (domain well-documented, multiple corroborating sources, aligned with existing CONCERNS.md findings)

## Critical Pitfalls

### Pitfall 1: Chunking Strategy That Destroys Document Meaning

**What goes wrong:**
Documents are split into fixed-size token chunks (e.g., 512 tokens) without regard for semantic boundaries. A liability clause in a legal PDF that spans 650 tokens gets split across two chunks. A table header ends up in one chunk and the table data in another. An image caption gets separated from its referencing paragraph. The embeddings for these fragments are meaningless, and retrieval returns incoherent half-thoughts that the LLM then hallucinates around.

**Why it happens:**
Fixed-size chunking is the default in every tutorial and the simplest to implement. Developers ship it during prototyping and never revisit it because "it works" on short test documents. The failure only surfaces with real-world documents that have complex structure (multi-column PDFs, nested tables, cross-references).

**How to avoid:**
- Use semantic chunking or recursive character splitting with overlap (10-20% overlap at 256-512 tokens is the current best practice producing 85-90% recall).
- Preserve document structure: use markdown-based splitting that respects headers, tables, and list boundaries.
- Different document types need different chunking strategies. PDFs with tables need table-aware parsing. DOCX files have structural markers. Do not use one strategy for all formats.
- Test chunking output manually on 10-20 representative documents before building retrieval on top of it.
- Store chunk metadata (source document, page number, section header) so retrieval results can be traced.

**Warning signs:**
- RAG answers that reference "the above" or "as mentioned" without context.
- Retrieved chunks that start or end mid-sentence.
- LLM responses that confidently state half-truths (correct beginning, hallucinated ending because the chunk was truncated).
- Users reporting that the system "can't find" information they know is in their documents.

**Phase to address:**
v2 (Document Upload & RAG) -- must be designed correctly before any embeddings are stored. Changing chunking strategy later means re-processing every document.

---

### Pitfall 2: SSE Streaming Breaks Silently in Production Infrastructure

**What goes wrong:**
SSE streams work perfectly in local development but fail in production due to intermediate proxies, load balancers, and serverless timeouts. Vercel's serverless functions have 30-60 second timeouts (5 min on Pro). Any proxy between server and client can buffer packets and hold them indefinitely, preventing real-time delivery. The user sees a frozen chat interface, no error message, no indication something went wrong -- just silence.

**Why it happens:**
SSE uses Transfer-Encoding: chunked, which only guarantees delivery to the next network node. Any CDN, reverse proxy, or load balancer in the path can buffer the entire stream. Developers test on localhost where there are zero intermediaries and declare it working. Vercel's infrastructure specifically can interfere with SSE delivery, causing delays, incomplete events, or silent drops.

**How to avoid:**
- Implement heartbeat events (empty SSE comments or keep-alive pings) every 15-20 seconds to prevent proxy timeouts and detect dead connections.
- Build client-side reconnection with exponential backoff. The browser's native `EventSource` auto-retries, but Weaved uses POST-based SSE (not GET), so reconnection must be manual.
- Always emit a terminal "done" event. If the client does not receive "done" within a reasonable timeout, treat it as a disconnection.
- Add connection status indicators in the UI (connected, reconnecting, failed).
- Enable Vercel response streaming in `vercel.json` configuration. Test with Vercel's actual timeout limits, not just local dev.
- Monitor stream connection drops, cancellation rates, and timeout frequencies in production.

**Warning signs:**
- Chat responses that stop mid-word with no error shown.
- Users refreshing the page frequently (sign of silent stream failures).
- "It works on my machine" but users on corporate networks report issues (corporate proxies buffer SSE).
- Vercel function duration approaching timeout limits in logs.

**Phase to address:**
v1 (Chat Foundation) -- this is the core interaction model. If streaming is unreliable, the entire product feels broken. Must include heartbeat, reconnection, and terminal event handling from day one.

---

### Pitfall 3: No RAG Evaluation Framework Means Blind Iteration

**What goes wrong:**
The team ships RAG retrieval, it "seems to work" on a handful of test queries, and declares victory. Over time, retrieval quality degrades silently as the document corpus grows, embedding models change, or chunking parameters are tweaked. Nobody notices because there is no measurement. Users start getting wrong answers but the system reports 200 OK. More than 80% of in-house RAG projects never make it past proof-of-concept because teams cannot measure whether changes improve or degrade retrieval quality.

**Why it happens:**
Evaluation feels like a "nice-to-have" compared to building features. RAG evaluation is genuinely harder than traditional software testing -- there is no simple assert. You need retrieval metrics (precision@k, recall@k, MRR), generation metrics (faithfulness, answer relevancy), and ideally human judgment. Teams skip it because building the eval harness feels like building a second product.

**How to avoid:**
- Build a minimal evaluation dataset of 30-50 question-answer-document triples before shipping RAG. These become your regression tests.
- Track retrieval metrics: precision@k (are the top-k documents relevant?), recall@k (did we find all relevant chunks?), and embedding similarity scores per query.
- Use LLM-as-judge for generation quality (faithfulness to sources, answer completeness) -- it adds cost but catches hallucination regressions.
- Log every retrieval query with its results and the user's subsequent behavior (did they ask a follow-up? did they rephrase? -- signals of retrieval failure).
- Run the evaluation dataset after any change to chunking, embedding model, retrieval parameters, or prompt templates.

**Warning signs:**
- No quantitative metric for "did retrieval get better or worse after this change."
- Relying solely on manual "vibe check" testing.
- Users rephrasing questions multiple times (they are doing the evaluation for you).
- Changing retrieval parameters based on gut feeling rather than data.

**Phase to address:**
v2 (Document Upload & RAG) -- the eval dataset and basic metrics should ship alongside the first RAG implementation, not after it. Every subsequent change to the retrieval pipeline should be validated against the eval set.

---

### Pitfall 4: User API Keys Stored Insecurely or Leaked via Logs

**What goes wrong:**
Weaved's core value prop is "bring your own LLM key." Users paste their OpenAI/Anthropic/Azure API keys into the Settings page. These keys are transmitted to the backend, stored in the database, and used for every LLM call. If they are stored in plaintext, logged in request bodies, included in error tracebacks, or exposed through an API response, a single vulnerability exposes every user's paid API key. This is not a hypothetical -- the PROJECT.md already notes that keys were "already rotated after exposure."

**Why it happens:**
API keys are strings that look like any other configuration value. Developers store them in a database column, log the full request for debugging, or include them in error messages without realizing the security implications. The keys are not the application's keys (which can be rotated by the operator) -- they are the users' keys (which require each user to take action to rotate).

**How to avoid:**
- Encrypt API keys at rest using application-level encryption (e.g., Fernet symmetric encryption with a key derived from a server-side secret). Never store plaintext keys in the database.
- Never log request bodies that might contain API keys. Redact sensitive fields in structured logging.
- Never include API keys in error responses, even in development mode.
- Use Supabase RLS to ensure users can only read their own key records, and return masked keys (e.g., `sk-...last4`) in API responses -- the full key should only flow server-side.
- Validate keys immediately on submission (make a test API call) so users know if they pasted incorrectly.
- Implement key rotation: allow users to update keys without losing chat history or configuration.

**Warning signs:**
- API keys visible in browser DevTools network tab responses.
- Full request bodies appearing in server logs.
- Error messages containing key values.
- Database columns storing keys as plain `TEXT` type with no encryption layer.
- No RLS policy on the table storing API keys.

**Phase to address:**
v1 (Auth & Settings) -- key management is part of the core Settings page. Security must be right from the first implementation; retrofitting encryption on an existing key table is painful and requires migrating every stored key.

---

### Pitfall 5: Multi-Provider LLM Abstraction Leaks Everywhere

**What goes wrong:**
The LLM factory pattern is designed to abstract over Anthropic, OpenAI, Azure, and Bedrock. But each provider has different: token counting (tiktoken vs. Anthropic's tokenizer), rate limiting behavior, error codes and retry semantics, streaming chunk formats, context window sizes, and billing models. The abstraction works for the happy path (send messages, get response) but breaks down for everything else. Token counting is wrong, cost estimates are inaccurate, error handling is inconsistent, and the metrics tracking records garbage data.

**Why it happens:**
Developers design the provider interface around the common case (`generate()` and `stream()`) and assume the differences are minor. They are not. OpenAI returns streaming chunks with `delta.content`, Anthropic uses `content_block_delta`, Azure adds deployment-specific headers. Rate limit errors come as HTTP 429 from OpenAI but different status codes from Bedrock. Token counts from different tokenizers can differ by 5-15% on the same input. These "minor" differences accumulate into a provider abstraction that lies about its uniformity.

**How to avoid:**
- Design the provider interface to expose provider-specific capabilities, not hide them. Include methods for: `count_tokens(text) -> int`, `get_context_window() -> int`, `estimate_cost(input_tokens, output_tokens) -> float`, `parse_error(exception) -> AppError`.
- Each provider implementation handles its own error mapping, token counting, and response parsing. The shared interface defines what data comes out, not how it is produced.
- Use provider-specific token counting libraries (tiktoken for OpenAI, Anthropic's tokenizer for Claude) rather than approximating.
- Test each provider independently with real API calls, not mocks. Mock tests hide the exact differences that cause production failures.
- Consider using LiteLLM as a foundation -- it already handles normalization across 100+ providers -- rather than building the abstraction from scratch.

**Warning signs:**
- Cost estimates that are consistently 10-20% off for certain providers.
- Token counts that do not match provider invoices.
- Error handling that works for OpenAI but crashes for Anthropic.
- A growing number of `if provider == "openai"` branches in shared code (the abstraction is leaking).
- Metrics data that cannot be compared across providers because units differ.

**Phase to address:**
v1 (Chat Foundation) -- the provider factory is the backbone of the chat system. Getting the interface wrong in v1 means rewriting it in v2 when RAG adds context-window-aware retrieval that depends on accurate token counting.

---

### Pitfall 6: PDF and Document Parsing Fails on Real-World Files

**What goes wrong:**
Document processing works on clean test PDFs but fails on real-world documents. Scanned PDFs produce empty text. Multi-column layouts extract text in the wrong reading order. Tables become garbled strings. Password-protected files crash the parser. Corrupted files hang the processing pipeline. Large files (50MB+) timeout on serverless infrastructure. Industry data shows 3-5% of documents in any batch will have issues -- corruption, encryption, unusual formats -- and at scale this becomes a constant stream of failures.

**Why it happens:**
PDF is not a text format -- it is a page description language. There is no guaranteed way to extract "the text" from a PDF because the format stores rendering instructions, not semantic content. Developers test with PDFs they create themselves (clean, text-based, single-column) and assume all PDFs work similarly. DOCX, PPTX, and XLSX each have their own parsing edge cases (embedded images, macros, password protection, format versions).

**How to avoid:**
- Use battle-tested parsing libraries: `pypdf` or `pdfplumber` for text-based PDFs, with a fallback to OCR (Tesseract or a cloud vision API) for scanned documents.
- Implement file validation before processing: check file type, size, corruption, and encryption status. Reject early with a clear error message rather than failing mid-pipeline.
- Set processing timeouts per document. If extraction takes longer than 30 seconds, fail gracefully and notify the user rather than blocking the serverless function.
- Build an async document processing pipeline: accept the upload, return immediately, process in the background, notify the user when complete or failed.
- Handle each supported format (PDF, DOCX, PPTX, XLSX, TXT, HTML, ODT, RTF, Markdown) with a format-specific extractor, not a one-size-fits-all approach.
- Log parsing failures with document metadata (file type, size, error type) to identify systematic issues.

**Warning signs:**
- Users uploading documents and getting "no results found" in RAG despite the document containing relevant information (extraction failed silently).
- Serverless function timeouts correlating with document upload activity.
- Empty or near-empty chunk arrays stored for certain documents.
- Processing pipeline stuck/hanging with no timeout.

**Phase to address:**
v2 (Document Upload & RAG) -- document processing is the foundation of the entire RAG pipeline. Every subsequent feature (chunking, embedding, retrieval) depends on extraction quality. Invest heavily in robust parsing and error handling before building on top of it.

---

### Pitfall 7: Embedding Model Lock-In and Incompatible Dimensions

**What goes wrong:**
The team picks an embedding model (e.g., OpenAI `text-embedding-ada-002` at 1536 dimensions), generates embeddings for all documents, and stores them in pgvector. Later, a better or cheaper model becomes available (e.g., `text-embedding-3-small` at 1536 or 256 dimensions, or an open-source alternative). But the new model's embeddings are incompatible with the old ones -- you cannot mix embeddings from different models in the same vector space. Every stored embedding is now garbage and must be regenerated, which means re-processing every document for every user.

**Why it happens:**
Embedding models are treated as an implementation detail rather than a schema-level decision. Developers store vectors without recording which model generated them. When they switch models, the new vectors land in the same table alongside old ones, and similarity search returns nonsensical results because the vector spaces are unrelated.

**How to avoid:**
- Store the embedding model identifier alongside every vector in the database (e.g., a `model_version` column on the chunks table).
- Design the embedding pipeline to support re-generation: given a document and a model, regenerate all chunks and embeddings. This is an inevitable operation, not an edge case.
- Start with a cost-effective model and plan for migration. Do not over-invest in expensive embeddings for v1.
- Consider lower-dimensional embeddings (384d or 768d) -- they reduce pgvector memory requirements and can double query throughput with minimal accuracy loss (research shows 256d retains 97% accuracy versus 1536d with PCA).
- If using user-provided API keys for embeddings, consider whose key pays for re-embedding when the model changes. This is a product decision, not just a technical one.

**Warning signs:**
- No `model_version` column in the embeddings/chunks table.
- Discussions about "which embedding model to use" that assume the choice is permanent.
- Vector dimension hardcoded throughout the codebase (pgvector column definition, retrieval queries, index configuration).
- No script or pipeline for bulk re-embedding existing documents.

**Phase to address:**
v2 (Document Upload & RAG) -- the database schema for embeddings must include model versioning from day one. The re-embedding pipeline should be designed (even if not fully built) during initial implementation.

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Session-only chat history (no DB persistence) | Simpler backend, faster v1 ship | Users lose conversations on refresh; no conversation context for analytics or debugging | v1 only -- PROJECT.md already plans DB persistence for v2 |
| Single embedding model hardcoded | Faster integration, fewer decisions | Full re-embedding required on model change; no A/B testing of retrieval quality | v2 MVP if `model_version` column exists from start |
| Synchronous document processing | Simpler request flow, no queue infrastructure | Serverless timeouts on large files, blocked UI during processing, no retry on failure | Never in production -- async from the start in v2 |
| Approximate token counting (words / 4) | Avoids per-provider tokenizer dependency | Inaccurate cost tracking, context window overflows, truncated prompts | Never -- token counting accuracy is a product requirement given users pay their own API costs |
| Skipping HNSW index on pgvector | Faster development, simpler queries | Exact search becomes unusable beyond ~10k vectors; query latency grows linearly | Acceptable for <1k documents per user; must add index before scaling |

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Supabase Auth | Validating JWT only at login, not on every request | Use FastAPI dependency that validates JWT on every protected route via `auth.get_user()` |
| Supabase Auth | Not handling token refresh during long SSE streams (token expires mid-stream) | Refresh token before initiating stream; design streams to complete within token TTL; handle 401 mid-stream gracefully |
| pgvector | Using exact (sequential) search without an index | Create HNSW or IVFFlat index once document count exceeds a few hundred per user; benchmark with representative data |
| pgvector | Applying filters after vector search (post-filtering) instead of before | Post-filtering can return far fewer results than requested (finds top-k vectors, then filters out non-matching); use pre-filtering or hybrid approach |
| LLM Providers | Assuming all providers return errors the same way | Each provider has unique error codes, rate limit headers, and retry-after semantics; map errors per provider to a unified error type |
| LLM Providers | Using the same retry strategy for all providers | OpenAI has explicit rate limit headers; Anthropic has different backoff expectations; Bedrock uses AWS-style throttling; tailor retry logic per provider |
| Supabase Storage | Not validating file type/size server-side (trusting frontend validation) | Always validate on backend; frontend validation is UX, backend validation is security |
| Vercel | Not configuring response streaming in vercel.json | SSE requires explicit streaming configuration; without it, Vercel buffers the entire response |

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Synchronous embedding generation during upload | Upload endpoint returns slowly, timeouts on large documents | Async processing pipeline with status polling or webhook notification | Documents > 10 pages or > 5 concurrent uploads |
| No pgvector HNSW index | Vector search latency grows linearly with document count | Add HNSW index; monitor query latency; note that index build itself can take hours at scale | > 1k vectors per user (or ~50k total) |
| Storing full conversation history in LLM context | Token costs explode, context window exceeded, latency increases | Implement conversation summarization or sliding window; track token usage per request | > 10 messages in a conversation (at ~500 tokens each, 10 messages = 5k tokens of history alone) |
| Loading all user documents metadata on page load | Slow initial page render, unnecessary data transfer | Paginate document lists; lazy-load metadata; use cursor-based pagination | > 100 documents per user |
| Metrics writes blocking LLM response | Added latency on every chat response (DB write in critical path) | Async/fire-and-forget metrics writes; batch writes; use circuit breaker so metrics failure never blocks chat | Any scale -- this is always wrong if synchronous |
| Uncompressed embeddings in pgvector | Memory pressure on database, slower queries | Use half-precision vectors (halfvec) if pgvector supports it; consider lower-dimension models | > 100k vectors total |

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Storing user API keys in plaintext | Single DB breach exposes every user's paid API keys; users cannot rotate without manual intervention | Encrypt at rest with application-level encryption; never log keys; mask in API responses |
| No RLS on documents/embeddings tables | User A can query User B's documents via vector search | Enforce `user_id` filter at database level via RLS; never rely solely on application-level filtering |
| Prompt injection via document content | Malicious document content becomes part of LLM prompt, overriding system instructions | Clearly separate system instructions from document context in prompts; sanitize retrieved chunks; use structured prompt templates |
| Prompt injection via chat input | User crafts input to extract system prompts, bypass safety, or access other users' data | Input validation; system prompt hardening; never include sensitive data in system prompts that would be harmful if leaked |
| Exposing LLM provider errors to users | Raw provider errors may contain API key fragments, internal URLs, or model configuration | Catch all provider errors; map to user-friendly messages; log raw errors server-side only |
| No rate limiting on LLM endpoints | Attacker uses stolen/guessed JWT to make unlimited LLM calls charged to a user's API key | Per-user rate limits on chat and document processing endpoints; alert users on unusual usage |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Showing a blank screen while waiting for first SSE token | User thinks the app is broken; clicks send again; creates duplicate requests | Show typing indicator or "thinking" animation immediately on send; disable send button during streaming |
| No indication of which documents RAG retrieved | User cannot verify answer accuracy; no trust in the system | Show source citations inline or in a collapsible panel; link to specific document pages |
| Silent failure when document processing fails | User uploads, sees "success," but document never appears in search | Show processing status (queued, processing, complete, failed); send notification on failure with reason |
| Truncating LLM response without indication | Context window exceeded; response cut off mid-sentence | Detect truncation; append "[response truncated]" indicator; offer to continue generation |
| No feedback when API key is invalid | User configures key, starts chatting, gets cryptic error | Validate API key on save (make a lightweight test call); show clear "key invalid" error with provider-specific guidance |
| Chat history disappearing on page refresh (v1) | User loses important conversation context; frustration | Clearly communicate that history is session-only in v1; add visual indicator; plan DB persistence for v2 |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Document upload:** Often missing server-side file type validation, size limits, virus/malware scanning, and handling of password-protected files -- verify all edge cases
- [ ] **RAG retrieval:** Often missing empty-results handling (what does the LLM say when no relevant chunks are found?) -- verify the "I don't have information about that" path
- [ ] **SSE streaming:** Often missing terminal event, reconnection logic, and error event handling -- verify the client handles all three states (success, error, disconnect)
- [ ] **Multi-provider support:** Often missing provider-specific error handling, token counting, and cost calculation -- verify each provider independently with real API calls
- [ ] **API key management:** Often missing encryption at rest, key validation on save, masked display, and RLS policies -- verify keys are never exposed in logs, responses, or database queries
- [ ] **Chat interface:** Often missing handling for: empty state (no messages), error state (LLM failed), loading state (waiting for response), and overflow (very long responses or code blocks) -- verify all four states
- [ ] **pgvector search:** Often missing index creation, filtered search handling, and empty-corpus behavior -- verify search performance with realistic data volume
- [ ] **Metrics tracking:** Often missing async/non-blocking writes, failure isolation (metrics failure should never break chat), and accurate token counting per provider -- verify metrics never degrade user experience

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Bad chunking strategy discovered after storing embeddings | HIGH | Re-process all documents with new chunking strategy; regenerate all embeddings; requires re-embedding pipeline and potentially significant API costs |
| SSE streaming unreliable in production | MEDIUM | Add heartbeat/keep-alive; implement client reconnection with state recovery; add connection monitoring; may require architecture change if Vercel timeouts are the root cause |
| No evaluation framework, quality unknown | MEDIUM | Build eval dataset retroactively from user queries and manually scored answers; instrument retrieval pipeline with logging; takes 1-2 weeks to establish baseline |
| User API keys leaked or stored insecurely | HIGH | Notify all affected users immediately; implement encryption; force key rotation for all users; potential legal/trust consequences |
| Provider abstraction leaking | MEDIUM | Refactor to per-provider implementations sharing an interface; introduce adapter pattern; requires touching all LLM call sites |
| Document parsing fails on real files | LOW | Add format-specific extractors incrementally; implement fallback chain (text extraction -> OCR -> manual input); each format fix is isolated |
| Embedding model lock-in | HIGH if no model_version column; LOW if versioned | If versioned: run re-embedding pipeline with new model; if not versioned: add column, mark all existing vectors with old model, re-embed with new model |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| SSE streaming breaks silently | v1 (Chat Foundation) | Stream completes reliably on Vercel with heartbeat; reconnection tested; terminal event verified; works behind corporate proxy |
| Multi-provider abstraction leaks | v1 (Chat Foundation) | Each provider tested independently with real API calls; token counts match provider billing; cost estimates within 5% accuracy |
| User API key security | v1 (Auth & Settings) | Keys encrypted at rest; never appear in logs or API responses; RLS enforced; key validation on save |
| Chunking destroys document meaning | v2 (Document Upload & RAG) | Manual review of chunk output for 10+ representative documents across all supported formats; no mid-sentence splits; tables preserved |
| No RAG evaluation framework | v2 (Document Upload & RAG) | Eval dataset of 30+ Q&A pairs exists; retrieval metrics logged; baseline precision/recall measured; regression test runs on pipeline changes |
| Document parsing fails on real files | v2 (Document Upload & RAG) | Each supported format tested with 5+ real-world files; error handling verified for corrupted/encrypted/oversized files; async pipeline with status reporting |
| Embedding model lock-in | v2 (Document Upload & RAG) | `model_version` column exists; re-embedding pipeline designed; embedding dimension not hardcoded |
| pgvector performance at scale | v2 (Document Upload & RAG) | HNSW index created; query latency benchmarked at 10x expected document count; filtered search tested |
| Conversation history token explosion | v1 (Chat Foundation) design, v2 enforcement | Token budget per request tracked; sliding window or summarization strategy documented; context window overflow handled gracefully |

## Sources

- [Seven Failure Points When Engineering a RAG System](https://arxiv.org/html/2401.05856v1) -- academic analysis of RAG failure modes
- [RAG Best Practices: Lessons from 100+ Technical Teams](https://www.kapa.ai/blog/rag-best-practices) -- production RAG lessons at scale
- [Server Sent Events are still not production ready after a decade](https://dev.to/miketalbot/server-sent-events-are-still-not-production-ready-after-a-decade-a-lesson-for-me-a-warning-for-you-2gie) -- SSE infrastructure failures
- [Optimizing Vector Search at Scale: Lessons from pgvector & Supabase](https://medium.com/@dikhyantkrishnadalai/optimizing-vector-search-at-scale-lessons-from-pgvector-supabase-performance-tuning-ce4ada4ba2ed) -- pgvector performance patterns
- [The Case Against pgvector](https://alex-jacobs.com/posts/the-case-against-pgvector/) -- pgvector limitations and gotchas
- [Why Your LLM App Breaks at Scale -- 7 Architecture Mistakes](https://dev.to/cloyouai/-why-your-llm-app-breaks-at-scale-7-architecture-mistakes-most-ai-startups-make-5def) -- LLM app architecture failures
- [The Langchain Dilemma: Production Readiness](https://medium.com/@neeldevenshah/the-langchain-dilemma-an-ai-engineers-perspective-on-production-readiness-bc21dd61de34) -- LangChain/LangGraph production issues
- [Current limitations of LangChain and LangGraph in 2025](https://community.latenode.com/t/current-limitations-of-langchain-and-langgraph-frameworks-in-2025/30994) -- framework-specific pitfalls
- [Deeper insights into RAG: The role of sufficient context](https://research.google/blog/deeper-insights-into-retrieval-augmented-generation-the-role-of-sufficient-context/) -- Google Research on RAG context sufficiency
- [Document Chunking for RAG: 9 Strategies Tested](https://langcopilot.com/posts/2025-10-11-document-chunking-for-rag-practical-guide) -- chunking strategy benchmarks
- [Reliability for unreliable LLMs](https://stackoverflow.blog/2025/06/30/reliability-for-unreliable-llms/) -- production LLM reliability patterns
- [Best Chunking Strategies for RAG in 2025](https://www.firecrawl.dev/blog/best-chunking-strategies-rag-2025) -- current chunking best practices
- [RAG Evaluation: Don't let customers tell you first](https://www.pinecone.io/learn/series/vector-databases-in-production-for-busy-engineers/rag-evaluation/) -- RAG evaluation methodology
- [Complete Guide to RAG Evaluation Metrics 2025](https://www.getmaxim.ai/articles/complete-guide-to-rag-evaluation-metrics-methods-and-best-practices-for-2025/) -- evaluation metrics reference
- Existing codebase analysis: `.planning/codebase/CONCERNS.md`, `.planning/codebase/INTEGRATIONS.md`, `.planning/codebase/ARCHITECTURE.md`

---
*Pitfalls research for: AI Document Intelligence & RAG Chat Platform*
*Researched: 2026-02-25*
