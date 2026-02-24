# Architecture

**Analysis Date:** 2026-02-25

## Pattern Overview

**Overall:** Three-tier service architecture with clean layer separation across both backend and frontend.

**Backend Key Characteristics:**
- Service-oriented with strict layer separation: Router → Service → DB/Client
- Centralized LLM factory pattern for multi-provider support
- SSE streaming endpoints for real-time communication
- User-scoped data isolation with mandatory user_id filtering
- Metrics tracking wrapper around all LLM calls

**Frontend Key Characteristics:**
- Feature-based component organization
- Custom hooks for data fetching and state management
- Separation of logic from presentation
- Material Design principles with Tailwind CSS implementation
- Comprehensive error handling and loading states

## Layers

**Backend Routers:**
- Purpose: Handle HTTP request/response shaping only
- Location: `weaved-be/` (to be determined - follow FastAPI conventions)
- Contains: Route definitions, request validation, response formatting
- Depends on: Service layer via FastAPI dependencies
- Used by: Client applications via HTTP/SSE
- Rule: No business logic allowed in routers

**Backend Services:**
- Purpose: Contain all business logic
- Location: `weaved-be/services/` (proposed structure)
- Contains: Business logic, domain operations, orchestration
- Depends on: DB/Client layer, skill registry, LLM factory
- Used by: Routers via dependency injection
- Pattern: Receive typed inputs, return typed outputs, all async

**Backend DB/Client Layer:**
- Purpose: Raw Supabase SDK calls and data access
- Location: `weaved-be/db/` or `weaved-be/clients/` (proposed)
- Contains: Supabase auth calls, database queries, RPC calls, file storage operations
- Depends on: Supabase SDK, environment configuration
- Used by: Service layer exclusively
- Pattern: Never called directly from routers

**LLM Factory & Metrics:**
- Purpose: Consistent LLM provider abstraction with mandatory tracking
- Location: `weaved-be/llm/factory.py`, `weaved-be/llm/providers/`, `weaved-be/metrics/`
- Contains: Provider interface (base class), provider implementations, metrics wrapper
- Pattern: All LLM calls (streaming and non-streaming) must pass through metrics wrapper
- Tracking: Input tokens, output tokens, latency, estimated cost, provider, model, user_id, skill_id, timestamp

**Skills System:**
- Purpose: Dynamic user-configurable LLM behavior
- Location: `weaved-be/skills/` (proposed)
- Contains: Skill registry, skill definitions (system prompt, tools, retrieval config, LLM params)
- Resolution: User skill preferences retrieved from database at request time
- Pattern: Simple registry mapping skill names to definitions - no over-engineering

**Documents & Vector Search:**
- Purpose: User document management and semantic search
- Location: `weaved-be/documents/` (proposed)
- Contains: Document upload handler, text extraction, chunking, embedding generation, vector storage
- Data: File storage in Supabase Storage (user-scoped paths), chunks + embeddings in pgvector table, reference metadata in documents table
- Query Pattern: Vector similarity via Supabase RPC, always filtered by user_id

**Frontend Pages/Features:**
- Purpose: User-facing screens and feature domains
- Location: `weaved-fe/src/features/` (proposed structure)
- Contains: Feature-specific components, hooks, types, styles
- Pattern: Each feature self-contained, composed into pages

**Frontend Shared Components:**
- Purpose: Reusable UI components
- Location: `weaved-fe/src/components/` (proposed)
- Contains: Buttons, inputs, modals, cards, loaders, error states
- Usage: Consistent button/input/modal/card components used everywhere, not rebuilds

**Frontend Hooks & State:**
- Purpose: Data fetching and state management logic
- Location: `weaved-fe/src/hooks/` (proposed)
- Contains: Custom hooks for API calls, auth, SSE streaming, form state
- Pattern: Separate data/logic from presentation components

## Data Flow

**Backend - Standard API Request:**

1. HTTP request arrives at router
2. Router validates input using Pydantic models
3. Router calls service method via FastAPI dependency
4. Service contains business logic, calls DB/Client layer
5. DB/Client layer executes Supabase operations
6. Response flows back through service → router → HTTP response

**Backend - LLM Call Flow:**

1. Service receives request requiring LLM interaction
2. Service calls metrics wrapper (never provider directly)
3. Metrics wrapper calls LLM factory to get provider instance
4. Factory instantiates correct provider based on config
5. Provider executes LLM call
6. Metrics wrapper captures: tokens, latency, cost, metadata
7. Metrics wrapper persists to database
8. Result returned to service

**Backend - SSE Streaming:**

1. POST request arrives at SSE endpoint with context/messages in body
2. Router hands off to service
3. Service orchestrates multi-step flow (retrieve docs, prepare context, stream LLM response)
4. Service yields events via generator
5. Router returns SSE response via sse-starlette
6. Terminal event ("done") emitted when complete
7. Client recognizes terminal event and stops listening

**Backend - Document Upload & Vector Search:**

1. User uploads document via API endpoint
2. File stored in Supabase Storage at user-scoped path
3. Text extracted from file
4. Text chunked into segments
5. Embeddings generated for each chunk
6. Chunks with embeddings stored in pgvector table
7. Document metadata stored in documents table with reference to file
8. Vector search always filters by user_id first
9. Similarity results returned with user isolation enforced

**Frontend - Authentication:**

1. User signs up/logs in via Supabase Auth (email/password or Google OAuth)
2. Supabase returns JWT token
3. Token stored in Supabase session management
4. On every API call, JWT attached as Bearer token in Authorization header
5. Token refresh handled automatically by Supabase client
6. Protected routes checked before rendering; unauthenticated users redirected to login

**Frontend - SSE Streaming Display:**

