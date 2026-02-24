# CLAUDE.md

## What This Project Is

A FastAPI backend deployed on Vercel. It serves SSE streaming endpoints that a frontend connects to. It uses Supabase for everything — auth, Postgres database, pgvector for embeddings, and Storage for file uploads.

---

## Tech & Deployment

- FastAPI, Python 3.11+, deployed on Vercel as a serverless function.
- All Supabase: Auth, Postgres, pgvector, Storage. No other infra.
- SSE streaming via `sse-starlette`. Keep Vercel timeout limits in mind — enable response streaming in vercel.json.

---

## Architecture

Follow a clean service layer pattern: Router → Service → DB/Client.

- **Routers** are thin. They handle request/response shaping only. No business logic.
- **Services** contain all business logic. They receive typed inputs and return typed outputs.
- **DB/Client layer** handles raw Supabase SDK calls.

Don't skip layers. Routers should never call Supabase directly.

Use FastAPI's `Depends()` for all cross-cutting concerns like auth, getting the DB client, etc.

---

## Auth

- Users authenticate via Supabase Auth (email/password and Google OAuth).
- The frontend handles the Supabase Auth flow and gets a JWT.
- The backend receives that JWT in the Authorization Bearer header and verifies it using Supabase's auth.get_user().
- Every protected route should use a shared dependency that extracts and validates the current user.
- Never store or manage passwords — Supabase handles all of that.

---

## LLM Factory

There's an LLM factory pattern for supporting multiple providers.

- Define a base abstract provider interface with generate and stream methods.
- The factory maps provider names to their implementations and instantiates them.
- All LLM calls in the codebase must go through the factory. Never instantiate provider clients directly in service code.
- Adding a new provider should only require creating one new file and registering it. No changes to existing code.

---

## LLM Metrics (Non-Negotiable)

Every single LLM call must be tracked. No exceptions.

Track the following on every call: input tokens, output tokens, latency, estimated cost, provider name, model name, user ID, which skill was used (if any), and timestamp.

Wrap all LLM calls in a metrics-tracking utility. Never call a provider directly without going through this wrapper — for both streaming and non-streaming calls.

Persist metrics to the database so we can analyze usage.

---

## Skills System

Users can configure skills that change how the LLM behaves for different tasks.

- A skill defines things like system prompt, required tools, retrieval config, and LLM parameters.
- There's a skill registry that maps skill names to their definitions.
- User skill preferences are stored in the database and resolved at request time.
- Keep it simple — don't over-engineer the skill system. It should be easy to add a new skill without touching unrelated code.

---

## Documents & Vector Search

- Users upload documents through an API endpoint.
- Files are stored in Supabase Storage using user-scoped paths.
- After upload, extract text, chunk it, generate embeddings, and store chunks with embeddings in a pgvector table.
- Keep a reference to the original file in a documents table.
- Vector similarity search should use Supabase RPC (database functions).
- **Always filter by user_id** on vector search and any document queries. Users must never access another user's data.

---

## SSE Endpoints

- Use `sse-starlette` for streaming responses.
- SSE routes should use POST so the frontend can send context and messages in the body.
- Always emit a terminal event (like "done") so the frontend knows the stream is complete.
- Keep Vercel's serverless constraints in mind when designing streaming flows.

---

## Coding Standards

- Follow PEP 8 strictly. 4-space indentation. Use `ruff` for linting and formatting.
- Use type hints on all function signatures and return types.
- Use `async def` for all handlers and service methods that do I/O.
- Keep line length to 88 characters max (ruff/black default).
- Import order: standard library → third-party → local, separated by blank lines.

---

## Code Philosophy

- **No dead code.** Don't create placeholder endpoints, empty classes, or stubs for future use. If it's not used right now, don't write it.
- **No unnecessary abstractions.** Don't create an ABC unless there are at least two implementations. One implementation means just use a concrete class.
- **DRY but not over-DRY.** Shared logic goes in common utilities or dependencies. But don't prematurely abstract — wait until duplication actually appears.
- **Reusable and readable.** Write code that someone else can understand without extra context. Clear names, small functions, obvious flow.
- **YAGNI.** Don't build for hypothetical future requirements.

---

## Error Handling

- Use a centralized set of exception classes with status codes and messages.
- Register a global exception handler in the app so errors return consistent JSON responses.
- Never return raw tracebacks to the client.
- Log full exceptions server-side with structured logging.

---

## Config & Secrets

- Load all config from environment variables using Pydantic BaseSettings.
- Never hardcode secrets, API keys, or Supabase URLs.
- Keep a .env.example with all required variables documented (without real values).

---

## Testing

- Use pytest with pytest-asyncio.
- Mock Supabase calls in unit tests — never hit real services.
- Mock LLM calls with recorded fixtures — don't burn tokens in CI.
- If integration tests are needed, use a separate Supabase project.

---

## Things to Watch Out For

- Don't put business logic in routers.
- Don't call LLMs without metrics tracking.
- Don't skip user_id filtering on any query involving user data.
- Don't use synchronous I/O in async handlers.
- Don't store file contents in the database — files go to Supabase Storage.
- Don't create code "just in case" it might be needed later.