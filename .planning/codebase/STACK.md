# Technology Stack

**Analysis Date:** 2026-02-25

## Languages

**Backend:**
- Python 3.11+ - FastAPI backend, deployed on Vercel as serverless function

**Frontend:**
- TypeScript (strict mode) - React application with type safety
- HTML5 / CSS - Styled with Tailwind CSS

## Runtime

**Backend Environment:**
- Python 3.11+
- Vercel serverless runtime (HTTP endpoints, SSE streaming)

**Frontend Environment:**
- Browser (modern ES2020+)
- Node.js (development and build only)

**Package Managers:**
- Backend: pip with requirements.txt or pyproject.toml
- Frontend: npm (implied by Tailwind CSS and React ecosystem)

## Frameworks

**Backend:**
- FastAPI - Web framework for building HTTP APIs and SSE endpoints
- sse-starlette - Streaming Server-Sent Events support

**Frontend:**
- React - UI library with component architecture
- Next.js - Conditional (noted as "or Next.js if specified" in CLAUDE.md)
- TypeScript - Static type system

**Styling:**
- Tailwind CSS - Utility-first CSS framework (primary styling approach)
- No custom CSS files except when absolutely unavoidable

**Authentication:**
- Supabase Auth SDK (client-side) - Email/password and Google OAuth

## Key Dependencies

**Backend - Critical:**
- `fastapi` - HTTP framework with async support
- `sse-starlette` - SSE streaming support
- `python-jose` or Supabase auth library - JWT token verification
- `pydantic` - Data validation and configuration management (BaseSettings)

**Backend - Infrastructure:**
- `supabase-py` - Supabase client SDK for database, auth, and storage
- `pgvector` or `psycopg2-binary` - PostgreSQL vector extension support

**Backend - LLM Support:**
- Multiple LLM provider clients (providers determined by factory pattern)
- Metrics tracking utilities (built-in)

**Frontend - Critical:**
- `react` - UI library
- `typescript` - Language and type checking
- `tailwindcss` - CSS framework
- `@supabase/supabase-js` - Supabase client for auth and real-time features

**Frontend - SSE/Streaming:**
- EventSource API (browser built-in) or SSE client library
- Fetch API for POST-based SSE support

## Configuration

**Environment Variables - Backend:**
- Supabase API URL and keys
- LLM provider credentials (multiple providers supported)
- JWT verification settings
- Deployment environment (development/production)
- `.env.example` should document all required variables without real values

**Environment Variables - Frontend:**
- Supabase public API key and URL
- Backend API endpoint URL
- Possibly: LLM provider names or feature flags

**Build Configuration:**
- Backend: Vercel configuration in `vercel.json` with response streaming enabled
- Frontend: Build configuration (TypeScript strict mode, Tailwind config)

**Deployment Specifics:**
- Backend: Vercel serverless functions (keep Vercel timeout limits in mind for SSE streams)
- Frontend: Typical React/Next.js deployment (Vercel, Netlify, or similar)

## Platform Requirements

**Development:**
- Python 3.11+ with pip
- Node.js with npm (for frontend)
- Git for version control
- Editor with TypeScript support recommended

**Production - Backend:**
- Vercel runtime (serverless HTTP)
- Supabase project (managed service)
- PostgreSQL database (via Supabase)

**Production - Frontend:**
- Static hosting or serverless function runtime
- CDN for asset delivery (typically handled by deployment platform)

## Testing Infrastructure

**Backend:**
- pytest - Test runner
- pytest-asyncio - Async test support
- Mock/fixture-based testing (no live service calls in CI)

**Frontend:**
- Testing framework (not explicitly specified in CLAUDE.md, likely Jest or Vitest)
- Testing patterns focused on component rendering and interaction

---

*Stack analysis: 2026-02-25*
