---
phase: 01-foundation-app-shell
plan: 02
subsystem: ui
tags: [next.js, mui, tailwind, css-layers, dark-mode, zustand, typescript]

# Dependency graph
requires:
  - phase: none
    provides: greenfield frontend scaffold
provides:
  - Next.js 16 project with TypeScript strict mode
  - MUI 7 + Tailwind v4 CSS layers integration
  - Dark/light theme system with flicker-free switching
  - Zustand UI state management store
  - Blue primary color (#2563EB) matching mockups
affects: [01-03-PLAN, all-frontend-plans]

# Tech tracking
tech-stack:
  added: [next.js 16, react 19, mui 7, tailwind v4, emotion, zustand, cmdk]
  patterns: [css-layers-integration, client-theme-registry, zustand-store]

key-files:
  created:
    - weaved-fe/src/lib/theme.ts
    - weaved-fe/src/stores/uiStore.ts
    - weaved-fe/src/components/providers/ThemeRegistry.tsx
    - weaved-fe/src/types/index.ts
    - weaved-fe/.env.example
  modified:
    - weaved-fe/src/app/layout.tsx
    - weaved-fe/src/app/page.tsx
    - weaved-fe/src/app/globals.css
    - weaved-fe/package.json
    - weaved-fe/.gitignore
    - .gitignore

key-decisions:
  - "Used v16-appRouter import path for MUI material-nextjs (Next.js 16 installed instead of 15)"
  - "Created ThemeRegistry client component to wrap ThemeProvider since MUI theme object has non-serializable functions"
  - "Fixed root .gitignore lib/ pattern to /lib/ to avoid blocking weaved-fe/src/lib/"

patterns-established:
  - "ThemeRegistry pattern: client component wraps MUI ThemeProvider + CssBaseline + GlobalStyles"
  - "CSS layers order: @layer theme, base, mui, components, utilities -- Tailwind utilities always win"
  - "Zustand store pattern: typed interface, create<T>, named export"
  - "InitColorSchemeScript + defaultMode='dark' for flicker-free dark mode"

requirements-completed: [UI-05, UI-06, PERF-02]

# Metrics
duration: 6min
completed: 2026-02-25
---

# Phase 1 Plan 2: Frontend Scaffold Summary

**Next.js 16 + MUI 7 + Tailwind v4 integration via CSS layers with flicker-free dark theme and Zustand state management**

## Performance

- **Duration:** 6 min
- **Started:** 2026-02-24T20:51:44Z
- **Completed:** 2026-02-24T20:58:33Z
- **Tasks:** 2
- **Files modified:** 17

## Accomplishments
- Scaffolded Next.js 16 frontend with TypeScript strict mode, MUI 7, Tailwind v4, Zustand, and cmdk
- Configured MUI + Tailwind CSS layers integration so Tailwind utilities override MUI styles without !important
- Dark theme as default with InitColorSchemeScript preventing flash of wrong theme on load
- Zustand UI store ready for sidebar state management

## Task Commits

Each task was committed atomically:

1. **Task 1: Next.js 16 project scaffold with MUI 7 + Tailwind v4 + dependencies** - `4c5844e` (feat)
2. **Task 2: MUI theme system with CSS layers, dark mode, and Zustand UI store** - `f4d29c8` (feat)

## Files Created/Modified
- `weaved-fe/package.json` - Project config with all dependencies (MUI 7, Emotion, Zustand, cmdk, Tailwind v4)
- `weaved-fe/src/lib/theme.ts` - MUI theme with CSS variables, color schemes, blue primary #2563EB
- `weaved-fe/src/components/providers/ThemeRegistry.tsx` - Client component wrapping ThemeProvider, CssBaseline, GlobalStyles
- `weaved-fe/src/app/layout.tsx` - Root layout with AppRouterCacheProvider (enableCssLayer), InitColorSchemeScript, ThemeRegistry
- `weaved-fe/src/app/globals.css` - Tailwind v4 zero-config import
- `weaved-fe/src/app/page.tsx` - Test page with MUI Button + Typography + Tailwind classes for integration verification
- `weaved-fe/src/stores/uiStore.ts` - Zustand store with sidebarOpen, toggleSidebar, setSidebarOpen
- `weaved-fe/src/types/index.ts` - Shared types placeholder
- `weaved-fe/.env.example` - Frontend environment variable template
- `weaved-fe/.gitignore` - Standard Next.js gitignore with .env.example exception
- `.gitignore` - Fixed root-level lib/ pattern to /lib/ (root-only)

## Decisions Made
- **Next.js 16 instead of 15:** create-next-app@latest installed Next.js 16.1.6. MUI material-nextjs has a v16-appRouter subpath, so this is fully supported. No reason to pin to 15.
- **ThemeRegistry client component:** MUI's theme object contains non-serializable functions (breakpoints.up, etc.) that cannot pass the server-to-client boundary. Wrapping ThemeProvider in a 'use client' component (ThemeRegistry) resolves this while keeping the root layout as a server component.
- **Root .gitignore fix:** Changed `lib/` to `/lib/` to prevent it from matching `weaved-fe/src/lib/`. This is a Python-oriented pattern that was overly broad in a monorepo.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] ThemeProvider cannot be used directly in server component**
- **Found during:** Task 2 (MUI theme integration)
- **Issue:** MUI theme object contains functions (breakpoints.up/down/between) that cannot be serialized across the server-to-client component boundary. Build failed with "Functions cannot be passed directly to Client Components"
- **Fix:** Created ThemeRegistry client component that wraps ThemeProvider, CssBaseline, and GlobalStyles. Root layout remains a server component and delegates to ThemeRegistry.
- **Files modified:** weaved-fe/src/components/providers/ThemeRegistry.tsx (created), weaved-fe/src/app/layout.tsx (updated)
- **Verification:** npm run build succeeds
- **Committed in:** f4d29c8

**2. [Rule 3 - Blocking] Root .gitignore `lib/` pattern blocked weaved-fe/src/lib/**
- **Found during:** Task 2 (staging theme.ts)
- **Issue:** Root .gitignore had `lib/` pattern (Python convention) which matched `weaved-fe/src/lib/` directory, preventing git add
- **Fix:** Changed `lib/` to `/lib/` to only match root-level lib directory
- **Files modified:** .gitignore
- **Verification:** git add weaved-fe/src/lib/theme.ts succeeds
- **Committed in:** f4d29c8

---

**Total deviations:** 2 auto-fixed (1 bug, 1 blocking)
**Impact on plan:** Both fixes necessary for correct build and git operations. No scope creep.

## Issues Encountered
- Next.js 16 was installed instead of the planned Next.js 15 -- this is simply the current latest stable version and is backward-compatible. MUI material-nextjs has explicit v16-appRouter support.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Frontend infrastructure is ready for Phase 1 Plan 3 (App shell UI: header, sidebar, pages, loading/error states)
- MUI components render correctly with dark theme
- CSS layers ensure Tailwind utilities override MUI styles
- Zustand store is ready for sidebar and additional UI state
- Theme toggle can be added using MUI's useColorScheme hook (pattern documented in research)

## Self-Check: PASSED

All 10 files verified present. Both commit hashes (4c5844e, f4d29c8) confirmed in git log.

---
*Phase: 01-foundation-app-shell*
*Completed: 2026-02-25*