1. Component calls API endpoint (POST with context/messages)
2. Uses EventSource or fetch-based SSE library (since backend uses POST)
3. Listens for "message" events and displays content progressively
4. Handles disconnections with reconnection UI
5. Recognizes "done" terminal event to stop listening
6. On error, shows meaningful error message instead of silent failure

**State Management:**

- Backend: No centralized state manager; all state lives in database or Supabase Auth
- Frontend: Local component state via React hooks, global auth state via Supabase client, cross-component sharing via custom hooks and context where needed

## Key Abstractions

**Provider Interface (Backend):**
- Purpose: Abstraction over multiple LLM providers (OpenAI, Claude, etc.)
- Location: `weaved-be/llm/providers/base.py` (proposed)
- Pattern: Abstract base class with `generate()` and `stream()` methods
- Examples: `weaved-be/llm/providers/openai.py`, `weaved-be/llm/providers/anthropic.py` (proposed)
- Extension: Adding new provider requires one new file + registration in factory, no changes to existing code

**Metrics Wrapper (Backend):**
- Purpose: Consistent tracking around all LLM calls
- Location: `weaved-be/metrics/llm_metrics.py` (proposed)
- Pattern: Decorator or context manager wrapping provider calls
- Captures: input_tokens, output_tokens, latency, estimated_cost, provider, model, user_id, skill_id, timestamp
- Persistence: Metrics persisted to database for later analysis

**Skill Registry (Backend):**
- Purpose: Central mapping of skill names to definitions
- Location: `weaved-be/skills/registry.py` (proposed)
- Pattern: Simple registry; load skill definitions from code or database
- Definition fields: system_prompt, required_tools, retrieval_config, llm_parameters
- Resolution: User preferences fetched at request time from database

**Auth Dependency (Backend):**
- Purpose: Centralized JWT extraction and validation
- Location: `weaved-be/dependencies.py` or `weaved-be/auth/dependencies.py` (proposed)
- Pattern: FastAPI Depends() callable that validates Supabase JWT
- Usage: All protected routes use this dependency to extract current_user
- Guarantee: Every authenticated request has validated user_id available

**SSE Streaming Utility (Backend):**
- Purpose: Consistent streaming response handling
- Location: `weaved-be/streaming.py` (proposed)
- Pattern: Generator-based or utility functions for building SSE responses
- Ensures: Terminal "done" event always emitted, Vercel timeout constraints respected

**API Client Hook (Frontend):**
- Purpose: Abstraction over backend API calls with auth
- Location: `weaved-fe/src/hooks/useApi.ts` (proposed)
- Pattern: Custom hook managing request/response, auth header injection, error handling
- Returns: Loading state, data, error, refetch function

**SSE Hook (Frontend):**
- Purpose: Encapsulate SSE connection lifecycle
- Location: `weaved-fe/src/hooks/useSSE.ts` (proposed)
- Pattern: Custom hook managing EventSource creation, event listeners, reconnection logic
- Returns: Streamed messages, connection status, error state

## Entry Points

**Backend API Server:**
- Location: `weaved-be/main.py` or `weaved-be/app.py` (proposed)
- Triggers: Vercel serverless invocation or local dev server startup
- Responsibilities: FastAPI app initialization, middleware setup, error handlers registration, route registration, Vercel configuration

**Backend SSE Endpoints:**
- Location: `weaved-be/routers/` subdirectory (proposed)
- Example routes: `POST /api/chat/stream`, `POST /api/search/stream` (proposed)
- Triggers: Client SSE connections
- Responsibilities: Context validation, auth check, service orchestration, SSE response generation

**Frontend Entry Point:**
- Location: `weaved-fe/src/main.tsx` or `weaved-fe/src/index.tsx` (proposed)
- Triggers: Page load
- Responsibilities: React app bootstrap, auth state initialization, routing setup, global error boundary

**Frontend Protected Routes:**
- Location: `weaved-fe/src/components/ProtectedRoute.tsx` (proposed)
- Triggers: Route navigation
- Responsibilities: Auth state check, redirect to login if unauthenticated

## Error Handling

**Strategy:** Centralized exception classes with status codes + global exception handler on backend; comprehensive error boundaries and fallback UI on frontend.

**Backend Patterns:**

- Custom exception hierarchy (BaseAppException, AuthException, NotFoundError, ValidationError, etc.)
- All exceptions have: status_code, message, error_code for client reference
- Global exception handler catches all exceptions, logs full traceback server-side, returns consistent JSON error response (never raw traceback)
- Location: `weaved-be/exceptions.py`, `weaved-be/handlers.py` (proposed)

**Frontend Patterns:**

- Error boundary component wrapping entire app to catch render errors
- Every async operation (API call, file upload, SSE) has try/catch
- Always show meaningful error message to user (not raw error text)
- Network errors: Show "Check your connection" message with retry option
- Auth errors: Redirect to login with clear message
- Validation errors: Show inline next to relevant form field

## Cross-Cutting Concerns

**Logging:**

- Backend: Structured logging with timestamps and context (user_id, request_id)
- Use Python logging module with JSON formatter for production
- Log all LLM calls via metrics wrapper; log errors with full traceback server-side
- Frontend: Console logging for development; errors tracked to monitoring service if configured

**Validation:**

- Backend: Pydantic models on all request inputs; type hints on function signatures
- Frontend: Client-side input validation before submission; show inline error messages

**Authentication:**

- Backend: Supabase JWT verification via auth dependency; never store passwords
- Frontend: Supabase client SDK handles login/signup; JWT attached to all API requests; automatic token refresh
- Protected routes and endpoints check auth before proceeding

---

*Architecture analysis: 2026-02-25*
