# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-25)

**Core value:** Users can reliably chat with their choice of LLM provider, powered by real-time streaming and flexible model configuration.
**Current focus:** Phase 1 - Foundation & App Shell

## Current Position

Phase: 1 of 6 (Foundation & App Shell) -- COMPLETE
Plan: 3 of 3 in current phase
Status: Phase Complete
Last activity: 2026-02-25 -- Completed 01-03-PLAN.md (App shell UI)

Progress: [██████░░░░] 25%

## Performance Metrics

**Velocity:**
- Total plans completed: 3
- Average duration: 5min
- Total execution time: 0.25 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. Foundation & App Shell | 3/3 | 15min | 5min |

**Recent Trend:**
- Last 5 plans: 01-01 (4min), 01-02 (6min), 01-03 (5min)
- Trend: stable

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- [Roadmap]: 6-phase structure derived from 55 v1 requirements. Phases 5 and 6 are independent after Phase 4.
- [Roadmap]: Backend metrics (METR-01, METR-03, METR-04) built into Chat Core phase, not separate -- metrics wrapper is intrinsic to LLM Factory.
- [Roadmap]: METR-02 (token cost display) deferred to Phase 6 as polish item alongside Prompt Gallery.
- [01-01]: Used extra="ignore" in Pydantic SettingsConfigDict to coexist with existing .env vars from other services.
- [01-01]: Added starlette.exceptions.HTTPException handler to ensure unknown routes return structured JSON instead of FastAPI's default format.
- [01-02]: Used v16-appRouter import path for MUI material-nextjs (Next.js 16 installed as current stable).
- [01-02]: Created ThemeRegistry client component to wrap ThemeProvider since MUI theme object has non-serializable functions.
- [01-02]: Fixed root .gitignore lib/ pattern to /lib/ to avoid blocking weaved-fe/src/lib/.
- [01-03]: Used Playfair Display italic via next/font/google for script-style logo matching mockups.
- [01-03]: MUI Button href prop instead of Link component for not-found page (avoids function serialization in server components).
- [01-03]: cmdk wrapped in MUI Dialog for consistent Material Design styling in command palette.
- [01-03]: History chip button below header for sidebar toggle on desktop, hamburger menu on mobile.

### Pending Todos

None yet.

### Blockers/Concerns

- [Research]: SSE streaming on Vercel needs production-specific config validation during Phase 4 planning.
- [Research]: LangGraph + LiteLLM integration (langchain-litellm bridge) needs validation during Phase 4 planning.
- [RESOLVED]: MUI 7 + Tailwind v4 CSS layers integration validated in 01-02. enableCssLayer: true + GlobalStyles layer order works correctly.

## Session Continuity

Last session: 2026-02-25
Stopped at: Completed 01-03-PLAN.md (App shell UI) -- Phase 1 complete
Resume file: None
