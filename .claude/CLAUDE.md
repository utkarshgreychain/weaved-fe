# CLAUDE.md — Global

## What This Project Is

Weaved is a full-stack application split across two repositories:

- **weaved-be** — FastAPI backend deployed on Vercel. Handles auth verification, LLM orchestration, document processing, vector search, and SSE streaming.
- **weaved-fe** — Frontend app using Tailwind CSS and Material Design principles. Connects to the backend via SSE for real-time interactions.

Both repos have their own CLAUDE.md with repo-specific instructions. This file covers the shared rules and conventions that apply everywhere.

---

## General Rules

- **Read the repo-level CLAUDE.md first.** Before working in either repo, read its local CLAUDE.md. The instructions there are specific and take priority over anything generic in this file.
- **Don't mix concerns across repos.** The frontend handles auth flow via Supabase client SDK. The backend verifies tokens. Don't duplicate auth logic on both sides.
- **Keep the contract clear.** The frontend and backend communicate through well-defined API endpoints. Any change to request/response shapes should be intentional and reflected on both sides.

---

## Shared Architecture Decisions

- **Supabase is the platform.** Auth, Postgres, pgvector, and Storage all run on Supabase. Don't introduce other databases, auth providers, or storage solutions without good reason.
- **SSE for streaming.** The backend streams responses via SSE. The frontend consumes them progressively. Both sides must handle connection drops, errors, and the terminal "done" event properly.
- **JWT-based auth.** The frontend gets the JWT from Supabase Auth and sends it as a Bearer token. The backend validates it. This is the only auth mechanism — don't introduce session cookies or other schemes.

---

## Code Quality (Both Repos)

- **No dead code.** If it's not used, it doesn't exist. No placeholders, no stubs, no commented-out blocks.
- **No premature abstraction.** Don't create abstractions for things that aren't duplicated yet. Wait until a pattern repeats before extracting it.
- **YAGNI.** Don't build for imaginary future requirements. Build what's needed now.
- **Readable over clever.** Anyone picking up the code should understand it without extra context.
- **Consistent patterns.** Once a pattern is established in a repo, follow it everywhere in that repo. Don't introduce a second way to do the same thing.

---

## Error Handling (Both Repos)

Errors are first-class citizens. Not an afterthought.

- **Backend:** Centralized exception classes, global error handler, structured logging. Never expose raw tracebacks to the client.
- **Frontend:** Every async operation needs loading, error, and empty states handled. No blank screens, no swallowed errors, no silent failures.
- **Across the boundary:** The backend returns consistent error JSON. The frontend reads it and shows meaningful messages. Don't just show "Something went wrong" — be specific when you can.

---

## Naming & Conventions

- **Backend (Python):** PEP 8, snake_case for everything except classes (PascalCase). 4-space indentation. Type hints everywhere.
- **Frontend (TypeScript):** Strict mode. PascalCase for components, camelCase for functions/hooks, UPPER_SNAKE_CASE for constants. No `any` without justification.
- **API endpoints:** Use RESTful naming. Keep URLs lowercase with hyphens. Be consistent with pluralization.
- **Environment variables:** UPPER_SNAKE_CASE. Never hardcoded. Both repos load config from env vars.

---

## Git & Workflow

- Keep commits focused. One logical change per commit.
- Don't commit .env files, secrets, or API keys. Both repos should have a .env.example.
- If a change spans both repos (like an API contract change), note it clearly in commit messages so the other repo can be updated accordingly.

---

## Communication Between Repos

- The frontend calls the backend. Never the other way around.
- The backend is the source of truth for data. The frontend caches and displays it but doesn't own it.
- If you change an endpoint's shape in weaved-be, update the corresponding types and calls in weaved-fe.
- SSE event names and payload shapes are a contract. Don't change them without updating both sides.

---

## Design & UI (weaved-fe specific but globally relevant)

- Design references live in the assets folder at the root of weaved-fe. Always check them before building or modifying UI.
- Material Design is the design language. Keep it minimal.
- Everything must be responsive. Mobile-first, then scale up.
- If you're building a backend endpoint that serves data for a UI component, think about what the frontend actually needs. Don't over-fetch or under-fetch.

---

## LLM & Metrics (weaved-be specific but globally relevant)

- Every LLM call gets tracked with metrics. No exceptions. This is a core product requirement, not a nice-to-have.
- The frontend should be aware that LLM responses stream in. Design interactions around progressive rendering, not blocking waits.
- Skills are user-configurable. The frontend provides the configuration UI, the backend resolves and executes them. Keep the boundary clean.

---

## Things to Watch Out For

- Don't duplicate logic between repos. If something belongs on the backend, keep it there.
- Don't change API contracts without checking the impact on the other repo.
- Don't skip error handling. Anywhere. Either repo.
- Don't introduce new dependencies without considering if an existing tool already covers the need.
- Don't ignore the repo-level CLAUDE.md. This global file sets the tone — the repo files set the specifics.