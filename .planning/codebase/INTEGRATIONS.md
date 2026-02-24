# External Integrations

**Analysis Date:** 2026-02-25

## APIs & External Services

**LLM Providers:**
- Multiple providers supported via factory pattern (specific providers defined in future implementation)
- Factory pattern: Define base abstract provider interface with `generate()` and `stream()` methods
- Factory instantiates provider clients based on configuration
- All LLM calls must go through the factory, never direct instantiation

**Skills System:**
- User-configurable skills that modify LLM behavior
- Skills registry maps skill names to definitions
- User skill preferences stored in database, resolved at request time
- Skills define: system prompt, required tools, retrieval config, LLM parameters

## Data Storage

**Primary Database:**
- Supabase PostgreSQL
  - Connection: Environment variable (Supabase API URL and credentials)
  - Client: `supabase-py` (Python SDK)
  - Vector extension: pgvector for embeddings storage and similarity search
  - Tables include: user data, documents, document chunks with embeddings, LLM metrics, user skills

**File Storage:**
- Supabase Storage
  - Files are stored using user-scoped paths
  - Used for: document uploads
  - File contents are NOT stored in database, only references

**Caching:**
- Not explicitly configured (likely none or local in-memory during request lifecycle)

## Authentication & Identity

**Auth Provider:**
- Supabase Auth
  - Implementation: OAuth 2.0 with JWT tokens
  - Methods: Email/password and Google OAuth
  - Frontend flow: Supabase client SDK handles login, signup, token management
  - Backend verification: JWT token validation via Supabase `auth.get_user()`
  - Token location: Authorization Bearer header on all backend API calls
  - Token refresh: Handled automatically by Supabase SDK (silent refresh)

**Key Points:**
- Frontend gets JWT from Supabase Auth, never manages passwords
- Backend verifies token on every protected route using shared dependency
- Route protection: Both on backend (dependency) and frontend (route guards)

## Document Processing & Vector Search

**Document Upload Flow:**
1. Frontend sends file to backend via API endpoint
2. Backend stores file in Supabase Storage (user-scoped path)
3. Backend extracts text from file
4. Backend chunks text and generates embeddings
5. Backend stores chunks with embeddings in pgvector table
6. Backend maintains reference in documents table

**Vector Search:**
- Uses Supabase RPC (database functions)
- Executes SQL-based similarity search on pgvector
- Must filter by `user_id` — users can only access their own documents
- No cross-user data access

## Monitoring & Observability

**Error Tracking:**
- Not detected (assumed built-in error handling to be added)

**Logging:**
- Backend: Structured logging (configuration to be implemented)
- Frontend: Console logging and error boundaries

**Metrics Tracking (Non-Negotiable):**
- Backend: Every LLM call must be tracked
- Tracked data: input tokens, output tokens, latency, estimated cost, provider name, model name, user ID, skill used (if any), timestamp
- Storage: Persisted to database for analysis
- Implementation: Metrics-tracking wrapper around all LLM calls (both streaming and non-streaming)

## Streaming & Real-Time

**Server-Sent Events (SSE):**
- Backend: Uses `sse-starlette` for SSE endpoint implementation
- Routes: POST-based SSE (not GET, to allow request body)
- Terminal event: Backend emits "done" event to signal stream completion
- Frontend: EventSource API or SSE client library supporting POST
- Frontend must handle: connection drops, timeouts, malformed events
- Frontend retry: With backoff where appropriate

## CI/CD & Deployment

**Hosting - Backend:**
- Vercel serverless functions
- Constraints: Timeout limits for SSE streams (must enable response streaming in vercel.json)

**Hosting - Frontend:**
- Not explicitly specified (typical React/Next.js deployment)
- Candidates: Vercel, Netlify, or similar

**CI Pipeline:**
- Not detected (assumed to be configured separately)

## Environment Configuration

**Required Environment Variables - Backend:**
```
SUPABASE_URL           # Supabase project URL
SUPABASE_SERVICE_KEY   # Supabase service role key for backend operations
SUPABASE_ANON_KEY      # Supabase anonymous key (if needed)
[LLM_PROVIDER]_KEY     # For each LLM provider (e.g., OPENAI_API_KEY)
```

**Required Environment Variables - Frontend:**
```
REACT_APP_SUPABASE_URL        # Supabase public URL
REACT_APP_SUPABASE_ANON_KEY   # Supabase anonymous key
REACT_APP_BACKEND_URL         # Backend API base URL
```

**Secrets Location:**
- Development: `.env` file (local, never committed)
- Production: Vercel environment variables or CI/CD secrets management
- Example files: `.env.example` in each repo (documented without values)

**Never Commit:**
- `.env` files
- API keys, secrets, or credentials
- Supabase JWT tokens

## API Contract

**Backend Endpoints:**
- RESTful naming convention (lowercase URLs with hyphens)
- Consistent pluralization
- All protected endpoints use Bearer token authorization
- Request/response shapes are contracts between repos

**SSE Endpoints:**
- Use POST for streaming (allows body context and messages)
- Terminal "done" event signals completion
- Error events communicate failures to frontend

**Frontend API Calls:**
- Always attach JWT as Authorization Bearer header
- Handle token refresh transparently
- Implement loading, error, and success states for all async operations

## Webhooks & Callbacks

**Incoming Webhooks:**
- Not detected

**Outgoing Webhooks:**
- Not detected

---

*Integration audit: 2026-02-25*
